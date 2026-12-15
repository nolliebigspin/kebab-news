import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// @kebab/env loads the repo-root .env on import, so tests get a populated
// process.env via the import chain. Env placeholders for vars we don't
// actually exercise live in tests/db/setup.ts (re-applied per vitest worker).

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      // Resolve the test mock and the worker import to the same Bun workspace dependency.
      "rss-parser": createRequire(r("./apps/worker/package.json")).resolve("rss-parser"),
      "@kebab/env": r("./packages/env/src/index.ts"),
      "@kebab/db": r("./packages/db/src/index.ts"),
      // Subpath exports first: the bare "@kebab/core" key would otherwise
      // prefix-match and resolve "@kebab/core/lean" to "index.ts/lean".
      "@kebab/core/site": r("./packages/core/src/site.ts"),
      "@kebab/core/lean": r("./packages/core/src/lean.ts"),
      "@kebab/core/text-anchor": r("./packages/core/src/text-anchor.ts"),
      "@kebab/core/schedule": r("./packages/core/src/schedule.ts"),
      "@kebab/core": r("./packages/core/src/index.ts"),
      "@kebab/auth": r("./packages/auth/src/index.ts"),
      "@": r("./apps/web"),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    setupFiles: ["./tests/db/setup.ts"],
    // All DB-touching test files share a real dev DB. Running in parallel
    // causes one file's cleanup to wipe another file's fixtures mid-test.
    // Serialize file execution to avoid this.
    fileParallelism: false,
  },
});
