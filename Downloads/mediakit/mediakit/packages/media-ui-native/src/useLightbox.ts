import { useCallback, useEffect, useRef } from "react";
import { mergeProps } from "./utils";

export interface UseLightboxOptions<T> {
  items: T[];
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  loop?: boolean;
  onItemView?: (item: T, index: number) => void;
}

/**
 * Headless lightbox for React Native. Provides Modal props, swipe/tap
 * navigation callbacks and hardware back handling via `onRequestClose`.
 * No <Modal> is rendered here — the consumer renders it with these props.
 */
export function useLightbox<T>(options: UseLightboxOptions<T>) {
  const { items, index, onIndexChange, onClose, loop = true, onItemView } = options;
  const isOpen = index !== null && index >= 0 && index < items.length;
  const safeIndex = isOpen ? (index as number) : -1;
  const item = isOpen ? items[safeIndex] : null;

  const hasPrev = loop ? items.length > 1 : safeIndex > 0;
  const hasNext = loop ? items.length > 1 : safeIndex < items.length - 1;

  const go = useCallback(
    (delta: number) => {
      if (!isOpen || items.length === 0) return;
      let target = safeIndex + delta;
      if (target < 0) target = loop ? items.length - 1 : 0;
      if (target > items.length - 1) target = loop ? 0 : items.length - 1;
      if (target !== safeIndex) onIndexChange(target);
    },
    [isOpen, items.length, safeIndex, loop, onIndexChange],
  );

  const next = useCallback(() => go(1), [go]);
  const prev = useCallback(() => go(-1), [go]);

  const viewRef = useRef(onItemView);
  viewRef.current = onItemView;
  useEffect(() => {
    if (isOpen && item) viewRef.current?.(item, safeIndex);
  }, [isOpen, safeIndex, item]);

  const getModalProps = useCallback(
    <U extends Record<string, unknown>>(props?: U) =>
      mergeProps(
        {
          visible: isOpen,
          transparent: true,
          animationType: "fade" as const,
          onRequestClose: onClose,
          accessibilityViewIsModal: true,
        },
        props,
      ),
    [isOpen, onClose],
  );

  const getBackdropProps = useCallback(
    <U extends Record<string, unknown>>(props?: U) =>
      mergeProps({ accessibilityLabel: "Close", onPress: onClose }, props),
    [onClose],
  );

  const getCloseButtonProps = useCallback(
    <U extends Record<string, unknown>>(props?: U) =>
      mergeProps(
        { accessibilityRole: "button" as const, accessibilityLabel: "Close", onPress: onClose },
        props,
      ),
    [onClose],
  );

  const getPrevButtonProps = useCallback(
    <U extends Record<string, unknown>>(props?: U) =>
      mergeProps(
        {
          accessibilityRole: "button" as const,
          accessibilityLabel: "Previous item",
          disabled: !hasPrev,
          onPress: prev,
        },
        props,
      ),
    [hasPrev, prev],
  );

  const getNextButtonProps = useCallback(
    <U extends Record<string, unknown>>(props?: U) =>
      mergeProps(
        {
          accessibilityRole: "button" as const,
          accessibilityLabel: "Next item",
          disabled: !hasNext,
          onPress: next,
        },
        props,
      ),
    [hasNext, next],
  );

  return {
    isOpen,
    item,
    index: safeIndex,
    hasPrev,
    hasNext,
    next,
    prev,
    getModalProps,
    getBackdropProps,
    getCloseButtonProps,
    getPrevButtonProps,
    getNextButtonProps,
  };
}
