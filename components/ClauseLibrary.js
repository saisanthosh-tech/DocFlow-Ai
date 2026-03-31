"use client";

import { useState, useEffect, useRef } from "react";
import {
  Library,
  Search,
  Plus,
  X,
  PlusCircle,
  Copy,
  Trash2,
  FileText,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { getClauses, saveClause, deleteClause } from "../lib/clauseStore";

/**
 * ClauseLibrary — Slide-out panel to browse, add, and insert reusable legal clauses.
 */
export default function ClauseLibrary({
  isOpen,
  onClose,
  onInsert,
}) {
  const [clauses, setClauses] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("browse"); // "browse" | "add"
  const [expandedId, setExpandedId] = useState(null);

  // New clause form state
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Custom");
  const [newText, setNewText] = useState("");

  const searchInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      const resetTimer = setTimeout(() => {
        setClauses(getClauses());
        setActiveTab("browse");
        setSearchQuery("");
        setExpandedId(null);
      }, 0);
      const focusTimer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 300);
      return () => {
        clearTimeout(resetTimer);
        clearTimeout(focusTimer);
      };
    }
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  const handleAddClause = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newText.trim()) return;
    
    const updated = saveClause(newTitle.trim(), newText.trim(), newCategory);
    setClauses(updated);
    setNewTitle("");
    setNewText("");
    setActiveTab("browse");
  };

  const handleDelete = (id, e) => {
    e.stopPropagation();
    if (window.confirm("Delete this custom clause?")) {
      setClauses(deleteClause(id));
    }
  };

  const handleCopy = (text, e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    // Simple visual feedback could be added here
  };

  const filteredClauses = clauses.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group clauses by category
  const groupedClauses = filteredClauses.reduce((acc, clause) => {
    if (!acc[clause.category]) acc[clause.category] = [];
    acc[clause.category].push(clause);
    return acc;
  }, {});

  if (!isOpen) return null;

  return (
    <div className="compliance-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="compliance-panel" style={{ width: 440 }}>
        {/* Header */}
        <div className="compliance-header">
          <div className="compliance-header-left">
            <div className="compliance-header-icon" style={{ background: "rgba(37,99,235,0.1)", color: "#2563eb" }}>
              <Library size={18} />
            </div>
            <div>
              <h3 className="compliance-title">Clause Library</h3>
              <p className="compliance-subtitle">Standard legal snippets</p>
            </div>
          </div>
          <button className="compliance-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {/* Tabs */}
        <div style={{
          display: "flex",
          borderBottom: "1px solid var(--border-color)",
          flexShrink: 0,
        }}>
          {[
            { key: "browse", label: "Browse", icon: <Search size={13} /> },
            { key: "add", label: "Add New", icon: <Plus size={13} /> },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
                padding: "10px",
                border: "none",
                borderBottom: activeTab === tab.key ? "2px solid var(--accent)" : "2px solid transparent",
                background: "transparent",
                color: activeTab === tab.key ? "var(--accent)" : "var(--text-muted)",
                fontWeight: activeTab === tab.key ? 600 : 500,
                fontSize: "0.8rem",
                cursor: "pointer",
                fontFamily: "var(--font-sans)",
                transition: "all 0.15s",
              }}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="compliance-content" style={{ padding: "16px", display: "flex", flexDirection: "column" }}>
          {activeTab === "browse" ? (
            /* ── Browse Tab ─────────────────────────── */
            <div style={{ display: "flex", flexDirection: "column", height: "100%", gap: "16px" }}>
              {/* Search Bar */}
              <div style={{ position: "relative" }}>
                <Search size={14} style={{ position: "absolute", left: "10px", top: "10px", color: "var(--text-muted)" }} />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search clauses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px 10px 8px 30px",
                    borderRadius: "8px",
                    border: "1px solid var(--border-color)",
                    background: "var(--bg-primary)",
                    fontSize: "0.8rem",
                    fontFamily: "var(--font-sans)",
                    color: "var(--text-primary)",
                    outline: "none",
                    transition: "border-color 0.15s",
                  }}
                  onFocus={(e) => e.target.style.borderColor = "var(--accent)"}
                  onBlur={(e) => e.target.style.borderColor = "var(--border-color)"}
                />
              </div>

              {/* Clause List */}
              <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "16px", paddingRight: "4px" }}>
                {Object.keys(groupedClauses).length === 0 ? (
                  <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text-muted)" }}>
                    <FileText size={32} style={{ margin: "0 auto 12px", opacity: 0.3 }} />
                    <p style={{ fontWeight: 600 }}>No clauses found</p>
                    <p style={{ fontSize: "0.75rem" }}>Try a different search term</p>
                  </div>
                ) : (
                  Object.entries(groupedClauses).map(([category, items]) => (
                    <div key={category}>
                      <div style={{
                        fontSize: "0.65rem",
                        fontWeight: 700,
                        color: "var(--text-muted)",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        marginBottom: "8px",
                      }}>
                        {category} ({items.length})
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        {items.map((clause) => (
                          <div
                            key={clause.id}
                            className="compliance-issue-card"
                            style={{ padding: 0 }}
                          >
                            <div
                              className="compliance-issue-header"
                              onClick={() => setExpandedId(expandedId === clause.id ? null : clause.id)}
                            >
                              <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%", overflow: "hidden" }}>
                                <FileText size={14} color="var(--accent)" style={{ flexShrink: 0 }} />
                                <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                  {clause.title}
                                </span>
                              </div>
                              <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
                                {clause.isCustom && <span style={{ fontSize: "0.6rem", background: "rgba(37,99,235,0.1)", color: "#2563eb", padding: "2px 6px", borderRadius: "4px", fontWeight: 700 }}>CUSTOM</span>}
                                {expandedId === clause.id ? <ChevronUp size={14} color="var(--text-muted)" /> : <ChevronDown size={14} color="var(--text-muted)" />}
                              </div>
                            </div>
                            
                            {/* Expanded Content */}
                            {expandedId === clause.id && (
                              <div className="compliance-issue-body" style={{ background: "var(--bg-primary)" }}>
                                <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)", lineHeight: 1.5, margin: "8px 0", padding: "8px", background: "var(--bg-secondary)", borderRadius: "6px", border: "1px solid var(--border-color)" }}>
                                  {clause.text}
                                </p>
                                <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onInsert?.(clause.text);
                                      onClose();
                                    }}
                                    style={{
                                      flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                                      padding: "6px", borderRadius: "6px", border: "none",
                                      background: "var(--accent)", color: "white", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer"
                                    }}
                                  >
                                    <PlusCircle size={12} /> Insert
                                  </button>
                                  <button
                                    onClick={(e) => handleCopy(clause.text, e)}
                                    title="Copy to clipboard"
                                    style={{
                                      display: "flex", alignItems: "center", justifyContent: "center",
                                      padding: "6px 12px", borderRadius: "6px", border: "1px solid var(--border-color)",
                                      background: "transparent", color: "var(--text-secondary)", cursor: "pointer"
                                    }}
                                  >
                                    <Copy size={12} />
                                  </button>
                                  {clause.isCustom && (
                                    <button
                                      onClick={(e) => handleDelete(clause.id, e)}
                                      title="Delete custom clause"
                                      style={{
                                        display: "flex", alignItems: "center", justifyContent: "center",
                                        padding: "6px 12px", borderRadius: "6px", border: "1px solid var(--border-color)",
                                        background: "transparent", color: "#dc2626", cursor: "pointer"
                                      }}
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            /* ── Add New Tab ─────────────────────────── */
            <form onSubmit={handleAddClause} style={{ display: "flex", flexDirection: "column", gap: "16px", height: "100%" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "6px" }}>
                  Clause Title <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Non-Solicitation"
                  style={{
                    width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid var(--border-color)",
                    background: "var(--bg-primary)", fontSize: "0.8rem", color: "var(--text-primary)", outline: "none"
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "6px" }}>
                  Category
                </label>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="e.g. General, Employment, Custom"
                  style={{
                    width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid var(--border-color)",
                    background: "var(--bg-primary)", fontSize: "0.8rem", color: "var(--text-primary)", outline: "none"
                  }}
                />
              </div>

              <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "6px" }}>
                  Clause Text <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <textarea
                  required
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  placeholder="Enter the legal clause text here..."
                  style={{
                    width: "100%", flex: 1, minHeight: "150px", padding: "10px", borderRadius: "8px",
                    border: "1px solid var(--border-color)", background: "var(--bg-primary)",
                    fontSize: "0.8rem", color: "var(--text-primary)", outline: "none",
                    resize: "none", lineHeight: 1.5, fontFamily: "var(--font-sans)"
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={!newTitle.trim() || !newText.trim()}
                style={{
                  width: "100%", padding: "10px", borderRadius: "8px", border: "none",
                  background: "var(--accent)", color: "white", fontSize: "0.85rem", fontWeight: 600,
                  cursor: (!newTitle.trim() || !newText.trim()) ? "not-allowed" : "pointer",
                  opacity: (!newTitle.trim() || !newText.trim()) ? 0.5 : 1, transition: "all 0.15s"
                }}
              >
                Save to Library
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
