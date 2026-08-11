import { useCallback, useEffect, useRef, useState } from "react";
import { mergeProps } from "./utils";

export interface UseReelSwiperOptions<T> {
  items: T[];
  getId: (item: T) => string;
  /** Fired when a new slide becomes the active one. */
  onActiveChange?: (item: T, index: number) => void;
  /** Visibility ratio that makes a slide "active". Default 0.6. */
  threshold?: number;
  onLoadMore?: () => void;
  /** Prefetch when this many slides remain. Default 2. */
  loadMoreOffset?: number;
  initialIndex?: number;
}

export interface UseReelSwiperResult<T> {
  activeIndex: number;
  activeItem: T | null;
  isActive: (index: number) => boolean;
  scrollTo: (index: number) => void;
  getContainerProps: <U extends Record<string, unknown>>(props?: U) => Record<string, unknown> & U;
  getSlideProps: <U extends Record<string, unknown>>(
    arg: { item: T; index: number } & U,
  ) => Record<string, unknown>;
}

/**
 * Headless vertical reel: CSS scroll-snap container + IntersectionObserver
 * active-slide detection. The consumer owns every style except the two
 * scroll-snap declarations that are structurally required, which are exposed
 * as `style` defaults and can be overridden.
 */
export function useReelSwiper<T>(options: UseReelSwiperOptions<T>): UseReelSwiperResult<T> {
  const {
    items,
    getId,
    onActiveChange,
    threshold = 0.6,
    onLoadMore,
    loadMoreOffset = 2,
    initialIndex = 0,
  } = options;

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const containerRef = useRef<HTMLElement | null>(null);
  const slideRefs = useRef(new Map<number, Element>());
  const observerRef = useRef<IntersectionObserver | null>(null);

  const activeChangeRef = useRef(onActiveChange);
  activeChangeRef.current = onActiveChange;
  const loadMoreRef = useRef(onLoadMore);
  loadMoreRef.current = onLoadMore;

  // Re-create the observer when the container, threshold or slide count changes.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    observerRef.current?.disconnect();
    const observer = new IntersectionObserver(
      (records) => {
        const visible = records
          .filter((r) => r.isIntersecting && r.intersectionRatio >= threshold)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const index = Number((visible.target as HTMLElement).dataset.index);
        if (!Number.isNaN(index)) setActiveIndex(index);
      },
      { root: containerRef.current, threshold: [threshold, 0.9] },
    );
    slideRefs.current.forEach((node) => observer.observe(node));
    observerRef.current = observer;
    return () => observer.disconnect();
  }, [threshold, items.length]);

  useEffect(() => {
    const item = items[activeIndex];
    if (item) activeChangeRef.current?.(item, activeIndex);
    if (items.length > 0 && activeIndex >= items.length - 1 - loadMoreOffset) {
      loadMoreRef.current?.();
    }
  }, [activeIndex, items, loadMoreOffset]);

  const scrollTo = useCallback((index: number) => {
    const node = slideRefs.current.get(index) as HTMLElement | undefined;
    node?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const registerSlide = useCallback((index: number, node: Element | null) => {
    const previous = slideRefs.current.get(index);
    if (previous && previous !== node) observerRef.current?.unobserve(previous);
    if (node) {
      slideRefs.current.set(index, node);
      observerRef.current?.observe(node);
    } else {
      slideRefs.current.delete(index);
    }
  }, []);

  const getContainerProps = useCallback(
    <U extends Record<string, unknown>>(props?: U) =>
      mergeProps(
        {
          ref: (node: HTMLElement | null) => {
            containerRef.current = node;
          },
          tabIndex: 0,
          role: "list",
          "aria-label": "Reels",
          style: { overflowY: "auto", scrollSnapType: "y mandatory" } as Record<string, string>,
          onKeyDown: (event: { key: string; preventDefault: () => void }) => {
            if (event.key === "ArrowDown" || event.key === "PageDown") {
              event.preventDefault();
              scrollTo(Math.min(activeIndex + 1, items.length - 1));
            }
            if (event.key === "ArrowUp" || event.key === "PageUp") {
              event.preventDefault();
              scrollTo(Math.max(activeIndex - 1, 0));
            }
          },
        },
        props,
      ),
    [activeIndex, items.length, scrollTo],
  );

  const getSlideProps = useCallback(
    <U extends Record<string, unknown>>({
      item,
      index,
      ...rest
    }: { item: T; index: number } & U) =>
      mergeProps(
        {
          role: "listitem",
          "data-index": index,
          "data-id": getId(item),
          "data-active": index === activeIndex,
          "aria-current": index === activeIndex,
          style: { scrollSnapAlign: "start", scrollSnapStop: "always" } as Record<string, string>,
          ref: (node: Element | null) => registerSlide(index, node),
        },
        rest as Record<string, unknown>,
      ),
    [activeIndex, getId, registerSlide],
  );

  return {
    activeIndex,
    activeItem: items[activeIndex] ?? null,
    isActive: (index: number) => index === activeIndex,
    scrollTo,
    getContainerProps,
    getSlideProps,
  };
}
