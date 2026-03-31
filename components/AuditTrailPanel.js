"use client";

import { useMemo, useState } from "react";
import { X, ScrollText, Download, Search, Clock3, Filter } from "lucide-react";
import { formatAuditLog } from "../lib/auditTrail";

const F = "Inter,Segoe UI,system-ui,sans-serif";

function csvEscape(value) {
  const str = String(value ?? "");
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function AuditTrailPanel({ isOpen, onClose }) {
  const [query, setQuery] = useState("");

  const logs = useMemo(() => {
    if (!isOpen) return [];
    const raw = formatAuditLog();
    if (!Array.isArray(raw)) return [];

    return raw
      .filter(Boolean)
      .map((log, idx) => ({
        id: log?.id || `event_${idx}`,
        type: String(log?.type || "event"),
        typeLabel: String(log?.type || "event").replace(/_/g, " "),
        formattedTime: log?.formattedTime || "Unknown time",
        description:
          typeof log?.description === "string"
            ? log.description
            : log?.description
              ? JSON.stringify(log.description)
              : "No details provided.",
        icon: log?.icon || "📌",
      }));
  }, [isOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (l) =>
        l.type.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        l.formattedTime.toLowerCase().includes(q),
    );
  }, [logs, query]);

  const downloadAuditLog = () => {
    const rows = [
      ["Timestamp", "Event Type", "Details"].join(","),
      ...filtered.map((log) =>
        [csvEscape(log.formattedTime), csvEscape(log.typeLabel), csvEscape(log.description)].join(","),
      ),
    ];

    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-trail-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 2999,
          background: "rgba(10, 5, 30, 0.38)",
          backdropFilter: "blur(4px)",
          WebkitBackdropFilter: "blur(4px)",
        }}
        onClick={onClose}
      />

      <div
        style={{
          position: "fixed",
          right: 0,
          top: 0,
          height: "100%",
          width: "min(440px, 92vw)",
          zIndex: 3000,
          background: "#fff",
          borderLeft: "1px solid rgba(99,102,241,0.12)",
          boxShadow: "-16px 0 40px rgba(15,23,42,0.14)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "18px 18px 14px",
            borderBottom: "1px solid #ececf3",
            background: "linear-gradient(135deg,#eef2ff,#fafaff)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 6px 18px rgba(99,102,241,0.35)",
              }}
            >
              <ScrollText size={16} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#1a1a2e", fontFamily: F }}>
                Audit Trail
              </h3>
              <p style={{ margin: 0, fontSize: 12, color: "#7b7b93", fontFamily: F }}>
                {logs.length} event{logs.length !== 1 ? "s" : ""} captured
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              border: "none",
              background: "none",
              cursor: "pointer",
              color: "#8b8ba2",
              padding: 6,
              borderRadius: 8,
              display: "flex",
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            padding: "12px 14px",
            borderBottom: "1px solid #efeff5",
            background: "#fafafc",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <div style={{ position: "relative", flex: 1 }}>
            <Search
              size={14}
              style={{
                position: "absolute",
                left: 10,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#a1a1b8",
              }}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search events..."
              style={{
                width: "100%",
                height: 34,
                borderRadius: 10,
                border: "1.5px solid #e6e6ef",
                background: "#fff",
                padding: "0 10px 0 30px",
                fontSize: 12.5,
                fontFamily: F,
                outline: "none",
              }}
            />
          </div>

          <button
            onClick={downloadAuditLog}
            disabled={filtered.length === 0}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              height: 34,
              padding: "0 11px",
              borderRadius: 10,
              border: "none",
              background: filtered.length === 0 ? "#c7d2fe" : "linear-gradient(135deg,#6366f1,#8b5cf6)",
              color: "#fff",
              fontSize: 12,
              fontWeight: 700,
              fontFamily: F,
              cursor: filtered.length === 0 ? "not-allowed" : "pointer",
              boxShadow: filtered.length === 0 ? "none" : "0 5px 14px rgba(99,102,241,0.3)",
            }}
          >
            <Download size={13} /> CSV
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", background: "#fafafc", padding: 12 }}>
          {filtered.length === 0 ? (
            <div
              style={{
                minHeight: 220,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                color: "#9ca3af",
                fontFamily: F,
              }}
            >
              <Filter size={24} style={{ opacity: 0.45, marginBottom: 8 }} />
              <p style={{ margin: 0, color: "#6b7280", fontWeight: 700 }}>
                No matching events
              </p>
              <p style={{ marginTop: 6, fontSize: 12 }}>
                Try clearing the search or generate new activity.
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {filtered.map((log) => (
                <div
                  key={log.id}
                  style={{
                    background: "#fff",
                    border: "1.5px solid #e9e9f2",
                    borderRadius: 12,
                    padding: "10px 11px",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 9 }}>
                    <div style={{ fontSize: 18, lineHeight: 1, marginTop: 1 }}>{log.icon}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 4 }}>
                        <p
                          style={{
                            margin: 0,
                            fontSize: 12.5,
                            fontWeight: 700,
                            textTransform: "capitalize",
                            color: "#1f2937",
                            fontFamily: F,
                          }}
                        >
                          {log.typeLabel}
                        </p>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 3,
                            fontSize: 10.5,
                            color: "#6b7280",
                            whiteSpace: "nowrap",
                            fontFamily: F,
                          }}
                        >
                          <Clock3 size={11} /> {log.formattedTime}
                        </span>
                      </div>

                      <p
                        style={{
                          margin: 0,
                          fontSize: 12,
                          lineHeight: 1.5,
                          color: "#6b7280",
                          fontFamily: F,
                        }}
                      >
                        {log.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
