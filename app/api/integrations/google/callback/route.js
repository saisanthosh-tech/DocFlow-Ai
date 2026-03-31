import {
  getOrCreateSessionId,
  getSession,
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
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  const sessionId = getOrCreateSessionId(req);
  const session = getSession(sessionId) || {};

  const base = getBaseUrl(req);
  const uiRedirectBase = `${base}/docflow-desk`;

  if (oauthError) {
    return Response.redirect(`${uiRedirectBase}?google_oauth=error`, 302);
  }

  if (!code || !state || !session.oauthState || state !== session.oauthState) {
    return Response.redirect(`${uiRedirectBase}?google_oauth=invalid_state`, 302);
  }

  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return Response.redirect(`${uiRedirectBase}?google_oauth=missing_env`, 302);
  }

  const redirectUri =
    process.env.GOOGLE_OAUTH_REDIRECT_URI || `${base}/api/integrations/google/callback`;

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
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
      return Response.redirect(`${uiRedirectBase}?google_oauth=token_failed`, 302);
    }

    const tokenJson = await tokenRes.json();
    const accessToken = tokenJson.access_token;
    const refreshToken = tokenJson.refresh_token;
    const expiresIn = Number(tokenJson.expires_in || 0);

    let email = null;
    try {
      const meRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (meRes.ok) {
        const me = await meRes.json();
        email = me.email || null;
      }
    } catch {}

    setSession(sessionId, {
      oauthState: null,
      connected: true,
      provider: "google",
      accessToken,
      refreshToken: refreshToken || session.refreshToken || null,
      expiresAt: Date.now() + expiresIn * 1000,
      email,
    });

    const res = NextResponse.redirect(`${uiRedirectBase}?google_oauth=connected`, 302);
    res.cookies.set("docflow_google_session", sessionId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    return res;
  } catch {
    return Response.redirect(`${uiRedirectBase}?google_oauth=exception`, 302);
  }
}
