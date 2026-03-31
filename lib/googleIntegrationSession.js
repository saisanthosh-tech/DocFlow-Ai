const SESSION_COOKIE = "docflow_google_session";
const ONE_YEAR = 60 * 60 * 24 * 365;

function ensureStore() {
  if (!globalThis.__DOCFLOW_GOOGLE_STORE__) {
    globalThis.__DOCFLOW_GOOGLE_STORE__ = new Map();
  }
  return globalThis.__DOCFLOW_GOOGLE_STORE__;
}

function parseCookieHeader(cookieHeader = "") {
  return String(cookieHeader || "")
    .split(";")
    .map((v) => v.trim())
    .filter(Boolean)
    .reduce((acc, pair) => {
      const idx = pair.indexOf("=");
      if (idx === -1) return acc;
      const key = decodeURIComponent(pair.slice(0, idx).trim());
      const value = decodeURIComponent(pair.slice(idx + 1).trim());
      acc[key] = value;
      return acc;
    }, {});
}

function generateSessionId() {
  return `gs_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}

export function getSessionIdFromRequest(req) {
  const cookies = parseCookieHeader(req?.headers?.get("cookie") || "");
  return cookies[SESSION_COOKIE] || null;
}

export function createSetSessionCookieHeader(sessionId) {
  return `${SESSION_COOKIE}=${encodeURIComponent(sessionId)}; Path=/; Max-Age=${ONE_YEAR}; HttpOnly; SameSite=Lax`;
}

export function getOrCreateSessionId(req) {
  const existing = getSessionIdFromRequest(req);
  return existing || generateSessionId();
}

export function getSession(sessionId) {
  if (!sessionId) return null;
  const store = ensureStore();
  return store.get(sessionId) || null;
}

export function setSession(sessionId, value) {
  if (!sessionId) return;
  const store = ensureStore();
  store.set(sessionId, {
    ...(store.get(sessionId) || {}),
    ...value,
    updatedAt: Date.now(),
  });
}

export function clearSession(sessionId) {
  if (!sessionId) return;
  ensureStore().delete(sessionId);
}

export { SESSION_COOKIE };
