import {
  getSessionIdFromRequest,
  getSession,
  clearSession,
  SESSION_COOKIE,
} from "../../../../../lib/googleIntegrationSession";

export async function POST(req) {
  const sessionId = getSessionIdFromRequest(req);
  if (!sessionId) {
    return Response.json({ ok: true, connected: false });
  }

  const session = getSession(sessionId);
  if (session?.accessToken) {
    try {
      await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(session.accessToken)}`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });
    } catch {}
  }

  clearSession(sessionId);
  const res = Response.json({ ok: true, connected: false });
  res.headers.set(
    "Set-Cookie",
    `${SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`,
  );
  return res;
}
