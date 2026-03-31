import { createHash } from "node:crypto";
import {
  getSessionIdFromRequest,
  getSession,
  setSession,
} from "../../../../../lib/integrationSession";

function htmlToPlainText(html = "") {
  return String(html || "")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildSummary(text = "", max = 420) {
  const clean = String(text || "").trim();
  if (!clean) return "";
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max).trim()}...`;
}

export async function POST(req) {
  const sessionId = getSessionIdFromRequest(req);
  const session = getSession(sessionId) || {};
  const provider = session?.tally;

  if (!provider?.connected) {
    return Response.json({ ok: false, error: "Tally is not connected" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const title = String(body?.title || "DocFlow Document").trim();
  const html = String(body?.html || "");
  const driveLink = String(body?.driveLink || "").trim();
  const plain = htmlToPlainText(html);
  const summary = buildSummary(plain);
  const wordCount = plain.split(/\s+/).filter(Boolean).length;
  if (!plain) {
    return Response.json({ ok: false, error: "Missing document content" }, { status: 400 });
  }

  const digest = createHash("sha256")
    .update(`${title}::${plain}::${driveLink}`)
    .digest("hex");
  const lastDigest = session?.tally?.lastDigest || "";
  if (lastDigest === digest) {
    return Response.json({
      ok: true,
      mode: provider?.mode || "live",
      provider: "tally",
      skipped: true,
      message: "Skipped duplicate Tally sync (no content changes detected).",
    });
  }

  const apiUrl = process.env.TALLYPRIME_API_URL;
  const apiKey = process.env.TALLYPRIME_API_KEY;
  if (!apiUrl) {
    return Response.json({
      ok: true,
      mode: "demo",
      provider: "tally",
      message: `Demo: Tally sync prepared (${title}).`,
      preview: summary,
      payload: {
        title,
        wordCount,
        summary,
        driveLink: driveLink || null,
      },
    });
  }

  const out = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(apiKey ? { "x-api-key": apiKey } : {}),
    },
    body: JSON.stringify({
      source: "docflow-ai",
      documentTitle: title,
      documentHtml: html,
      documentText: plain,
      summary,
      wordCount,
      driveLink: driveLink || null,
      syncedAt: new Date().toISOString(),
    }),
  });

  const raw = await out.text().catch(() => "");
  let parsed = null;
  try {
    parsed = raw ? JSON.parse(raw) : null;
  } catch {
    parsed = null;
  }

  if (!out.ok) {
    return Response.json(
      {
        ok: false,
        error: "Tally sync failed",
        details: parsed?.message || raw.slice(0, 500) || `HTTP ${out.status}`,
      },
      { status: out.status || 500 },
    );
  }

  setSession(sessionId, {
    ...session,
    tally: {
      ...(session?.tally || {}),
      lastDigest: digest,
      lastSyncedAt: Date.now(),
    },
  });

  return Response.json({
    ok: true,
    mode: "live",
    provider: "tally",
    message: "Synced to Tally successfully.",
    result: parsed,
  });
}
