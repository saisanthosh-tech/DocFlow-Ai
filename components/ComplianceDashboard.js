"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  AlertTriangle,
  AlertCircle,
  Info,
  ChevronDown,
  ChevronUp,
  Download,
  RefreshCw,
  X,
  FileText,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { runComplianceScan, generateComplianceReport } from "../lib/complianceEngine";

const SEVERITY_COLORS = {
  critical: "#dc2626",
  high: "#ea580c",
  medium: "#d97706",
  low: "#6b7280",
};

const SEVERITY_ICONS = {
  critical: <ShieldX size={14} />,
  high: <AlertTriangle size={14} />,
  medium: <AlertCircle size={14} />,
  low: <Info size={14} />,
};

/**
 * ComplianceDashboard — Slide-out panel with compliance score, issues, and export.
 */
export default function ComplianceDashboard({
  isOpen,
  onClose,
  docHtml = "",
  mode = "general",
}) {
  const [result, setResult] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [scanning, setScanning] = useState(false);

  // Run scan when panel opens or docHtml changes
  const doScan = useCallback(() => {
    setScanning(true);
    // Small timeout for visual feedback
    setTimeout(() => {
      const res = runComplianceScan(docHtml);
      setResult(res);
      setScanning(false);
    }, 400);
  }, [docHtml]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => doScan(), 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen, doScan]);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  // Export report as .txt
  const handleExportReport = useCallback(() => {
    if (!result) return;
    const report = generateComplianceReport(result);
    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `compliance-report-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [result]);

  // Score ring color
  const scoreColor = useMemo(() => {
    if (!result) return "#6b7280";
    if (result.score >= 90) return "#16a34a";
    if (result.score >= 75) return "#22c55e";
    if (result.score >= 60) return "#eab308";
    if (result.score >= 40) return "#ea580c";
    return "#dc2626";
  }, [result]);

  if (!isOpen) return null;

  return (
    <div className="compliance-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="compliance-panel">
        {/* ── Header ──────────────────────────────────── */}
        <div className="compliance-header">
          <div className="compliance-header-left">
            <div className="compliance-header-icon">
              <ShieldCheck size={18} />
            </div>
            <div>
              <h3 className="compliance-title">Compliance Scanner</h3>
              <p className="compliance-subtitle">Indian Legal Standards</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            <button
              className="compliance-action-btn"
              onClick={doScan}
              title="Re-scan"
            >
              <RefreshCw size={14} className={scanning ? "spin" : ""} />
            </button>
            <button className="compliance-close" onClick={onClose}>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ── Content ────────────────────────────────── */}
        <div className="compliance-content">
          {scanning ? (
            <div className="compliance-scanning">
              <div className="compliance-scan-anim" />
              <p>Scanning document...</p>
            </div>
          ) : result ? (
            <>
              {/* Score Ring */}
              <div className="compliance-score-section">
                <div className="compliance-score-ring">
                  <svg viewBox="0 0 120 120" width="120" height="120">
                    <circle cx="60" cy="60" r="52" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                    <circle
                      cx="60" cy="60" r="52"
                      fill="none"
                      stroke={scoreColor}
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={`${(result.score / 100) * 327} 327`}
                      transform="rotate(-90 60 60)"
                      style={{ transition: "stroke-dasharray 0.8s ease" }}
                    />
                    <text x="60" y="54" textAnchor="middle" fontSize="28" fontWeight="800" fill={scoreColor}>
                      {result.score}
                    </text>
                    <text x="60" y="74" textAnchor="middle" fontSize="11" fontWeight="600" fill="#9ca3af">
                      Grade {result.grade}
                    </text>
                  </svg>
                </div>
                <div className="compliance-score-meta">
                  <div className="compliance-doc-type">
                    <FileText size={12} />
                    {result.docType.toUpperCase()} Document
                  </div>
                  <div className="compliance-checks-bar">
                    <span style={{ color: "#16a34a" }}>
                      <CheckCircle2 size={12} /> {result.checks.passed} passed
                    </span>
                    <span style={{ color: "#dc2626" }}>
                      <XCircle size={12} /> {result.checks.failed} failed
                    </span>
                  </div>
                </div>
              </div>

              {/* Severity Summary */}
              <div className="compliance-severity-row">
                {["critical", "high", "medium", "low"].map((sev) => (
                  <div key={sev} className="compliance-severity-chip" style={{ borderColor: `${SEVERITY_COLORS[sev]}30` }}>
                    <span style={{ color: SEVERITY_COLORS[sev] }}>{result.summary[sev]}</span>
                    <span className="compliance-severity-label">{sev}</span>
                  </div>
                ))}
              </div>

              {/* Issues */}
              <div className="compliance-issues">
                {result.issues.length === 0 ? (
                  <div className="compliance-all-clear">
                    <ShieldCheck size={36} strokeWidth={1.5} />
                    <p style={{ fontWeight: 600 }}>All Clear!</p>
                    <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                      Document meets compliance standards
                    </p>
                  </div>
                ) : (
                  result.issues.map((issue) => (
                    <div key={issue.id} className="compliance-issue-card">
                      <button
                        className="compliance-issue-header"
                        onClick={() => setExpandedId(expandedId === issue.id ? null : issue.id)}
                      >
                        <div className="compliance-issue-left">
                          <span style={{ color: SEVERITY_COLORS[issue.severity] }}>
                            {SEVERITY_ICONS[issue.severity]}
                          </span>
                          <span className="compliance-issue-title">{issue.title}</span>
                        </div>
                        <div className="compliance-issue-right">
                          <span
                            className="compliance-severity-badge"
                            style={{ background: `${SEVERITY_COLORS[issue.severity]}15`, color: SEVERITY_COLORS[issue.severity] }}
                          >
                            {issue.severity}
                          </span>
                          {expandedId === issue.id ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                        </div>
                      </button>
                      {expandedId === issue.id && (
                        <div className="compliance-issue-body">
                          <p className="compliance-issue-desc">{issue.description}</p>
                          <div className="compliance-issue-suggestion">
                            <strong>Suggestion:</strong> {issue.suggestion}
                          </div>
                          <span className="compliance-issue-cat">{issue.category}</span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Export button */}
              <div className="compliance-footer">
                <button className="compliance-export-btn" onClick={handleExportReport}>
                  <Download size={14} />
                  Export Report
                </button>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
