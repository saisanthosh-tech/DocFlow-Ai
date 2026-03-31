"use client";

import { useState, useMemo } from "react";
import {
  X, Search, FileText, Calendar, SortDesc, SortAsc,
  Edit3, Trash2, Sparkles, Clock, CheckCircle2, PenLine,
  File, FolderOpen,
} from "lucide-react";

/* ─── Accent colours per status ─── */
const ACCENT = {
  Empty:   { grad: "linear-gradient(90deg,#d1d5db,#9ca3af)", bg: "rgba(156,163,175,0.12)", fg: "#6b7280" },
  Draft:   { grad: "linear-gradient(90deg,#60a5fa,#3b82f6)", bg: "rgba(59,130,246,0.10)",  fg: "#2563eb" },
  Drafted: { grad: "linear-gradient(90deg,#fbbf24,#d97706)", bg: "rgba(217,119,6,0.10)",   fg: "#b45309" },
  Signed:  { grad: "linear-gradient(90deg,#34d399,#16a34a)", bg: "rgba(22,163,74,0.10)",   fg: "#15803d" },
};

const KF = `
@keyframes ddSlide{from{opacity:0;transform:translateY(30px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes ddCard{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
`;
const F = "Inter,Segoe UI,system-ui,sans-serif";

const getStatus = (html) => {
  if (!html) return "Empty";
  if (html.includes("Digitally Signed By")) return "Signed";
  if (html.length > 500) return "Drafted";
  return "Draft";
};
const statusIcon = (s) => {
  if (s === "Signed") return <CheckCircle2 size={11} />;
  if (s === "Drafted") return <PenLine size={11} />;
  if (s === "Draft") return <Clock size={11} />;
  return <File size={11} />;
};
const wordCount = (html) => { if (!html) return 0; return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().split(" ").filter(Boolean).length; };
const preview = (html) => { if (!html) return "No content yet — start writing or use a template"; const t = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(); return t.length > 100 ? t.slice(0, 100) + "…" : t; };

function DocsDashboardV2Content({ onClose, documents, onSelectDocument, onDeleteDocument }) {
  const [q, setQ] = useState("");
  const [sortField, setSortField] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [hovered, setHovered] = useState(null);

  const safeDocs = useMemo(() => {
    if (!Array.isArray(documents)) return [];
    return documents
      .filter(Boolean)
      .map((x, idx) => {
        const title = typeof x?.title === "string" ? x.title : "Untitled Document";
        const html = typeof x?.html === "string" ? x.html : "";
        const updatedAtRaw = x?.updatedAt ?? x?.lastModified ?? 0;
        const updatedAt =
          typeof updatedAtRaw === "number"
            ? updatedAtRaw
            : new Date(updatedAtRaw).getTime() || 0;
        return {
          id: x?.id || `doc_${idx}`,
          title,
          html,
          updatedAt,
        };
      });
  }, [documents]);

  const filtered = useMemo(() => {
    let d = [...safeDocs];
    if (q) {
      const lq = q.toLowerCase();
      d = d.filter(
        (x) =>
          x.title.toLowerCase().includes(lq) ||
          x.html.toLowerCase().includes(lq),
      );
    }
    d.sort((a, b) => {
      if (sortField === "title") { const at = (a.title || "").toLowerCase(); const bt = (b.title || "").toLowerCase(); return sortDir === "asc" ? at.localeCompare(bt) : bt.localeCompare(at); }
      return sortDir === "asc" ? (a.updatedAt || 0) - (b.updatedAt || 0) : (b.updatedAt || 0) - (a.updatedAt || 0);
    });
    return d;
  }, [safeDocs, q, sortField, sortDir]);

  const toggle = (f) => { if (sortField === f) setSortDir(sortDir === "asc" ? "desc" : "asc"); else { setSortField(f); setSortDir("desc"); } };

  const stats = useMemo(() => {
    const t = safeDocs.length;
    const s = safeDocs.filter((x) => x.html.includes("Digitally Signed By")).length;
    const dr = safeDocs.filter((x) => x.html.length > 500 && !x.html.includes("Digitally Signed By")).length;
    const e = safeDocs.filter((x) => !x.html).length;
    return { total: t, signed: s, drafted: dr, empty: e };
  }, [safeDocs]);

  return (
    <div style={{ position:"fixed", inset:0, zIndex:3000, background:"rgba(10,5,30,0.55)", backdropFilter:"blur(16px)", WebkitBackdropFilter:"blur(16px)", display:"flex", justifyContent:"center", alignItems:"center", padding:20 }} onClick={onClose}>
      <style>{KF}</style>
      <div onClick={e => e.stopPropagation()} style={{ background:"#fff", borderRadius:24, width:"100%", maxWidth:820, maxHeight:"88vh", display:"flex", flexDirection:"column", overflow:"hidden", boxShadow:"0 25px 60px rgba(22,163,74,0.15), 0 2px 8px rgba(0,0,0,0.08)", border:"1px solid rgba(22,163,74,0.1)", animation:"ddSlide 0.35s cubic-bezier(0.16,1,0.3,1)" }}>

        {/* ── Header ── */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"22px 26px", borderBottom:"1px solid #eee", background:"linear-gradient(135deg,#f0fdf4,#fff)", flexShrink:0 }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:4 }}>
              <div style={{ width:42, height:42, borderRadius:13, background:"linear-gradient(135deg,#16a34a,#15803d)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", boxShadow:"0 6px 20px rgba(22,163,74,0.35)" }}>
                <FolderOpen size={20} />
              </div>
              <h2 style={{ margin:0, fontSize:21, fontWeight:800, color:"#1a1a2e", letterSpacing:"-0.01em", fontFamily:F }}>Documents Dashboard</h2>
            </div>
            <p style={{ margin:0, fontSize:13.5, color:"#888", paddingLeft:54, fontFamily:F }}>Manage and search across all your saved documents</p>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            {/* Search */}
            <div style={{ position:"relative", width:220 }}>
              <Search size={15} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#aaa", pointerEvents:"none" }} />
              <input
                type="text" placeholder="Search…" value={q} onChange={e => setQ(e.target.value)}
                style={{ width:"100%", padding:"9px 34px", border:"1.5px solid #e8e8ee", borderRadius:12, background:"#f9fafb", fontSize:13, color:"#1a1a2e", fontFamily:F, outline:"none" }}
              />
              {q && <button onClick={() => setQ("")} style={{ position:"absolute", right:8, top:"50%", transform:"translateY(-50%)", padding:3, border:"none", background:"rgba(0,0,0,.06)", borderRadius:6, color:"#999", cursor:"pointer", display:"flex" }}><X size={12} /></button>}
            </div>
            <button onClick={onClose} style={{ background:"none", border:"none", cursor:"pointer", color:"#999", padding:8, borderRadius:10, display:"flex", fontSize:22, lineHeight:1 }}>✕</button>
          </div>
        </div>

        {/* ── Stats + Sort ── */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 26px", borderBottom:"1px solid #f0f0f0", background:"#fafafc", flexShrink:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:18 }}>
            {[
              { n: stats.total, l: "Total", c: "#1a1a2e" },
              { n: stats.signed, l: "Signed", c: "#16a34a" },
              { n: stats.drafted, l: "Drafted", c: "#d97706" },
              { n: stats.empty, l: "Empty", c: "#999" },
            ].map((s, i) => (
              <div key={s.l} style={{ display:"flex", alignItems:"center", gap:18 }}>
                {i > 0 && <div style={{ width:1, height:24, background:"#e8e8ee" }} />}
                <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:0 }}>
                  <span style={{ fontSize:18, fontWeight:800, color:s.c, lineHeight:1.2, fontFamily:F }}>{s.n}</span>
                  <span style={{ fontSize:10, fontWeight:600, color:"#aaa", textTransform:"uppercase", letterSpacing:"0.05em", fontFamily:F }}>{s.l}</span>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display:"flex", gap:6 }}>
            {["title", "date"].map(f => (
              <button key={f} onClick={() => toggle(f)} style={{
                display:"inline-flex", alignItems:"center", gap:4, padding:"6px 12px", borderRadius:10,
                border: sortField === f ? "none" : "1.5px solid #e8e8ee",
                background: sortField === f ? "linear-gradient(135deg,#16a34a,#15803d)" : "#fff",
                color: sortField === f ? "#fff" : "#888",
                fontSize:12, fontWeight:700, fontFamily:F, cursor:"pointer",
                boxShadow: sortField === f ? "0 4px 12px rgba(22,163,74,0.25)" : "none",
              }}>
                {sortField === f && sortDir === "asc" ? <SortAsc size={13} /> : <SortDesc size={13} />}
                {f === "title" ? "Name" : "Date"}
              </button>
            ))}
          </div>
        </div>

        {/* ── Cards ── */}
        <div style={{ flex:1, overflowY:"auto", padding:"20px 26px 26px", background:"#fafafc" }}>
          {filtered.length > 0 ? (
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:14 }}>
              {filtered.map((doc, idx) => {
                const s = getStatus(doc.html);
                const a = ACCENT[s] || ACCENT.Empty;
                const dt = doc.updatedAt ? new Date(doc.updatedAt) : new Date();
                const wc = wordCount(doc.html);
                const pv = preview(doc.html);
                const h = hovered === doc.id;

                return (
                  <div
                    key={doc.id}
                    onMouseEnter={() => setHovered(doc.id)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => { onSelectDocument(doc.id); onClose(); }}
                    style={{
                      position:"relative", borderRadius:18, overflow:"hidden", cursor:"pointer",
                      background: h ? "#fff" : "#fff",
                      border: h ? "1.5px solid rgba(22,163,74,0.3)" : "1.5px solid #e8e8ee",
                      boxShadow: h ? "0 8px 30px rgba(22,163,74,0.12), 0 2px 6px rgba(0,0,0,0.04)" : "0 2px 8px rgba(0,0,0,0.03)",
                      transform: h ? "translateY(-2px)" : "none",
                      transition:"all 0.3s cubic-bezier(0.16,1,0.3,1)",
                      animation: `ddCard .35s cubic-bezier(.16,1,.3,1) ${idx * 0.05}s both`,
                    }}
                  >
                    <div style={{ height:3, width:"100%", background:a.grad }} />
                    <div style={{ padding:"16px 18px", display:"flex", flexDirection:"column", gap:10 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                        <div style={{ width:36, height:36, borderRadius:10, background: h ? "rgba(22,163,74,0.1)" : "rgba(22,163,74,0.05)", display:"flex", alignItems:"center", justifyContent:"center", color:"#16a34a", transition:"all 0.2s" }}>
                          <FileText size={18} />
                        </div>
                        <span style={{ display:"inline-flex", alignItems:"center", gap:4, padding:"3px 9px", borderRadius:20, fontSize:10, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.04em", background:a.bg, color:a.fg, fontFamily:F }}>
                          {statusIcon(s)} {s}
                        </span>
                      </div>
                      <h3 style={{ margin:0, fontSize:14.5, fontWeight:700, lineHeight:1.3, color: h ? "#15803d" : "#1a1a2e", transition:"color 0.2s", fontFamily:F, overflow:"hidden", display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical" }}>
                        {doc.title || "Untitled Document"}
                      </h3>
                      <p style={{ margin:0, fontSize:12, lineHeight:1.5, color:"#999", fontFamily:F, overflow:"hidden", display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", minHeight:"2em" }}>{pv}</p>
                      <div style={{ display:"flex", alignItems:"center", gap:14, paddingTop:6, borderTop:"1px solid #f0f0f0" }}>
                        <span style={{ display:"inline-flex", alignItems:"center", gap:4, fontSize:11, fontWeight:500, color:"#aaa", fontFamily:F }}><Calendar size={11} /> {dt.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}</span>
                        <span style={{ display:"inline-flex", alignItems:"center", gap:4, fontSize:11, fontWeight:500, color:"#aaa", fontFamily:F }}><FileText size={11} /> {wc} words</span>
                      </div>
                      {/* Hover actions */}
                      <div style={{ display:"flex", gap:6, paddingTop:6, opacity: h ? 1 : 0, transform: h ? "translateY(0)" : "translateY(4px)", transition:"all 0.25s ease", pointerEvents: h ? "auto" : "none" }}>
                        <button onClick={e => { e.stopPropagation(); onSelectDocument(doc.id); onClose(); }} style={{ display:"inline-flex", alignItems:"center", gap:4, padding:"6px 12px", border:"1.5px solid #e8e8ee", borderRadius:10, background:"#fff", fontSize:12, fontWeight:700, fontFamily:F, cursor:"pointer", color:"#16a34a" }}>
                          <Edit3 size={13} /> Edit
                        </button>
                        <button onClick={e => { e.stopPropagation(); onDeleteDocument(doc.id); }} style={{ display:"inline-flex", alignItems:"center", gap:4, padding:"6px 12px", border:"1.5px solid #e8e8ee", borderRadius:10, background:"#fff", fontSize:12, fontWeight:700, fontFamily:F, cursor:"pointer", color:"#dc2626" }}>
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:250, textAlign:"center" }}>
              <div style={{ width:64, height:64, borderRadius:16, background:"linear-gradient(135deg,#f0fdf4,#ecfdf5)", display:"flex", alignItems:"center", justifyContent:"center", color:"#aaa", marginBottom:16 }}>
                <Search size={32} />
              </div>
              <h3 style={{ margin:0, fontSize:16, fontWeight:700, color:"#1a1a2e", marginBottom:6, fontFamily:F }}>No documents found</h3>
              <p style={{ margin:0, fontSize:13, color:"#999", maxWidth:300, lineHeight:1.6, fontFamily:F }}>Try adjusting your search or filters.</p>
              {q && <button onClick={() => setQ("")} style={{ marginTop:14, padding:"8px 18px", border:"1.5px solid #e8e8ee", borderRadius:10, background:"#fff", fontSize:12.5, fontWeight:600, fontFamily:F, color:"#1a1a2e", cursor:"pointer" }}>Clear Search</button>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DocsDashboardV2(props) {
  if (!props?.isOpen) return null;
  return <DocsDashboardV2Content {...props} />;
}
