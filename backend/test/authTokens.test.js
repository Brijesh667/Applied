import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";

process.env.NODE_ENV = "test";
process.env.MONGO_URI = "mongodb://127.0.0.1:27017/applied-test";
process.env.REDIS_URL = "redis://127.0.0.1:6379";
process.env.CLIENT_URL = "http://localhost:5173";
process.env.CLOUDINARY_CLOUD_NAME = "test";
process.env.CLOUDINARY_API_KEY = "test";
process.env.CLOUDINARY_API_SECRET = "test";
process.env.JWT_ACCESS_SECRET = "a".repeat(48);
process.env.JWT_REFRESH_SECRET = "b".repeat(48);
process.env.JWT_ACCESS_TTL_MINUTES = "15";
process.env.REFRESH_TOKEN_TTL_DAYS = "7";

const {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
  safeCompareHashes,
} = await import("../src/services/auth/tokens.js");

const USER_ID = "507f1f77bcf86cd799439011";
const SESSION_ID = "session-abc";

test("auth tokens: access token round-trips with the expected claims", () => {
  const token = signAccessToken({ userId: USER_ID, sessionId: SESSION_ID });
  const payload = verifyAccessToken(token);

  assert.equal(payload.sub, USER_ID);
  assert.equal(payload.sid, SESSION_ID);
  assert.equal(payload.type, "access");
  assert.equal(payload.iss, "applied-api");
  assert.equal(payload.aud, "applied-web");
  assert.ok(payload.jti);
  assert.ok(payload.exp > payload.iat);
});

test("auth tokens: access and refresh tokens cannot be swapped", () => {
  const access = signAccessToken({ userId: USER_ID, sessionId: SESSION_ID });
  const refresh = signRefreshToken({
    userId: USER_ID,
    sessionId: SESSION_ID,
    expiresAt: Date.now() + 60_000,
  });

  assert.throws(() => verifyRefreshToken(access));
  assert.throws(() => verifyAccessToken(refresh));
});

test("auth tokens: tampered tokens are rejected", () => {
  const token = signAccessToken({ userId: USER_ID, sessionId: SESSION_ID });
  const tampered = `${token.slice(0, -2)}xx`;

  assert.throws(() => verifyAccessToken(tampered));
});

test("auth tokens: expired access tokens raise TokenExpiredError", () => {
  const expired = jwt.sign(
    { sid: SESSION_ID, type: "access" },
    process.env.JWT_ACCESS_SECRET,
    {
      algorithm: "HS256",
      subject: USER_ID,
      issuer: "applied-api",
      audience: "applied-web",
      expiresIn: -1,
    },
  );

  assert.throws(
    () => verifyAccessToken(expired),
    (err) => err?.name === "TokenExpiredError",
  );
});

test("auth tokens: refresh expiry is capped at the session's absolute expiry", () => {
  const expiresAt = Date.now() + 5 * 60 * 1000;
  const token = signRefreshToken({
    userId: USER_ID,
    sessionId: SESSION_ID,
    expiresAt,
  });
  const decoded = jwt.decode(token);

  assert.ok(decoded.exp * 1000 <= expiresAt + 2000);
  assert.ok(decoded.exp * 1000 >= expiresAt - 2000);
  assert.equal(verifyRefreshToken(token).sid, SESSION_ID);
});

test("auth tokens: hashes are deterministic and compared in constant time", () => {
  const first = hashToken("refresh-token");
  const second = hashToken("refresh-token");
  const other = hashToken("another-token");

  assert.equal(first, second);
  assert.equal(safeCompareHashes(first, second), true);
  assert.equal(safeCompareHashes(first, other), false);
  assert.equal(safeCompareHashes("", first), false);
});
