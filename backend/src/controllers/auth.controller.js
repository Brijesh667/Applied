import bcrypt from "bcrypt";
import User from "../models/User.js";
import { getRedis } from "../config/redis.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from "../services/auth/tokens.js";
import {
  getSession,
  newSessionExpiry,
  newSessionId,
  revokeAllSessions,
  revokeSession,
  rotateRefreshToken,
  saveSession,
} from "../services/auth/sessions.js";
import {
  clearAuthCookies,
  readAccessToken,
  readRefreshToken,
  setAuthCookies,
} from "../services/auth/cookies.js";
import { clearAssistantMemory } from "../services/assistant/memory.js";

const DUMMY_HASH = bcrypt.hashSync("dummy-password", 12);
const REFRESH_GRACE_MS = 60_000;

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
  };
}

function resolveSessionIdFromCookies(req) {
  const accessToken = readAccessToken(req);
  if (accessToken) {
    try {
      return verifyAccessToken(accessToken).sid;
    } catch {
      // The access token may be expired; fall through to the refresh token.
    }
  }

  const refreshToken = readRefreshToken(req);
  if (refreshToken) {
    try {
      return verifyRefreshToken(refreshToken).sid;
    } catch {
      // Ignore invalid or expired refresh tokens.
    }
  }

  return null;
}

async function revokeExistingSession(req) {
  const sessionId = resolveSessionIdFromCookies(req);
  if (!sessionId) return;

  await revokeSession(sessionId).catch(() => {});
  await clearAssistantMemory(getRedis(), sessionId).catch(() => {});
}

async function startSession(req, res, user) {
  const sessionId = newSessionId();
  const expiresAt = newSessionExpiry();
  const refreshToken = signRefreshToken({
    userId: user._id,
    sessionId,
    expiresAt,
  });

  await saveSession({
    sessionId,
    userId: user._id,
    refreshToken,
    expiresAt,
    userAgent: req.get("user-agent"),
    ip: req.ip,
  });

  const accessToken = signAccessToken({
    userId: user._id,
    sessionId,
  });

  setAuthCookies(res, { accessToken, refreshToken, expiresAt });
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(409).json({ message: "Email already registered" });
  }

  const saltRounds = 12;
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  let user;
  try {
    user = await User.create({
      name,
      email,
      password: hashedPassword,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email already registered" });
    }
    throw error;
  }

  await revokeExistingSession(req);
  await startSession(req, res, user);

  return res.status(201).json({ user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  const hashToCompare = user ? user.password : DUMMY_HASH;
  const isMatch = await bcrypt.compare(password, hashToCompare);

  if (!user || !isMatch) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  await revokeExistingSession(req);
  await startSession(req, res, user);

  return res.status(200).json({ user: publicUser(user) });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = readRefreshToken(req);
  if (!token) {
    return res
      .status(401)
      .json({ message: "Not authenticated", code: "REFRESH_REQUIRED" });
  }

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    clearAuthCookies(res);
    return res
      .status(401)
      .json({ message: "Not authenticated", code: "INVALID_REFRESH_TOKEN" });
  }

  let session;
  try {
    session = await getSession(payload.sid);
  } catch (err) {
    console.error(`Session lookup failed: ${err.message}`);
    return res
      .status(503)
      .json({ message: "Authentication is temporarily unavailable" });
  }

  if (!session || session.userId !== String(payload.sub)) {
    clearAuthCookies(res);
    return res
      .status(401)
      .json({ message: "Not authenticated", code: "SESSION_REVOKED" });
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    await revokeSession(payload.sid, payload.sub).catch(() => {});
    clearAuthCookies(res);
    return res
      .status(401)
      .json({ message: "Not authenticated", code: "SESSION_REVOKED" });
  }

  const expiresAt = session.expiresAt;
  const refreshToken = signRefreshToken({
    userId: payload.sub,
    sessionId: payload.sid,
    expiresAt,
  });

  const rotation = await rotateRefreshToken({
    sessionId: payload.sid,
    presentedHash: hashToken(token),
    newRefreshHash: hashToken(refreshToken),
    graceMs: REFRESH_GRACE_MS,
  });

  if (rotation === 0) {
    // A validly signed token did not match the stored hash: treat it as reuse
    // and kill the session rather than letting a stolen token keep working.
    await revokeSession(payload.sid, payload.sub).catch(() => {});
    clearAuthCookies(res);
    return res
      .status(401)
      .json({ message: "Not authenticated", code: "REFRESH_TOKEN_REUSED" });
  }

  if (rotation !== 1) {
    clearAuthCookies(res);
    return res
      .status(401)
      .json({ message: "Not authenticated", code: "SESSION_REVOKED" });
  }

  const accessToken = signAccessToken({
    userId: payload.sub,
    sessionId: payload.sid,
  });

  setAuthCookies(res, { accessToken, refreshToken, expiresAt });

  return res.status(200).json({ ok: true });
});

export const logout = asyncHandler(async (req, res) => {
  const sessionId = resolveSessionIdFromCookies(req);

  if (sessionId) {
    await revokeSession(sessionId).catch((err) => {
      // Logout must clear local cookies even if Redis is temporarily down.
      console.error(`Failed to revoke session: ${err.message}`);
    });
    await clearAssistantMemory(getRedis(), sessionId).catch(() => {});
  }

  clearAuthCookies(res);
  return res.status(200).json({ message: "Logged out" });
});

export const logoutAll = asyncHandler(async (req, res) => {
  const count = await revokeAllSessions(req.auth.userId);

  clearAuthCookies(res);
  return res
    .status(200)
    .json({ message: "Logged out of all devices", sessionsRevoked: count });
});

export const me = asyncHandler(async (req, res) => {
  return res.status(200).json({ user: publicUser(req.user) });
});

export default {
  register,
  login,
  refresh,
  logout,
  logoutAll,
  me,
};
