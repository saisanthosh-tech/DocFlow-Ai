"use client";

import { useState, useEffect, useRef } from "react";
import { Sparkles, Languages, ShieldAlert, AlignLeft, X, Loader2 } from "lucide-react";

/**
 * EditorContextMenu
 * 
 * A floating toolbar that appears when text is selected in the editor.
 * Offers AI actions like Simplify, Translate, Risk Analysis, and Summarize.
 */
export default function EditorContextMenu({
  selectedText,
  position,
  onAction,
  onClose
}) {
  const [loadingAction, setLoadingAction] = useState(null);
  const menuRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  if (!selectedText || !position) return null;

  const handleAction = async (action) => {
    setLoadingAction(action.id);
    try {
      await action.handler(selectedText);
    } catch (err) {
      console.error("AI Action Failed", err);
    } finally {
      setLoadingAction(null);
      onClose();
    }
  };

  const actions = [
    {
      id: "simplify",
      label: "Simplify",
      icon: <AlignLeft size={14} />,
      handler: () => onAction("simplify", selectedText),
      color: "#3b82f6" // Blue
    },
    {
      id: "risk",
      label: "Scan Risk",
      icon: <ShieldAlert size={14} />,
      handler: () => onAction("risk", selectedText),
      color: "#ef4444" // Red
    },
    {
      id: "translate",
      label: "Translate (हिंदी)",
      icon: <Languages size={14} />,
      handler: () => onAction("translate", selectedText),
      color: "#f59e0b" // Orange
    },
    {
      id: "summarize",
      label: "Summarize",
      icon: <Sparkles size={14} />,
      handler: () => onAction("summarize", selectedText),
      color: "#8b5cf6" // Purple
    }
  ];

  return (
    <div
      ref={menuRef}
      style={{
        position: "absolute",
        top: position.top - 45, // Position slightly above the selection
        left: position.left,
        transform: "translateX(-50%)", // Center above cursor
        zIndex: 9000,
        display: "flex",
        alignItems: "center",
        gap: "4px",
        background: "var(--bg-secondary)",
        border: "1px solid var(--border-color)",
        borderRadius: "8px",
        padding: "4px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        animation: "fadeUp 0.15s ease-out",
        whiteSpace: "nowrap"
      }}
    >
      <div style={{ padding: "0 8px", fontSize: "0.7rem", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.05em", borderRight: "1px solid var(--border-color)", marginRight: "4px" }}>
        AI
      </div>
      
      {actions.map((action) => (
        <button
          key={action.id}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => handleAction(action)}
          disabled={loadingAction !== null}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "6px 10px",
            borderRadius: "6px",
            border: "none",
            background: "transparent",
            color: "var(--text-primary)",
            fontSize: "0.8rem",
            fontWeight: 500,
            cursor: loadingAction ? "not-allowed" : "pointer",
            transition: "all 0.1s",
            opacity: loadingAction && loadingAction !== action.id ? 0.5 : 1
          }}
          onMouseEnter={(e) => {
            if (!loadingAction) e.currentTarget.style.background = "var(--bg-hover)";
          }}
          onMouseLeave={(e) => {
            if (!loadingAction) e.currentTarget.style.background = "transparent";
          }}
        >
          {loadingAction === action.id ? (
            <Loader2 size={14} className="animate-spin" color={action.color} />
          ) : (
            <span style={{ color: action.color, display: "flex" }}>{action.icon}</span>
          )}
          {action.label}
        </button>
      ))}

      <div style={{ width: "1px", height: "16px", background: "var(--border-color)", margin: "0 4px" }} />
      
      <button
        onClick={onClose}
        style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          width: "24px", height: "24px", borderRadius: "4px", border: "none",
          background: "transparent", color: "var(--text-muted)", cursor: "pointer",
        }}
        onMouseEnter={(e) => e.currentTarget.style.color = "var(--text-primary)"}
        onMouseLeave={(e) => e.currentTarget.style.color = "var(--text-muted)"}
      >
        <X size={14} />
      </button>
      
      {/* Down arrow triangle */}
      <div style={{
        position: "absolute",
        bottom: "-6px",
        left: "50%",
        transform: "translateX(-50%)",
        width: "0",
        height: "0",
        borderLeft: "6px solid transparent",
        borderRight: "6px solid transparent",
        borderTop: "6px solid var(--bg-secondary)",
        filter: "drop-shadow(0 2px 1px rgba(0,0,0,0.05))"
      }} />
    </div>
  );
}
