import crypto from "node:crypto";
import config from "../../config/env.js";
import { getRedis } from "../../config/redis.js";
import { hashToken } from "./tokens.js";

const SESSION_PREFIX = "applied:auth:sess:";
const USER_SESSIONS_PREFIX = "applied:auth:user:";

const ROTATE_REFRESH_SCRIPT = `
local key = KEYS[1]
local presented = ARGV[1]
local now = tonumber(ARGV[2])
local grace = tonumber(ARGV[3])
local newHash = ARGV[4]

local current = redis.call('HGET', key, 'refreshHash')
if not current then
  return -1
end

local prev = redis.call('HGET', key, 'prevRefreshHash')
local rotatedAt = tonumber(redis.call('HGET', key, 'rotatedAt') or '0')

if current == presented then
  redis.call('HSET', key, 'prevRefreshHash', current, 'refreshHash', newHash, 'rotatedAt', now)
  return 1
end

if prev and prev ~= '' and prev == presented and (now - rotatedAt) <= grace then
  redis.call('HSET', key, 'prevRefreshHash', current, 'refreshHash', newHash, 'rotatedAt', now)
  return 1
end

return 0
`;

function readyRedis() {
  const redis = getRedis();
  if (!redis.isReady) {
    const err = new Error("Redis is not ready");
    err.status = 503;
    throw err;
  }
  return redis;
}

function sessionKey(sessionId) {
  return `${SESSION_PREFIX}${sessionId}`;
}

function userSessionsKey(userId) {
  return `${USER_SESSIONS_PREFIX}${userId}:sessions`;
}

export function newSessionId() {
  return crypto.randomBytes(32).toString("base64url");
}

export function newSessionExpiry() {
  return Date.now() + config.refreshTokenTtlMs;
}

export async function saveSession({
  sessionId,
  userId,
  refreshToken,
  expiresAt,
  userAgent,
  ip,
}) {
  const redis = readyRedis();
  const key = sessionKey(sessionId);
  const indexKey = userSessionsKey(userId);
  const expiresAtSeconds = Math.ceil(expiresAt / 1000);

  await redis
    .multi()
    .hSet(key, {
      userId: String(userId),
      refreshHash: hashToken(refreshToken),
      createdAt: String(Date.now()),
      expiresAt: String(expiresAt),
      userAgent: String(userAgent || "").slice(0, 300),
      ip: String(ip || "").slice(0, 64),
    })
    .expireAt(key, expiresAtSeconds)
    .sAdd(indexKey, sessionId)
    .expireAt(indexKey, expiresAtSeconds)
    .exec();

  return { sessionId, expiresAt };
}

export async function getSession(sessionId) {
  if (!sessionId) return null;

  const redis = readyRedis();
  const data = await redis.hGetAll(sessionKey(sessionId));
  if (!data?.userId) return null;

  const expiresAt = Number(data.expiresAt || 0);
  if (expiresAt && expiresAt <= Date.now()) {
    await revokeSession(sessionId, data.userId);
    return null;
  }

  return {
    sessionId,
    userId: String(data.userId),
    refreshHash: data.refreshHash || "",
    prevRefreshHash: data.prevRefreshHash || "",
    rotatedAt: Number(data.rotatedAt || 0),
    createdAt: Number(data.createdAt || 0),
    expiresAt,
    userAgent: data.userAgent || "",
    ip: data.ip || "",
  };
}

/**
 * Atomically compares the presented refresh hash and stores the new one.
 * Returns:
 *   1  rotated
 *   0  hash mismatch (possible token reuse)
 *  -1  session no longer exists
 */
export async function rotateRefreshToken({
  sessionId,
  presentedHash,
  newRefreshHash,
  graceMs = 60_000,
}) {
  const redis = readyRedis();
  const result = await redis.eval(ROTATE_REFRESH_SCRIPT, {
    keys: [sessionKey(sessionId)],
    arguments: [
      presentedHash,
      String(Date.now()),
      String(graceMs),
      newRefreshHash,
    ],
  });

  return Number(result);
}

export async function revokeSession(sessionId, userId) {
  if (!sessionId) return;

  const redis = readyRedis();
  let ownerId = userId;

  if (!ownerId) {
    ownerId = await redis.hGet(sessionKey(sessionId), "userId");
  }

  const pipeline = redis.multi().del(sessionKey(sessionId));
  if (ownerId) {
    pipeline.sRem(userSessionsKey(ownerId), sessionId);
  }
  await pipeline.exec();
}

export async function revokeAllSessions(userId) {
  if (!userId) return 0;

  const redis = readyRedis();
  const indexKey = userSessionsKey(userId);
  const sessionIds = await redis.sMembers(indexKey);

  if (sessionIds.length > 0) {
    await redis.del(sessionIds.map(sessionKey));
  }
  await redis.del(indexKey);

  return sessionIds.length;
}

export default {
  newSessionId,
  newSessionExpiry,
  saveSession,
  getSession,
  rotateRefreshToken,
  revokeSession,
  revokeAllSessions,
};
