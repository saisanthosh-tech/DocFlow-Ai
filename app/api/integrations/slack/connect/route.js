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

  const hasWebhook = !!process.env.SLACK_WEBHOOK_URL;
  setSession(sessionId, {
    ...current,
    slack: {
      connected: true,
      mode: hasWebhook ? "live" : "demo",
      connectedAt: Date.now(),
    },
  });

  const response = NextResponse.json({
    ok: true,
    provider: "slack",
    mode: hasWebhook ? "live" : "demo",
    note: hasWebhook
      ? "Slack connected in live mode."
      : "Slack connected in demo mode. Set SLACK_WEBHOOK_URL to enable live delivery.",
  });
  response.headers.set("Set-Cookie", createSetSessionCookieHeader(sessionId));
  return response;
}

