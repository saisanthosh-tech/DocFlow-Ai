"use client";
console.log("[DocumentsDashboard] NEW INLINE-STYLED VERSION LOADED v2");

import { useState, useMemo } from "react";
import { X, Search, FileText, Calendar, SortDesc, SortAsc, Edit3, Trash2, Sparkles, Clock, CheckCircle2, PenLine, File, FolderOpen } from "lucide-react";

/* ─── Inline styles for premium dashboard (Tailwind v4 strips raw CSS) ─── */
const S = {
  overlay: {
    position: "fixed", inset: 0, zIndex: 4000,
    display: "flex", flexDirection: "column",
    background: "linear-gradient(145deg, #f8f7f4 0%, #f0efe9 40%, #e8e6df 100%)",
    animation: "docDashFadeIn 0.35s cubic-bezier(0.16,1,0.3,1) both",
    overflow: "hidden",
  },
  orb: (size, bg, pos, anim) => ({
    position: "absolute", borderRadius: "50%", filter: "blur(100px)",
    pointerEvents: "none", opacity: 0.4, width: size, height: size,
    background: bg, ...pos, animation: anim,
  }),
  container: {
    position: "relative", zIndex: 1, display: "flex",
    flexDirection: "column", height: "100%",
  },
  header: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "20px 36px",
    background: "rgba(255,255,255,0.65)",
    backdropFilter: "blur(20px) saturate(1.5)",
    WebkitBackdropFilter: "blur(20px) saturate(1.5)",
    borderBottom: "1px solid rgba(0,0,0,0.06)", flexShrink: 0,
  },
  headerLeft: { display: "flex", alignItems: "center", gap: 14 },
  iconWrap: {
    position: "relative", width: 44, height: 44,
    display: "flex", alignItems: "center", justifyContent: "center",
    borderRadius: 12, background: "linear-gradient(135deg, #16a34a, #15803d)",
    color: "#fff", boxShadow: "0 4px 14px rgba(22,163,74,0.25)",
  },
  iconGlow: {
    position: "absolute", inset: -3, borderRadius: 14,
    background: "rgba(22,163,74,0.12)",
    animation: "docDashGlow 3s ease-in-out infinite", zIndex: -1,
  },
  title: {
    fontSize: "1.45rem", fontWeight: 800, color: "#1A202C",
    letterSpacing: "-0.02em", fontFamily: '"Inter","Segoe UI","EB Garamond",serif',
  },
  subtitle: { fontSize: "0.82rem", color: "#9a9a9a", marginTop: 2, fontWeight: 500 },
  headerRight: { display: "flex", alignItems: "center", gap: 12 },
  searchWrap: { position: "relative", width: 280 },
  searchIcon: {
    position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)",
    color: "#9a9a9a", pointerEvents: "none",
  },
  searchInput: {
    width: "100%", padding: "10px 36px",
    border: "1px solid rgba(0,0,0,0.08)", borderRadius: 10,
    background: "rgba(255,255,255,0.7)", backdropFilter: "blur(8px)",
    fontSize: "0.84rem", color: "#1A202C", fontFamily: "inherit",
    transition: "all 0.2s ease", outline: "none",
  },
  searchClear: {
    position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)",
    padding: 4, border: "none", background: "rgba(0,0,0,0.06)",
    borderRadius: 6, color: "#6b6b6b", cursor: "pointer",
    display: "flex", alignItems: "center",
  },
  closeBtn: {
    width: 38, height: 38, display: "flex", alignItems: "center",
    justifyContent: "center", border: "1px solid rgba(0,0,0,0.08)",
    borderRadius: 10, background: "rgba(255,255,255,0.6)",
    color: "#6b6b6b", cursor: "pointer", transition: "all 0.2s",
  },
  stats: {
    display: "flex", alignItems: "center", gap: 20, padding: "14px 36px",
    background: "rgba(255,255,255,0.4)", backdropFilter: "blur(10px)",
    borderBottom: "1px solid rgba(0,0,0,0.04)", flexShrink: 0,
  },
  stat: {
    display: "flex", flexDirection: "column", alignItems: "center", gap: 1,
  },
  statNum: (color) => ({
    fontSize: "1.3rem", fontWeight: 800, color,
    fontFamily: '"Inter","Segoe UI",sans-serif', lineHeight: 1.2,
  }),
  statLabel: {
    fontSize: "0.66rem", fontWeight: 600, color: "#9a9a9a",
    textTransform: "uppercase", letterSpacing: "0.06em",
  },
  statDivider: { width: 1, height: 28, background: "rgba(0,0,0,0.08)" },
  sortGroup: { marginLeft: "auto", display: "flex", gap: 6 },
  sortBtn: (active) => ({
    display: "inline-flex", alignItems: "center", gap: 5,
    padding: "6px 12px", border: active ? "none" : "1px solid rgba(0,0,0,0.08)",
    borderRadius: 8, background: active ? "#1A202C" : "rgba(255,255,255,0.5)",
    fontSize: "0.75rem", fontWeight: 600, fontFamily: "inherit",
    color: active ? "#fff" : "#6b6b6b", cursor: "pointer", transition: "all 0.15s",
  }),
  content: { flex: 1, overflowY: "auto", padding: "28px 36px 40px" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
    gap: 20, maxWidth: 1400, margin: "0 auto",
  },
  card: (hovered) => ({
    position: "relative", borderRadius: 16,
    background: hovered ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.75)",
    backdropFilter: "blur(12px)",
    border: hovered ? "1px solid rgba(22,163,74,0.2)" : "1px solid rgba(0,0,0,0.07)",
    cursor: "pointer", transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)",
    overflow: "hidden",
    transform: hovered ? "translateY(-4px)" : "none",
    boxShadow: hovered ? "0 12px 40px rgba(0,0,0,0.1), 0 2px 8px rgba(0,0,0,0.04)" : "none",
  }),
  cardBody: { padding: 20, display: "flex", flexDirection: "column", gap: 12 },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" },
  fileIcon: (hovered) => ({
    width: 40, height: 40, display: "flex", alignItems: "center",
    justifyContent: "center", borderRadius: 10,
    background: hovered ? "rgba(22,163,74,0.12)" : "rgba(22,163,74,0.06)",
    color: hovered ? "#15803d" : "#16a34a", transition: "all 0.2s",
  }),
  cardTitle: (hovered) => ({
    fontSize: "1.05rem", fontWeight: 700, lineHeight: 1.3,
    color: hovered ? "#15803d" : "#1A202C", transition: "color 0.2s",
    display: "-webkit-box", WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical", overflow: "hidden",
  }),
  cardPreview: {
    fontSize: "0.78rem", lineHeight: 1.55, color: "#9a9a9a",
    display: "-webkit-box", WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical", overflow: "hidden", minHeight: "2.4em",
  },
  cardMeta: {
    display: "flex", alignItems: "center", gap: 16,
    paddingTop: 4, borderTop: "1px solid rgba(0,0,0,0.05)",
  },
  metaItem: {
    display: "inline-flex", alignItems: "center", gap: 5,
    fontSize: "0.72rem", fontWeight: 500, color: "#9a9a9a",
  },
  cardActions: (visible) => ({
    display: "flex", gap: 8, paddingTop: 8,
    opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(6px)",
    transition: "all 0.25s ease", pointerEvents: visible ? "auto" : "none",
  }),
  actionBtn: (type) => ({
    display: "inline-flex", alignItems: "center", gap: 5,
    padding: "7px 14px", border: "1px solid rgba(0,0,0,0.08)",
    borderRadius: 8, background: "rgba(255,255,255,0.8)",
    fontSize: "0.74rem", fontWeight: 600, fontFamily: "inherit",
    cursor: "pointer", transition: "all 0.15s",
    color: type === "edit" ? "#16a34a" : "#dc2626",
  }),
  empty: {
    display: "flex", flexDirection: "column", alignItems: "center",
    justifyContent: "center", minHeight: 400, textAlign: "center",
  },
  emptyIcon: {
    position: "relative", width: 80, height: 80,
    display: "flex", alignItems: "center", justifyContent: "center",
    borderRadius: 20,
    background: "linear-gradient(135deg, rgba(22,163,74,0.06), rgba(197,160,89,0.06))",
    color: "#9a9a9a", marginBottom: 20,
  },
  emptySparkle: {
    position: "absolute", top: -4, right: -4, color: "#d97706",
    animation: "docDashSparklePulse 2s ease-in-out infinite",
  },
  emptyTitle: { fontSize: "1.2rem", fontWeight: 700, color: "#1A202C", marginBottom: 8 },
  emptyDesc: { fontSize: "0.85rem", color: "#9a9a9a", maxWidth: 380, lineHeight: 1.6 },
  emptyBtn: {
    marginTop: 20, padding: "10px 24px", border: "1px solid rgba(0,0,0,0.1)",
    borderRadius: 10, background: "#fff", fontSize: "0.84rem",
    fontWeight: 600, fontFamily: "inherit", color: "#1A202C",
    cursor: "pointer", transition: "all 0.2s",
  },
};

/* Gradient accent colors by status */
const ACCENT_GRADIENTS = {
  Empty:   "linear-gradient(90deg, #d1d5db, #9ca3af)",
  Draft:   "linear-gradient(90deg, #60a5fa, #3b82f6)",
  Drafted: "linear-gradient(90deg, #fbbf24, #d97706)",
  Signed:  "linear-gradient(90deg, #34d399, #16a34a)",
};
const STATUS_BADGE = {
  Empty:   { bg: "rgba(156,163,175,0.12)", color: "#6b7280" },
  Draft:   { bg: "rgba(59,130,246,0.1)",   color: "#2563eb" },
  Drafted: { bg: "rgba(217,119,6,0.1)",    color: "#b45309" },
  Signed:  { bg: "rgba(22,163,74,0.1)",    color: "#15803d" },
};

/* ─── Keyframes injected once ─── */
const keyframes = `
@keyframes docDashFadeIn { from{opacity:0;transform:scale(0.98)} to{opacity:1;transform:scale(1)} }
@keyframes docDashGlow { 0%,100%{opacity:0.4;transform:scale(1)} 50%{opacity:0.8;transform:scale(1.08)} }
@keyframes docDashSparklePulse { 0%,100%{opacity:0.6;transform:scale(1) rotate(0)} 50%{opacity:1;transform:scale(1.15) rotate(10deg)} }
@keyframes docCardSlideIn { from{opacity:0;transform:translateY(20px) scale(0.96)} to{opacity:1;transform:translateY(0) scale(1)} }
`;

export default function DocumentsDashboard({ isOpen, onClose, documents, onSelectDocument, onDeleteDocument }) {
  const [query, setQuery] = useState("");
  const [sortField, setSortField] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [hoveredId, setHoveredId] = useState(null);

  const filteredDocs = useMemo(() => {
    let docs = [...documents];
    if (query) {
      const q = query.toLowerCase();
      docs = docs.filter(d =>
        (d.title || "").toLowerCase().includes(q) ||
        (d.html || "").toLowerCase().includes(q)
      );
    }
    docs.sort((a, b) => {
      if (sortField === "title") {
        const titleA = (a.title || "").toLowerCase();
        const titleB = (b.title || "").toLowerCase();
        if (titleA < titleB) return sortDir === "asc" ? -1 : 1;
        if (titleA > titleB) return sortDir === "asc" ? 1 : -1;
        return 0;
      } else {
        const dateA = a.updatedAt || 0;
        const dateB = b.updatedAt || 0;
        return sortDir === "asc" ? dateA - dateB : dateB - dateA;
      }
    });
    return docs;
  }, [documents, query, sortField, sortDir]);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const calculateStatus = (html) => {
    if (!html) return { label: "Empty", icon: <File size={12} /> };
    if (html.includes("Digitally Signed By")) return { label: "Signed", icon: <CheckCircle2 size={12} /> };
    if (html.length > 500) return { label: "Drafted", icon: <PenLine size={12} /> };
    return { label: "Draft", icon: <Clock size={12} /> };
  };

  const getWordCount = (html) => {
    if (!html) return 0;
    const text = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    return text.split(" ").filter(Boolean).length;
  };

  const getPreview = (html) => {
    if (!html) return "No content yet — start writing or use a template";
    const text = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    return text.length > 120 ? text.slice(0, 120) + "…" : text;
  };

  const stats = useMemo(() => {
    const total = documents.length;
    const signed = documents.filter(d => d.html?.includes("Digitally Signed By")).length;
    const drafted = documents.filter(d => d.html && d.html.length > 500 && !d.html.includes("Digitally Signed By")).length;
    const empty = documents.filter(d => !d.html).length;
    return { total, signed, drafted, empty };
  }, [documents]);

  if (!isOpen) return null;

  return (
    <>
      <style>{keyframes}</style>
      <div style={S.overlay}>
        {/* Background orbs */}
        <div style={S.orb("500px", "radial-gradient(circle, rgba(22,163,74,0.15), transparent 70%)", { top: -150, right: -100 }, "orbFloat1 20s ease-in-out infinite")} />
        <div style={S.orb("400px", "radial-gradient(circle, rgba(197,160,89,0.12), transparent 70%)", { bottom: -100, left: -80 }, "orbFloat2 24s ease-in-out infinite")} />
        <div style={S.orb("250px", "radial-gradient(circle, rgba(99,102,241,0.1), transparent 70%)", { top: "40%", left: "30%" }, "orbFloat3 16s ease-in-out infinite")} />

        <div style={S.container}>
          {/* ─── Header ─── */}
          <div style={S.header}>
            <div style={S.headerLeft}>
              <div style={S.iconWrap}>
                <FolderOpen size={22} />
                <div style={S.iconGlow} />
              </div>
              <div>
                <h1 style={S.title}>Documents Dashboard</h1>
                <p style={S.subtitle}>Manage and search across all your saved documents</p>
              </div>
            </div>
            <div style={S.headerRight}>
              <div style={S.searchWrap}>
                <Search style={S.searchIcon} size={16} />
                <input
                  type="text"
                  placeholder="Search documents…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  style={S.searchInput}
                />
                {query && (
                  <button onClick={() => setQuery("")} style={S.searchClear}>
                    <X size={14} />
                  </button>
                )}
              </div>
              <button onClick={onClose} style={S.closeBtn}>
                <X size={20} />
              </button>
            </div>
          </div>

          {/* ─── Stats Bar ─── */}
          <div style={S.stats}>
            <div style={S.stat}>
              <span style={S.statNum("#1A202C")}>{stats.total}</span>
              <span style={S.statLabel}>Total</span>
            </div>
            <div style={S.statDivider} />
            <div style={S.stat}>
              <span style={S.statNum("#16a34a")}>{stats.signed}</span>
              <span style={S.statLabel}>Signed</span>
            </div>
            <div style={S.statDivider} />
            <div style={S.stat}>
              <span style={S.statNum("#d97706")}>{stats.drafted}</span>
              <span style={S.statLabel}>Drafted</span>
            </div>
            <div style={S.statDivider} />
            <div style={S.stat}>
              <span style={S.statNum("#9a9a9a")}>{stats.empty}</span>
              <span style={S.statLabel}>Empty</span>
            </div>

            <div style={S.sortGroup}>
              <button onClick={() => toggleSort("title")} style={S.sortBtn(sortField === "title")}>
                {sortField === "title" && sortDir === "asc" ? <SortAsc size={14} /> : <SortDesc size={14} />}
                Name
              </button>
              <button onClick={() => toggleSort("date")} style={S.sortBtn(sortField === "date")}>
                {sortField === "date" && sortDir === "asc" ? <SortAsc size={14} /> : <SortDesc size={14} />}
                Date
              </button>
            </div>
          </div>

          {/* ─── Content ─── */}
          <div style={S.content}>
            {filteredDocs.length > 0 ? (
              <div style={S.grid}>
                {filteredDocs.map((doc, index) => {
                  const status = calculateStatus(doc.html);
                  const dateObj = doc.updatedAt ? new Date(doc.updatedAt) : new Date();
                  const wordCount = getWordCount(doc.html);
                  const preview = getPreview(doc.html);
                  const isHovered = hoveredId === doc.id;
                  const badgeStyle = STATUS_BADGE[status.label] || STATUS_BADGE.Empty;

                  return (
                    <div
                      key={doc.id}
                      style={{
                        ...S.card(isHovered),
                        animation: `docCardSlideIn 0.4s cubic-bezier(0.16,1,0.3,1) ${index * 0.06}s both`,
                      }}
                      onMouseEnter={() => setHoveredId(doc.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => { onSelectDocument(doc.id); onClose(); }}
                    >
                      {/* Accent strip */}
                      <div style={{
                        height: isHovered ? 4 : 3, width: "100%",
                        background: ACCENT_GRADIENTS[status.label] || ACCENT_GRADIENTS.Empty,
                        transition: "height 0.2s",
                      }} />

                      <div style={S.cardBody}>
                        <div style={S.cardTop}>
                          <div style={S.fileIcon(isHovered)}>
                            <FileText size={20} />
                          </div>
                          <span style={{
                            display: "inline-flex", alignItems: "center", gap: 5,
                            padding: "4px 10px", borderRadius: 20,
                            fontSize: "0.68rem", fontWeight: 700,
                            textTransform: "uppercase", letterSpacing: "0.04em",
                            background: badgeStyle.bg, color: badgeStyle.color,
                          }}>
                            {status.icon}
                            {status.label}
                          </span>
                        </div>

                        <h3 style={S.cardTitle(isHovered)}>
                          {doc.title || "Untitled Document"}
                        </h3>

                        <p style={S.cardPreview}>{preview}</p>

                        <div style={S.cardMeta}>
                          <span style={S.metaItem}>
                            <Calendar size={12} />
                            {dateObj.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                          </span>
                          <span style={S.metaItem}>
                            <FileText size={12} />
                            {wordCount.toLocaleString()} words
                          </span>
                        </div>

                        <div style={S.cardActions(isHovered)}>
                          <button
                            onClick={(e) => { e.stopPropagation(); onSelectDocument(doc.id); onClose(); }}
                            style={S.actionBtn("edit")}
                            title="Edit Document"
                          >
                            <Edit3 size={15} />
                            Edit
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); onDeleteDocument(doc.id); }}
                            style={S.actionBtn("delete")}
                            title="Delete Document"
                          >
                            <Trash2 size={15} />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={S.empty}>
                <div style={S.emptyIcon}>
                  <Search size={40} />
                  <Sparkles size={18} style={S.emptySparkle} />
                </div>
                <h3 style={S.emptyTitle}>No documents found</h3>
                <p style={S.emptyDesc}>
                  We couldn&apos;t find any documents matching your search. Try adjusting your filters or search query.
                </p>
                <button onClick={() => setQuery("")} style={S.emptyBtn}>
                  Clear Search
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

