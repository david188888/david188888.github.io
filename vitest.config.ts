import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  oxc: {
    jsx: {
      runtime: "automatic",
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx", "scripts/**/*.test.mjs"],
  },
  resolve: {
    alias: {
      // fileURLToPath decodes the URL; `.pathname` keeps non-ASCII directory
      // names percent-encoded, so `@/` imports failed under this repo's path.
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
