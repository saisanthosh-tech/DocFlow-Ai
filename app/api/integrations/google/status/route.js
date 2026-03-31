import {
  getSessionIdFromRequest,
  getSession,
} from "../../../../../lib/googleIntegrationSession";

export async function GET(req) {
  const sessionId = getSessionIdFromRequest(req);
  if (!sessionId) {
    return Response.json({ connected: false });
  }

  const session = getSession(sessionId);
  if (!session?.connected) {
    return Response.json({ connected: false });
  }

  return Response.json({
    connected: true,
    provider: "google",
    email: session.email || null,
    expiresAt: session.expiresAt || null,
  });
}
