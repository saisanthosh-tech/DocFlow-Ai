"use client";

import Link from "next/link";
import {
  Shield,
  FileText,
  Mic,
  Bot,
  ArrowRight,
  Check,
  Scale,
  Zap
} from "lucide-react";

// ─── Floating orb background ─────────────────────────────────────
function FloatingOrbs() {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", zIndex: 0, pointerEvents: "none" }}>
      <div style={{
        position: "absolute", top: "-10%", left: "-10%", width: "50%", height: "50%",
        background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)",
        filter: "blur(60px)", animation: "float 20s ease-in-out infinite"
      }} />
      <div style={{
        position: "absolute", top: "40%", right: "-10%", width: "40%", height: "60%",
        background: "radial-gradient(circle, rgba(168,85,247,0.12) 0%, transparent 70%)",
        filter: "blur(80px)", animation: "float 25s ease-in-out infinite reverse"
      }} />
      <div style={{
        position: "absolute", bottom: "-20%", left: "20%", width: "60%", height: "50%",
        background: "radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 70%)",
        filter: "blur(70px)"
      }} />
    </div>
  );
}

// ─── Agent step (for pipeline visual) ────────────────────────────
function AgentStep({ icon, label, sublabel, active, done, delay }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px",
        borderRadius: "16px",
        background: active ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.02)",
        border: active ? "1px solid rgba(99,102,241,0.4)" : "1px solid rgba(255,255,255,0.05)",
        boxShadow: active ? "0 0 20px rgba(99,102,241,0.15), inset 0 1px 1px rgba(255,255,255,0.1)" : "none",
        transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
        opacity: done ? 0.6 : 1,
        transform: active ? "scale(1.02)" : "scale(1)",
        boxSizing: "border-box"
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div style={{
          width: 40, height: 40, borderRadius: "10px",
          background: active ? "linear-gradient(135deg, rgba(99,102,241,0.2), rgba(168,85,247,0.2))" : "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.1)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1.2rem", boxShadow: active ? "inset 0 1px 2px rgba(255,255,255,0.2)" : "none"
        }}>
          {icon}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: "1rem", fontWeight: 600, color: active ? "#fff" : "#a1a1aa", transition: "color 0.3s" }}>{label}</span>
          <span style={{ fontSize: "0.85rem", color: "#71717a" }}>{sublabel}</span>
        </div>
      </div>
      <div>
        {done && <Check size={20} color="#10b981" />}
        {active && (
          <div style={{
            width: 18, height: 18, borderRadius: "50%",
            border: "2px solid rgba(99,102,241,0.3)", borderTopColor: "#818cf8",
            animation: "spin 1s linear infinite"
          }} />
        )}
      </div>
    </div>
  );
}

// ─── Feature card ────────────────────────────────────────────────
function FeatureCard({ icon, title, description }) {
  return (
    <div 
      style={{
        padding: "32px",
        borderRadius: "24px",
        background: "rgba(20,20,25,0.5)",
        backdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.05)",
        transition: "all 0.3s ease",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
        WebkitBackdropFilter: "blur(12px)" // Safari support
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-6px)";
        e.currentTarget.style.borderColor = "rgba(99,102,241,0.3)";
        e.currentTarget.style.boxShadow = "0 20px 40px rgba(0,0,0,0.4), 0 0 20px rgba(99,102,241,0.1)";
        e.currentTarget.style.background = "rgba(30,30,40,0.6)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)";
        e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,0.2)";
        e.currentTarget.style.background = "rgba(20,20,25,0.5)";
      }}
    >
      <div style={{
        width: 54, height: 54, borderRadius: "16px",
        background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.15))",
        border: "1px solid rgba(255,255,255,0.1)",
        display: "flex", alignItems: "center", justifyContent: "center",
        color: "#818cf8", boxShadow: "inset 0 1px 3px rgba(255,255,255,0.1)"
      }}>
        {icon}
      </div>
      <h3 style={{ fontSize: "1.3rem", fontWeight: 600, color: "#fff", margin: 0 }}>{title}</h3>
      <p style={{ fontSize: "0.95rem", color: "#a1a1aa", lineHeight: 1.6, margin: 0 }}>{description}</p>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════
export default function LandingPage() {
  return (
    <div style={{
      minHeight: "100vh",
      background: "#050505",
      color: "#fff",
      fontFamily: "Inter, system-ui, sans-serif",
      position: "relative",
      overflowX: "hidden"
    }}>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin { 100% { transform: rotate(360deg); } }
        @keyframes float { 0%, 100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-20px) scale(1.05); } }
        @keyframes pulseGlow { 0%, 100% { opacity: 0.8; transform: scale(1); } 50% { opacity: 1; transform: scale(1.02); } }
      `}} />
      
      <FloatingOrbs />

      {/* ── Nav ─────────────────────────────────────────────── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: "rgba(5,5,5,0.6)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(255,255,255,0.05)", padding: "16px 0"
      }}>
        <div style={{
          maxWidth: "1200px", margin: "0 auto", padding: "0 24px",
          display: "flex", justifyContent: "space-between", alignItems: "center"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ 
              width: 36, height: 36, background: "#fff", borderRadius: "8px", 
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 0 15px rgba(255,255,255,0.2)"
            }}>
              <Scale size={20} color="#050505" strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: "1.4rem", fontWeight: 700, letterSpacing: "-0.5px" }}>DocFlow AI</span>
          </div>
          <div>
            <Link href="/docflow-desk" style={{
              display: "flex", alignItems: "center", gap: "8px", textDecoration: "none",
              background: "#fff", color: "#000", padding: "10px 20px", borderRadius: "100px",
              fontSize: "0.95rem", fontWeight: 600, transition: "all 0.2s",
              boxShadow: "0 4px 14px rgba(255,255,255,0.15)"
            }}
            onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"}
            onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
            >
              Launch Workspace <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </nav>

      <main style={{ position: "relative", zIndex: 1, maxWidth: "1200px", margin: "0 auto", padding: "120px 24px 80px" }}>
        
        <section style={{ 
          display: "flex", flexDirection: "column", gap: "32px", 
          alignItems: "center", minHeight: "75vh", marginBottom: "80px",
          justifyContent: "center", textAlign: "center", paddingTop: "40px",
          opacity: 1, transform: "translateY(0)",
          transition: "opacity 1.2s ease-out, transform 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.1s"
        }}>
          
          {/* Center copy */}
          <div style={{ display: "flex", flexDirection: "column", gap: "32px", maxWidth: "800px", alignItems: "center" }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "8px",
              background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.3)",
              padding: "6px 16px", borderRadius: "100px", color: "#a5b4fc", fontSize: "0.85rem", fontWeight: 600,
              width: "fit-content"
            }}>
              <Zap size={14} /> Next-Generation Legal AI
            </div>
            
            <h1 style={{ 
              fontSize: "4rem", fontWeight: 800, lineHeight: 1.1, margin: 0,
              letterSpacing: "-1.5px", background: "linear-gradient(180deg, #FFFFFF 0%, #A1A1AA 100%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
            }}>
              Orchestrate Legal Drafting with AI Agents
            </h1>

            <p style={{ fontSize: "1.2rem", color: "#a1a1aa", lineHeight: 1.6, margin: 0, fontWeight: 400 }}>
              DocFlow AI is an ultra-premium sovereign workspace combining conversational AI chat, Generative UI, and 
              India-specific legal compliance (BNS 2023, DPDP) to draft foolproof contracts in seconds.
            </p>

            <div style={{ display: "flex", gap: "16px", marginTop: "16px" }}>
              <Link href="/docflow-desk" style={{
                display: "flex", alignItems: "center", gap: "10px", textDecoration: "none",
                background: "linear-gradient(135deg, #4f46e5, #7c3aed)", color: "#fff",
                padding: "16px 32px", borderRadius: "100px", fontSize: "1.1rem", fontWeight: 600,
                boxShadow: "0 10px 30px rgba(99,102,241,0.4), inset 0 2px 4px rgba(255,255,255,0.2)",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = "translateY(-2px) scale(1.02)";
                e.currentTarget.style.boxShadow = "0 20px 40px rgba(99,102,241,0.5), inset 0 2px 4px rgba(255,255,255,0.3)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = "translateY(0) scale(1)";
                e.currentTarget.style.boxShadow = "0 10px 30px rgba(99,102,241,0.4), inset 0 2px 4px rgba(255,255,255,0.2)";
              }}
              >
                Start Drafting Free <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>

        {/* ── Features ────────────────────────────────────────── */}
        <div style={{ textAlign: "center", marginBottom: "40px",
          opacity: 1, transform: "translateY(0)",
          transition: "opacity 1s ease-out 0.3s, transform 1s cubic-bezier(0.16, 1, 0.3, 1) 0.3s"
        }}>
          <h2 style={{ fontSize: "2.5rem", fontWeight: 700, margin: "0 0 16px 0", letterSpacing: "-0.5px" }}>The Future of Legal Ops</h2>
          <p style={{ fontSize: "1.1rem", color: "#a1a1aa", maxWidth: "600px", margin: "0 auto" }}>Everything you need to move from blank page to execution-ready contract securely, instantly, and accurately.</p>
        </div>

        <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "80px",
          opacity: 1, transform: "translateY(0)",
          transition: "opacity 1s ease-out 0.5s, transform 1s cubic-bezier(0.16, 1, 0.3, 1) 0.5s"
        }}>
          <FeatureCard
            icon={<Bot size={26} />}
            title="Multi-Agent Orchestration"
            description="Our custom Pipeline delegates tasks. A PM Agent routes instantly, the Legal Agent drafts via Gemini 2.5 Flash, and the Sentinel Agent ruthlessly audits for compliance errors."
          />
          <FeatureCard
            icon={<FileText size={26} />}
            title="Generative UI Rendering"
            description="Say goodbye to static chats. DocFlow renders interactive form cards inline in chat. Fill in party names or GSTIN numbers, and the core document updates on-the-fly."
          />
          <FeatureCard
            icon={<Mic size={26} />}
            title="Guided Drafting Copilot"
            description="Use structured prompts and AI guidance to draft complex requirements quickly and accurately without voice input."
          />
          <FeatureCard
            icon={<Shield size={26} />}
            title="India-Specific Safeguards"
            description="Pre-loaded with deep knowledge context of the BNS 2023, DPDP Act, Digital India Act 2026, and CGST Act. Contracts are verified against local statutory laws automatically."
          />
        </section>

      </main>

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer style={{
        borderTop: "1px solid rgba(255,255,255,0.05)",
        padding: "40px 24px",
        background: "rgba(10,10,15,0.8)",
        backdropFilter: "blur(12px)"
      }}>
        <div style={{
          maxWidth: "1200px", margin: "0 auto",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          flexWrap: "wrap", gap: "20px"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: 24, height: 24, background: "#fff", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Scale size={14} color="#050505" strokeWidth={3} />
            </div>
            <span style={{ fontSize: "1.1rem", fontWeight: 700 }}>DocFlow AI</span>
          </div>
          <p style={{ fontSize: "0.9rem", color: "#71717a", margin: 0 }}>Built for Indian SMEs. Architected with Gemini and browser-native tooling.</p>
        </div>
      </footer>
    </div>
  );
}
