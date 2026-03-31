"use client";

import { useMemo, useState } from "react";
import {
  X,
  Activity,
  FilePlus,
  FileEdit,
  PenTool,
  Download,
  Key,
  Search,
  Shield,
  Clock3,
} from "lucide-react";
import { getAuditTrail } from "../lib/auditLogger";

const F = "Inter,Segoe UI,system-ui,sans-serif";
const KF = `
@keyframes atmSlide {
  from { opacity: 0; transform: translateY(30px) scale(.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
`;

const ACTION_META = {
  DOCUMENT_CREATED: { icon: FilePlus, color: "#2563eb", bg: "#eff6ff", border: "#bfdbfe" },
  CONTENT_MODIFIED: { icon: FileEdit, color: "#d97706", bg: "#fffbeb", border: "#fde68a" },
  SIGNATURE_APPLIED: { icon: PenTool, color: "#059669", bg: "#ecfdf5", border: "#a7f3d0" },
  DOCUMENT_EXPORTED: { icon: Download, color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
  AI_ANALYSIS_RUN: { icon: Activity, color: "#db2777", bg: "#fdf2f8", border: "#fbcfe8" },
};

const formatTime = (isoString) => {
  if (!isoString) return "Unknown time";
  const d = new Date(isoString);
  return `${d.toLocaleDateString()} • ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
};

export default function AuditTrailModal({ isOpen, onClose, docId, docTitle }) {
  const [isGlobal, setIsGlobal] = useState(!docId);

  const logs = useMemo(
    () =>
      isOpen
        ? getAuditTrail(isGlobal ? null : docId).map((log, idx) => ({
            id: log?.id || `log_${idx}`,
            action: String(log?.action || "EVENT"),
            timestamp: log?.timestamp || null,
            details:
              typeof log?.details === "string"
                ? log.details
                : log?.details
                  ? JSON.stringify(log.details)
                  : "No details provided.",
            docId: log?.docId || "",
            user: log?.user || "system",
          }))
        : [],
    [isOpen, isGlobal, docId],
  );

  const stats = useMemo(() => {
    const signatures = logs.filter((l) => l.action === "SIGNATURE_APPLIED").length;
    const exports = logs.filter((l) => l.action === "DOCUMENT_EXPORTED").length;
    const changes = logs.filter((l) => l.action === "CONTENT_MODIFIED").length;
    return { total: logs.length, signatures, exports, changes };
  }, [logs]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 3000,
        background: "rgba(10,5,30,0.55)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
      }}
      onClick={onClose}
    >
      <style>{KF}</style>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: 24,
          width: "100%",
          maxWidth: 760,
          maxHeight: "88vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxShadow: "0 25px 60px rgba(99,102,241,0.18), 0 2px 8px rgba(0,0,0,0.08)",
          border: "1px solid rgba(99,102,241,0.1)",
          animation: "atmSlide 0.35s cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "22px 26px",
            borderBottom: "1px solid #eee",
            background: "linear-gradient(135deg,#eef2ff,#fafaff)",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 13,
                  background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  boxShadow: "0 6px 20px rgba(99,102,241,0.35)",
                }}
              >
                <Shield size={19} />
              </div>
              <h2
                style={{
                  margin: 0,
                  fontSize: 21,
                  fontWeight: 800,
                  color: "#1a1a2e",
                  letterSpacing: "-0.01em",
                  fontFamily: F,
                }}
              >
                Audit Trail & Compliance Log
              </h2>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: "#888", paddingLeft: 54, fontFamily: F }}>
              {docTitle ? `Immutable ledger for "${docTitle}"` : "Immutable ledger across all documents"}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#999",
              padding: 8,
              borderRadius: 10,
              display: "flex",
              fontSize: 22,
              lineHeight: 1,
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, padding: "12px 26px", borderBottom: "1px solid #eee", background: "#fff" }}>
          <button
            onClick={() => setIsGlobal(false)}
            disabled={!docId}
            style={{
              flex: 1,
              padding: "9px 12px",
              borderRadius: 12,
              border: "1.5px solid #e5e7eb",
              background: !isGlobal ? "linear-gradient(135deg,#eef2ff,#fafaff)" : "#fff",
              color: !isGlobal ? "#4f46e5" : "#6b7280",
              fontWeight: 700,
              fontSize: 12.5,
              fontFamily: F,
              cursor: !docId ? "not-allowed" : "pointer",
              opacity: !docId ? 0.5 : 1,
            }}
          >
            Current Document
          </button>
          <button
            onClick={() => setIsGlobal(true)}
            style={{
              flex: 1,
              padding: "9px 12px",
              borderRadius: 12,
              border: "1.5px solid #e5e7eb",
              background: isGlobal ? "linear-gradient(135deg,#eef2ff,#fafaff)" : "#fff",
              color: isGlobal ? "#4f46e5" : "#6b7280",
              fontWeight: 700,
              fontSize: 12.5,
              fontFamily: F,
              cursor: "pointer",
            }}
          >
            Global Ledger
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 10, padding: "14px 26px", background: "#fafafc", borderBottom: "1px solid #eee" }}>
          {[
            { label: "Total Events", value: stats.total, color: "#4f46e5" },
            { label: "Edits", value: stats.changes, color: "#d97706" },
            { label: "Signatures", value: stats.signatures, color: "#059669" },
            { label: "Exports", value: stats.exports, color: "#7c3aed" },
          ].map((s) => (
            <div key={s.label} style={{ background: "#fff", border: "1.5px solid #eef2ff", borderRadius: 12, padding: "10px 12px" }}>
              <p style={{ margin: 0, fontSize: 11, color: "#6b7280", fontFamily: F, fontWeight: 600 }}>{s.label}</p>
              <p style={{ margin: "4px 0 0", fontSize: 20, color: s.color, fontWeight: 800, fontFamily: F }}>{s.value}</p>
            </div>
          ))}
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "16px 26px", background: "#fafafc" }}>
          {logs.length === 0 ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "#9ca3af", textAlign: "center", fontFamily: F }}>
              <Search size={32} style={{ marginBottom: 10, opacity: 0.55 }} />
              <p style={{ margin: 0, fontWeight: 700, color: "#6b7280" }}>No audit events found yet</p>
              <p style={{ marginTop: 6, fontSize: 12 }}>Start editing, signing, or exporting to generate logs.</p>
            </div>
          ) : (
            <div style={{ position: "relative", borderLeft: "1px solid #e5e7eb", marginLeft: 13, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 12 }}>
              {logs.map((log) => {
                const meta = ACTION_META[log.action] || { icon: Key, color: "#6b7280", bg: "#f3f4f6", border: "#e5e7eb" };
                const Icon = meta.icon;

                return (
                  <div key={log.id} style={{ position: "relative" }}>
                    <span
                      style={{
                        position: "absolute",
                        left: -31,
                        top: 10,
                        width: 24,
                        height: 24,
                        borderRadius: 999,
                        border: `1px solid ${meta.border}`,
                        background: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon size={13} color={meta.color} />
                    </span>

                    <div style={{ background: "#fff", border: "1.5px solid #e5e7eb", borderRadius: 14, padding: "12px 13px", boxShadow: "0 2px 8px rgba(0,0,0,0.03)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ background: meta.bg, color: meta.color, border: `1px solid ${meta.border}`, borderRadius: 999, padding: "3px 9px", fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", fontFamily: F }}>
                            {log.action.replace(/_/g, " ")}
                          </span>
                        </div>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: "#6b7280", fontFamily: F, whiteSpace: "nowrap" }}>
                          <Clock3 size={12} /> {formatTime(log.timestamp)}
                        </span>
                      </div>

                      <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.55, color: "#4b5563", fontFamily: F }}>
                        {log.details}
                      </p>

                      <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid #f3f4f6", display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                        <span style={{ fontSize: 10.5, fontFamily: F, color: "#6b7280", background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: 7, padding: "3px 7px" }}>
                          ID: {log.id}
                        </span>
                        {isGlobal && log.docId && (
                          <span style={{ fontSize: 10.5, fontFamily: F, color: "#4338ca", background: "#eef2ff", border: "1px solid #c7d2fe", borderRadius: 7, padding: "3px 7px" }}>
                            Doc: {log.docId.slice(0, 8)}...
                          </span>
                        )}
                        <span style={{ marginLeft: "auto", fontSize: 10.5, fontFamily: F, color: "#6b7280" }}>
                          User: {log.user}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
