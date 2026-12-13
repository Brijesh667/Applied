export class ApiError extends Error {
  constructor(status, message, fieldErrors = null, data = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.data = data;
    this.applicationId = data?.applicationId;
  }
}

let unauthorizedHandler = null;

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

const BASE_URL = (import.meta.env.VITE_API_URL ?? "") + "/api";
const REFRESH_LOCK_NAME = "applied.auth.refresh";
const REFRESH_HINT_KEY = "auth-refreshed-at";
const REFRESH_COOLDOWN_MS = 10_000;
const NO_REFRESH_PATHS = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
]);

let refreshPromise = null;

function recentlyRefreshed() {
  try {
    const last = Number(localStorage.getItem(REFRESH_HINT_KEY) || 0);
    return Date.now() - last < REFRESH_COOLDOWN_MS;
  } catch {
    return false;
  }
}

function markRefreshed() {
  try {
    localStorage.setItem(REFRESH_HINT_KEY, String(Date.now()));
  } catch {}
}

async function performRefresh() {
  // Another tab may already have refreshed the shared cookies.
  if (recentlyRefreshed()) return true;

  const response = await fetch(`${BASE_URL}/auth/refresh`, {
    method: "POST",
    headers: { Accept: "application/json" },
    credentials: "include",
  });

  if (!response.ok) {
    const err = new Error("Session refresh failed");
    err.status = response.status;
    throw err;
  }

  markRefreshed();
  return true;
}

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    // Web Locks serialises refreshes across tabs where supported; the
    // localStorage hint covers browsers without the API.
    if (typeof navigator !== "undefined" && navigator.locks?.request) {
      return navigator.locks.request(REFRESH_LOCK_NAME, performRefresh);
    }
    return performRefresh();
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

function buildQueryString(params) {
  if (!params) return "";
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.append(key, String(value));
    }
  }
  const str = searchParams.toString();
  return str ? `?${str}` : "";
}

async function request(path, options = {}, _retried = false) {
  const { method = "GET", params, body, headers = {} } = options;
  const queryString = buildQueryString(params);
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${BASE_URL}${normalizedPath}${queryString}`;

  const fetchOptions = {
    method,
    headers: {
      Accept: "application/json",
      ...headers,
    },
    credentials: "include",
  };

  if (body !== undefined) {
    if (typeof FormData !== "undefined" && body instanceof FormData) {
      fetchOptions.body = body;
    } else {
      fetchOptions.headers["Content-Type"] = "application/json";
      fetchOptions.body = JSON.stringify(body);
    }
  }

  let response;
  try {
    response = await fetch(url, fetchOptions);
  } catch (_err) {
    throw new ApiError(
      0,
      "Can't reach the server. Check your connection and try again."
    );
  }

  if (
    response.status === 401 &&
    !_retried &&
    !NO_REFRESH_PATHS.has(normalizedPath)
  ) {
    try {
      await refreshAccessToken();
      return request(path, options, true);
    } catch {
      // Fall through to the normal 401 handling below.
    }
  }

  let data = null;
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const status = response.status;
    const message =
      data?.message ||
      (status === 404
        ? "Backend server is not running on port 5000 or API route was not found."
        : "Something went wrong");
    const fieldErrors = data?.errors || null;

    const isExempt401Path =
      normalizedPath === "/auth/login" ||
      normalizedPath === "/auth/register" ||
      normalizedPath === "/auth/logout" ||
      normalizedPath === "/auth/me";

    if (status === 401) {
      try {
        localStorage.removeItem("session-hint");
        localStorage.removeItem(REFRESH_HINT_KEY);
      } catch {}
    }

    if (
      status === 401 &&
      !isExempt401Path &&
      typeof unauthorizedHandler === "function"
    ) {
      unauthorizedHandler();
    }

    throw new ApiError(status, message, fieldErrors, data);
  }

  return data;
}

async function fetchDownload(url) {
  try {
    return await fetch(url, {
      method: "GET",
      headers: { Accept: "text/csv, application/octet-stream" },
      credentials: "include",
    });
  } catch (_err) {
    throw new ApiError(
      0,
      "Can't reach the server. Check your connection and try again."
    );
  }
}

async function downloadFile(path, { filename = "download" } = {}) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${BASE_URL}${normalizedPath}`;

  let response = await fetchDownload(url);

  if (response.status === 401) {
    try {
      await refreshAccessToken();
      response = await fetchDownload(url);
    } catch {
      // Fall through to the normal 401 handling below.
    }
  }

  if (response.status === 204) {
    return { empty: true, filename: null };
  }

  if (!response.ok) {
    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (response.status === 401) {
      try {
        localStorage.removeItem("session-hint");
        localStorage.removeItem(REFRESH_HINT_KEY);
      } catch {}

      if (typeof unauthorizedHandler === "function") {
        unauthorizedHandler();
      }
    }

    throw new ApiError(
      response.status,
      data?.message || "Couldn't download the file. Try again.",
      data?.errors || null,
      data
    );
  }

  const blob = await response.blob();
  const disposition = response.headers.get("content-disposition") || "";
  const filenameMatch = disposition.match(/filename="?([^";]+)"?/i);
  const downloadName = filenameMatch?.[1] || filename;

  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = downloadName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);

  return { empty: false, filename: downloadName };
}

export const api = {
  get: (path, options) => request(path, { ...options, method: "GET" }),
  post: (path, options) => request(path, { ...options, method: "POST" }),
  put: (path, options) => request(path, { ...options, method: "PUT" }),
  patch: (path, options) => request(path, { ...options, method: "PATCH" }),
  delete: (path, options) => request(path, { ...options, method: "DELETE" }),
  download: (path, options) => downloadFile(path, options),
};

export default api;
