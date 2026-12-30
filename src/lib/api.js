/**
 * Client for the SwiftSend API (the same backend as the mobile app).
 * Requests carry the session as a bearer token; cookies are never sent.
 */

const runtimeApiBase = typeof window !== 'undefined' ? window.__SWIFTSEND_API_BASE__ : undefined;

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL
  || runtimeApiBase
  || 'https://swiftappbackend.onrender.com'
).replace(/\/+$/, '');

/** An error the API (or the network) returned, ready to show: use `message`. */
export class ApiError extends Error {
  constructor(status, code, message, issues = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.issues = issues;
  }

  /** The message for one field, if the API flagged it. */
  issue(path) {
    return this.issues.find((i) => i.path === path)?.message;
  }
}

let authToken = null;
let onSessionExpired = null;

export function setAuthToken(token) {
  authToken = token;
}

/** Called when a signed-in request gets 401: the session has expired. */
export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler;
}

/** Calls the API and returns the parsed body and headers; throws ApiError. */
export async function request(path, options = {}) {
  const headers = { Accept: 'application/json', ...options.headers };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      credentials: 'omit',
    });
  } catch {
    throw new ApiError(0, 'network_error', "Can't reach SwiftSend. Check your internet connection and try again.");
  }

  const text = await response.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }

  if (!response.ok) {
    if (response.status === 401 && authToken && !path.startsWith('/api/auth/')) onSessionExpired?.();
    // Our routes: { error: { code, message, issues } }. Better Auth: { code, message }.
    const error = body?.error && typeof body.error === 'object' ? body.error : body;
    throw new ApiError(
      response.status,
      String(error?.code ?? `http_${response.status}`),
      String(error?.message ?? 'Something went wrong. Please try again.'),
      Array.isArray(error?.issues) ? error.issues : [],
    );
  }
  return { data: body, headers: response.headers };
}

export async function api(path, options = {}) {
  return (await request(path, options)).data;
}

/** Better Auth's emailed-code errors are terse ("Invalid OTP"); say what to do instead. */
const FRIENDLY = {
  INVALID_OTP: 'That code is wrong. Check the email and try again.',
  OTP_EXPIRED: 'That code has expired. Send a new one.',
  TOO_MANY_ATTEMPTS: 'Too many wrong tries, so that code no longer works. Send a new one.',
};

export function errorMessage(error) {
  if (error instanceof ApiError) return FRIENDLY[error.code] ?? error.message;
  return 'Something went wrong. Please try again.';
}

/** A fresh Idempotency-Key, so a retried send can't create a second transfer. */
export function newIdempotencyKey() {
  return `ss-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}
