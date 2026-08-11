import { useCallback, useEffect, useMemo, useRef } from "react";
import { mergeProps } from "./utils";

export interface UseGridOptions<T> {
  items: T[];
  getId: (item: T) => string;
  /** Called when the sentinel enters the viewport, or the button is clicked. */
  onLoadMore?: () => void;
  hasNextPage?: boolean;
  loading?: boolean;
  /** Root margin for the IntersectionObserver sentinel. Default "600px". */
  rootMargin?: string;
  onSelect?: (item: T, index: number) => void;
  /** Announced to screen readers via the grid's aria-label. */
  label?: string;
}

export interface UseGridResult<T> {
  entries: Array<{ item: T; id: string; index: number }>;
  isEmpty: boolean;
  getGridProps: <U extends Record<string, unknown>>(props?: U) => Record<string, unknown> & U;
  getItemProps: <U extends Record<string, unknown>>(
    arg: { item: T; index: number } & U,
  ) => Record<string, unknown>;
  /** Attach to an element rendered after the last item. */
  getSentinelProps: <U extends Record<string, unknown>>(props?: U) => Record<string, unknown> & U;
  getLoadMoreProps: <U extends Record<string, unknown>>(props?: U) => Record<string, unknown> & U;
}

/**
 * Headless grid: keyboard-activatable cells, an IntersectionObserver sentinel
 * for infinite scroll, and a manual load-more button as the accessible fallback.
 * Ships no markup and no styles.
 */
export function useGrid<T>(options: UseGridOptions<T>): UseGridResult<T> {
  const {
    items,
    getId,
    onLoadMore,
    hasNextPage = false,
    loading = false,
    rootMargin = "600px",
    onSelect,
    label = "Media results",
  } = options;

  const sentinelRef = useRef<Element | null>(null);
  const loadMoreRef = useRef(onLoadMore);
  loadMoreRef.current = onLoadMore;

  const canLoadMore = hasNextPage && !loading;

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !canLoadMore || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (records) => {
        if (records.some((r) => r.isIntersecting)) loadMoreRef.current?.();
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [canLoadMore, rootMargin, items.length]);

  const entries = useMemo(
    () => items.map((item, index) => ({ item, id: getId(item), index })),
    [items, getId],
  );

  const getGridProps = useCallback(
    <U extends Record<string, unknown>>(props?: U) =>
      mergeProps({ role: "grid", "aria-label": label, "aria-busy": loading }, props),
    [label, loading],
  );

  const getItemProps = useCallback(
    <U extends Record<string, unknown>>({
      item,
      index,
      ...rest
    }: { item: T; index: number } & U) =>
      mergeProps(
        {
          role: "gridcell",
          tabIndex: 0,
          "data-index": index,
          "data-id": getId(item),
          onClick: () => onSelect?.(item, index),
          onKeyDown: (event: { key: string; preventDefault: () => void }) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onSelect?.(item, index);
            }
          },
        },
        rest as Record<string, unknown>,
      ),
    [getId, onSelect],
  );

  const getSentinelProps = useCallback(
    <U extends Record<string, unknown>>(props?: U) =>
      mergeProps(
        {
          ref: (node: Element | null) => {
            sentinelRef.current = node;
          },
          "aria-hidden": true,
          "data-sentinel": true,
        },
        props,
      ),
    [],
  );

  const getLoadMoreProps = useCallback(
    <U extends Record<string, unknown>>(props?: U) =>
      mergeProps(
        {
          type: "button" as const,
          disabled: !canLoadMore,
          "aria-disabled": !canLoadMore,
          onClick: () => canLoadMore && loadMoreRef.current?.(),
        },
        props,
      ),
    [canLoadMore],
  );

  return {
    entries,
    isEmpty: items.length === 0,
    getGridProps,
    getItemProps,
    getSentinelProps,
    getLoadMoreProps,
  };
}
