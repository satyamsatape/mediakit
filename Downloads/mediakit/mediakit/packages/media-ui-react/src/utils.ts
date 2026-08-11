/**
 * Shared headless primitives for @mediakit/media-ui-react.
 *
 * This package knows nothing about Pexels, media-core, or the wrappers.
 * Everything arrives as props; everything leaves as callbacks.
 */

/** A prop-getter merges the consumer's props with the ones the hook needs. */
export type PropGetter<P extends Record<string, unknown>> = <U extends Record<string, unknown>>(
  userProps?: U,
) => P & U;

type AnyHandler = ((...args: never[]) => unknown) | undefined;

/**
 * Compose the consumer handler with ours: theirs runs first, and can cancel
 * ours by calling `preventDefault()` on the event.
 */
export function callAll<E extends { defaultPrevented?: boolean }>(
  userHandler: ((event: E) => void) | undefined,
  ownHandler: (event: E) => void,
) {
  return (event: E) => {
    userHandler?.(event);
    if (!event?.defaultPrevented) ownHandler(event);
  };
}

/** Shallow-merge props, composing on* handlers and concatenating className/style. */
export function mergeProps<A extends Record<string, unknown>, B extends Record<string, unknown>>(
  own: A,
  user?: B,
): A & B {
  if (!user) return own as A & B;
  const out: Record<string, unknown> = { ...own };
  for (const [key, value] of Object.entries(user)) {
    const ownValue = out[key];
    if (key.startsWith("on") && typeof ownValue === "function" && typeof value === "function") {
      const a = value as (e: never) => void;
      const b = ownValue as (e: never) => void;
      out[key] = callAll(a, b);
    } else if (key === "className" && typeof ownValue === "string" && typeof value === "string") {
      out[key] = `${ownValue} ${value}`.trim();
    } else if (key === "style" && ownValue && value) {
      out[key] = { ...(ownValue as object), ...(value as object) };
    } else {
      out[key] = value;
    }
  }
  return out as A & B;
}

export type { AnyHandler };
