import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import config from "../../config/env.js";

const ALGORITHM = "HS256";

function signToken({ payload, secret, subject, expiresInSeconds }) {
  return jwt.sign(payload, secret, {
    algorithm: ALGORITHM,
    subject: String(subject),
    jwtid: crypto.randomUUID(),
    issuer: config.jwtIssuer,
    audience: config.jwtAudience,
    expiresIn: Math.max(1, Math.floor(expiresInSeconds)),
  });
}

export function signAccessToken({ userId, sessionId }) {
  return signToken({
    payload: { sid: sessionId, type: "access" },
    secret: config.jwtAccessSecret,
    subject: userId,
    expiresInSeconds: config.jwtAccessTtlMs / 1000,
  });
}

/**
 * Refresh tokens keep the session's absolute expiry. A refresh never extends
 * the 7-day window, so every rotated token has the same `exp`.
 */
export function signRefreshToken({ userId, sessionId, expiresAt }) {
  const remainingMs = Number(expiresAt) - Date.now();
  return signToken({
    payload: { sid: sessionId, type: "refresh" },
    secret: config.jwtRefreshSecret,
    subject: userId,
    expiresInSeconds: remainingMs / 1000,
  });
}

function verifyToken(token, secret, expectedType) {
  const payload = jwt.verify(token, secret, {
    algorithms: [ALGORITHM],
    issuer: config.jwtIssuer,
    audience: config.jwtAudience,
  });

  if (
    typeof payload !== "object" ||
    payload === null ||
    payload.type !== expectedType ||
    !payload.sub ||
    !payload.sid
  ) {
    const err = new Error("Invalid token payload");
    err.name = "JsonWebTokenError";
    throw err;
  }

  return payload;
}

export function verifyAccessToken(token) {
  return verifyToken(token, config.jwtAccessSecret, "access");
}

export function verifyRefreshToken(token) {
  return verifyToken(token, config.jwtRefreshSecret, "refresh");
}

export function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function safeCompareHashes(left, right) {
  if (!left || !right) return false;

  const leftBuffer = Buffer.from(left, "hex");
  const rightBuffer = Buffer.from(right, "hex");
  if (leftBuffer.length === 0 || leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

export default {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
  safeCompareHashes,
};
