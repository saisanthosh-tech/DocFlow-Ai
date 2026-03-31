"use client";

import { useMemo, useState } from "react";
import { X, FileText, Search, Sparkles } from "lucide-react";
import { TEMPLATES } from "../lib/templates";

const F = "Inter,Segoe UI,system-ui,sans-serif";
const toTitle = (value) =>
  String(value || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
const KF = `
@keyframes tpSlide {
  from { opacity: 0; transform: translateY(30px) scale(.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
`;

export default function TemplatesPanel({ isOpen, onClose, onSelectTemplate }) {
  const templates = useMemo(
    () =>
      (TEMPLATES || []).map((t) => ({
        ...t,
        title: t.title || t.name || "Untitled Template",
        displayCategory: String(t.category || "general")
          .replace(/_/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase()),
      })),
    [],
  );
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [query, setQuery] = useState("");

  if (!isOpen) return null;

  const categories = ["All", ...new Set(templates.map((t) => t.category))];

  const filtered = templates
    .filter((t) => selectedCategory === "All" || t.category === selectedCategory)
    .filter((t) => {
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        (t.title || "").toLowerCase().includes(q) ||
        (t.category || "").toLowerCase().includes(q) ||
        (t.description || "").toLowerCase().includes(q)
      );
    });

  const counts = categories.reduce((acc, cat) => {
    acc[cat] =
      cat === "All"
        ? templates.length
        : templates.filter((t) => t.category === cat).length;
    return acc;
  }, {});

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
          maxWidth: 920,
          maxHeight: "88vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxShadow: "0 25px 60px rgba(99,102,241,0.18), 0 2px 8px rgba(0,0,0,0.08)",
          border: "1px solid rgba(99,102,241,0.1)",
          animation: "tpSlide 0.35s cubic-bezier(0.16,1,0.3,1)",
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
                <FileText size={20} />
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
                Document Templates
              </h2>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: "#888", paddingLeft: 54, fontFamily: F }}>
              Pick a template and start drafting in seconds.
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

        <div
          style={{
            padding: "14px 26px",
            borderBottom: "1px solid #eee",
            background: "#fafafc",
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <div style={{ position: "relative", minWidth: 220, flex: "1 1 260px", maxWidth: 360 }}>
            <Search
              size={15}
              style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#9ca3af" }}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search templates..."
              style={{
                width: "100%",
                height: 38,
                borderRadius: 12,
                border: "1.5px solid #e5e7eb",
                background: "#fff",
                padding: "0 12px 0 34px",
                fontSize: 13,
                fontFamily: F,
                outline: "none",
              }}
            />
          </div>

          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 12px",
                  borderRadius: 999,
                  border: active ? "none" : "1.5px solid #e5e7eb",
                  background: active ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "#fff",
                  color: active ? "#fff" : "#4b5563",
                  fontSize: 12,
                  fontWeight: 700,
                  fontFamily: F,
                  cursor: "pointer",
                  boxShadow: active ? "0 6px 16px rgba(99,102,241,0.25)" : "none",
                }}
              >
                {cat === "All" ? "All" : toTitle(cat)}{" "}
                <span style={{ opacity: 0.9 }}>({counts[cat] || 0})</span>
              </button>
            );
          })}
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "18px 26px 26px", background: "#fafafc" }}>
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
              <Search size={28} style={{ marginBottom: 10, opacity: 0.5 }} />
              <p style={{ margin: 0, color: "#6b7280", fontWeight: 700 }}>No templates found</p>
              <p style={{ marginTop: 6, fontSize: 12 }}>Try changing category or search text.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 12 }}>
              {filtered.map((template) => (
                <button
                  key={template.id}
                  onClick={() => {
                    onSelectTemplate(template.id);
                    onClose();
                  }}
                  style={{
                    border: "1.5px solid #e8e8ee",
                    borderRadius: 16,
                    background: "#fff",
                    textAlign: "left",
                    padding: "14px 14px 13px",
                    cursor: "pointer",
                    transition: "all 0.25s cubic-bezier(0.16,1,0.3,1)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#c7d2fe";
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow = "0 8px 24px rgba(99,102,241,0.12), 0 2px 6px rgba(0,0,0,0.04)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "#e8e8ee";
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 10 }}>
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        background: "linear-gradient(135deg,#eef2ff,#f5f3ff)",
                        border: "1px solid #dbeafe",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#4f46e5",
                        flexShrink: 0,
                      }}
                    >
                      <FileText size={16} />
                    </div>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        fontSize: 10.5,
                        fontWeight: 700,
                        color: "#4f46e5",
                        background: "#eef2ff",
                        border: "1px solid #c7d2fe",
                        borderRadius: 999,
                        padding: "3px 8px",
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        fontFamily: F,
                        whiteSpace: "nowrap",
                      }}
                    >
                      <Sparkles size={11} /> {template.displayCategory}
                    </span>
                  </div>

                  <h3
                    style={{
                      margin: "10px 0 6px",
                      fontSize: 15,
                      fontWeight: 700,
                      color: "#1a1a2e",
                      fontFamily: F,
                    }}
                  >
                    {template.title}
                  </h3>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 12.5,
                      lineHeight: 1.55,
                      color: "#6b7280",
                      fontFamily: F,
                    }}
                  >
                    {template.description || "Ready-to-use template"}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
