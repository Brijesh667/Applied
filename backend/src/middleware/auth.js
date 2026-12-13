import User from "../models/User.js";
import { getSession, revokeSession } from "../services/auth/sessions.js";
import { verifyAccessToken } from "../services/auth/tokens.js";
import {
  clearAuthCookies,
  readAccessToken,
} from "../services/auth/cookies.js";

export const isAuthenticated = async (req, res, next) => {
  const token = readAccessToken(req);
  if (!token) {
    return res
      .status(401)
      .json({ message: "Not authenticated", code: "AUTH_REQUIRED" });
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (err) {
    if (err?.name === "TokenExpiredError") {
      return res
        .status(401)
        .json({ message: "Not authenticated", code: "ACCESS_TOKEN_EXPIRED" });
    }

    clearAuthCookies(res);
    return res
      .status(401)
      .json({ message: "Not authenticated", code: "INVALID_ACCESS_TOKEN" });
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

  try {
    const user = await User.findById(payload.sub);
    if (!user) {
      await revokeSession(payload.sid, payload.sub).catch(() => {});
      clearAuthCookies(res);
      return res
        .status(401)
        .json({ message: "Not authenticated", code: "SESSION_REVOKED" });
    }

    req.user = user;
    req.auth = {
      userId: String(user._id),
      sessionId: payload.sid,
      jti: payload.jti || "",
    };
    return next();
  } catch (err) {
    return next(err);
  }
};

export default isAuthenticated;
