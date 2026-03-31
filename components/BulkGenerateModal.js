"use client";

import { useState, useRef, useEffect } from "react";
import { X, Upload, CopyPlus, FileText, CheckCircle, ChevronDown, Sparkles } from "lucide-react";
import { getTemplatesByCategory } from "../lib/templates";
import { saveAs } from "file-saver";

/* ─── keyframes ─── */
const KF = `@keyframes bgSlide{from{opacity:0;transform:translateY(30px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}`;
const F = "Inter,Segoe UI,system-ui,sans-serif";

function escRegExp(s = "") {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function placeholderVariants(header = "") {
  const raw = String(header || "").trim().toUpperCase();
  if (!raw) return [];
  const withSpaces = raw.replace(/_/g, " ");
  const withUnderscores = raw.replace(/\s+/g, "_");
  const variants = new Set([raw, withSpaces, withUnderscores]);
  return Array.from(variants);
}

export default function BulkGenerateModal({ isOpen, onClose }) {
  const [csvFile, setCsvFile] = useState(null);
  const [csvHeaders, setCsvHeaders] = useState([]);
  const [csvData, setCsvData] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState("service-agreement");
  const [isGenerating, setIsGenerating] = useState(false);
  const [successCount, setSuccessCount] = useState(0);
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const templates = getTemplatesByCategory("all").filter(t => t.fields && t.fields.length > 0);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setCsvFile(null); setCsvHeaders([]); setCsvData([]); setSuccessCount(0); setIsGenerating(false);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const rowCount = csvData.length;
  const canGenerate = csvFile && rowCount > 0 && !isGenerating;

  const parseCSV = (text) => {
    const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
    if (lines.length < 2) return;
    const headers = lines[0].split(",").map(h => h.trim().toUpperCase());
    setCsvHeaders(headers);
    const data = [];
    for (let i = 1; i < lines.length; i++) {
      const row = lines[i].split(",").map(c => c.trim());
      const obj = {};
      headers.forEach((h, idx) => { obj[h] = row[idx] || ""; });
      data.push(obj);
    }
    setCsvData(data);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file || !file.name.toLowerCase().endsWith(".csv")) return;
    setCsvFile(file);
    const reader = new FileReader();
    reader.onload = (evt) => parseCSV(evt.target.result);
    reader.readAsText(file);
  };

  const handleDrop = async (e) => {
    e.preventDefault(); setIsDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (!file || !file.name.toLowerCase().endsWith(".csv")) return;
    setCsvFile(file);
    parseCSV(await file.text());
  };

  const generateBulk = () => {
    if (!csvData.length) return;
    setIsGenerating(true);
    const tpl = templates.find(t => t.id === selectedTemplate);
    if (!tpl) return;
    let html = `<html><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif;line-height:1.6;padding:40px}.document-page{page-break-after:always;margin-bottom:60px;padding-bottom:40px;border-bottom:2px dashed #ccc}</style></head><body>`;
    csvData.forEach((row, i) => {
      let doc = tpl.html;
      csvHeaders.forEach(h => {
        const value = row[h] || "";
        const variants = placeholderVariants(h);
        variants.forEach((v) => {
          doc = doc.replace(new RegExp(`\\[${escRegExp(v)}\\]`, "gi"), value || `[${v}]`);
          doc = doc.replace(new RegExp(`\\{${escRegExp(v)}\\}`, "gi"), value || `{${v}}`);
        });
      });
      html += `<div class="document-page"><h2>Document #${i + 1} (${row[csvHeaders[0]] || "Untitled"})</h2>${doc}</div>`;
    });
    html += "</body></html>";
    setTimeout(() => {
      saveAs(new Blob([html], { type: "text/html;charset=utf-8" }), `Bulk_Generated_${tpl.name.replace(/\s+/g, "_")}.html`);
      setIsGenerating(false); setSuccessCount(csvData.length);
    }, 1000);
  };

  return (
    <div style={{ position:"fixed", inset:0, zIndex:3000, background:"rgba(10,5,30,0.55)", backdropFilter:"blur(16px)", WebkitBackdropFilter:"blur(16px)", display:"flex", justifyContent:"center", alignItems:"center", padding:20 }} onClick={onClose}>
      <style>{KF}</style>
      <div onClick={e => e.stopPropagation()} style={{ background:"#fff", borderRadius:24, width:"100%", maxWidth:640, maxHeight:"90vh", display:"flex", flexDirection:"column", overflow:"hidden", boxShadow:"0 25px 60px rgba(59,130,246,0.18), 0 2px 8px rgba(0,0,0,0.08)", border:"1px solid rgba(59,130,246,0.1)", animation:"bgSlide 0.35s cubic-bezier(0.16,1,0.3,1)" }}>

        {/* ── Header ── */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"22px 26px", borderBottom:"1px solid #eee", background:"linear-gradient(135deg,#eef2ff,#fff)" }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:4 }}>
              <div style={{ width:42, height:42, borderRadius:13, background:"linear-gradient(135deg,#3b82f6,#6366f1)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", boxShadow:"0 6px 20px rgba(59,130,246,0.35)" }}>
                <CopyPlus size={20} />
              </div>
              <h2 style={{ margin:0, fontSize:21, fontWeight:800, color:"#1a1a2e", letterSpacing:"-0.01em", fontFamily:F }}>Bulk Generate</h2>
            </div>
            <p style={{ margin:0, fontSize:13.5, color:"#888", paddingLeft:54, fontFamily:F }}>Create multiple documents from a CSV file</p>
          </div>
          <button onClick={onClose} style={{ background:"none", border:"none", cursor:"pointer", color:"#999", padding:8, borderRadius:10, display:"flex", fontSize:22, lineHeight:1 }}>✕</button>
        </div>

        {/* ── Content ── */}
        <div style={{ flex:1, overflowY:"auto", padding:"24px 26px", background:"#fafafc" }}>

          {/* Step 1 */}
          <div style={{ marginBottom:24 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
              <div style={{ width:28, height:28, borderRadius:"50%", background:"linear-gradient(135deg,#dbeafe,#ede9fe)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:"#4f46e5", fontFamily:F }}>1</div>
              <h3 style={{ margin:0, fontSize:15.5, fontWeight:700, color:"#1a1a2e", fontFamily:F }}>Select Template</h3>
            </div>
            <div style={{ position:"relative" }}>
              <select
                value={selectedTemplate}
                onChange={e => setSelectedTemplate(e.target.value)}
                style={{ width:"100%", padding:"11px 36px 11px 14px", border:"1.5px solid #e8e8ee", borderRadius:13, background:"#fff", fontSize:14, fontWeight:500, color:"#1a1a2e", fontFamily:F, cursor:"pointer", appearance:"none", outline:"none" }}
              >
                {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <ChevronDown size={16} style={{ position:"absolute", right:14, top:"50%", transform:"translateY(-50%)", color:"#999", pointerEvents:"none" }} />
            </div>
            <p style={{ margin:"6px 0 0", fontSize:12, color:"#999", fontFamily:F }}>CSV headers must match the template&apos;s field names</p>
          </div>

          {/* Step 2 */}
          <div style={{ marginBottom:24 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
              <div style={{ width:28, height:28, borderRadius:"50%", background:"linear-gradient(135deg,#dbeafe,#ede9fe)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:"#4f46e5", fontFamily:F }}>2</div>
              <h3 style={{ margin:0, fontSize:15.5, fontWeight:700, color:"#1a1a2e", fontFamily:F }}>Upload CSV File</h3>
            </div>
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setIsDragActive(true); }}
              onDragLeave={() => setIsDragActive(false)}
              onDrop={handleDrop}
              style={{
                borderRadius:16, border: isDragActive ? "2px dashed #6366f1" : csvFile ? "2px dashed #34d399" : "2px dashed #d1d5db",
                background: isDragActive ? "rgba(99,102,241,0.04)" : csvFile ? "rgba(52,211,153,0.04)" : "#fafafa",
                padding:"32px 20px", textAlign:"center", cursor:"pointer",
                transition:"all 0.25s ease",
              }}
            >
              <input type="file" accept=".csv" ref={fileInputRef} onChange={handleFileUpload} style={{ display:"none" }} />
              {!csvFile ? (
                <>
                  <div style={{ display:"flex", justifyContent:"center", marginBottom:10 }}>
                    <Upload size={32} style={{ color:"#aaa" }} />
                  </div>
                  <p style={{ margin:0, fontWeight:600, color:"#1a1a2e", fontSize:14, fontFamily:F }}>Drag and drop your CSV</p>
                  <p style={{ margin:"4px 0 0", fontSize:13, color:"#999", fontFamily:F }}>or click to select a file</p>
                </>
              ) : (
                <>
                  <div style={{ display:"flex", justifyContent:"center", marginBottom:10 }}>
                    <div style={{ width:48, height:48, borderRadius:12, background:"rgba(22,163,74,0.1)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <FileText size={24} style={{ color:"#16a34a" }} />
                    </div>
                  </div>
                  <p style={{ margin:0, fontWeight:600, color:"#1a1a2e", fontSize:14, fontFamily:F }}>{csvFile.name}</p>
                  <p style={{ margin:"4px 0 0", fontSize:13, color:"#999", fontFamily:F }}>{rowCount} rows • {csvHeaders.length} columns</p>
                  <button
                    onClick={e => { e.stopPropagation(); setCsvFile(null); setCsvHeaders([]); setCsvData([]); }}
                    style={{ marginTop:10, background:"none", border:"none", fontSize:12.5, fontWeight:600, color:"#6366f1", cursor:"pointer", fontFamily:F }}
                  >Change file</button>
                </>
              )}
            </div>
          </div>

          {/* Success */}
          {successCount > 0 && (
            <div style={{ display:"flex", alignItems:"center", gap:10, padding:"14px 18px", borderRadius:14, background:"rgba(52,211,153,0.08)", border:"1px solid rgba(52,211,153,0.2)", marginBottom:16 }}>
              <CheckCircle size={18} style={{ color:"#16a34a" }} />
              <p style={{ margin:0, fontSize:13.5, color:"#15803d", fontFamily:F }}><strong>{successCount}</strong> documents generated successfully!</p>
            </div>
          )}

          {/* Info */}
          {csvFile && (
            <div style={{ padding:"14px 18px", borderRadius:14, background:"rgba(99,102,241,0.06)", border:"1px solid rgba(99,102,241,0.12)" }}>
              <p style={{ margin:0, fontSize:13.5, color:"#4338ca", fontFamily:F }}>✓ Ready to generate <strong>{rowCount}</strong> documents using <strong>{templates.find(t => t.id === selectedTemplate)?.name}</strong> template</p>
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"18px 26px", borderTop:"1px solid #eee", background:"linear-gradient(135deg,#fafaff,#fff)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:6, fontSize:13, color:"#888", fontFamily:F }}>
            <Sparkles size={16} style={{ color:"#6366f1" }} />
            {rowCount > 0 ? `Ready to generate ${rowCount} documents` : "Upload a CSV to continue"}
          </div>
          <div style={{ display:"flex", gap:10 }}>
            <button onClick={onClose} style={{ padding:"10px 20px", borderRadius:13, border:"1.5px solid #e5e7eb", background:"#f9fafb", fontSize:13, fontWeight:700, color:"#555", cursor:"pointer", fontFamily:F }}>Cancel</button>
            <button
              onClick={generateBulk}
              disabled={!canGenerate}
              style={{
                padding:"10px 22px", borderRadius:13, border:"none", fontSize:13, fontWeight:700, cursor: canGenerate ? "pointer" : "not-allowed", fontFamily:F,
                background: canGenerate ? "linear-gradient(135deg,#3b82f6,#6366f1)" : "#d1d5db",
                color: canGenerate ? "#fff" : "#999",
                boxShadow: canGenerate ? "0 4px 16px rgba(59,130,246,0.3)" : "none",
              }}
            >
              {isGenerating ? "Generating..." : "Generate Documents"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
