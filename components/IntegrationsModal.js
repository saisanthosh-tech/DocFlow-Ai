"use client";

import { useState, useEffect } from "react";
import { X, Blocks, ChevronRight, Activity } from "lucide-react";

const INTEGRATIONS = [
  {
    id: "tally",
    name: "TallyPrime",
    description: "Sync invoices and legal notices directly with your Tally ledger.",
    icon: "📊",
    color: "#6366f1",
    popular: true
  },
  {
    id: "zoho",
    name: "Zoho Books",
    description: "Export executed contracts and trigger automated billing.",
    icon: "💼",
    color: "#16a34a",
    popular: false
  },
  {
    id: "google",
    name: "Google Workspace",
    description: "Auto-save all signed documents securely to Google Drive.",
    icon: "☁️",
    color: "#ea4335",
    popular: true
  },
  {
    id: "slack",
    name: "Slack",
    description: "Get notifications when a contract is signed or rejected.",
    icon: "💬",
    color: "#7c3aed",
    popular: false
  }
];

export default function IntegrationsModal({ isOpen, onClose }) {
  const [connections, setConnections] = useState({});
  const [connecting, setConnecting] = useState(null);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [hoveredBtn, setHoveredBtn] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("docflow_integrations");
      if (saved) {
        const timer = setTimeout(() => setConnections(JSON.parse(saved)), 0);
        return () => clearTimeout(timer);
      }
    }
  }, [isOpen]);

  const toggleConnection = (id) => {
    if (connections[id]) {
      const newConns = { ...connections };
      delete newConns[id];
      setConnections(newConns);
      localStorage.setItem("docflow_integrations", JSON.stringify(newConns));
    } else {
      setConnecting(id);
      setTimeout(() => {
        const newConns = { ...connections, [id]: true };
        setConnections(newConns);
        setConnecting(null);
        localStorage.setItem("docflow_integrations", JSON.stringify(newConns));
      }, 1500);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 3000,
      background: "rgba(0,0,0,0.45)",
      backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
      display: "flex", justifyContent: "center", alignItems: "center",
      padding: 20,
    }}>
      <div style={{
        background: "#fff",
        borderRadius: 24,
        width: "100%", maxWidth: 680,
        maxHeight: "88vh",
        display: "flex", flexDirection: "column",
        overflow: "hidden",
        boxShadow: "0 25px 60px rgba(99,102,241,0.18), 0 2px 8px rgba(0,0,0,0.08)",
        border: "1px solid rgba(99,102,241,0.1)",
        animation: "slideUp 0.35s cubic-bezier(0.16,1,0.3,1)",
      }}>

        {/* ── Header ── */}
        <div style={{ background: "red", color: "white", padding: 10, textAlign: "center", fontWeight: 900, fontSize: 18 }}>
          DEBUG: NEW INLINE STYLES VERSION LOADED
        </div>
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "24px 28px",
          borderBottom: "1px solid #f1f1f4",
          background: "linear-gradient(135deg, #fafaff 0%, #fff 100%)",
        }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 14,
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff",
                boxShadow: "0 6px 20px rgba(99,102,241,0.35)",
              }}>
                <Blocks size={22} />
              </div>
              <h2 style={{
                fontSize: 22, fontWeight: 800, color: "#1a1a2e",
                letterSpacing: "-0.02em", margin: 0,
                fontFamily: "'Inter','Segoe UI',sans-serif",
              }}>Integrations Hub</h2>
            </div>
            <p style={{
              fontSize: 14, color: "#888", margin: 0, paddingLeft: 58,
              fontFamily: "'Inter','Segoe UI',sans-serif",
            }}>Connect your favorite tools to automate workflows.</p>
          </div>
          <button onClick={onClose} style={{
            background: "none", border: "none", cursor: "pointer",
            color: "#999", padding: 8, borderRadius: 10,
            display: "flex", alignItems: "center",
            transition: "all 0.2s",
          }}
            onMouseEnter={e => { e.currentTarget.style.background = "#f3f4f6"; e.currentTarget.style.color = "#333"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "#999"; }}
          >
            <X size={22} />
          </button>
        </div>

        {/* ── Cards List ── */}
        <div style={{
          flex: 1, overflowY: "auto",
          padding: "24px 28px",
          background: "#fafafc",
          display: "flex", flexDirection: "column", gap: 16,
        }}>
          {INTEGRATIONS.map((app) => {
            const isConnected = connections[app.id];
            const isHovered = hoveredCard === app.id;

            return (
              <div
                key={app.id}
                onMouseEnter={() => setHoveredCard(app.id)}
                onMouseLeave={() => setHoveredCard(null)}
                style={{
                  display: "flex", alignItems: "center", gap: 20,
                  padding: "20px 24px",
                  borderRadius: 20,
                  background: isConnected
                    ? "linear-gradient(135deg, #f0f0ff 0%, #fafaff 100%)"
                    : "#fff",
                  border: isConnected
                    ? "1.5px solid #a5b4fc"
                    : isHovered ? "1.5px solid #c7d2fe" : "1.5px solid #e8e8ee",
                  boxShadow: isHovered
                    ? "0 8px 30px rgba(99,102,241,0.12), 0 2px 6px rgba(0,0,0,0.04)"
                    : "0 2px 8px rgba(0,0,0,0.03)",
                  transform: isHovered ? "translateY(-2px)" : "none",
                  transition: "all 0.3s cubic-bezier(0.16,1,0.3,1)",
                  position: "relative",
                  overflow: "visible",
                }}
              >
                {/* Popular badge */}
                {app.popular && !isConnected && (
                  <div style={{
                    position: "absolute", top: -10, right: 24,
                    background: "linear-gradient(135deg, #f59e0b, #f97316)",
                    color: "#fff", fontSize: 10, fontWeight: 800,
                    padding: "4px 12px", borderRadius: 20,
                    letterSpacing: "0.08em", textTransform: "uppercase",
                    boxShadow: "0 4px 12px rgba(245,158,11,0.35)",
                    fontFamily: "'Inter','Segoe UI',sans-serif",
                  }}>
                    ⭐ Popular
                  </div>
                )}

                {/* Icon */}
                <div style={{
                  width: 56, height: 56, borderRadius: 16, flexShrink: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 28,
                  background: `linear-gradient(135deg, ${app.color}18, ${app.color}08)`,
                  border: `1px solid ${app.color}20`,
                  transition: "transform 0.3s",
                  transform: isHovered ? "scale(1.1)" : "scale(1)",
                }}>
                  {app.icon}
                </div>

                {/* Text */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{
                    margin: 0, fontSize: 16, fontWeight: 700,
                    color: "#1a1a2e",
                    fontFamily: "'Inter','Segoe UI',sans-serif",
                    whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                  }}>{app.name}</h3>
                  <p style={{
                    margin: "4px 0 0", fontSize: 13.5, color: "#777",
                    lineHeight: 1.5,
                    fontFamily: "'Inter','Segoe UI',sans-serif",
                  }}>{app.description}</p>
                </div>

                {/* Status + Button */}
                <div style={{
                  display: "flex", alignItems: "center", gap: 20,
                  flexShrink: 0,
                }}>
                  {/* Status dot */}
                  <div style={{
                    display: "flex", alignItems: "center", gap: 6,
                    fontSize: 12.5, fontWeight: 600,
                    color: isConnected ? "#059669" : "#aaa",
                    fontFamily: "'Inter','Segoe UI',sans-serif",
                  }}>
                    <div style={{
                      width: 8, height: 8, borderRadius: "50%",
                      background: isConnected ? "#10b981" : "#d1d5db",
                      boxShadow: isConnected ? "0 0 8px rgba(16,185,129,0.5)" : "none",
                    }} />
                    {isConnected ? "Connected" : "Disconnected"}
                  </div>

                  {/* Button */}
                  <button
                    onClick={() => toggleConnection(app.id)}
                    disabled={connecting === app.id}
                    onMouseEnter={() => setHoveredBtn(app.id)}
                    onMouseLeave={() => setHoveredBtn(null)}
                    style={{
                      padding: "10px 22px",
                      borderRadius: 14,
                      fontSize: 13.5, fontWeight: 700,
                      cursor: connecting === app.id ? "wait" : "pointer",
                      display: "flex", alignItems: "center", gap: 8,
                      minWidth: 140, justifyContent: "center",
                      transition: "all 0.25s ease",
                      fontFamily: "'Inter','Segoe UI',sans-serif",
                      ...(isConnected ? {
                        background: hoveredBtn === app.id ? "#fef2f2" : "#f9fafb",
                        color: hoveredBtn === app.id ? "#dc2626" : "#555",
                        border: hoveredBtn === app.id ? "1.5px solid #fca5a5" : "1.5px solid #e5e7eb",
                      } : {
                        background: hoveredBtn === app.id
                          ? "linear-gradient(135deg, #4f46e5, #7c3aed)"
                          : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                        color: "#fff",
                        border: "none",
                        boxShadow: hoveredBtn === app.id
                          ? "0 8px 24px rgba(99,102,241,0.4)"
                          : "0 4px 16px rgba(99,102,241,0.3)",
                      }),
                    }}
                  >
                    {connecting === app.id ? (
                      <><Activity size={15} style={{ animation: "spin 1s linear infinite" }} /> Connecting...</>
                    ) : isConnected ? (
                      "Disconnect"
                    ) : (
                      "Connect App"
                    )}
                  </button>
                </div>
              </div>
            );
          })}

          {/* ── API Banner ── */}
          <div style={{
            marginTop: 12,
            padding: "22px 28px",
            borderRadius: 20,
            background: "linear-gradient(135deg, #eef2ff 0%, #f5f3ff 50%, #eef2ff 100%)",
            border: "1px solid rgba(129,140,248,0.2)",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            gap: 16,
            position: "relative", overflow: "hidden",
          }}>
            <div style={{
              position: "absolute", top: -30, right: -30,
              width: 120, height: 120, borderRadius: "50%",
              background: "rgba(99,102,241,0.08)",
              filter: "blur(40px)",
            }} />
            <div style={{ position: "relative", zIndex: 1 }}>
              <h4 style={{
                margin: 0, fontSize: 15, fontWeight: 800, color: "#1e1b4b",
                fontFamily: "'Inter','Segoe UI',sans-serif",
              }}>Building a custom integration?</h4>
              <p style={{
                margin: "4px 0 0", fontSize: 13.5, color: "#6366f1",
                fontFamily: "'Inter','Segoe UI',sans-serif",
              }}>DocFlow AI provides a comprehensive REST API for enterprise customers.</p>
            </div>
            <button style={{
              position: "relative", zIndex: 1,
              display: "flex", alignItems: "center", gap: 6,
              padding: "10px 18px", borderRadius: 14,
              background: "rgba(255,255,255,0.85)",
              backdropFilter: "blur(8px)",
              border: "1.5px solid #c7d2fe",
              color: "#4f46e5", fontWeight: 700, fontSize: 13.5,
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(79,70,229,0.08)",
              transition: "all 0.2s",
              flexShrink: 0,
              fontFamily: "'Inter','Segoe UI',sans-serif",
            }}>
              View API Docs <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Keyframes for the slide-up animation */}
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)    scale(1); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
