"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { Search, X, ChevronRight, FileText, Sparkles, MapPin } from "lucide-react";
import {
  TEMPLATE_CATEGORIES,
  getTemplatesByCategory,
  searchTemplates,
} from "../lib/templates";

/**
 * TemplateLibrary — Full-screen modal for browsing and selecting document templates.
 *
 * Props:
 *   - isOpen       : boolean
 *   - onClose      : () => void
 *   - onSelect     : (template) => void
 *   - mode         : 'general' | 'legal'
 */
export default function TemplateLibrary({ isOpen, onClose, onSelect, mode = "general" }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [jurisdiction, setJurisdiction] = useState("Pan-India");
  const [hoveredId, setHoveredId] = useState(null);
  const searchRef = useRef(null);

  const JURISDICTIONS = [
    "Pan-India", "Maharashtra", "Delhi", "Karnataka", 
    "Tamil Nadu", "Telangana", "Gujarat", "West Bengal"
  ];

  // Focus search on open
  useEffect(() => {
    if (isOpen && searchRef.current) {
      const focusTimer = setTimeout(() => searchRef.current?.focus(), 200);
      return () => clearTimeout(focusTimer);
    }
    if (!isOpen) {
      const resetTimer = setTimeout(() => {
        setSearchQuery("");
        setActiveCategory("all");
      }, 0);
      return () => clearTimeout(resetTimer);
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

  // Filtered templates
  const templates = useMemo(() => {
    if (searchQuery.trim()) return searchTemplates(searchQuery);
    return getTemplatesByCategory(activeCategory);
  }, [activeCategory, searchQuery]);

  if (!isOpen) return null;

  const isLegal = mode === "legal";

  return (
    <div
      className="template-library-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="template-library-modal">
        {/* ── Header ──────────────────────────────────── */}
        <div className="template-library-header">
          <div className="template-library-header-left">
            <div className="template-library-header-icon">
              <Sparkles size={20} />
            </div>
            <div>
              <h2 className="template-library-title">Template Library</h2>
              <p className="template-library-subtitle">
                Choose a template to get started quickly
              </p>
            </div>
          </div>
          <button
            className="template-library-close"
            onClick={onClose}
            title="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* ── Search ──────────────────────────────────── */}
        <div className="template-library-search-wrap">
          <Search
            size={16}
            className="template-library-search-icon"
          />
          <input
            ref={searchRef}
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="template-library-search"
          />
          {searchQuery && (
            <button
              className="template-library-search-clear"
              onClick={() => setSearchQuery("")}
            >
              <X size={14} />
            </button>
          )}

          {/* Jurisdiction Dropdown */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginLeft: "16px", background: "var(--bg-secondary)", padding: "4px 12px", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
            <MapPin size={16} color="var(--text-muted)" />
            <select
              value={jurisdiction}
              onChange={(e) => setJurisdiction(e.target.value)}
              style={{
                border: "none",
                background: "transparent",
                color: "var(--text-primary)",
                fontSize: "0.9rem",
                fontWeight: 500,
                outline: "none",
                cursor: "pointer",
                padding: "4px"
              }}
            >
              {JURISDICTIONS.map(j => <option key={j} value={j}>{j}</option>)}
            </select>
          </div>
        </div>

        {/* ── Body: Categories + Grid ──────────────────── */}
        <div className="template-library-body">
          {/* Category tabs (left sidebar) */}
          <div className="template-library-categories">
            {TEMPLATE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setActiveCategory(cat.id);
                  setSearchQuery("");
                }}
                className={`template-category-btn ${activeCategory === cat.id && !searchQuery ? "active" : ""}`}
              >
                <span className="template-category-icon">{cat.icon}</span>
                <span className="template-category-label">{cat.label}</span>
                <span className="template-category-count">
                  {cat.id === "all"
                    ? getTemplatesByCategory("all").length
                    : getTemplatesByCategory(cat.id).length}
                </span>
              </button>
            ))}
          </div>

          {/* Template grid */}
          <div className="template-library-grid-wrap">
            {templates.length === 0 ? (
              <div className="template-library-empty">
                <FileText size={40} strokeWidth={1} />
                <p>No templates found for &quot;{searchQuery}&quot;</p>
              </div>
            ) : (
              <div className="template-library-grid">
                {templates.map((template) => (
                  <button
                    key={template.id}
                    className={`template-card ${hoveredId === template.id ? "hovered" : ""}`}
                    onMouseEnter={() => setHoveredId(template.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => {
                      onSelect(template, jurisdiction);
                      onClose();
                    }}
                  >
                    <div className="template-card-icon">
                      <span>{template.icon}</span>
                    </div>
                    <div className="template-card-content">
                      <h3 className="template-card-name">{template.name}</h3>
                      <p className="template-card-desc">{template.description}</p>
                      <div className="template-card-tags">
                        {template.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="template-card-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="template-card-arrow">
                      <ChevronRight size={16} />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
