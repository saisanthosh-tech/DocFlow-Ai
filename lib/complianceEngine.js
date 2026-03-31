/**
 * complianceEngine.js — Document Compliance Scanner for DocFlow AI
 *
 * Analyzes document HTML against Indian legal guidelines,
 * detects missing clauses, deprecated references, placeholder gaps,
 * and produces a compliance score with categorized issues.
 */
import guidelines from "./guidelines.json";

// ─── Severity weights ───────────────────────────────────────────────
const SEVERITY_WEIGHT = { critical: 10, high: 6, medium: 3, low: 1 };

// ─── Helper: strip HTML ─────────────────────────────────────────────
function stripHtml(html) {
  if (typeof document !== "undefined") {
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.textContent || div.innerText || "";
  }
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

// ─── Detect document type ───────────────────────────────────────────
function detectDocType(text) {
  const lower = text.toLowerCase();
  if (lower.includes("non-disclosure") || lower.includes("nda") || lower.includes("confidential information"))
    return "nda";
  if (lower.includes("service agreement") || lower.includes("scope of services") || lower.includes("service provider"))
    return "service";
  if (lower.includes("employment") || lower.includes("employee") || lower.includes("position and duties"))
    return "employment";
  if (lower.includes("rental") || lower.includes("lease agreement") || lower.includes("tenant"))
    return "rental";
  if (lower.includes("power of attorney") || lower.includes("poa"))
    return "poa";
  if (lower.includes("partnership") || lower.includes("partner"))
    return "partnership";
  return "general";
}

// ─── Run all compliance checks ──────────────────────────────────────
export function runComplianceScan(html) {
  if (!html || !html.trim()) {
    return {
      score: 0,
      grade: "N/A",
      docType: "unknown",
      issues: [],
      summary: { critical: 0, high: 0, medium: 0, low: 0 },
      checks: { passed: 0, failed: 0, total: 0 },
      timestamp: Date.now(),
    };
  }

  const text = stripHtml(html);
  const lower = text.toLowerCase();
  const docType = detectDocType(text);
  const issues = [];

  // ── 1. Missing required clauses ───────────────────────────────
  const requiredClauses = guidelines.required_clauses[docType] || [];
  for (const clause of requiredClauses) {
    const keywords = clause.toLowerCase().split(/\s+/);
    const found = keywords.some((kw) => kw.length > 3 && lower.includes(kw));
    if (!found) {
      issues.push({
        id: `clause_${clause.replace(/\s+/g, "_").toLowerCase()}`,
        category: "Missing Clause",
        severity: "high",
        title: `Missing: ${clause}`,
        description: `The document should include a "${clause}" section for a ${docType.toUpperCase()} document.`,
        suggestion: `Add a "${clause}" clause to strengthen legal completeness.`,
      });
    }
  }

  // ── 2. Deprecated legal references ────────────────────────────
  for (const dep of guidelines.deprecated_references) {
    if (lower.includes(dep.find.toLowerCase())) {
      issues.push({
        id: `deprecated_${dep.find.replace(/\s+/g, "_").toLowerCase()}`,
        category: "Deprecated Reference",
        severity: dep.severity || "high",
        title: `Outdated: "${dep.find}"`,
        description: `"${dep.find}" is deprecated and should be replaced.`,
        suggestion: `Replace with "${dep.replace}".`,
      });
    }
  }

  // ── 3. Unfilled placeholders ──────────────────────────────────
  const placeholderRegex = /\[([A-Z][A-Z\s_]+[A-Z])\]/g;
  const placeholders = new Set();
  let match;
  while ((match = placeholderRegex.exec(text)) !== null) {
    placeholders.add(match[1]);
  }
  if (placeholders.size > 0) {
    issues.push({
      id: "unfilled_placeholders",
      category: "Incomplete Fields",
      severity: placeholders.size > 3 ? "high" : "medium",
      title: `${placeholders.size} unfilled placeholder${placeholders.size > 1 ? "s" : ""}`,
      description: `Found: ${[...placeholders].join(", ")}`,
      suggestion: "Fill in all placeholder fields before finalizing the document.",
    });
  }

  // ── 4. Missing jurisdiction clause ────────────────────────────
  const needsJurisdiction = (guidelines.mandatory_fields.jurisdiction?.applies_to || []).includes(docType);
  if (needsJurisdiction && !lower.includes("jurisdiction") && !lower.includes("governing law")) {
    issues.push({
      id: "missing_jurisdiction",
      category: "Missing Clause",
      severity: "critical",
      title: "No Governing Law / Jurisdiction",
      description: "Indian legal documents must specify a jurisdiction (city) for dispute resolution.",
      suggestion: 'Add a "Governing Law" clause specifying an Indian city (e.g., Mumbai, Delhi, Bangalore).',
    });
  }

  // ── 5. Missing GSTIN for service agreements ───────────────────
  if (docType === "service") {
    const gstinPattern = new RegExp(guidelines.mandatory_fields.gstin.pattern);
    if (!gstinPattern.test(text) && !lower.includes("gstin")) {
      issues.push({
        id: "missing_gstin",
        category: "Regulatory",
        severity: "medium",
        title: "No GSTIN Reference",
        description: "Service agreements should include GSTIN for both parties per GST regulations.",
        suggestion: "Add GSTIN fields for the service provider and client.",
      });
    }
  }

  // ── 6. Missing PAN for employment agreements ──────────────────
  if (docType === "employment") {
    const panPattern = new RegExp(guidelines.mandatory_fields.pan.pattern);
    if (!panPattern.test(text) && !lower.includes("pan")) {
      issues.push({
        id: "missing_pan",
        category: "Regulatory",
        severity: "medium",
        title: "No PAN Reference",
        description: "Employment agreements should reference PAN for TDS compliance.",
        suggestion: "Add PAN field under employee details.",
      });
    }
  }

  // ── 7. Currency check ─────────────────────────────────────────
  if ((lower.includes("$") || lower.includes("usd") || lower.includes("dollar")) 
    && !lower.includes("₹") && !lower.includes("inr")) {
    issues.push({
      id: "currency_mismatch",
      category: "Regulatory",
      severity: "medium",
      title: "Non-INR Currency Detected",
      description: "Document uses USD/Dollar but no INR reference found.",
      suggestion: "Indian contracts should use INR (₹) as the primary currency.",
    });
  }

  // ── 8. Stamp duty / registration ──────────────────────────────
  if ((docType === "rental" || docType === "partnership" || docType === "poa") 
    && !lower.includes("stamp") && !lower.includes("registration")) {
    issues.push({
      id: "missing_stamp_duty",
      category: "Regulatory",
      severity: "medium",
      title: "No Stamp Duty / Registration Reference",
      description: `${docType.toUpperCase()} documents typically require stamp duty / registration in India.`,
      suggestion: "Add a clause about stamp duty and registration requirements under Indian Stamp Act, 1899.",
    });
  }

  // ── 9. Signature block ──────────────────────────────────────
  if (docType !== "general" && !lower.includes("signature") && !lower.includes("signed by") && !lower.includes("witness")) {
    issues.push({
      id: "missing_signature_block",
      category: "Structural",
      severity: "low",
      title: "No Signature Block",
      description: "Document does not include a signature or witness section.",
      suggestion: "Add signature blocks for all parties and at least two witnesses.",
    });
  }

  // ── 10. Document length check ─────────────────────────────────
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  if (docType !== "general" && wordCount < 100) {
    issues.push({
      id: "too_short",
      category: "Structural",
      severity: "low",
      title: "Document May Be Too Brief",
      description: `Only ${wordCount} words. Legal documents typically require more detail.`,
      suggestion: "Expand the document with necessary legal provisions and details.",
    });
  }

  // ── Compute score ─────────────────────────────────────────────
  const summary = { critical: 0, high: 0, medium: 0, low: 0 };
  let totalDeductions = 0;
  for (const issue of issues) {
    summary[issue.severity]++;
    totalDeductions += SEVERITY_WEIGHT[issue.severity] || 1;
  }

  // 10 total check categories, score from 100
  const totalChecks = 10;
  const passedChecks = totalChecks - issues.length;
  const rawScore = Math.max(0, 100 - totalDeductions * 5);
  const score = Math.round(Math.max(0, Math.min(100, rawScore)));

  const grade =
    score >= 90 ? "A" :
    score >= 75 ? "B" :
    score >= 60 ? "C" :
    score >= 40 ? "D" : "F";

  return {
    score,
    grade,
    docType,
    issues,
    summary,
    checks: { passed: Math.max(0, passedChecks), failed: issues.length, total: totalChecks },
    wordCount,
    timestamp: Date.now(),
  };
}

// ─── Generate text report for export ────────────────────────────────
export function generateComplianceReport(result) {
  const lines = [
    "═══════════════════════════════════════════",
    "  DOCFLOW AI — COMPLIANCE REPORT",
    "═══════════════════════════════════════════",
    "",
    `Document Type:  ${result.docType.toUpperCase()}`,
    `Compliance Score: ${result.score}/100 (Grade: ${result.grade})`,
    `Word Count:     ${result.wordCount || "N/A"}`,
    `Scanned:        ${new Date(result.timestamp).toLocaleString("en-IN")}`,
    "",
    `Checks: ${result.checks.passed} passed, ${result.checks.failed} failed (${result.checks.total} total)`,
    "",
    "───────────────────────────────────────────",
    "  ISSUES FOUND",
    "───────────────────────────────────────────",
  ];

  if (result.issues.length === 0) {
    lines.push("", "  ✓ No issues found. Document is compliant.");
  } else {
    for (const issue of result.issues) {
      lines.push(
        "",
        `  [${issue.severity.toUpperCase()}] ${issue.title}`,
        `  Category: ${issue.category}`,
        `  ${issue.description}`,
        `  → ${issue.suggestion}`,
      );
    }
  }

  lines.push(
    "",
    "───────────────────────────────────────────",
    "  Generated by DocFlow AI Compliance Engine",
    "═══════════════════════════════════════════",
  );

  return lines.join("\n");
}
