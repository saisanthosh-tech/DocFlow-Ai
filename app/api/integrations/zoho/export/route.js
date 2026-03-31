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

function buildContactName(title = "") {
  const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");
  const base = String(title || "DocFlow Export").trim();
  return `${base} • ${stamp}`.slice(0, 95);
}

async function createBooksContact({ apiBase, organizationId, accessToken, title, summary, driveLink }) {
  const endpoint = `${apiBase.replace(/\/$/, "")}/books/v3/contacts?organization_id=${encodeURIComponent(organizationId)}`;
  const payload = {
    contact_name: buildContactName(title),
    contact_type: "customer",
    company_name: title.slice(0, 100),
    notes: `${summary || "Exported from DocFlow"}${driveLink ? `\nDrive: ${driveLink}` : ""}`.slice(0, 5000),
  };

  const authHeaders = [
    { Authorization: `Zoho-oauthtoken ${accessToken}` },
    { Authorization: `Bearer ${accessToken}` },
  ];

  const failures = [];
  for (const auth of authHeaders) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...auth,
      },
      body: JSON.stringify(payload),
    });

    const raw = await res.text().catch(() => "");
    let parsed = null;
    try {
      parsed = raw ? JSON.parse(raw) : null;
    } catch {
      parsed = null;
    }

    if (res.ok && (!parsed || parsed.code === 0 || parsed?.contact)) {
      return { ok: true, parsed };
    }
    failures.push({
      status: res.status,
      parsed,
      raw: raw.slice(0, 500),
      authType: auth.Authorization.startsWith("Zoho-oauthtoken") ? "zoho-oauthtoken" : "bearer",
    });
  }

  return {
    ok: false,
    error: failures[failures.length - 1] || null,
  };
}

export async function POST(req) {
  const sessionId = getSessionIdFromRequest(req);
  const session = getSession(sessionId) || {};
  const provider = session?.zoho;

  if (!provider?.connected) {
    return Response.json({ ok: false, error: "Zoho is not connected" }, { status: 401 });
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
  const lastDigest = session?.zoho?.lastDigest || "";
  if (lastDigest === digest) {
    return Response.json({
      ok: true,
      mode: provider?.mode || "live",
      provider: "zoho",
      skipped: true,
      message: "Skipped duplicate Zoho export (no content changes detected).",
    });
  }

  const apiUrl = process.env.ZOHO_BOOKS_EXPORT_URL;
  const organizationId = process.env.ZOHO_BOOKS_ORGANIZATION_ID;
  const booksApiBase =
    session?.zoho?.apiDomain || process.env.ZOHO_BOOKS_API_BASE || "https://www.zohoapis.in";
  const accessToken = session?.zoho?.accessToken || process.env.ZOHO_BOOKS_ACCESS_TOKEN;
  if (!apiUrl && accessToken && organizationId) {
    const booksCreate = await createBooksContact({
      apiBase: booksApiBase,
      organizationId,
      accessToken,
      title,
      summary,
      driveLink: driveLink || null,
    });

    if (!booksCreate.ok) {
      const details =
        booksCreate?.error?.parsed?.message ||
        booksCreate?.error?.parsed?.error ||
        booksCreate?.error?.raw ||
        "Could not create contact record in Zoho Books.";
      return Response.json(
        {
          ok: false,
          error: "Zoho Books create failed",
          details,
          meta: {
            status: booksCreate?.error?.status || null,
            authType: booksCreate?.error?.authType || null,
            apiBase: booksApiBase,
          },
        },
        { status: 500 },
      );
    }

    const contactId = booksCreate?.parsed?.contact?.contact_id || null;
    const openUrl = contactId
      ? `https://books.zoho.in/app#/contacts/${contactId}?organization_id=${encodeURIComponent(organizationId)}`
      : `https://books.zoho.in/app#/contacts?organization_id=${encodeURIComponent(organizationId)}`;

    setSession(sessionId, {
      ...session,
      zoho: {
        ...(session?.zoho || {}),
        lastDigest: digest,
        lastExportedAt: Date.now(),
      },
    });

    return Response.json({
      ok: true,
      mode: "live",
      provider: "zoho",
      message: "Created record in Zoho Books.",
      openUrl,
      result: booksCreate.parsed,
    });
  }

  if (!apiUrl || !accessToken) {
    return Response.json({
      ok: true,
      mode: "demo",
      provider: "zoho",
      message: `Demo: Export ready for Zoho Books (${title}).`,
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
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      source: "docflow-ai",
      title,
      html,
      plainText: plain,
      summary,
      wordCount,
      driveLink: driveLink || null,
      exportedAt: new Date().toISOString(),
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
        error: "Zoho export failed",
        details: parsed?.message || raw.slice(0, 500) || `HTTP ${out.status}`,
      },
      { status: out.status || 500 },
    );
  }

  setSession(sessionId, {
    ...session,
    zoho: {
      ...(session?.zoho || {}),
      lastDigest: digest,
      lastExportedAt: Date.now(),
    },
  });

  return Response.json({
    ok: true,
    mode: "live",
    provider: "zoho",
    message: "Exported to Zoho successfully.",
    result: parsed,
  });
}
