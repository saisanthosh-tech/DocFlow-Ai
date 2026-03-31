/**
 * complianceAnalyzer.js — Analyze documents for compliance
 */

export function analyzeCompliance(html) {
  if (!html) return { score: 0, issues: [], warnings: [] };

  const text = stripHtml(html).toLowerCase();
  const issues = [];
  const warnings = [];
  let score = 100;

  // Check for required clauses
  const requiredClauses = [
    { keyword: "governing law", label: "Governing Law Clause", severity: "critical" },
    { keyword: "jurisdiction", label: "Jurisdiction Clause", severity: "critical" },
    { keyword: "confidentiality", label: "Confidentiality Clause", severity: "high" },
    { keyword: "termination", label: "Termination Clause", severity: "high" },
    { keyword: "consideration", label: "Consideration/Compensation", severity: "high" }
  ];

  requiredClauses.forEach(clause => {
    if (!text.includes(clause.keyword)) {
      const deduction = clause.severity === "critical" ? 20 : 10;
      score -= deduction;
      if (clause.severity === "critical") {
        issues.push({ label: clause.label, severity: clause.severity });
      } else {
        warnings.push({ label: clause.label, severity: clause.severity });
      }
    }
  });

  // Check for outdated laws
  if (text.includes("it act") && !text.includes("digital india act")) {
    score -= 15;
    issues.push({ 
      label: "Outdated Law Reference", 
      severity: "critical",
      suggestion: "Update 'IT Act, 2000' to 'Digital India Act, 2026'"
    });
  }

  // Check for valid Indian identifiers
  const gstinPattern = /\b\d{2}[A-Z]{5}\d{4}[A-Z]\d[A-Z\d]{2}\b/;
  const panPattern = /\b[A-Z]{5}\d{4}[A-Z]\b/;
  
  if (text.includes("gstin") && !gstinPattern.test(text)) {
    score -= 10;
    warnings.push({ label: "Invalid GSTIN Format", severity: "high" });
  }

  if (text.includes("pan") && !panPattern.test(text)) {
    score -= 10;
    warnings.push({ label: "Invalid PAN Format", severity: "high" });
  }

  // Check for currency
  if (!text.includes("₹") && !text.includes("inr")) {
    if (text.includes("amount") || text.includes("fee") || text.includes("salary")) {
      score -= 5;
      warnings.push({ label: "Use INR (₹) for monetary values", severity: "minor" });
    }
  }

  // Document completeness
  const wordCount = text.split(/\s+/).length;
  if (wordCount < 100) {
    score -= 10;
    warnings.push({ label: "Document seems incomplete (< 100 words)", severity: "minor" });
  }

  return {
    score: Math.max(0, score),
    issues,
    warnings,
    wordCount,
    compliant: score >= 70
  };
}

export function getComplianceStatus(score) {
  if (score >= 90) return { label: "Excellent", color: "#10b981" };
  if (score >= 70) return { label: "Good", color: "#3b82f6" };
  if (score >= 50) return { label: "Fair", color: "#f59e0b" };
  return { label: "Poor", color: "#ef4444" };
}

function stripHtml(html) {
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
}
