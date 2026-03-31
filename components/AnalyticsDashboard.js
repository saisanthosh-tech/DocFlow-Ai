"use client";

import { useMemo } from "react";
import { 
  X, 
  BarChart2, 
  Clock, 
  Type, 
  FileText, 
  AlertTriangle,
  Zap
} from "lucide-react";
import { analyzeDocument } from "../lib/analyticsEngine";

export default function AnalyticsDashboard({ isOpen, onClose, docHtml }) {
  const stats = useMemo(
    () => (isOpen ? analyzeDocument(docHtml) : null),
    [isOpen, docHtml],
  );

  if (!isOpen) return null;

  return (
    <div
      className="analytics-panel"
      style={{
        position: "fixed",
        top: 0,
        right: 0,
        width: "360px",
        height: "100vh",
        background: "var(--bg-secondary)",
        borderLeft: "1px solid var(--border-color)",
        boxShadow: "-8px 0 24px rgba(0,0,0,0.06)",
        zIndex: 1000,
        display: "flex",
        flexDirection: "column",
        animation: "slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "20px 24px",
          borderBottom: "1px solid var(--border-color)",
          background: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: "10px",
              background: "rgba(139, 92, 246, 0.1)",
              color: "#8b5cf6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <BarChart2 size={20} strokeWidth={2.5} />
          </div>
          <div>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>
              Analytics
            </h2>
            <p style={{ fontSize: "0.80rem", color: "var(--text-muted)", margin: 0 }}>
              Document structure & readability
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            color: "var(--text-muted)",
            display: "flex",
            padding: 4,
            transition: "color 0.2s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text-primary)")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
        >
          <X size={20} />
        </button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: "24px" }}>
        {stats ? (
          <>
            {/* Quick Metrics Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              {/* Reading Time */}
              <div style={{ background: "#ffffff", padding: "16px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--text-muted)", marginBottom: "8px" }}>
                  <Clock size={16} /> <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>Read Time</span>
                </div>
                <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "var(--text-primary)" }}>
                  {stats.readingTime} <span style={{ fontSize: "0.9rem", color: "var(--text-muted)", fontWeight: 500 }}>min</span>
                </div>
              </div>

              {/* Word Count */}
              <div style={{ background: "#ffffff", padding: "16px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--text-muted)", marginBottom: "8px" }}>
                  <Type size={16} /> <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>Word Count</span>
                </div>
                <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "var(--text-primary)" }}>
                  {stats.wordCount.toLocaleString()}
                </div>
              </div>

              {/* Sentences */}
              <div style={{ background: "#ffffff", padding: "16px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--text-muted)", marginBottom: "8px" }}>
                  <FileText size={16} /> <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>Sentences</span>
                </div>
                <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "var(--text-primary)" }}>
                  {stats.sentenceCount}
                </div>
              </div>

              {/* Clauses */}
              <div style={{ background: "#ffffff", padding: "16px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--text-muted)", marginBottom: "8px" }}>
                  <FileText size={16} /> <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>Est. Clauses</span>
                </div>
                <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "var(--text-primary)" }}>
                  {stats.clauseCount}
                </div>
              </div>
            </div>

            {/* Readability Score */}
            <div style={{ background: "#ffffff", padding: "20px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--text-primary)", margin: "0 0 16px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                <Zap size={16} color="#8b5cf6" />
                Readability Score
              </h3>
              
              <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
                <div style={{ 
                  width: "80px", 
                  height: "80px", 
                  borderRadius: "50%", 
                  border: `6px solid ${stats.readabilityColor}`, 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center",
                  fontSize: "1.6rem",
                  fontWeight: 700,
                  color: "var(--text-primary)"
                }}>
                  {stats.fleschScore}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "1rem", fontWeight: 600, color: stats.readabilityColor }}>
                    {stats.readabilityGrade}
                  </div>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", margin: "4px 0 0", lineHeight: 1.4 }}>
                    Based on Flesch-Kincaid scale. Aim for 60+ for general audiences.
                  </p>
                </div>
              </div>
            </div>

            {/* Complexity Issues */}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--text-primary)", margin: "8px 0 0 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                Complexity Issues
                <span style={{ 
                  background: stats.complexityIssues.length > 0 ? "#fee2e2" : "#dcfce3", 
                  color: stats.complexityIssues.length > 0 ? "#ef4444" : "#22c55e", 
                  padding: "2px 8px", 
                  borderRadius: "12px", 
                  fontSize: "0.75rem" 
                }}>
                  {stats.complexityIssues.length} found
                </span>
              </h3>
              
              {stats.complexityIssues.length === 0 ? (
                <div style={{ padding: "16px", background: "#f8fafc", borderRadius: "12px", border: "1px dashed #cbd5e1", textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem" }}>
                  Great job! No major complexity issues found.
                </div>
              ) : (
                stats.complexityIssues.map((issue, idx) => (
                  <div key={idx} style={{ 
                    padding: "16px", 
                    background: "#fffbeb", 
                    borderRadius: "12px", 
                    border: "1px solid #fde68a" 
                  }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", marginBottom: "8px" }}>
                      <AlertTriangle size={16} color="#d97706" style={{ marginTop: "2px" }} />
                      <p style={{ fontSize: "0.85rem", color: "#92400e", margin: 0, fontWeight: 500, lineHeight: 1.4 }}>
                        {issue.text}
                      </p>
                    </div>
                    <p style={{ fontSize: "0.8rem", color: "#b45309", margin: "8px 0 0 24px", fontStyle: "italic" }}>
                      Suggestion: {issue.suggestion}
                    </p>
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <div style={{ display: "flex", justifyContent: "center", padding: "40px" }}>
            <p style={{ color: "var(--text-muted)" }}>Analyzing document...</p>
          </div>
        )}
      </div>
    </div>
  );
}
