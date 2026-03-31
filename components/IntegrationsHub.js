"use client";
import { useState, useEffect } from "react";

const APPS = [
  { id: "google", name: "Google Workspace", desc: "Auto-save all signed documents securely to Google Drive.", icon: "☁️", color: "#ea4335", popular: true, real: true },
  { id: "slack", name: "Slack", desc: "Get notifications when a contract is signed or rejected.", icon: "💬", color: "#7c3aed", popular: false },
];

export default function IntegrationsHub({ isOpen, onClose }) {
  const [conns, setConns] = useState({});
  const [googleMeta, setGoogleMeta] = useState(null);
  const [providerModes, setProviderModes] = useState({});
  const [busy, setBusy] = useState(null);
  const [statusNote, setStatusNote] = useState("");
  const [hovered, setHovered] = useState(null);

  const refreshStatuses = async () => {
    const res = await fetch("/api/integrations/status", { cache: "no-store" });
    const json = await res.json();
    const integrations = json?.integrations || {};
    setConns({
      google: !!integrations?.google?.connected,
      slack: !!integrations?.slack?.connected,
    });
    setGoogleMeta(integrations?.google?.connected ? { email: integrations?.google?.email || null } : null);
    setProviderModes({
      google: integrations?.google?.connected ? "live" : null,
      slack: integrations?.slack?.mode || null,
    });
  };

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    refreshStatuses()
      .then(() => {
        if (cancelled) return;
      })
      .catch(() => {
        if (cancelled) return;
        setGoogleMeta(null);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const toggle = async (id) => {
    setStatusNote("");
    if (id === "google") {
      if (conns.google) {
        setBusy(id);
        try {
          await fetch("/api/integrations/google/disconnect", { method: "POST" });
          await refreshStatuses();
        } finally {
          setBusy(null);
        }
      } else {
        window.location.href = "/api/integrations/google/connect";
      }
      return;
    }

    const action = conns[id] ? "disconnect" : "connect";
    setBusy(id);
    try {
      const res = await fetch(`/api/integrations/${id}/${action}`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        setStatusNote(data?.error || `Could not ${action} ${id}.`);
        return;
      }
      if (data?.note) setStatusNote(data.note);
      await refreshStatuses();
    } catch {
      setStatusNote(`Could not ${action} ${id}.`);
    } finally {
      setBusy(null);
    }
  };

  if (!isOpen) return null;

  const S = {
    overlay: { position:"fixed", inset:0, zIndex:3000, background:"rgba(10,5,30,0.55)", backdropFilter:"blur(16px)", WebkitBackdropFilter:"blur(16px)", display:"flex", justifyContent:"center", alignItems:"center", padding:20 },
    modal: { background:"#fff", borderRadius:24, width:"100%", maxWidth:640, maxHeight:"88vh", display:"flex", flexDirection:"column", overflow:"hidden", boxShadow:"0 25px 60px rgba(99,102,241,0.18), 0 2px 8px rgba(0,0,0,0.08)", border:"1px solid rgba(99,102,241,0.1)", animation:"ihSlide 0.35s cubic-bezier(0.16,1,0.3,1)" },
    header: { display:"flex", justifyContent:"space-between", alignItems:"center", padding:"22px 26px", borderBottom:"1px solid #eee", background:"linear-gradient(135deg,#fafaff,#fff)" },
    hIcon: { width:42, height:42, borderRadius:13, background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:20, boxShadow:"0 6px 20px rgba(99,102,241,0.35)" },
    title: { margin:0, fontSize:21, fontWeight:800, color:"#1a1a2e", letterSpacing:"-0.01em", fontFamily:"Inter,Segoe UI,system-ui,sans-serif" },
    sub: { margin:0, fontSize:13.5, color:"#888", paddingLeft:54, fontFamily:"Inter,Segoe UI,system-ui,sans-serif" },
    closeBtn: { background:"none", border:"none", cursor:"pointer", color:"#999", padding:8, borderRadius:10, display:"flex", fontSize:22, lineHeight:1 },
    list: { flex:1, overflowY:"auto", padding:"22px 26px", background:"#fafafc", display:"flex", flexDirection:"column", gap:14 },
    
  };

  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.modal} onClick={e => e.stopPropagation()}>
        <style>{`
          @keyframes ihSlide { from{opacity:0;transform:translateY(30px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
          .ih-card{transition:all .3s cubic-bezier(.16,1,.3,1)!important}
          .ih-card:hover{border-color:#c7d2fe!important;box-shadow:0 8px 30px rgba(99,102,241,.12),0 2px 6px rgba(0,0,0,.04)!important;transform:translateY(-2px)!important}
          .ih-card:hover .ih-icon{transform:scale(1.1)!important}
          .ih-btn-connect{transition:all .25s ease!important}
          .ih-btn-connect:hover{background:linear-gradient(135deg,#4f46e5,#7c3aed)!important;box-shadow:0 8px 24px rgba(99,102,241,.4)!important;transform:translateY(-1px)!important}
          .ih-btn-disconnect:hover{background:#fef2f2!important;color:#dc2626!important;border-color:#fca5a5!important}
        `}</style>

        {/* Header */}
        <div style={S.header}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:4 }}>
              <div style={S.hIcon}>⚡</div>
              <h2 style={S.title}>Integrations Hub</h2>
            </div>
            <p style={S.sub}>Connect your favorite tools to automate workflows.</p>
          </div>
          <button onClick={onClose} style={S.closeBtn}>✕</button>
        </div>

        {/* Cards */}
        <div style={S.list}>
          {statusNote ? (
            <div
              style={{
                fontSize: 12.5,
                color: "#4338ca",
                background: "#eef2ff",
                border: "1px solid #c7d2fe",
                borderRadius: 12,
                padding: "8px 12px",
                fontFamily: "Inter,Segoe UI,system-ui,sans-serif",
              }}
            >
              {statusNote}
            </div>
          ) : null}
          {APPS.map(app => {
            const on = conns[app.id];
            const mode = providerModes?.[app.id];
            const isH = hovered === app.id;
            return (
              <div key={app.id} className="ih-card"
                onMouseEnter={() => setHovered(app.id)} onMouseLeave={() => setHovered(null)}
                style={{
                  display:"flex", alignItems:"center", gap:18, padding:"18px 22px", borderRadius:18, position:"relative",
                  background: on ? "linear-gradient(135deg,#f0f0ff,#fafaff)" : "#fff",
                  border: on ? "1.5px solid #a5b4fc" : isH ? "1.5px solid #c7d2fe" : "1.5px solid #e8e8ee",
                  boxShadow: isH ? "0 8px 30px rgba(99,102,241,0.12), 0 2px 6px rgba(0,0,0,0.04)" : "0 2px 8px rgba(0,0,0,0.03)",
                  transform: isH ? "translateY(-2px)" : "none",
                  transition: "all 0.3s cubic-bezier(0.16,1,0.3,1)",
                }}>
                {app.popular && !on && (
                  <div style={{ position:"absolute", top:-10, right:20, background:"linear-gradient(135deg,#f59e0b,#f97316)", color:"#fff", fontSize:10, fontWeight:800, padding:"3px 12px", borderRadius:20, letterSpacing:"0.06em", textTransform:"uppercase", boxShadow:"0 4px 12px rgba(245,158,11,0.35)", fontFamily:"Inter,Segoe UI,system-ui,sans-serif" }}>⭐ Popular</div>
                )}
                <div className="ih-icon" style={{ width:52, height:52, borderRadius:14, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:26, background:`linear-gradient(135deg, ${app.color}18, ${app.color}08)`, border:`1px solid ${app.color}20`, transition:"transform 0.3s" }}>{app.icon}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <h3 style={{ margin:0, fontSize:15.5, fontWeight:700, color:"#1a1a2e", fontFamily:"Inter,Segoe UI,system-ui,sans-serif" }}>{app.name}</h3>
                  <p style={{ margin:"3px 0 0", fontSize:13, color:"#777", lineHeight:1.5, fontFamily:"Inter,Segoe UI,system-ui,sans-serif" }}>{app.desc}</p>
                  {app.id === "google" && googleMeta?.email ? (
                    <p style={{ margin: "5px 0 0", fontSize: 11.5, color: "#4f46e5", fontFamily: "Inter,Segoe UI,system-ui,sans-serif" }}>
                      Connected as {googleMeta.email}
                    </p>
                  ) : null}
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:18, flexShrink:0 }}>
                  <span style={{ display:"flex", alignItems:"center", gap:6, fontSize:12, fontWeight:600, color: on ? "#059669" : "#aaa", fontFamily:"Inter,Segoe UI,system-ui,sans-serif" }}>
                    <span style={{ width:8, height:8, borderRadius:"50%", background: on ? "#10b981" : "#d1d5db", display:"inline-block", boxShadow: on ? "0 0 8px rgba(16,185,129,0.5)" : "none" }} />
                    {on ? `Connected${mode === "demo" ? " (Demo)" : ""}` : "Disconnected"}
                  </span>
                  <button
                    className={on ? "ih-btn-disconnect" : "ih-btn-connect"}
                    onClick={() => toggle(app.id)}
                    disabled={busy === app.id}
                    style={{
                      padding:"9px 20px", borderRadius:13, fontSize:13, fontWeight:700, cursor: busy===app.id ? "wait" : "pointer",
                      minWidth:130, textAlign:"center", fontFamily:"Inter,Segoe UI,system-ui,sans-serif",
                      ...(on
                        ? { background:"#f9fafb", color:"#555", border:"1.5px solid #e5e7eb" }
                        : { background:"linear-gradient(135deg,#6366f1,#8b5cf6)", color:"#fff", border:"none", boxShadow:"0 4px 16px rgba(99,102,241,0.3)" }
                      ),
                    }}>
                    {busy === app.id ? "Connecting..." : on ? "Disconnect" : "Connect App"}
                  </button>
                </div>
              </div>
            );
          })}

        </div>
      </div>
    </div>
  );
}
