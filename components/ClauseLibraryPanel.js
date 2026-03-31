"use client";

import { useMemo, useState } from "react";
import { X, Library, Search, Copy, Plus, Filter } from "lucide-react";
import {
  getAllCategories,
  getClausesByCategory,
  searchClauses,
} from "../lib/clauseLibrary";

const F = "Inter,Segoe UI,system-ui,sans-serif";

const toTitle = (value) =>
  String(value || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

export default function ClauseLibraryPanel({ isOpen, onClose, onInsert }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const categories = useMemo(() => getAllCategories() || [], []);

  const clauses = useMemo(() => {
    const q = searchTerm.trim();
    if (q) return searchClauses(q) || [];
    if (selectedCategory === "all") return getClausesByCategory(null) || [];
    return getClausesByCategory(selectedCategory) || [];
  }, [searchTerm, selectedCategory]);

  const categoryCounts = useMemo(() => {
    const counts = { all: getClausesByCategory(null)?.length || 0 };
    for (const cat of categories) {
      counts[cat] = getClausesByCategory(cat)?.length || 0;
    }
    return counts;
  }, [categories]);

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // no-op fallback: avoid throwing in unsupported environments
    }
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
          width: "min(520px, 94vw)",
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
              <Library size={16} />
            </div>
            <div>
              <h3
                style={{
                  margin: 0,
                  fontSize: 18,
                  fontWeight: 800,
                  color: "#1a1a2e",
                  fontFamily: F,
                }}
              >
                Clause Library
              </h3>
              <p style={{ margin: 0, fontSize: 12, color: "#7b7b93", fontFamily: F }}>
                {categoryCounts.all} reusable legal clauses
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
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ position: "relative" }}>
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
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search clauses..."
              style={{
                width: "100%",
                height: 36,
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

          {!searchTerm.trim() && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                flexWrap: "wrap",
              }}
            >
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  color: "#8b8ba2",
                  fontSize: 11,
                  fontWeight: 700,
                  fontFamily: F,
                  marginRight: 2,
                }}
              >
                <Filter size={12} /> Category
              </span>

              {["all", ...categories].map((cat) => {
                const active = selectedCategory === cat;
                const label = cat === "all" ? "All" : toTitle(cat);
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      padding: "6px 10px",
                      borderRadius: 999,
                      border: active ? "none" : "1.5px solid #e5e7eb",
                      background: active
                        ? "linear-gradient(135deg,#6366f1,#8b5cf6)"
                        : "#fff",
                      color: active ? "#fff" : "#4b5563",
                      fontSize: 11,
                      fontWeight: 700,
                      fontFamily: F,
                      cursor: "pointer",
                      boxShadow: active ? "0 5px 14px rgba(99,102,241,0.26)" : "none",
                    }}
                  >
                    {label} ({categoryCounts[cat] || 0})
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div style={{ flex: 1, overflowY: "auto", background: "#fafafc", padding: 12 }}>
          {clauses.length === 0 ? (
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
              <Search size={24} style={{ opacity: 0.45, marginBottom: 8 }} />
              <p style={{ margin: 0, color: "#6b7280", fontWeight: 700 }}>
                No matching clauses
              </p>
              <p style={{ marginTop: 6, fontSize: 12 }}>
                Try a different keyword or category.
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {clauses.map((clause, idx) => {
                const title = clause?.title || "Untitled Clause";
                const category = clause?.category || "General";
                const text = clause?.text || "";

                return (
                  <div
                    key={`${title}-${idx}`}
                    style={{
                      background: "#fff",
                      border: "1.5px solid #e9e9f2",
                      borderRadius: 12,
                      padding: "10px 11px",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "start", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
                      <div style={{ minWidth: 0 }}>
                        <p
                          style={{
                            margin: 0,
                            fontSize: 13,
                            fontWeight: 700,
                            color: "#1f2937",
                            fontFamily: F,
                          }}
                        >
                          {title}
                        </p>
                        <span
                          style={{
                            display: "inline-block",
                            marginTop: 3,
                            fontSize: 10.5,
                            fontWeight: 700,
                            color: "#4f46e5",
                            background: "#eef2ff",
                            border: "1px solid #c7d2fe",
                            borderRadius: 999,
                            padding: "2px 8px",
                            textTransform: "uppercase",
                            letterSpacing: "0.04em",
                            fontFamily: F,
                          }}
                        >
                          {category}
                        </span>
                      </div>

                      <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                        <button
                          onClick={() => handleCopy(text)}
                          title="Copy clause"
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 9,
                            border: "1.5px solid #e5e7eb",
                            background: "#fff",
                            color: "#6b7280",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                          }}
                        >
                          <Copy size={13} />
                        </button>
                        <button
                          onClick={() => onInsert?.(text)}
                          title="Insert clause"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            height: 30,
                            padding: "0 10px",
                            borderRadius: 9,
                            border: "none",
                            background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                            color: "#fff",
                            fontSize: 11.5,
                            fontWeight: 700,
                            fontFamily: F,
                            cursor: "pointer",
                            boxShadow: "0 5px 14px rgba(99,102,241,0.28)",
                          }}
                        >
                          <Plus size={12} /> Insert
                        </button>
                      </div>
                    </div>

                    <p
                      style={{
                        margin: 0,
                        fontSize: 12,
                        lineHeight: 1.5,
                        color: "#6b7280",
                        fontFamily: F,
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {text}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
