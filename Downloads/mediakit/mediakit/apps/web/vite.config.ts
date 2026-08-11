import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

/** Workspace packages are consumed as TypeScript source, so no build step is needed. */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@mediakit/media-core": fileURLToPath(new URL("../../packages/media-core/src", import.meta.url)),
      "@mediakit/media-react": fileURLToPath(new URL("../../packages/media-react/src", import.meta.url)),
      "@mediakit/media-ui-react": fileURLToPath(new URL("../../packages/media-ui-react/src", import.meta.url)),
    },
  },
  server: { port: 5173 },
});
