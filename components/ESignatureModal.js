"use client";

import { useState, useRef, useEffect } from "react";
import {
  X,
  PenTool,
  CheckCircle,
  RotateCcw,
  UserPlus,
  FileSignature,
  ArrowLeft,
  Sparkles,
  User,
  Trash2,
} from "lucide-react";

const ROLE_OPTIONS = [
  "Disclosing Party",
  "Receiving Party",
  "Authorized Signatory",
  "Witness",
];

const F = "Inter,Segoe UI,system-ui,sans-serif";
const KF = `
@keyframes esmSlide {
  from { opacity: 0; transform: translateY(30px) scale(.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
`;

export default function ESignatureModal({ isOpen, onClose, onApplySignature, onSign }) {
  const [step, setStep] = useState(1);
  const [signers, setSigners] = useState([{ name: "", role: ROLE_OPTIONS[0] }]);
  const [activeSignerIdx, setActiveSignerIdx] = useState(0);
  const [hoveredSigner, setHoveredSigner] = useState(null);

  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const drawHandlerRef = useRef(onApplySignature || onSign);

  useEffect(() => {
    drawHandlerRef.current = onApplySignature || onSign;
  }, [onApplySignature, onSign]);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      setStep(1);
      setSigners([{ name: "", role: ROLE_OPTIONS[0] }]);
      setActiveSignerIdx(0);
      setHasDrawn(false);
      clearCanvas();
    }, 0);
    return () => clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (step !== 2 || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    const cssWidth = 560;
    const cssHeight = 220;

    canvas.width = Math.floor(cssWidth * dpr);
    canvas.height = Math.floor(cssHeight * dpr);
    canvas.style.width = `${cssWidth}px`;
    canvas.style.height = `${cssHeight}px`;

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);
    ctx.strokeStyle = "#1e3a8a";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, [step, activeSignerIdx]);

  if (!isOpen) return null;

  const activeSigner = signers[activeSignerIdx];
  const canContinue = signers.every((s) => s.name.trim());

  const getPointerPosition = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.type.includes("touch") ? e.touches[0].clientX : e.clientX;
    const clientY = e.type.includes("touch") ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const startDrawing = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const point = getPointerPosition(e);
    if (!point) return;

    setIsDrawing(true);
    setHasDrawn(true);
    ctx.beginPath();
    ctx.moveTo(point.x, point.y);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const point = getPointerPosition(e);
    if (!point) return;

    ctx.lineTo(point.x, point.y);
    ctx.stroke();
  };

  const stopDrawing = () => setIsDrawing(false);

  const handleApply = () => {
    if (!hasDrawn || !canvasRef.current) return;
    const signatureDataUrl = canvasRef.current.toDataURL("image/png");

    drawHandlerRef.current?.({
      signer: signers[activeSignerIdx],
      signatureImage: signatureDataUrl,
      allSigners: signers,
    });
    onClose();
  };

  const addSigner = () => {
    setSigners([...signers, { name: "", role: ROLE_OPTIONS[1] }]);
  };

  const removeSigner = (idx) => {
    if (signers.length === 1) return;
    const next = signers.filter((_, i) => i !== idx);
    setSigners(next);
    if (activeSignerIdx >= next.length) setActiveSignerIdx(next.length - 1);
  };

  const updateSigner = (idx, field, value) => {
    const next = [...signers];
    next[idx][field] = value;
    setSigners(next);
  };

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
          maxWidth: 640,
          maxHeight: "88vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 25px 60px rgba(99,102,241,0.18), 0 2px 8px rgba(0,0,0,0.08)",
          border: "1px solid rgba(99,102,241,0.1)",
          animation: "esmSlide 0.35s cubic-bezier(0.16,1,0.3,1)",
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
                <FileSignature size={20} />
              </div>
              <h2
                style={{
                  margin: 0,
                  fontSize: 21,
                  fontWeight: 800,
                  color: "#1a1a2e",
                  letterSpacing: "-0.01em",
                  fontFamily: F,
                }}
              >
                {step === 1 ? "Setup E-Signature" : "Draw Signature"}
              </h2>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: "#888", paddingLeft: 54, fontFamily: F }}>
              {step === 1
                ? "Add signers and roles, then capture signature."
                : `${activeSigner?.name || "Signer"} • ${activeSigner?.role || "Role"}`}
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
          >
            ✕
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, padding: "14px 26px", background: "#fafafc", borderBottom: "1px solid #eee" }}>
          <div style={{
            padding: "6px 12px",
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 700,
            fontFamily: F,
            background: step === 1 ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "#e5e7eb",
            color: step === 1 ? "#fff" : "#6b7280",
          }}>1. Signers</div>
          <div style={{
            padding: "6px 12px",
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 700,
            fontFamily: F,
            background: step === 2 ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "#e5e7eb",
            color: step === 2 ? "#fff" : "#6b7280",
          }}>2. Signature</div>
        </div>

        {step === 1 && (
          <div style={{ padding: "22px 26px", background: "#fafafc", overflowY: "auto" }}>
            <div style={{ marginBottom: 12, fontSize: 14, fontWeight: 700, color: "#1a1a2e", fontFamily: F }}>
              Who needs to sign this document?
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {signers.map((s, idx) => {
                const h = hoveredSigner === idx;
                return (
                  <div
                    key={idx}
                    onMouseEnter={() => setHoveredSigner(idx)}
                    onMouseLeave={() => setHoveredSigner(null)}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "36px 1fr 180px 40px",
                      gap: 10,
                      alignItems: "center",
                      padding: "12px",
                      borderRadius: 14,
                      background: "#fff",
                      border: h ? "1.5px solid #c7d2fe" : "1.5px solid #e8e8ee",
                      boxShadow: h ? "0 2px 8px rgba(0,0,0,0.04)" : "0 1px 3px rgba(0,0,0,0.03)",
                      transition: "all .2s ease",
                    }}
                  >
                    <div style={{ width: 30, height: 30, borderRadius: 999, background: "#eef2ff", color: "#4f46e5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, fontFamily: F }}>{idx + 1}</div>
                    <input
                      type="text"
                      value={s.name}
                      placeholder="Signer Name"
                      onChange={(e) => updateSigner(idx, "name", e.target.value)}
                      style={{
                        height: 40,
                        borderRadius: 10,
                        border: "1.5px solid #e5e7eb",
                        padding: "0 12px",
                        fontSize: 13.5,
                        fontFamily: F,
                        outline: "none",
                      }}
                    />
                    <select
                      value={s.role}
                      onChange={(e) => updateSigner(idx, "role", e.target.value)}
                      style={{
                        height: 40,
                        borderRadius: 10,
                        border: "1.5px solid #e5e7eb",
                        padding: "0 12px",
                        fontSize: 13,
                        fontFamily: F,
                        outline: "none",
                        background: "#fff",
                      }}
                    >
                      {ROLE_OPTIONS.map((role) => (
                        <option key={role} value={role}>{role}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => removeSigner(idx)}
                      disabled={signers.length === 1}
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        border: "none",
                        background: signers.length === 1 ? "#f3f4f6" : "#fff1f2",
                        color: signers.length === 1 ? "#9ca3af" : "#e11d48",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: signers.length === 1 ? "not-allowed" : "pointer",
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
              <button
                onClick={addSigner}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  padding: "10px 14px",
                  borderRadius: 12,
                  border: "1.5px solid #c7d2fe",
                  background: "#fff",
                  color: "#4f46e5",
                  fontWeight: 700,
                  fontSize: 13,
                  fontFamily: F,
                  cursor: "pointer",
                }}
              >
                <UserPlus size={15} /> Add Signer
              </button>

              <button
                onClick={() => setStep(2)}
                disabled={!canContinue}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "11px 18px",
                  borderRadius: 13,
                  border: "none",
                  background: canContinue ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "#c7d2fe",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 13.5,
                  fontFamily: F,
                  cursor: canContinue ? "pointer" : "not-allowed",
                  boxShadow: "0 6px 20px rgba(99,102,241,0.3)",
                }}
              >
                Continue <Sparkles size={15} />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ padding: "22px 26px", background: "#fafafc", overflowY: "auto" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
              {signers.map((s, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setActiveSignerIdx(i);
                    clearCanvas();
                  }}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "7px 12px",
                    borderRadius: 999,
                    border: "none",
                    background: i === activeSignerIdx ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "#e5e7eb",
                    color: i === activeSignerIdx ? "#fff" : "#4b5563",
                    fontSize: 12,
                    fontWeight: 700,
                    fontFamily: F,
                    cursor: "pointer",
                  }}
                >
                  <User size={12} /> {s.name || `Signer ${i + 1}`}
                </button>
              ))}
            </div>

            <div style={{
              position: "relative",
              border: "1.5px solid #dbeafe",
              borderRadius: 16,
              background: "linear-gradient(135deg,#eef2ff,#fff)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              padding: 10,
              marginBottom: 14,
            }}>
              {!hasDrawn && (
                <div style={{ position: "absolute", inset: 0, pointerEvents: "none", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: 0.4, color: "#4f46e5", gap: 6, fontFamily: F }}>
                  <PenTool size={28} />
                  <span style={{ fontSize: 13, fontWeight: 600 }}>Draw your signature</span>
                </div>
              )}
              <canvas
                ref={canvasRef}
                className="touch-none"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  onClick={() => setStep(1)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "10px 14px",
                    borderRadius: 12,
                    border: "1.5px solid #e5e7eb",
                    background: "#fff",
                    color: "#4b5563",
                    fontWeight: 700,
                    fontSize: 13,
                    fontFamily: F,
                    cursor: "pointer",
                  }}
                >
                  <ArrowLeft size={14} /> Back
                </button>

                <button
                  onClick={clearCanvas}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "10px 14px",
                    borderRadius: 12,
                    border: "1.5px solid #e5e7eb",
                    background: "#fff",
                    color: "#4b5563",
                    fontWeight: 700,
                    fontSize: 13,
                    fontFamily: F,
                    cursor: "pointer",
                  }}
                >
                  <RotateCcw size={14} /> Clear
                </button>
              </div>

              <button
                onClick={handleApply}
                disabled={!hasDrawn}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "11px 18px",
                  borderRadius: 13,
                  border: "none",
                  background: hasDrawn ? "linear-gradient(135deg,#10b981,#059669)" : "#a7f3d0",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 13.5,
                  fontFamily: F,
                  cursor: hasDrawn ? "pointer" : "not-allowed",
                  boxShadow: "0 6px 20px rgba(16,185,129,0.32)",
                }}
              >
                <CheckCircle size={16} /> Apply Signature
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
