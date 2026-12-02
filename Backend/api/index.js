// Vercel Function entry (plain JavaScript - do NOT convert this to TypeScript).
//
// Why: Vercel's Node File Trace fails to follow imports from .ts files that use
// type-only imports (`import type { X } from "..."`), which silently drops every
// dependency from the deployed lambda and crashes it at cold start with
// FUNCTION_INVOCATION_FAILED. Pointing the function at the self-contained ESM
// bundle produced by tsup (dist/index.js) sidesteps the tracer entirely:
// one file, zero runtime imports to miss.
//
// dist/ is regenerated on every Vercel build ("buildCommand": "npm run build"),
// and is gitignored, so it never needs to be committed.
import app from "../dist/index.js";

export default app;
