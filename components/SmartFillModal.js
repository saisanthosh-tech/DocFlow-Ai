"use client";

import { useState, useEffect, useCallback } from "react";
import {
  User,
  Building2,
  CreditCard,
  Scale,
  X,
  Wand2,
  CheckCircle2,
  Save,
  Trash2,
} from "lucide-react";
import {
  getProfile,
  saveProfile,
  clearProfile,
  detectFillablePlaceholders,
  applySmartFill,
  getProfileFieldGroups,
} from "../lib/userProfileStore";

const GROUP_ICONS = {
  Personal: <User size={14} />,
  Business: <Building2 size={14} />,
  Banking: <CreditCard size={14} />,
  "Legal Defaults": <Scale size={14} />,
};

/**
 * SmartFillModal — Profile manager + auto-fill panel.
 */
export default function SmartFillModal({
  isOpen,
  onClose,
  docHtml = "",
  onApplyFill,
  mode = "general",
}) {
  const [profile, setProfile] = useState({});
  const [activeTab, setActiveTab] = useState("fill"); // 'fill' | 'profile'
  const [saved, setSaved] = useState(false);
  const [fillResult, setFillResult] = useState(null);

  // Load profile on open
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setProfile(getProfile());
        const result = detectFillablePlaceholders(docHtml);
        setFillResult(result);
        setSaved(false);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen, docHtml]);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape" && isOpen) onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  // Save profile
  const handleSave = useCallback(() => {
    saveProfile(profile);
    setSaved(true);
    // Refresh fill detection
    setFillResult(detectFillablePlaceholders(docHtml));
    setTimeout(() => setSaved(false), 2000);
  }, [profile, docHtml]);

  // Apply smart fill
  const handleApplyFill = useCallback(() => {
    const filled = applySmartFill(docHtml);
    onApplyFill?.(filled);
    onClose();
  }, [docHtml, onApplyFill, onClose]);

  // Clear profile
  const handleClear = useCallback(() => {
    const empty = clearProfile();
    setProfile(empty);
    setFillResult(detectFillablePlaceholders(docHtml));
  }, [docHtml]);

  // Update field
  const handleFieldChange = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const fieldGroups = getProfileFieldGroups();

  if (!isOpen) return null;

  return (
    <div className="compliance-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="compliance-panel" style={{ width: 420 }}>
        {/* Header */}
        <div className="compliance-header">
          <div className="compliance-header-left">
            <div className="compliance-header-icon" style={{ background: "rgba(139,92,246,0.1)", color: "#8b5cf6" }}>
              <Wand2 size={18} />
            </div>
            <div>
              <h3 className="compliance-title">Smart Fill</h3>
              <p className="compliance-subtitle">Auto-fill document placeholders</p>
            </div>
          </div>
          <button className="compliance-close" onClick={onClose}><X size={16} /></button>
        </div>

        {/* Tabs */}
        <div style={{
          display: "flex",
          borderBottom: "1px solid var(--border-color)",
          flexShrink: 0,
        }}>
          {[
            { key: "fill", label: "Auto Fill", icon: <Wand2 size={13} /> },
            { key: "profile", label: "My Profile", icon: <User size={13} /> },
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
        <div className="compliance-content">
          {activeTab === "fill" ? (
            /* ── Auto Fill Tab ─────────────────────────── */
            <div>
              {fillResult && (
                <>
                  {/* Summary */}
                  <div style={{
                    display: "flex", gap: "8px", marginBottom: "16px",
                  }}>
                    <div style={{
                      flex: 1, padding: "12px", borderRadius: "8px",
                      background: "rgba(22,163,74,0.06)", textAlign: "center",
                    }}>
                      <div style={{ fontSize: "1.3rem", fontWeight: 800, color: "#16a34a" }}>
                        {fillResult.fillable.length}
                      </div>
                      <div style={{ fontSize: "0.65rem", fontWeight: 600, color: "#16a34a", textTransform: "uppercase" }}>
                        Can Fill
                      </div>
                    </div>
                    <div style={{
                      flex: 1, padding: "12px", borderRadius: "8px",
                      background: "rgba(234,179,8,0.06)", textAlign: "center",
                    }}>
                      <div style={{ fontSize: "1.3rem", fontWeight: 800, color: "#eab308" }}>
                        {fillResult.unfillable.length}
                      </div>
                      <div style={{ fontSize: "0.65rem", fontWeight: 600, color: "#eab308", textTransform: "uppercase" }}>
                        Need Input
                      </div>
                    </div>
                  </div>

                  {/* Fillable items */}
                  {fillResult.fillable.length > 0 && (
                    <div style={{ marginBottom: "16px" }}>
                      <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "8px", letterSpacing: "0.04em" }}>
                        Ready to Fill
                      </div>
                      {fillResult.fillable.map((item) => (
                        <div key={item.placeholder} style={{
                          display: "flex", alignItems: "center", justifyContent: "space-between",
                          padding: "8px 10px", borderRadius: "6px",
                          background: "rgba(22,163,74,0.04)", marginBottom: "4px",
                          fontSize: "0.78rem",
                        }}>
                          <span style={{ color: "var(--text-secondary)" }}>[{item.placeholder}]</span>
                          <span style={{ fontWeight: 600, color: "#16a34a", display: "flex", alignItems: "center", gap: "4px" }}>
                            <CheckCircle2 size={12} /> {item.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Unfillable items */}
                  {fillResult.unfillable.length > 0 && (
                    <div style={{ marginBottom: "16px" }}>
                      <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "8px", letterSpacing: "0.04em" }}>
                        Need Manual Input
                      </div>
                      {fillResult.unfillable.map((p) => (
                        <div key={p} style={{
                          padding: "6px 10px", borderRadius: "6px",
                          background: "rgba(234,179,8,0.04)", marginBottom: "4px",
                          fontSize: "0.78rem", color: "#b45309",
                        }}>
                          [{p}]
                        </div>
                      ))}
                    </div>
                  )}

                  {fillResult.fillable.length === 0 && fillResult.unfillable.length === 0 && (
                    <div style={{
                      textAlign: "center", padding: "40px 0", color: "var(--text-muted)",
                    }}>
                      <Wand2 size={32} style={{ margin: "0 auto 12px", opacity: 0.3 }} />
                      <p style={{ fontWeight: 600 }}>No placeholders found</p>
                      <p style={{ fontSize: "0.72rem" }}>Load a template to see auto-fill options</p>
                    </div>
                  )}

                  {/* Apply button */}
                  {fillResult.fillable.length > 0 && (
                    <button
                      onClick={handleApplyFill}
                      style={{
                        display: "flex", alignItems: "center", justifyContent: "center",
                        gap: "6px", width: "100%", padding: "10px",
                        borderRadius: "8px", border: "none",
                        background: "linear-gradient(135deg, #8b5cf6, #6d28d9)",
                        color: "white", fontSize: "0.82rem", fontWeight: 600,
                        fontFamily: "var(--font-sans)", cursor: "pointer",
                        transition: "all 0.15s",
                      }}
                    >
                      <Wand2 size={14} />
                      Fill {fillResult.fillable.length} Placeholder{fillResult.fillable.length > 1 ? "s" : ""}
                    </button>
                  )}
                </>
              )}
            </div>
          ) : (
            /* ── Profile Tab ─────────────────────────── */
            <div>
              {fieldGroups.map((group) => (
                <div key={group.label} style={{ marginBottom: "16px" }}>
                  <div style={{
                    display: "flex", alignItems: "center", gap: "6px",
                    fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)",
                    textTransform: "uppercase", marginBottom: "8px",
                    letterSpacing: "0.04em",
                  }}>
                    {GROUP_ICONS[group.label]} {group.label}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {group.fields.map((field) => (
                      <div key={field.key} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <label style={{
                          width: 120, flexShrink: 0,
                          fontSize: "0.75rem", fontWeight: 500,
                          color: "var(--text-secondary)",
                        }}>
                          {field.label}
                        </label>
                        <input
                          type="text"
                          value={profile[field.key] || ""}
                          onChange={(e) => handleFieldChange(field.key, e.target.value)}
                          placeholder={field.label}
                          style={{
                            flex: 1, padding: "6px 10px", borderRadius: "6px",
                            border: "1px solid var(--border-color)",
                            background: "var(--bg-primary)", fontSize: "0.78rem",
                            fontFamily: "var(--font-sans)", color: "var(--text-primary)",
                            outline: "none", transition: "border-color 0.15s",
                          }}
                          onFocus={(e) => e.target.style.borderColor = "var(--accent)"}
                          onBlur={(e) => e.target.style.borderColor = "var(--border-color)"}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* Actions */}
              <div style={{ display: "flex", gap: "8px", paddingTop: "12px", borderTop: "1px solid var(--border-color)" }}>
                <button
                  onClick={handleClear}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "center",
                    gap: "4px", padding: "8px 14px", borderRadius: "8px",
                    border: "1px solid var(--border-color)", background: "var(--bg-primary)",
                    color: "var(--text-muted)", fontSize: "0.78rem", fontWeight: 500,
                    fontFamily: "var(--font-sans)", cursor: "pointer", transition: "all 0.15s",
                  }}
                >
                  <Trash2 size={12} /> Clear
                </button>
                <button
                  onClick={handleSave}
                  style={{
                    flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
                    gap: "6px", padding: "8px", borderRadius: "8px", border: "none",
                    background: saved ? "#16a34a" : "var(--accent)",
                    color: "white", fontSize: "0.82rem", fontWeight: 600,
                    fontFamily: "var(--font-sans)", cursor: "pointer", transition: "all 0.15s",
                  }}
                >
                  {saved ? <><CheckCircle2 size={14} /> Saved!</> : <><Save size={14} /> Save Profile</>}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
