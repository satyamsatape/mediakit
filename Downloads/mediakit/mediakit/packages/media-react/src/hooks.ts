import { useCallback, useEffect, useRef, useState } from "react";
import {
  MediaError,
  type MediaItem,
  type MediaKind,
  type Page,
} from "@mediakit/media-core";
import { useMediaClient } from "./provider";

export interface AsyncState {
  /** True only for the first page. */
  loading: boolean;
  /** True while a subsequent page is being appended. */
  loadingMore: boolean;
  error: MediaError | null;
}

export interface MediaFeed extends AsyncState {
  items: MediaItem[];
  hasNextPage: boolean;
  totalResults: number;
  loadMore: () => void;
  refresh: () => void;
}

export interface UseMediaFeedOptions {
  /** Empty/undefined query switches the feed to curated/popular. */
  query?: string;
  kind?: MediaKind;
  perPage?: number;
  /** Skip fetching entirely (e.g. tab not visible). */
  enabled?: boolean;
}

/**
 * One paged feed = search when `query` is set, curated/popular otherwise.
 * Adapter only: page fetching, cancellation and de-dupe live in media-core.
 */
export function useMediaFeed(options: UseMediaFeedOptions = {}): MediaFeed {
  const { query = "", kind = "photo", perPage = 24, enabled = true } = options;
  const client = useMediaClient();

  const [items, setItems] = useState<MediaItem[]>([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ hasNextPage: false, totalResults: 0 });
  const [state, setState] = useState<AsyncState>({
    loading: false,
    loadingMore: false,
    error: null,
  });
  const [nonce, setNonce] = useState(0);

  const seen = useRef(new Set<string>());

  // Reset whenever the feed identity changes.
  useEffect(() => {
    seen.current = new Set();
    setItems([]);
    setPage(1);
    setMeta({ hasNextPage: false, totalResults: 0 });
  }, [query, kind, perPage, nonce]);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const isFirst = page === 1;
    setState({ loading: isFirst, loadingMore: !isFirst, error: null });

    const request: Promise<Page<MediaItem>> = query.trim()
      ? client.search({ query, kind, page, perPage, signal: controller.signal })
      : client.list({ kind, page, perPage, signal: controller.signal });

    request
      .then((result) => {
        setItems((prev) => {
          const fresh = result.items.filter((item) => !seen.current.has(item.id));
          fresh.forEach((item) => seen.current.add(item.id));
          return isFirst ? fresh : [...prev, ...fresh];
        });
        setMeta({ hasNextPage: result.hasNextPage, totalResults: result.totalResults });
        setState({ loading: false, loadingMore: false, error: null });
      })
      .catch((err: unknown) => {
        const error = MediaError.from(err);
        if (error.code === "aborted") return;
        setState({ loading: false, loadingMore: false, error });
      });

    return () => controller.abort();
  }, [client, query, kind, page, perPage, enabled, nonce]);

  const loadMore = useCallback(() => {
    if (state.loading || state.loadingMore || !meta.hasNextPage) return;
    setPage((p) => p + 1);
  }, [state.loading, state.loadingMore, meta.hasNextPage]);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);

  return { items, ...state, ...meta, loadMore, refresh };
}

export interface UseMediaItemResult extends Omit<AsyncState, "loadingMore"> {
  item: MediaItem | null;
}

/** Fetch a single item by id. */
export function useMediaItem(id: string | null, kind: MediaKind = "photo"): UseMediaItemResult {
  const client = useMediaClient();
  const [item, setItem] = useState<MediaItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<MediaError | null>(null);

  useEffect(() => {
    if (!id) {
      setItem(null);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    client
      .get({ id, kind, signal: controller.signal })
      .then((result) => {
        setItem(result);
        setLoading(false);
      })
      .catch((err: unknown) => {
        const mediaError = MediaError.from(err);
        if (mediaError.code === "aborted") return;
        setError(mediaError);
        setLoading(false);
      });
    return () => controller.abort();
  }, [client, id, kind]);

  return { item, loading, error };
}

/**
 * Activity helpers, bound to the client.
 * `download` triggers a browser download and emits the SDK event.
 */
export function useMediaActivity() {
  const client = useMediaClient();

  const view = useCallback(
    (item: MediaItem, context?: string) => client.trackView(item, context),
    [client],
  );

  const download = useCallback(
    (item: MediaItem, quality?: string) => {
      const url = client.resolveDownload(item, quality);
      if (typeof document !== "undefined") {
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.rel = "noopener";
        anchor.target = "_blank";
        anchor.download = `${item.kind}-${item.id}`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
      }
      return url;
    },
    [client],
  );

  return { view, download };
}
