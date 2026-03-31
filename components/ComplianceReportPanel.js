"use client";

import { useMemo } from "react";
import {
  X,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Sparkles,
  Scale,
  FileText,
  BadgeCheck,
} from "lucide-react";
import { analyzeCompliance, getComplianceStatus } from "../lib/complianceAnalyzer";

const FONT = "Inter, Segoe UI, system-ui, sans-serif";

export default function ComplianceReportPanel({ docHtml, isOpen, onClose }) {
  const compliance = useMemo(
    () => (docHtml && isOpen ? analyzeCompliance(docHtml) : null),
    [docHtml, isOpen],
  );
  const status = useMemo(
    () => (compliance ? getComplianceStatus(compliance.score) : null),
    [compliance],
  );

  if (!isOpen || !compliance || !status) return null;

  const issues = compliance.issues || [];
  const warnings = compliance.warnings || [];
  const hasProblems = issues.length > 0 || warnings.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-sm p-4">
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-auto rounded-2xl border border-indigo-100/80 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.3)]"
        style={{ fontFamily: FONT }}
      >
        <div className="sticky top-0 z-10 border-b border-indigo-100/90 bg-white/95 px-6 py-4 backdrop-blur">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-md">
                <BarChart3 size={18} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Compliance Report</h2>
                <p className="text-xs text-slate-500">
                  Auto-check for legal coverage and quality signals
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close compliance report"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="space-y-6 p-6">
          <div className="rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50 via-indigo-50 to-fuchsia-50 p-5">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="mb-2 text-sm font-medium text-slate-600">Compliance Score</p>
                <div className="flex items-end gap-2">
                  <span className="text-5xl font-bold tracking-tight text-slate-900">
                    {compliance.score}
                  </span>
                  <span className="pb-1 text-slate-500">/100</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className="rounded-full px-4 py-2 text-sm font-semibold text-white shadow-sm"
                  style={{ backgroundColor: status.color }}
                >
                  {status.label}
                </div>
                <div
                  className="grid h-24 w-24 place-items-center rounded-full border-4 bg-white text-lg font-bold"
                  style={{ backgroundColor: status.color }}
                >
                  <span className="text-white">{compliance.score}%</span>
                </div>
              </div>
            </div>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/70">
              <div
                className="h-2 rounded-full transition-all duration-700"
                style={{
                  width: `${compliance.score}%`,
                  backgroundColor: status.color,
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                Word Count
              </p>
              <p className="text-2xl font-semibold text-slate-900">{compliance.wordCount}</p>
              <p className="mt-1 text-xs text-slate-600">
                {compliance.wordCount < 100 ? "Add more detail" : "Healthy document length"}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                Status
              </p>
              <p className="text-xl font-semibold" style={{ color: status.color }}>
                {compliance.compliant ? "Compliant" : "Needs Work"}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Based on clause coverage and risk checks
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                Quality Gate
              </p>
              <p className="text-xl font-semibold text-slate-900">
                {issues.length > 0 ? "Review Required" : "Ready"}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {issues.length} issue(s), {warnings.length} warning(s)
              </p>
            </div>
          </div>

          {issues.length > 0 && (
            <div>
              <div className="mb-3 flex items-center gap-2">
                <AlertTriangle size={18} className="text-rose-600" />
                <h3 className="font-semibold text-rose-700">
                  Critical Issues ({issues.length})
                </h3>
              </div>
              <div className="space-y-3">
                {issues.map((issue, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-rose-200 bg-rose-50 p-4"
                  >
                    <p className="font-semibold text-rose-900">{issue.label}</p>
                    {issue.suggestion && (
                      <p className="mt-1 text-sm text-rose-800">{issue.suggestion}</p>
                    )}
                    {issue.missingClause && (
                      <p className="mt-2 text-xs font-medium uppercase tracking-wide text-rose-700">
                        Missing: {issue.missingClause}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {warnings.length > 0 && (
            <div>
              <div className="mb-3 flex items-center gap-2">
                <AlertTriangle size={18} className="text-amber-600" />
                <h3 className="font-semibold text-amber-700">
                  Warnings ({warnings.length})
                </h3>
              </div>
              <div className="space-y-3">
                {warnings.map((warning, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-amber-200 bg-amber-50 p-4"
                  >
                    <p className="font-medium text-amber-900">{warning.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!hasProblems && (
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <CheckCircle2 size={22} className="mt-0.5 flex-shrink-0 text-emerald-600" />
              <div>
                <p className="font-semibold text-emerald-900">Excellent Compliance</p>
                <p className="mt-1 text-sm text-emerald-800">
                  Your document passed all checks and is ready for export.
                </p>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles size={16} className="text-indigo-600" />
              <p className="font-semibold text-indigo-900">Best Practices</p>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="flex items-start gap-2 rounded-lg bg-white/80 p-3">
                <Scale size={15} className="mt-0.5 text-indigo-600" />
                <p className="text-sm text-indigo-900">
                  Use a clear jurisdiction and governing law clause.
                </p>
              </div>
              <div className="flex items-start gap-2 rounded-lg bg-white/80 p-3">
                <FileText size={15} className="mt-0.5 text-indigo-600" />
                <p className="text-sm text-indigo-900">
                  Include tax and party identification details where needed.
                </p>
              </div>
              <div className="flex items-start gap-2 rounded-lg bg-white/80 p-3">
                <ShieldCheck size={15} className="mt-0.5 text-indigo-600" />
                <p className="text-sm text-indigo-900">
                  Keep termination, liability, and confidentiality sections explicit.
                </p>
              </div>
              <div className="flex items-start gap-2 rounded-lg bg-white/80 p-3">
                <BadgeCheck size={15} className="mt-0.5 text-indigo-600" />
                <p className="text-sm text-indigo-900">
                  Review template text before sending for signature or filing.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
