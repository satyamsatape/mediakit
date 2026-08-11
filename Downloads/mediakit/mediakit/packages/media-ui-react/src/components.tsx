import React from "react";
import { useGrid, type UseGridOptions, type UseGridResult } from "./useGrid";
import { useLightbox, type UseLightboxOptions, type UseLightboxResult } from "./useLightbox";
import {
  useReelSwiper,
  type UseReelSwiperOptions,
  type UseReelSwiperResult,
} from "./useReelSwiper";

/**
 * Render-prop wrappers. They render **no elements of their own** — they exist
 * so consumers who prefer components over hooks still get zero baked-in markup
 * or styles. Everything is produced by the children function.
 */

export type GridProps<T> = UseGridOptions<T> & {
  children: (grid: UseGridResult<T>) => React.ReactNode;
};

export function Grid<T>({ children, ...options }: GridProps<T>) {
  return <>{children(useGrid(options))}</>;
}

export type LightboxProps<T> = UseLightboxOptions<T> & {
  children: (lightbox: UseLightboxResult<T>) => React.ReactNode;
};

export function Lightbox<T>({ children, ...options }: LightboxProps<T>) {
  const lightbox = useLightbox(options);
  if (!lightbox.isOpen) return null;
  return <>{children(lightbox)}</>;
}

export type ReelSwiperProps<T> = UseReelSwiperOptions<T> & {
  children: (reel: UseReelSwiperResult<T>) => React.ReactNode;
};

export function ReelSwiper<T>({ children, ...options }: ReelSwiperProps<T>) {
  return <>{children(useReelSwiper(options))}</>;
}
