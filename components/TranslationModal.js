"use client";

import { useState } from "react";
import { X, Languages, Loader2, Sparkles } from "lucide-react";

const LANGS = [
  { code: "hi", name: "Hindi (हिंदी)", flag: "🇮🇳" },
  { code: "mr", name: "Marathi (मराठी)", flag: "🇮🇳" },
  { code: "gu", name: "Gujarati (ગુજરાતી)", flag: "🇮🇳" },
  { code: "ta", name: "Tamil (தமிழ்)", flag: "🇮🇳" },
];

const KF = `@keyframes tmSlide{from{opacity:0;transform:translateY(30px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}`;
const F = "Inter,Segoe UI,system-ui,sans-serif";

export default function TranslationModal({ isOpen, onClose, onTranslate, docTitle }) {
  const [targetLang, setTargetLang] = useState("hi");
  const [isTranslating, setIsTranslating] = useState(false);
  const [hovered, setHovered] = useState(null);

  if (!isOpen) return null;

  const handleTranslate = async () => {
    const langObj = LANGS.find(l => l.code === targetLang);
    setIsTranslating(true);
    try {
      await onTranslate(langObj.name);
    } catch (e) {
      console.error(e);
      alert("Translation failed.");
    } finally {
      setIsTranslating(false);
      onClose();
    }
  };

  return (
    <div style={{ position:"fixed", inset:0, zIndex:3000, background:"rgba(10,5,30,0.55)", backdropFilter:"blur(16px)", WebkitBackdropFilter:"blur(16px)", display:"flex", justifyContent:"center", alignItems:"center", padding:20 }} onClick={onClose}>
      <style>{KF}</style>
      <div onClick={e => e.stopPropagation()} style={{ background:"#fff", borderRadius:24, width:"100%", maxWidth:480, display:"flex", flexDirection:"column", overflow:"hidden", boxShadow:"0 25px 60px rgba(99,102,241,0.18), 0 2px 8px rgba(0,0,0,0.08)", border:"1px solid rgba(99,102,241,0.1)", animation:"tmSlide 0.35s cubic-bezier(0.16,1,0.3,1)" }}>

        {/* ── Header ── */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"22px 26px", borderBottom:"1px solid #eee", background:"linear-gradient(135deg,#eef2ff,#fafaff)" }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:4 }}>
              <div style={{ width:42, height:42, borderRadius:13, background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", boxShadow:"0 6px 20px rgba(99,102,241,0.35)" }}>
                <Languages size={20} />
              </div>
              <h2 style={{ margin:0, fontSize:21, fontWeight:800, color:"#1a1a2e", letterSpacing:"-0.01em", fontFamily:F }}>Translate Document</h2>
            </div>
            {docTitle && <p style={{ margin:0, fontSize:13, color:"#888", paddingLeft:54, fontFamily:F, maxWidth:250, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{docTitle}</p>}
          </div>
          <button onClick={onClose} disabled={isTranslating} style={{ background:"none", border:"none", cursor:"pointer", color:"#999", padding:8, borderRadius:10, display:"flex", fontSize:22, lineHeight:1, opacity: isTranslating ? 0.5 : 1 }}>✕</button>
        </div>

        {/* ── Content ── */}
        <div style={{ padding:"24px 26px", background:"#fafafc" }}>
          <p style={{ margin:"0 0 14px", fontSize:14, fontWeight:700, color:"#1a1a2e", fontFamily:F }}>Select Target Language</p>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:22 }}>
            {LANGS.map(lang => {
              const active = targetLang === lang.code;
              const h = hovered === lang.code;
              return (
                <button
                  key={lang.code}
                  onClick={() => setTargetLang(lang.code)}
                  disabled={isTranslating}
                  onMouseEnter={() => setHovered(lang.code)}
                  onMouseLeave={() => setHovered(null)}
                  style={{
                    display:"flex", alignItems:"center", gap:10,
                    padding:"14px 16px", borderRadius:14, cursor: isTranslating ? "not-allowed" : "pointer",
                    border: active ? "1.5px solid #818cf8" : h ? "1.5px solid #c7d2fe" : "1.5px solid #e8e8ee",
                    background: active ? "linear-gradient(135deg,#eef2ff,#fafaff)" : h ? "#fafaff" : "#fff",
                    boxShadow: active ? "0 4px 16px rgba(99,102,241,0.12)" : h ? "0 2px 8px rgba(0,0,0,0.04)" : "none",
                    transform: h && !active ? "translateY(-1px)" : "none",
                    transition:"all 0.25s cubic-bezier(0.16,1,0.3,1)",
                    fontFamily:F, fontSize:13.5, fontWeight: active ? 700 : 500, color: active ? "#4338ca" : "#555",
                    opacity: isTranslating ? 0.6 : 1,
                  }}
                >
                  <Languages size={16} style={{ color: active ? "#6366f1" : "#aaa" }} />
                  {lang.name}
                </button>
              );
            })}
          </div>

          {/* Info banner */}
          <div style={{ display:"flex", gap:12, padding:"16px 18px", borderRadius:14, background:"linear-gradient(135deg,#fffbeb,#fef3c7)", border:"1px solid rgba(245,158,11,0.2)", marginBottom:22 }}>
            <Sparkles size={16} style={{ color:"#f59e0b", flexShrink:0, marginTop:2 }} />
            <p style={{ margin:0, fontSize:12.5, color:"#92400e", lineHeight:1.6, fontFamily:F }}>
              DocFlow AI will translate your entire document while preserving formatting, bullet points, and legal tone. A new translated tab will be created automatically.
            </p>
          </div>

          {/* Translate button */}
          <button
            onClick={handleTranslate}
            disabled={isTranslating}
            style={{
              width:"100%", display:"flex", justifyContent:"center", alignItems:"center", gap:8,
              padding:"14px 20px", borderRadius:14, border:"none",
              background: isTranslating ? "#a5b4fc" : "linear-gradient(135deg,#6366f1,#8b5cf6)",
              color:"#fff", fontSize:14, fontWeight:700, cursor: isTranslating ? "wait" : "pointer",
              boxShadow:"0 6px 20px rgba(99,102,241,0.3)",
              fontFamily:F, transition:"all 0.25s ease",
            }}
          >
            {isTranslating ? <><Loader2 size={18} style={{ animation:"spin 1s linear infinite" }} /> Translating...</> : <><Languages size={18} /> Translate Full Document</>}
          </button>
        </div>
      </div>
    </div>
  );
}
