import { createClient } from "redis";
import config from "./env.js";

const CONNECT_TIMEOUT_MS = 10_000;

let client = null;
let connectPromise = null;

/**
 * Single Redis client for the whole process. It is created lazily so tests can
 * import modules without opening a socket, and connected once at startup.
 */
export function getRedis() {
  if (!client) {
    client = createClient({
      url: config.redisUrl,
      socket: {
        connectTimeout: 5000,
        reconnectStrategy: (retries) => Math.min(retries * 100, 3000),
      },
    });
    client.on("error", (err) => {
      console.error(`Redis error: ${err.message}`);
    });
  }
  return client;
}

export async function connectRedis() {
  const redis = getRedis();
  if (redis.isOpen) return redis;

  if (!connectPromise) {
    connectPromise = redis.connect().finally(() => {
      connectPromise = null;
    });
  }

  // Fail startup instead of hanging forever on a bad REDIS_URL. Once the
  // process is running, node-redis keeps reconnecting in the background.
  await Promise.race([
    connectPromise,
    new Promise((_, reject) => {
      const timer = setTimeout(
        () => reject(new Error("Redis connection timed out")),
        CONNECT_TIMEOUT_MS,
      );
      timer.unref?.();
    }),
  ]);
  await redis.ping();
  return redis;
}

export async function disconnectRedis() {
  if (client?.isOpen) {
    await client.quit();
  }
  client = null;
}

export default getRedis;
