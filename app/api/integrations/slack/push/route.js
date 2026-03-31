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
  const provider = session?.slack;

  if (!provider?.connected) {
    return Response.json({ ok: false, error: "Slack is not connected" }, { status: 401 });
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
  const lastDigest = session?.slack?.lastDigest || "";
  if (lastDigest === digest) {
    return Response.json({
      ok: true,
      mode: provider?.mode || "live",
      provider: "slack",
      skipped: true,
      message: "Skipped duplicate Slack post (no content changes detected).",
    });
  }

  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!webhookUrl) {
    return Response.json({
      ok: true,
      mode: "demo",
      provider: "slack",
      message: `Demo: Slack notification prepared for '${title}'.`,
      preview: summary,
      meta: { wordCount, driveLink: driveLink || null },
    });
  }

  const fallbackText =
    `DocFlow Export: ${title}\n` +
    `Word count: ${wordCount}\n` +
    `${driveLink ? `Drive: ${driveLink}\n` : ""}\n` +
    `${summary}`;

  const slackRes = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: fallbackText,
      blocks: [
        {
          type: "header",
          text: { type: "plain_text", text: "DocFlow Export", emoji: true },
        },
        {
          type: "section",
          fields: [
            { type: "mrkdwn", text: `*Title*\n${title}` },
            { type: "mrkdwn", text: `*Word Count*\n${wordCount}` },
          ],
        },
        ...(driveLink
          ? [
              {
                type: "section",
                text: { type: "mrkdwn", text: `*Drive Link*\n${driveLink}` },
              },
            ]
          : []),
        {
          type: "section",
          text: { type: "mrkdwn", text: `*Summary*\n${summary || "(No content)"}` },
        },
      ],
    }),
  });

  if (!slackRes.ok) {
    const err = await slackRes.text().catch(() => "");
    return Response.json(
      { ok: false, error: "Slack push failed", details: err.slice(0, 500) || `HTTP ${slackRes.status}` },
      { status: slackRes.status || 500 },
    );
  }

  setSession(sessionId, {
    ...session,
    slack: {
      ...(session?.slack || {}),
      lastDigest: digest,
      lastPostedAt: Date.now(),
    },
  });

  return Response.json({
    ok: true,
    mode: "live",
    provider: "slack",
    message: "Sent to Slack channel successfully.",
  });
}
