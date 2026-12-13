import config from "../../config/env.js";

export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";
export const REFRESH_COOKIE_PATH = "/api/auth";
const LEGACY_SESSION_COOKIE = "sid";

function cookieOptions(path) {
  return {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: config.cookieSameSite,
    path,
  };
}

export function setAccessCookie(res, token) {
  res.cookie(ACCESS_COOKIE, token, {
    ...cookieOptions("/"),
    maxAge: config.jwtAccessTtlMs,
  });
}

export function setRefreshCookie(res, token, expiresAt) {
  const maxAge = Math.max(0, Number(expiresAt) - Date.now());
  res.cookie(REFRESH_COOKIE, token, {
    ...cookieOptions(REFRESH_COOKIE_PATH),
    maxAge,
  });
}

export function setAuthCookies(res, { accessToken, refreshToken, expiresAt }) {
  setAccessCookie(res, accessToken);
  setRefreshCookie(res, refreshToken, expiresAt);
}

export function clearAuthCookies(res) {
  res.clearCookie(ACCESS_COOKIE, cookieOptions("/"));
  res.clearCookie(REFRESH_COOKIE, cookieOptions(REFRESH_COOKIE_PATH));
  // Remove the old express-session cookie for users upgrading mid-flight.
  res.clearCookie(LEGACY_SESSION_COOKIE, cookieOptions("/"));
}

export function readAccessToken(req) {
  return req.cookies?.[ACCESS_COOKIE] || null;
}

export function readRefreshToken(req) {
  return req.cookies?.[REFRESH_COOKIE] || null;
}

export default {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  setAccessCookie,
  setRefreshCookie,
  setAuthCookies,
  clearAuthCookies,
  readAccessToken,
  readRefreshToken,
};
