/**
 * Framework-agnostic domain types for the media SDK.
 * No React / DOM / React Native types are allowed in this package.
 */

export type MediaKind = "photo" | "video";

export interface MediaSource {
  /** Best-effort "original / largest" URL. */
  original: string;
  large: string;
  medium: string;
  small: string;
  /** Poster/preview image, always an image URL even for videos. */
  thumbnail: string;
}

export interface VideoFile {
  id: string;
  quality: "hd" | "sd" | "hls" | string;
  fileType: string;
  width: number | null;
  height: number | null;
  link: string;
}

export interface MediaItem {
  id: string;
  kind: MediaKind;
  width: number;
  height: number;
  /** Aspect ratio (width / height); handy for masonry layouts. */
  aspectRatio: number;
  alt: string;
  avgColor: string | null;
  duration: number | null;
  author: { name: string; url: string | null };
  pageUrl: string;
  src: MediaSource;
  /** Only present for kind === "video". */
  videoFiles: VideoFile[];
}

export interface Page<T> {
  items: T[];
  page: number;
  perPage: number;
  totalResults: number;
  hasNextPage: boolean;
  nextPage: number | null;
}

export interface SearchParams {
  query: string;
  kind?: MediaKind;
  page?: number;
  perPage?: number;
  orientation?: "landscape" | "portrait" | "square";
  size?: "large" | "medium" | "small";
  locale?: string;
  signal?: AbortSignal;
}

export interface ListParams {
  kind?: MediaKind;
  page?: number;
  perPage?: number;
  signal?: AbortSignal;
}

export interface GetParams {
  id: string;
  kind?: MediaKind;
  signal?: AbortSignal;
}

export type MediaErrorCode =
  | "unauthorized"
  | "rate_limited"
  | "not_found"
  | "network"
  | "aborted"
  | "bad_request"
  | "unknown";

export class MediaError extends Error {
  readonly code: MediaErrorCode;
  readonly status: number | null;
  readonly cause?: unknown;

  constructor(
    code: MediaErrorCode,
    message: string,
    options: { status?: number | null; cause?: unknown } = {},
  ) {
    super(message);
    this.name = "MediaError";
    this.code = code;
    this.status = options.status ?? null;
    this.cause = options.cause;
  }

  static from(err: unknown): MediaError {
    if (err instanceof MediaError) return err;
    if (err instanceof Error && err.name === "AbortError") {
      return new MediaError("aborted", "Request aborted", { cause: err });
    }
    return new MediaError("network", (err as Error)?.message ?? "Network error", {
      cause: err,
    });
  }
}
