/**
 * Vercel serverless entry point.
 *
 * Vercel's Node.js runtime (@vercel/node) detects the exported Express app
 * and automatically wraps it in a serverless handler — no app.listen() here.
 *
 * Everything that requires a long-lived process (seeding, node-cron,
 * explicit Redis/SMTP warm-up checks) lives in src/server.ts and only runs
 * in local/traditional-node environments (`bun run dev` / `node dist/server.js`).
 */
import app from "../src/app";

export default app;
