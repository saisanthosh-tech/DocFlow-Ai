import { NextResponse } from "next/server";
import {
  createSetSessionCookieHeader,
  getOrCreateSessionId,
  getSession,
  setSession,
} from "../../../../../lib/integrationSession";

export async function POST(req) {
  const sessionId = getOrCreateSessionId(req);
  const current = getSession(sessionId) || {};

  const hasEndpoint = !!process.env.TALLYPRIME_API_URL;
  setSession(sessionId, {
    ...current,
    tally: {
      connected: true,
      mode: hasEndpoint ? "live" : "demo",
      connectedAt: Date.now(),
    },
  });

  const response = NextResponse.json({
    ok: true,
    provider: "tally",
    mode: hasEndpoint ? "live" : "demo",
    note: hasEndpoint
      ? "Tally connected in live mode."
      : "Tally connected in demo mode. Set TALLYPRIME_API_URL for live sync.",
  });
  response.headers.set("Set-Cookie", createSetSessionCookieHeader(sessionId));
  return response;
}
