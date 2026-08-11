/**
 * The core is shipped as TypeScript source, so tests load it through the
 * TypeScript type-stripping available in Node >= 22.6 (`--experimental-strip-types`
 * is implied for .ts imports in Node >= 23). Run:
 *   node --test packages/media-core/test/*.test.mjs
 */
export * from "../src/index.ts";
