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
  const next = { ...current };
  delete next.tally;
  setSession(sessionId, next);

  const response = NextResponse.json({ ok: true, provider: "tally", connected: false });
  response.headers.set("Set-Cookie", createSetSessionCookieHeader(sessionId));
  return response;
}

