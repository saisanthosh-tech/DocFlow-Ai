"use client";

import { useState, useRef, useEffect } from "react";
import { Bot, Send, X, BookOpen, AlertCircle, Sparkles } from "lucide-react";

const KF = `@keyframes lcSlide{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:translateX(0)}}@keyframes lcDot{0%,80%,100%{transform:scale(0)}40%{transform:scale(1)}}`;
const F = "Inter,Segoe UI,system-ui,sans-serif";

export default function LegalCopilotSidebar({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      id: "sys_1",
      role: "system",
      content: `You are the DocFlow AI Legal Copilot. Your role is strictly to act as a legal research assistant to the user who is currently drafting a document.
Do not draft long provisions unless explicitly asked. Focus on providing concise answers regarding Indian laws, case precedents, compliance requirements, or explaining complex legal terms.
Always structure your answers with clear headings or bullet points if they are long.`,
    },
    {
      id: "greet_1",
      role: "assistant",
      content:
        "Hello! I am your Legal Copilot. You can ask me to research Indian laws, check limitation periods, or explain legal concepts while you draft.",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const scrollRef = useRef(null);
  const [hoveredSugg, setHoveredSugg] = useState(null);
  const [draftInput, setDraftInput] = useState("");

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading]);

  const askCopilot = async (question) => {
    const content = String(question || "").trim();
    if (!content || isLoading) return;

    const userMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      content,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setIsLoading(true);

    try {
      const response = await fetch("/api/legal-copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = await response.json();
      if (!response.ok || !data?.ok) {
        throw new Error(data?.error || "Legal Copilot request failed");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: "assistant",
          content: String(data?.answer || "").trim() || "I could not generate a response.",
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: "assistant",
          content: `I hit an error: ${error?.message || "request failed"}. Please try again.`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const value = draftInput.trim();
    if (!value || isLoading) return;
    setDraftInput("");
    await askCopilot(value);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(e); }
  };

  if (!isOpen) return null;

  const suggestions = [
    "What is the limitation period for breach of contract?",
    "Can an unregistered rent agreement be used as evidence?",
    "What are the essentials of a valid non-compete clause under Section 27?",
  ];
  const showSuggestions = messages.length <= 2;

  return (
    <>
      <style>{KF}</style>
      <div style={{
        display:"flex", flexDirection:"column", height:"100%", width:350, flexShrink:0,
        background:"#fff", borderLeft:"1px solid #eee",
        boxShadow:"-8px 0 30px rgba(99,102,241,0.08), -2px 0 8px rgba(0,0,0,0.03)",
        animation:"lcSlide 0.35s cubic-bezier(0.16,1,0.3,1)",
        position:"relative", zIndex:10,
      }}>

        {/* ── Header ── */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"16px 18px", borderBottom:"1px solid #eee", background:"linear-gradient(135deg,#fafaff,#fff)", flexShrink:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:34, height:34, borderRadius:10, background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", boxShadow:"0 4px 14px rgba(99,102,241,0.3)" }}>
              <BookOpen size={16} />
            </div>
            <h3 style={{ margin:0, fontSize:14.5, fontWeight:800, color:"#1a1a2e", fontFamily:F }}>Legal Copilot</h3>
          </div>
          <button
            onClick={onClose}
            style={{ width:30, height:30, display:"flex", alignItems:"center", justifyContent:"center", border:"1px solid #e8e8ee", borderRadius:8, background:"#f9fafb", cursor:"pointer", color:"#999" }}
          >
            <X size={14} />
          </button>
        </div>

        {/* ── Messages ── */}
        <div ref={scrollRef} style={{ flex:1, overflowY:"auto", padding:"16px 14px", background:"#fafafc" }}>
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            {messages.filter(m => m.role !== "system").map(m => (
              <div key={m.id} style={{ display:"flex", gap:10, flexDirection: m.role === "user" ? "row-reverse" : "row", alignItems:"flex-end" }}>
                {m.role === "assistant" && (
                  <div style={{ width:30, height:30, borderRadius:8, background:"linear-gradient(135deg,#eef2ff,#e0e7ff)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    <Bot size={16} style={{ color:"#6366f1" }} />
                  </div>
                )}
                <div
                  style={{
                    borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                    padding:"10px 14px", maxWidth:"82%", fontSize:13, lineHeight:1.6, fontFamily:F,
                    ...(m.role === "user"
                      ? { background:"linear-gradient(135deg,#6366f1,#8b5cf6)", color:"#fff", boxShadow:"0 4px 12px rgba(99,102,241,0.2)" }
                      : { background:"#fff", color:"#1a1a2e", border:"1px solid #e8e8ee" }
                    ),
                  }}
                  dangerouslySetInnerHTML={{ __html: m.content.replace(/\n/g, "<br/>").replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") }}
                />
              </div>
            ))}

            {isLoading && (
              <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                <div style={{ width:30, height:30, borderRadius:8, background:"linear-gradient(135deg,#eef2ff,#e0e7ff)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  <Sparkles size={14} style={{ color:"#8b5cf6" }} />
                </div>
                <span style={{ fontSize:13, fontStyle:"italic", color:"#999", fontFamily:F }}>Researching precedent…</span>
              </div>
            )}

            {showSuggestions && (
              <div style={{ display:"flex", flexDirection:"column", gap:8, padding:"8px 0" }}>
                <p style={{ margin:0, fontSize:10.5, fontWeight:700, color:"#aaa", textTransform:"uppercase", letterSpacing:"0.06em", fontFamily:F }}>Suggested Research</p>
                {suggestions.map((s, i) => {
                  const h = hoveredSugg === i;
                  return (
                    <button
                      key={i}
                      onClick={() => { askCopilot(s); setDraftInput(""); }}
                      onMouseEnter={() => setHoveredSugg(i)}
                      onMouseLeave={() => setHoveredSugg(null)}
                      style={{
                        textAlign:"left", fontSize:12.5, padding:"10px 14px", borderRadius:12,
                        border: h ? "1px solid #c7d2fe" : "1px solid #e8e8ee",
                        background: h ? "linear-gradient(135deg,#eef2ff,#fafaff)" : "#fff",
                        color:"#4338ca", fontFamily:F, fontWeight:500, cursor:"pointer",
                        transform: h ? "translateY(-1px)" : "none",
                        boxShadow: h ? "0 4px 12px rgba(99,102,241,0.1)" : "none",
                        transition:"all 0.25s cubic-bezier(0.16,1,0.3,1)", lineHeight:1.5,
                      }}
                    >{s}</button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── Input ── */}
        <div style={{ padding:"12px 14px", borderTop:"1px solid #eee", background:"#fff", flexShrink:0 }}>
          <form onSubmit={handleSubmit} style={{ display:"flex", alignItems:"flex-end", gap:8, background:"#f4f4f8", border:"1.5px solid #e8e8ee", borderRadius:14, padding:"8px 10px" }}>
            <textarea
              value={draftInput}
              onChange={e => setDraftInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a legal question…"
              rows={1}
              style={{ flex:1, background:"transparent", border:"none", outline:"none", resize:"none", padding:"4px 6px", maxHeight:120, minHeight:32, fontSize:13, color:"#1a1a2e", fontFamily:F }}
            />
            <button
              type="submit"
              disabled={!draftInput?.trim() || isLoading}
              style={{
                width:32, height:32, borderRadius:10, border:"none", flexShrink:0,
                display:"flex", alignItems:"center", justifyContent:"center", cursor: (!draftInput?.trim() || isLoading) ? "default" : "pointer",
                background: (!draftInput?.trim() || isLoading) ? "#d1d5db" : "linear-gradient(135deg,#6366f1,#8b5cf6)",
                color:"#fff", boxShadow: (!draftInput?.trim() || isLoading) ? "none" : "0 4px 12px rgba(99,102,241,0.3)",
                transition:"all 0.2s ease",
              }}
            >
              <Send size={14} />
            </button>
          </form>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:4, marginTop:10, opacity:0.6 }}>
            <AlertCircle size={10} style={{ color:"#999" }} />
            <p style={{ margin:0, fontSize:9.5, color:"#999", fontFamily:F }}>AI responses may occasionally be inaccurate. Consult a qualified professional.</p>
          </div>
        </div>
      </div>
    </>
  );
}
