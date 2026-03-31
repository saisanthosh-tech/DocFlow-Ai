import { NextResponse } from "next/server";
import {
  createSetSessionCookieHeader,
  getOrCreateSessionId,
  getSession,
  setSession,
} from "../../../../../lib/integrationSession";

function getBaseUrl(req) {
  const envBase = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL;
  if (envBase) return envBase.replace(/\/$/, "");
  const origin = req.headers.get("origin");
  if (origin) return origin.replace(/\/$/, "");
  const host = req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto") || "http";
  return `${proto}://${host}`;
}

function getZohoAccountsBase() {
  return process.env.ZOHO_ACCOUNTS_BASE || "https://accounts.zoho.in";
}

export async function GET(req) {
  const sessionId = getOrCreateSessionId(req);
  const current = getSession(sessionId) || {};
  const clientId = process.env.ZOHO_OAUTH_CLIENT_ID;

  if (!clientId) {
    return Response.json({ ok: false, error: "Missing ZOHO_OAUTH_CLIENT_ID in environment" }, { status: 500 });
  }

  const base = getBaseUrl(req);
  const redirectUri =
    process.env.ZOHO_OAUTH_REDIRECT_URI || `${base}/api/integrations/zoho/callback`;

  const state = `zoho_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  setSession(sessionId, {
    ...current,
    zoho: {
      ...(current.zoho || {}),
      oauthState: state,
    },
  });

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    access_type: "offline",
    prompt: "consent",
    scope: "ZohoBooks.fullaccess.all",
    state,
  });

  const authUrl = `${getZohoAccountsBase()}/oauth/v2/auth?${params.toString()}`;
  const response = NextResponse.redirect(authUrl, 302);
  response.headers.set("Set-Cookie", createSetSessionCookieHeader(sessionId));
  return response;
}

export async function POST(req) {
  const sessionId = getOrCreateSessionId(req);
  const current = getSession(sessionId) || {};

  const hasLiveConfig = !!process.env.ZOHO_BOOKS_EXPORT_URL && !!process.env.ZOHO_BOOKS_ACCESS_TOKEN;
  setSession(sessionId, {
    ...current,
    zoho: {
      connected: true,
      mode: hasLiveConfig ? "live" : "demo",
      connectedAt: Date.now(),
    },
  });

  const response = NextResponse.json({
    ok: true,
    provider: "zoho",
    mode: hasLiveConfig ? "live" : "demo",
    note: hasLiveConfig
      ? "Zoho connected in live mode."
      : "Zoho connected in demo mode. Set ZOHO_BOOKS_EXPORT_URL and ZOHO_BOOKS_ACCESS_TOKEN for live API calls.",
  });
  response.headers.set("Set-Cookie", createSetSessionCookieHeader(sessionId));
  return response;
}
