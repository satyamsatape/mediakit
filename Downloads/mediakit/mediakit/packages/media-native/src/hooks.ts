import { useCallback, useEffect, useRef, useState } from "react";
import { Linking } from "react-native";
import { MediaError, type MediaItem, type MediaKind, type Page } from "@mediakit/media-core";
import { useMediaClient } from "./provider";

export interface AsyncState {
  loading: boolean;
  loadingMore: boolean;
  error: MediaError | null;
}

export interface MediaFeed extends AsyncState {
  items: MediaItem[];
  hasNextPage: boolean;
  totalResults: number;
  loadMore: () => void;
  refresh: () => void;
  /** Convenience for <FlatList refreshing> */
  refreshing: boolean;
}

export interface UseMediaFeedOptions {
  query?: string;
  kind?: MediaKind;
  perPage?: number;
  enabled?: boolean;
}

/** Same contract as media-react's useMediaFeed, RN-friendly extras only. */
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

  return { items, ...state, ...meta, loadMore, refresh, refreshing: state.loading };
}

export function useMediaItem(id: string | null, kind: MediaKind = "photo") {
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
 * Native activity helpers. `download` resolves the URL through the core (which
 * emits the event) and hands it to the OS; swap `Linking` for expo-file-system
 * or react-native-fs if you need a real file download.
 */
export function useMediaActivity() {
  const client = useMediaClient();

  const view = useCallback(
    (item: MediaItem, context?: string) => client.trackView(item, context),
    [client],
  );

  const download = useCallback(
    async (item: MediaItem, quality?: string) => {
      const url = client.resolveDownload(item, quality);
      const supported = await Linking.canOpenURL(url).catch(() => false);
      if (supported) await Linking.openURL(url);
      return url;
    },
    [client],
  );

  return { view, download };
}
