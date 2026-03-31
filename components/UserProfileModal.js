"use client";

import { useMemo, useState } from "react";
import { X, Save, User, Building2, Settings, Sparkles, ShieldCheck } from "lucide-react";
import { getProfile, updateProfile } from "../lib/userProfile";

const F = "Inter,Segoe UI,system-ui,sans-serif";
const KF = `
@keyframes pmSlide {
  from { opacity: 0; transform: translateY(30px) scale(.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
`;

const safeProfile = (p) => ({
  personal: {
    fullName: p?.personal?.fullName || "",
    email: p?.personal?.email || "",
    phone: p?.personal?.phone || "",
    address: p?.personal?.address || "",
    city: p?.personal?.city || "",
  },
  company: {
    companyName: p?.company?.companyName || "",
    jurisdiction: p?.company?.jurisdiction || "New Delhi",
    gstin: p?.company?.gstin || "",
    pan: p?.company?.pan || "",
  },
  preferences: {
    autoSaveVersions: !!p?.preferences?.autoSaveVersions,
  },
});

function Field({ label, children, helper }) {
  return (
    <div>
      <label
        style={{
          display: "block",
          fontSize: 12,
          fontWeight: 700,
          color: "#475569",
          marginBottom: 6,
          fontFamily: F,
        }}
      >
        {label}
      </label>
      {children}
      {helper ? (
        <p
          style={{
            margin: "5px 0 0",
            fontSize: 11,
            color: "#94a3b8",
            fontFamily: F,
          }}
        >
          {helper}
        </p>
      ) : null}
    </div>
  );
}

export default function UserProfileModal({ isOpen, onClose }) {
  const [profile, setProfile] = useState(() => safeProfile(getProfile()));
  const [activeTab, setActiveTab] = useState("personal");
  const [saved, setSaved] = useState(false);

  const handleInputChange = (section, field, value) => {
    setProfile((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const inputStyle = useMemo(
    () => ({
      width: "100%",
      height: 40,
      borderRadius: 12,
      border: "1.5px solid #e5e7eb",
      background: "#fff",
      padding: "0 12px",
      fontSize: 13,
      color: "#0f172a",
      fontFamily: F,
      outline: "none",
      boxSizing: "border-box",
    }),
    [],
  );

  const textareaStyle = useMemo(
    () => ({
      width: "100%",
      borderRadius: 12,
      border: "1.5px solid #e5e7eb",
      background: "#fff",
      padding: "10px 12px",
      fontSize: 13,
      color: "#0f172a",
      fontFamily: F,
      outline: "none",
      resize: "vertical",
      minHeight: 98,
      boxSizing: "border-box",
    }),
    [],
  );

  const handleSave = () => {
    updateProfile(profile);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose?.();
    }, 650);
  };

  if (!isOpen) return null;

  const tabs = [
    { id: "personal", label: "Personal", icon: User },
    { id: "company", label: "Company", icon: Building2 },
    { id: "preferences", label: "Preferences", icon: Settings },
  ];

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
          minHeight: "min(640px, 88vh)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxShadow: "0 25px 60px rgba(99,102,241,0.18), 0 2px 8px rgba(0,0,0,0.08)",
          border: "1px solid rgba(99,102,241,0.1)",
          animation: "pmSlide 0.35s cubic-bezier(0.16,1,0.3,1)",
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
                <User size={20} />
              </div>
              <h2
                style={{
                  margin: 0,
                  fontSize: 38,
                  lineHeight: 1,
                  fontWeight: 800,
                  color: "#1a1a2e",
                  letterSpacing: "-0.01em",
                  fontFamily: F,
                }}
              >
                Profile & Settings
              </h2>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: "#888", paddingLeft: 54, fontFamily: F }}>
              Manage your information and preferences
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
            aria-label="Close profile modal"
          >
            <X size={22} />
          </button>
        </div>

        <div
          style={{
            padding: "12px 26px",
            borderBottom: "1px solid #eee",
            background: "#fafafc",
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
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
                <Icon size={13} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "18px 26px 24px",
            background: "#fafafc",
            fontFamily: F,
          }}
        >
          {activeTab === "personal" && (
            <div
              style={{
                border: "1.5px solid #e8e8ee",
                borderRadius: 16,
                background: "#fff",
                padding: 16,
              }}
            >
              <h3 style={{ margin: "0 0 14px", fontSize: 16, fontWeight: 800, color: "#1a1a2e", fontFamily: F }}>
                Personal Information
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 12 }}>
                <Field label="Full Name">
                  <input
                    value={profile.personal.fullName}
                    onChange={(e) => handleInputChange("personal", "fullName", e.target.value)}
                    placeholder="John Doe"
                    style={inputStyle}
                  />
                </Field>
                <Field label="Email Address">
                  <input
                    type="email"
                    value={profile.personal.email}
                    onChange={(e) => handleInputChange("personal", "email", e.target.value)}
                    placeholder="john@example.com"
                    style={inputStyle}
                  />
                </Field>
                <Field label="Phone Number">
                  <input
                    type="tel"
                    value={profile.personal.phone}
                    onChange={(e) => handleInputChange("personal", "phone", e.target.value)}
                    placeholder="+91 98765 43210"
                    style={inputStyle}
                  />
                </Field>
                <Field label="City">
                  <input
                    value={profile.personal.city || ""}
                    onChange={(e) => handleInputChange("personal", "city", e.target.value)}
                    placeholder="e.g., Mumbai"
                    style={inputStyle}
                  />
                </Field>
              </div>
              <div style={{ marginTop: 12 }}>
                <Field label="Address">
                  <textarea
                    value={profile.personal.address}
                    onChange={(e) => handleInputChange("personal", "address", e.target.value)}
                    placeholder="123 Main Street..."
                    style={textareaStyle}
                  />
                </Field>
              </div>
            </div>
          )}

          {activeTab === "company" && (
            <div style={{ display: "grid", gap: 12 }}>
              <div
                style={{
                  border: "1.5px solid #e8e8ee",
                  borderRadius: 16,
                  background: "#fff",
                  padding: 16,
                }}
              >
                <h3 style={{ margin: "0 0 14px", fontSize: 16, fontWeight: 800, color: "#1a1a2e", fontFamily: F }}>
                  Company Details
                </h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 12 }}>
                  <Field label="Company Name">
                    <input
                      value={profile.company.companyName}
                      onChange={(e) => handleInputChange("company", "companyName", e.target.value)}
                      placeholder="Acme Pvt Ltd"
                      style={inputStyle}
                    />
                  </Field>
                  <Field label="Default Jurisdiction">
                    <select
                      value={profile.company.jurisdiction}
                      onChange={(e) => handleInputChange("company", "jurisdiction", e.target.value)}
                      style={inputStyle}
                    >
                      <option>New Delhi</option>
                      <option>Mumbai</option>
                      <option>Bangalore</option>
                      <option>Chennai</option>
                      <option>Kolkata</option>
                      <option>Pune</option>
                      <option>Hyderabad</option>
                      <option>Ahmedabad</option>
                    </select>
                  </Field>
                  <Field label="GSTIN" helper="15-digit GST identification number">
                    <input
                      value={profile.company.gstin}
                      onChange={(e) => handleInputChange("company", "gstin", e.target.value)}
                      placeholder="22ABCDE1234F1Z5"
                      style={inputStyle}
                    />
                  </Field>
                  <Field label="PAN" helper="10-digit PAN number">
                    <input
                      value={profile.company.pan}
                      onChange={(e) => handleInputChange("company", "pan", e.target.value)}
                      placeholder="ABCDE1234F"
                      style={inputStyle}
                    />
                  </Field>
                </div>
              </div>

              <div
                style={{
                  borderRadius: 14,
                  border: "1px solid #c7d2fe",
                  background: "linear-gradient(135deg,#eef2ff,#f5f3ff)",
                  padding: 12,
                  display: "flex",
                  gap: 10,
                }}
              >
                <Sparkles size={16} style={{ color: "#4f46e5", marginTop: 2, flexShrink: 0 }} />
                <p style={{ margin: 0, fontSize: 12.5, color: "#4c1d95", lineHeight: 1.45, fontFamily: F }}>
                  Keep GSTIN, PAN, and jurisdiction updated to make legal drafts more accurate.
                </p>
              </div>
            </div>
          )}

          {activeTab === "preferences" && (
            <div style={{ display: "grid", gap: 12 }}>
              <div
                style={{
                  border: "1.5px solid #e8e8ee",
                  borderRadius: 16,
                  background: "#fff",
                  padding: 16,
                }}
              >
                <h3 style={{ margin: "0 0 14px", fontSize: 16, fontWeight: 800, color: "#1a1a2e", fontFamily: F }}>
                  Preferences
                </h3>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    border: "1.5px solid #e8e8ee",
                    borderRadius: 12,
                    padding: "11px 12px",
                    gap: 10,
                  }}
                >
                  <div>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#1f2937", fontFamily: F }}>
                      Auto-save versions
                    </p>
                    <p style={{ margin: "3px 0 0", fontSize: 12, color: "#6b7280", fontFamily: F }}>
                      Save periodic version snapshots while editing.
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      handleInputChange(
                        "preferences",
                        "autoSaveVersions",
                        !profile.preferences.autoSaveVersions,
                      )
                    }
                    style={{
                      width: 44,
                      height: 24,
                      borderRadius: 999,
                      border: "none",
                      background: profile.preferences.autoSaveVersions
                        ? "linear-gradient(135deg,#6366f1,#8b5cf6)"
                        : "#d1d5db",
                      position: "relative",
                      cursor: "pointer",
                      flexShrink: 0,
                    }}
                    aria-label="Toggle auto-save versions"
                  >
                    <span
                      style={{
                        position: "absolute",
                        top: 2,
                        left: profile.preferences.autoSaveVersions ? 22 : 2,
                        width: 20,
                        height: 20,
                        borderRadius: "50%",
                        background: "#fff",
                        transition: "left 0.15s ease",
                      }}
                    />
                  </button>
                </div>
              </div>

              <div
                style={{
                  borderRadius: 14,
                  border: "1px solid #bbf7d0",
                  background: "linear-gradient(135deg,#ecfdf5,#f0fdf4)",
                  padding: 12,
                  display: "flex",
                  gap: 10,
                }}
              >
                <ShieldCheck size={16} style={{ color: "#15803d", marginTop: 2, flexShrink: 0 }} />
                <p style={{ margin: 0, fontSize: 12.5, color: "#166534", lineHeight: 1.45, fontFamily: F }}>
                  Your profile data is used only for drafting support and quick boilerplate filling.
                </p>
              </div>
            </div>
          )}
        </div>

        <div
          style={{
            borderTop: "1px solid #eee",
            background: "#fff",
            padding: "14px 26px",
            display: "flex",
            justifyContent: "flex-end",
            gap: 10,
          }}
        >
          <button
            onClick={onClose}
            style={{
              height: 38,
              borderRadius: 10,
              border: "1.5px solid #d1d5db",
              background: "#fff",
              color: "#4b5563",
              fontSize: 13,
              fontWeight: 700,
              fontFamily: F,
              padding: "0 14px",
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            style={{
              height: 38,
              borderRadius: 10,
              border: "none",
              background: saved
                ? "linear-gradient(135deg,#16a34a,#22c55e)"
                : "linear-gradient(135deg,#6366f1,#8b5cf6)",
              color: "#fff",
              fontSize: 13,
              fontWeight: 700,
              fontFamily: F,
              padding: "0 14px",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              boxShadow: "0 6px 16px rgba(99,102,241,0.25)",
            }}
          >
            {saved ? (
              "Saved"
            ) : (
              <>
                <Save size={14} /> Save Profile
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
