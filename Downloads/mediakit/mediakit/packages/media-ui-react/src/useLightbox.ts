import { useCallback, useEffect, useRef } from "react";
import { mergeProps } from "./utils";

export interface UseLightboxOptions<T> {
  items: T[];
  /** Index of the open item, or null when closed. Controlled by the consumer. */
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  /** Wrap around at the ends. Default true. */
  loop?: boolean;
  /** Fired whenever a new item becomes visible (open or navigate). */
  onItemView?: (item: T, index: number) => void;
}

export interface UseLightboxResult<T> {
  isOpen: boolean;
  item: T | null;
  index: number;
  hasPrev: boolean;
  hasNext: boolean;
  next: () => void;
  prev: () => void;
  getOverlayProps: <U extends Record<string, unknown>>(props?: U) => Record<string, unknown> & U;
  getDialogProps: <U extends Record<string, unknown>>(props?: U) => Record<string, unknown> & U;
  getCloseButtonProps: <U extends Record<string, unknown>>(
    props?: U,
  ) => Record<string, unknown> & U;
  getPrevButtonProps: <U extends Record<string, unknown>>(props?: U) => Record<string, unknown> & U;
  getNextButtonProps: <U extends Record<string, unknown>>(props?: U) => Record<string, unknown> & U;
}

/**
 * Headless lightbox: focus trap, focus restore, Escape/Arrow keys, scroll lock,
 * overlay click-to-close. Renders nothing — the consumer supplies all markup.
 */
export function useLightbox<T>(options: UseLightboxOptions<T>): UseLightboxResult<T> {
  const { items, index, onIndexChange, onClose, loop = true, onItemView } = options;
  const isOpen = index !== null && index >= 0 && index < items.length;
  const safeIndex = isOpen ? (index as number) : -1;
  const item = isOpen ? items[safeIndex] : null;

  const dialogRef = useRef<HTMLElement | null>(null);
  const lastFocused = useRef<Element | null>(null);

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

  // Report the visible item exactly once per (open, index) pair.
  const viewRef = useRef(onItemView);
  viewRef.current = onItemView;
  useEffect(() => {
    if (isOpen && item) viewRef.current?.(item, safeIndex);
  }, [isOpen, safeIndex, item]);

  // Keyboard: Escape closes, arrows navigate, Tab is trapped inside the dialog.
  useEffect(() => {
    if (!isOpen || typeof document === "undefined") return;
    lastFocused.current = document.activeElement;
    const node = dialogRef.current;
    node?.focus?.();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        next();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        prev();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), textarea, input, select, video[controls], [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === dialogRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      (lastFocused.current as HTMLElement | null)?.focus?.();
    };
  }, [isOpen, onClose, next, prev]);

  const getOverlayProps = useCallback(
    <U extends Record<string, unknown>>(props?: U) =>
      mergeProps(
        {
          "data-state": isOpen ? "open" : "closed",
          onClick: (event: { target: unknown; currentTarget: unknown }) => {
            if (event.target === event.currentTarget) onClose();
          },
        },
        props,
      ),
    [isOpen, onClose],
  );

  const getDialogProps = useCallback(
    <U extends Record<string, unknown>>(props?: U) =>
      mergeProps(
        {
          role: "dialog",
          "aria-modal": true,
          tabIndex: -1,
          ref: (node: HTMLElement | null) => {
            dialogRef.current = node;
          },
        },
        props,
      ),
    [],
  );

  const getCloseButtonProps = useCallback(
    <U extends Record<string, unknown>>(props?: U) =>
      mergeProps({ type: "button" as const, "aria-label": "Close", onClick: onClose }, props),
    [onClose],
  );

  const getPrevButtonProps = useCallback(
    <U extends Record<string, unknown>>(props?: U) =>
      mergeProps(
        {
          type: "button" as const,
          "aria-label": "Previous item",
          disabled: !hasPrev,
          onClick: prev,
        },
        props,
      ),
    [hasPrev, prev],
  );

  const getNextButtonProps = useCallback(
    <U extends Record<string, unknown>>(props?: U) =>
      mergeProps(
        { type: "button" as const, "aria-label": "Next item", disabled: !hasNext, onClick: next },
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
    getOverlayProps,
    getDialogProps,
    getCloseButtonProps,
    getPrevButtonProps,
    getNextButtonProps,
  };
}
