/**
 * Shared prop-merging for @mediakit/media-ui-native.
 * RN has no className; style merges into an array so consumers keep control.
 */
export function mergeProps<A extends Record<string, unknown>, B extends Record<string, unknown>>(
  own: A,
  user?: B,
): A & B {
  if (!user) return own as A & B;
  const out: Record<string, unknown> = { ...own };
  for (const [key, value] of Object.entries(user)) {
    const ownValue = out[key];
    if (key.startsWith("on") && typeof ownValue === "function" && typeof value === "function") {
      const a = value as (...args: unknown[]) => void;
      const b = ownValue as (...args: unknown[]) => void;
      out[key] = (...args: unknown[]) => {
        a(...args);
        b(...args);
      };
    } else if (key === "style" && ownValue && value) {
      out[key] = [ownValue, value].flat();
    } else {
      out[key] = value;
    }
  }
  return out as A & B;
}
