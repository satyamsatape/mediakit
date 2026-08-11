import { MemoryCache, type CacheOptions } from "./cache";
import { MediaEmitter, consoleLogListener, type MediaEvent, type Unsubscribe } from "./events";
import { HttpClient, type FetchLike } from "./http";
import {
  mapPage,
  mapPhoto,
  mapVideo,
  type PexelsListResponse,
  type PexelsPhoto,
  type PexelsVideo,
} from "./pexels";
import {
  MediaError,
  type GetParams,
  type ListParams,
  type MediaItem,
  type Page,
  type SearchParams,
} from "./types";

export interface MediaConfig {
  /** Pexels API key. Held in a closure; never re-exposed on the client. */
  apiKey: string;
  baseUrl?: string;
  /** Inject a fetch for Node < 18, tests, or a proxy. */
  fetchImpl?: FetchLike;
  timeoutMs?: number;
  cache?: CacheOptions | false;
  /** Attach the default console logger. Default true. */
  logEvents?: boolean;
  defaultPerPage?: number;
}

const DEFAULT_BASE_URL = "https://api.pexels.com/";

/**
 * The single public surface of media-core.
 *
 * Portability contract: this class only uses fetch + standard JS. It can back
 * a CLI, a worker, React, or React Native with zero changes.
 */
export class MediaClient {
  private readonly http: HttpClient;
  private readonly cache: MemoryCache | null;
  private readonly emitter = new MediaEmitter();
  private readonly defaultPerPage: number;

  constructor(config: MediaConfig) {
    if (!config.apiKey) {
      throw new MediaError("unauthorized", "configureMedia() requires an apiKey");
    }
    // The key lives only inside this closure.
    const apiKey = config.apiKey;
    this.http = new HttpClient({
      baseUrl: config.baseUrl ?? DEFAULT_BASE_URL,
      authHeaders: () => ({ Authorization: apiKey }),
      fetchImpl: config.fetchImpl,
      timeoutMs: config.timeoutMs,
    });
    this.cache = config.cache === false ? null : new MemoryCache(config.cache ?? {});
    this.defaultPerPage = config.defaultPerPage ?? 24;
    if (config.logEvents !== false) this.emitter.on("*", consoleLogListener);
  }

  /* ---------------------------------------------------------------- events */

  /** Subscribe to one event type, or "*" for all. Returns an unsubscribe fn. */
  readonly on = this.emitter.on.bind(this.emitter) as MediaEmitter["on"];
  readonly once = this.emitter.once.bind(this.emitter) as MediaEmitter["once"];
  readonly off = this.emitter.off.bind(this.emitter) as MediaEmitter["off"];

  /** Escape hatch for host apps that emit their own activity. */
  emit(event: MediaEvent): void {
    this.emitter.emit(event);
  }

  /* ------------------------------------------------------------------ data */

  async search(params: SearchParams): Promise<Page<MediaItem>> {
    const kind = params.kind ?? "photo";
    const page = params.page ?? 1;
    const perPage = params.perPage ?? this.defaultPerPage;
    const query = params.query.trim();
    if (!query) {
      return { items: [], page, perPage, totalResults: 0, hasNextPage: false, nextPage: null };
    }

    const url = this.http.buildUrl(kind === "video" ? "videos/search" : "v1/search", {
      query,
      page,
      per_page: perPage,
      orientation: params.orientation,
      size: params.size,
      locale: params.locale,
    });

    this.emitter.emit({ type: "search", at: Date.now(), query, kind, page });
    return this.request(url, kind, params.signal);
  }

  /** Curated photos / popular videos — the "trending" feed. */
  async list(params: ListParams = {}): Promise<Page<MediaItem>> {
    const kind = params.kind ?? "photo";
    const page = params.page ?? 1;
    const perPage = params.perPage ?? this.defaultPerPage;
    const url = this.http.buildUrl(kind === "video" ? "videos/popular" : "v1/curated", {
      page,
      per_page: perPage,
    });
    return this.request(url, kind, params.signal);
  }

  async get(params: GetParams): Promise<MediaItem> {
    const kind = params.kind ?? "photo";
    const url = this.http.buildUrl(
      kind === "video" ? `videos/videos/${params.id}` : `v1/photos/${params.id}`,
      {},
    );
    const run = async () => {
      const raw = await this.http.getJson<PexelsPhoto | PexelsVideo>(url, params.signal);
      return kind === "video" ? mapVideo(raw as PexelsVideo) : mapPhoto(raw as PexelsPhoto);
    };
    return this.guard(() => (this.cache ? this.cache.wrap(url, run) : run()));
  }

  /* --------------------------------------------------------------- activity */

  /** Record that an item was displayed/opened. */
  trackView(item: MediaItem, context?: string): void {
    this.emitter.emit({ type: "view", at: Date.now(), item, context });
  }

  /**
   * Resolve the best downloadable URL for an item and emit a `download` event.
   * Returns the URL; the host decides how to save it (anchor, RN FS, CLI write).
   */
  resolveDownload(item: MediaItem, quality?: string): string {
    const url =
      item.kind === "video"
        ? (item.videoFiles.find((f) => f.quality === quality) ?? item.videoFiles[0])?.link ??
          item.src.original
        : item.src.original;
    this.emitter.emit({ type: "download", at: Date.now(), item, url, quality });
    return url;
  }

  clearCache(): void {
    this.cache?.clear();
  }

  dispose(): void {
    this.emitter.clear();
    this.cache?.clear();
  }

  /* -------------------------------------------------------------- internals */

  private async request(
    url: string,
    kind: "photo" | "video",
    signal?: AbortSignal,
  ): Promise<Page<MediaItem>> {
    const run = async () => {
      const raw = await this.http.getJson<PexelsListResponse<PexelsPhoto | PexelsVideo>>(
        url,
        signal,
      );
      return kind === "video"
        ? mapPage(raw as PexelsListResponse<PexelsVideo>, mapVideo)
        : mapPage(raw as PexelsListResponse<PexelsPhoto>, mapPhoto);
    };
    return this.guard(() => (this.cache ? this.cache.wrap(url, run) : run()));
  }

  private async guard<T>(run: () => Promise<T>): Promise<T> {
    try {
      return await run();
    } catch (err) {
      const error = MediaError.from(err);
      if (error.code !== "aborted") {
        this.emitter.emit({
          type: "error",
          at: Date.now(),
          code: error.code,
          message: error.message,
        });
      }
      throw error;
    }
  }
}

/** Factory — the documented way to create a client. */
export function configureMedia(config: MediaConfig): MediaClient {
  return new MediaClient(config);
}

export type { Unsubscribe };
