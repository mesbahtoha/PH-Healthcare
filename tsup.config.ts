import { defineConfig } from "tsup";

export default defineConfig({
    entry: ["src/server.ts", "src/index.ts"],

    format: ["esm"], // ESM only — the require() banner shim needs import.meta

    target: "esnext",

    outDir: "dist",

    clean: true,

    bundle: true,

    splitting: false,

    sourcemap: true,

    // Add this banner to shim require() for CJS dependencies

    banner: {
        js: `

   import { createRequire } from 'module';

   const require = createRequire(import.meta.url);

  `,
    },
});