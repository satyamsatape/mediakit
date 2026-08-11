import { useCallback, useMemo } from "react";
import { mergeProps } from "./utils";

export interface UseGridOptions<T> {
  items: T[];
  getId: (item: T) => string;
  numColumns?: number;
  onLoadMore?: () => void;
  hasNextPage?: boolean;
  loading?: boolean;
  onSelect?: (item: T, index: number) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
}

/**
 * Headless grid for React Native. Produces the props a FlatList (or any list)
 * needs for infinite scroll; renders nothing and ships no StyleSheet.
 */
export function useGrid<T>(options: UseGridOptions<T>) {
  const {
    items,
    getId,
    numColumns = 2,
    onLoadMore,
    hasNextPage = false,
    loading = false,
    onSelect,
    onRefresh,
    refreshing = false,
  } = options;

  const canLoadMore = hasNextPage && !loading;

  const getListProps = useCallback(
    <U extends Record<string, unknown>>(props?: U) =>
      mergeProps(
        {
          data: items,
          numColumns,
          keyExtractor: (item: T) => getId(item),
          onEndReachedThreshold: 0.5,
          onEndReached: () => {
            if (canLoadMore) onLoadMore?.();
          },
          onRefresh,
          refreshing,
          accessibilityRole: "list" as const,
        },
        props,
      ),
    [items, numColumns, getId, canLoadMore, onLoadMore, onRefresh, refreshing],
  );

  const getItemProps = useCallback(
    <U extends Record<string, unknown>>({
      item,
      index,
      ...rest
    }: { item: T; index: number } & U) =>
      mergeProps(
        {
          accessibilityRole: "imagebutton" as const,
          accessible: true,
          onPress: () => onSelect?.(item, index),
        },
        rest as Record<string, unknown>,
      ),
    [onSelect],
  );

  const entries = useMemo(
    () => items.map((item, index) => ({ item, id: getId(item), index })),
    [items, getId],
  );

  return { entries, isEmpty: items.length === 0, canLoadMore, getListProps, getItemProps };
}
