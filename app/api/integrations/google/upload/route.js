import {
  getSessionIdFromRequest,
  getSession,
} from "../../../../../lib/googleIntegrationSession";

function sanitizeName(name = "DocFlow Document") {
  return String(name || "DocFlow Document").replace(/[\\/:*?\"<>|]/g, " ").trim() || "DocFlow Document";
}

async function uploadMultipart({ accessToken, metadata, contentType, content }) {
  const boundary = `docflow_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  const delimiter = `--${boundary}`;
  const closeDelim = `--${boundary}--`;
  const multipartBody =
    `${delimiter}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
    `${delimiter}\r\nContent-Type: ${contentType}\r\n\r\n${content}\r\n${closeDelim}`;

  const driveRes = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,webViewLink",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    },
  );

  const rawText = await driveRes.text().catch(() => "");
  let json = null;
  try {
    json = rawText ? JSON.parse(rawText) : null;
  } catch {
    json = null;
  }

  return { ok: driveRes.ok, status: driveRes.status, json, rawText };
}

export async function POST(req) {
  const sessionId = getSessionIdFromRequest(req);
  const session = getSession(sessionId);

  if (!session?.connected || !session?.accessToken) {
    return Response.json({ ok: false, error: "Google is not connected" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const title = sanitizeName(body?.title || "DocFlow Document");
  const html = String(body?.html || "");
  if (!html.trim()) {
    return Response.json({ ok: false, error: "Missing html content" }, { status: 400 });
  }

  const googleDocMeta = {
    name: title,
    // Create as Google Doc so content is rendered, not shown as raw HTML source.
    mimeType: "application/vnd.google-apps.document",
  };
  const firstAttempt = await uploadMultipart({
    accessToken: session.accessToken,
    metadata: googleDocMeta,
    contentType: "text/html",
    content: html,
  });

  if (firstAttempt.ok) {
    return Response.json({ ok: true, file: firstAttempt.json });
  }

  // If Google Docs conversion fails (often due unsupported/large HTML), save as raw .html fallback.
  const htmlFileMeta = {
    name: title.toLowerCase().endsWith(".html") ? title : `${title}.html`,
  };
  const secondAttempt = await uploadMultipart({
    accessToken: session.accessToken,
    metadata: htmlFileMeta,
    contentType: "text/html; charset=UTF-8",
    content: html,
  });

  if (secondAttempt.ok) {
    return Response.json({
      ok: true,
      file: secondAttempt.json,
      fallback: true,
      note: "Saved as .html file because Google Docs conversion failed.",
    });
  }

  const details =
    firstAttempt.json?.error?.message ||
    secondAttempt.json?.error?.message ||
    firstAttempt.rawText ||
    secondAttempt.rawText ||
    "Unknown Drive API error";

  const status = secondAttempt.status || firstAttempt.status || 500;
  return Response.json(
    { ok: false, error: "Drive upload failed", details: String(details).slice(0, 700) },
    { status },
  );
}
