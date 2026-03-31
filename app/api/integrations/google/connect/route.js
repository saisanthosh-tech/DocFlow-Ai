import {
  getOrCreateSessionId,
  setSession,
} from "../../../../../lib/googleIntegrationSession";
import { NextResponse } from "next/server";

function getBaseUrl(req) {
  const envBase = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL;
  if (envBase) return envBase.replace(/\/$/, "");
  const origin = req.headers.get("origin");
  if (origin) return origin.replace(/\/$/, "");
  const host = req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto") || "http";
  return `${proto}://${host}`;
}

export async function GET(req) {
  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
  if (!clientId) {
    return Response.json(
      {
        ok: false,
        error: "Missing GOOGLE_OAUTH_CLIENT_ID in environment",
      },
      { status: 500 },
    );
  }

  const sessionId = getOrCreateSessionId(req);
  const base = getBaseUrl(req);
  const redirectUri =
    process.env.GOOGLE_OAUTH_REDIRECT_URI || `${base}/api/integrations/google/callback`;

  const state = `st_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  setSession(sessionId, { oauthState: state });

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    access_type: "offline",
    prompt: "consent",
    scope: [
      "openid",
      "email",
      "profile",
      "https://www.googleapis.com/auth/drive.file",
    ].join(" "),
    state,
  });

  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  const res = NextResponse.redirect(authUrl, 302);
  res.cookies.set("docflow_google_session", sessionId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}
