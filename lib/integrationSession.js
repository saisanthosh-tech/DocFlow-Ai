const SESSION_COOKIE = "docflow_integrations_session";
const ONE_YEAR = 60 * 60 * 24 * 365;

function ensureStore() {
  if (!globalThis.__DOCFLOW_INTEGRATIONS_STORE__) {
    globalThis.__DOCFLOW_INTEGRATIONS_STORE__ = new Map();
  }
  return globalThis.__DOCFLOW_INTEGRATIONS_STORE__;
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
  return `is_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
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
  return ensureStore().get(sessionId) || null;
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

export function clearProviderSession(sessionId, provider) {
  if (!sessionId || !provider) return;
  const store = ensureStore();
  const current = store.get(sessionId) || {};
  const next = { ...current };
  delete next[provider];
  store.set(sessionId, next);
}

export { SESSION_COOKIE };
