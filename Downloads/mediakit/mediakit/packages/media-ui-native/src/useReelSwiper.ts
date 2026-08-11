import { useCallback, useEffect, useRef, useState } from "react";
import { mergeProps } from "./utils";

export interface UseReelSwiperOptions<T> {
  items: T[];
  getId: (item: T) => string;
  /** Slide height in px — usually the screen height minus insets. */
  itemHeight: number;
  onActiveChange?: (item: T, index: number) => void;
  onLoadMore?: () => void;
  loadMoreOffset?: number;
  /** Percent of a slide that must be visible to become active. Default 60. */
  viewabilityThreshold?: number;
  initialIndex?: number;
}

interface ViewToken {
  index: number | null;
  isViewable: boolean;
}

/**
 * Headless vertical reel for React Native: paging FlatList props plus
 * active-item detection through `viewabilityConfig`. `getItemLayout` is
 * provided so `scrollToIndex` works without measuring.
 */
export function useReelSwiper<T>(options: UseReelSwiperOptions<T>) {
  const {
    items,
    getId,
    itemHeight,
    onActiveChange,
    onLoadMore,
    loadMoreOffset = 2,
    viewabilityThreshold = 60,
    initialIndex = 0,
  } = options;

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const listRef = useRef<{ scrollToIndex?: (opts: { index: number; animated?: boolean }) => void }>(
    {},
  );

  const activeChangeRef = useRef(onActiveChange);
  activeChangeRef.current = onActiveChange;
  const loadMoreRef = useRef(onLoadMore);
  loadMoreRef.current = onLoadMore;

  useEffect(() => {
    const item = items[activeIndex];
    if (item) activeChangeRef.current?.(item, activeIndex);
    if (items.length > 0 && activeIndex >= items.length - 1 - loadMoreOffset) {
      loadMoreRef.current?.();
    }
  }, [activeIndex, items, loadMoreOffset]);

  // Must be stable for the lifetime of the FlatList (RN throws otherwise).
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: viewabilityThreshold,
    minimumViewTime: 80,
  }).current;

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    const first = viewableItems.find((token) => token.isViewable && token.index != null);
    if (first?.index != null) setActiveIndex(first.index);
  }).current;

  const scrollTo = useCallback((index: number) => {
    listRef.current?.scrollToIndex?.({ index, animated: true });
  }, []);

  const getListProps = useCallback(
    <U extends Record<string, unknown>>(props?: U) =>
      mergeProps(
        {
          ref: (node: never) => {
            listRef.current = node ?? {};
          },
          data: items,
          keyExtractor: (item: T) => getId(item),
          pagingEnabled: true,
          snapToInterval: itemHeight,
          snapToAlignment: "start" as const,
          decelerationRate: "fast" as const,
          showsVerticalScrollIndicator: false,
          initialScrollIndex: initialIndex,
          viewabilityConfig,
          onViewableItemsChanged,
          getItemLayout: (_: unknown, index: number) => ({
            length: itemHeight,
            offset: itemHeight * index,
            index,
          }),
          onEndReachedThreshold: 0.5,
          onEndReached: () => loadMoreRef.current?.(),
        },
        props,
      ),
    [items, getId, itemHeight, initialIndex, viewabilityConfig, onViewableItemsChanged],
  );

  const getSlideProps = useCallback(
    <U extends Record<string, unknown>>({
      item,
      index,
      ...rest
    }: { item: T; index: number } & U) =>
      mergeProps(
        {
          style: { height: itemHeight },
          accessibilityRole: "none" as const,
          accessibilityState: { selected: index === activeIndex },
          testID: `reel-slide-${getId(item)}`,
        },
        rest as Record<string, unknown>,
      ),
    [itemHeight, activeIndex, getId],
  );

  return {
    activeIndex,
    activeItem: items[activeIndex] ?? null,
    isActive: (index: number) => index === activeIndex,
    scrollTo,
    getListProps,
    getSlideProps,
  };
}
