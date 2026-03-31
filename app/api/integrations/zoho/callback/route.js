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
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  const sessionId = getOrCreateSessionId(req);
  const session = getSession(sessionId) || {};
  const zohoSession = session?.zoho || {};

  const base = getBaseUrl(req);
  const uiRedirectBase = `${base}/docflow-desk`;

  if (oauthError) {
    return Response.redirect(`${uiRedirectBase}?zoho_oauth=error`, 302);
  }

  if (!code || !state || !zohoSession.oauthState || state !== zohoSession.oauthState) {
    return Response.redirect(`${uiRedirectBase}?zoho_oauth=invalid_state`, 302);
  }

  const clientId = process.env.ZOHO_OAUTH_CLIENT_ID;
  const clientSecret = process.env.ZOHO_OAUTH_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return Response.redirect(`${uiRedirectBase}?zoho_oauth=missing_env`, 302);
  }

  const redirectUri =
    process.env.ZOHO_OAUTH_REDIRECT_URI || `${base}/api/integrations/zoho/callback`;

  try {
    const tokenRes = await fetch(`${getZohoAccountsBase()}/oauth/v2/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return Response.redirect(`${uiRedirectBase}?zoho_oauth=token_failed`, 302);
    }

    const tokenJson = await tokenRes.json();
    const accessToken = tokenJson.access_token;
    const refreshToken = tokenJson.refresh_token;
    const expiresIn = Number(tokenJson.expires_in || 0);
    const apiDomain = tokenJson.api_domain || null;

    setSession(sessionId, {
      ...session,
      zoho: {
        ...(session?.zoho || {}),
        oauthState: null,
        connected: true,
        mode: "live",
        accessToken,
        refreshToken: refreshToken || session?.zoho?.refreshToken || null,
        expiresAt: Date.now() + expiresIn * 1000,
        apiDomain,
      },
    });

    const response = NextResponse.redirect(`${uiRedirectBase}?zoho_oauth=connected`, 302);
    response.headers.set("Set-Cookie", createSetSessionCookieHeader(sessionId));
    return response;
  } catch {
    return Response.redirect(`${uiRedirectBase}?zoho_oauth=exception`, 302);
  }
}
