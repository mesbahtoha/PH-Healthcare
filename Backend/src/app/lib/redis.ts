import { createClient, type RedisClientType } from "redis";
import config from "../config";

/**
 * Serverless-safe Redis client.
 *
 * In a long-lived process (src/server.ts) the connection is opened once at
 * boot. On Vercel serverless functions there is no boot step, so every
 * command transparently ensures the connection is open before executing
 * (lazy auto-connect). A single in-flight connect() promise is shared so
 * parallel requests never trigger concurrent connection attempts.
 *
 * Note: command methods are proxied through an async wrapper. The codebase
 * only uses plain commands (get/set/ttl/del) — multi()/duplicate() chains
 * are not supported by this wrapper.
 */
const createRedisClient = (): RedisClientType => {
	const client = createClient({
		username: config.redis_user,
		password: config.redis_password,
		socket: {
			host: config.redis_host,
			port: Number(config.redis_port),
			// Keep retrying with backoff (up to 10s) instead of dropping the
			// client into a dead end-state after transient network drops on
			// warm serverless instances.
			reconnectStrategy: (retries) => Math.min(retries * 500, 10_000),
		},
	});

	// Must be subscribed, otherwise node-redis emits an unhandled 'error'
	// event and can crash the lambda on connection issues.
	client.on("error", (err) => {
		console.error("Redis Client Error:", err.message);
	});

	let connecting: Promise<void> | null = null;

	const ensureConnected = async (): Promise<void> => {
		if (client.isReady) return;
		if (!connecting) {
			connecting = client
				.connect()
				.then(() => undefined)
				.finally(() => {
					connecting = null;
				});
		}
		await connecting;
	};

	return new Proxy(client, {
		get(target, prop, receiver) {
			const value = Reflect.get(target, prop, receiver);

			// Non-function properties (isReady, options, ...) pass through.
			if (typeof value !== "function") return value;

			// Idempotent connect: parallel callers share one attempt.
			if (prop === "connect") {
				return () => ensureConnected();
			}

			// Lifecycle / event registration methods pass through untouched.
			if (
				prop === "disconnect" ||
				prop === "quit" ||
				prop === "on" ||
				prop === "once" ||
				prop === "off"
			) {
				return (value as (...fnArgs: unknown[]) => unknown).bind(target);
			}

			// Every other method (commands): ensure connection, then execute.
			return async (...fnArgs: unknown[]) => {
				await ensureConnected();
				return (value as (...fnArgs: unknown[]) => unknown).apply(
					target,
					fnArgs,
				);
			};
		},
	}) as RedisClientType;
};

export const redisClient = createRedisClient();
