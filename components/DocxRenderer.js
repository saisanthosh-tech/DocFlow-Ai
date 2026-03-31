"use client";


import { useRef, useCallback, useState, useEffect } from "react";
import {
  Bold,
  Italic,
  Underline,
  Highlighter,
  Upload,
  Download,
  FileText,
  Undo2,
  Redo2,
  Type,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Minus,
  ZoomIn,
  ZoomOut,
  Printer,
  Copy,
  Strikethrough,
  Shield,
  Clock,
  Plus,
  X,
  Library,
  BarChart2,
  PenTool,
  Search,
  BookOpen,
  Activity,
  Globe,
  ScrollText,
  LayoutGrid,
} from "lucide-react";
import { parseDocx, exportDocx, exportPdf, saveDocToLocal } from "../lib/docxProcessor";
import { saveVersion } from "../lib/versionManager";
import VersionHistory from "./VersionHistory";
import ComplianceDashboard from "./ComplianceDashboard";
import ClauseLibrary from "./ClauseLibrary";
import EditorContextMenu from "./EditorContextMenu";
import AnalyticsDashboard from "./AnalyticsDashboard";
import ESignatureModal from "./ESignatureModal";
import PresenceAvatars from "./PresenceAvatars";
import LegalCopilotSidebar from "./LegalCopilotSidebar";
import AuditTrailModal from "./AuditTrailModal";
import TranslationModal from "./TranslationModal";
import { logAuditEvent } from "../lib/auditLogger";

/**
 * DocxRenderer — Modern document editor with floating toolbar & page canvas.
 */
const A4_HEIGHT = 1056; // A4 at 96 DPI

function stripInlineRiskBlocks(html = "") {
  if (!html) return "";
  if (typeof document === "undefined") return html;

  const wrap = document.createElement("div");
  wrap.innerHTML = html;

  const allDivs = Array.from(wrap.querySelectorAll("div"));
  allDivs.forEach((div) => {
    const text = (div.textContent || "").toLowerCase();
    if (text.includes("risk scan results") || text.includes("mock risk scan results")) {
      div.remove();
    }
  });

  return wrap.innerHTML;
}

// ─── Indian Legal References Database ────────────────────────────
const LEGAL_REFERENCES = [
  {
    keyword: "confidential",
    section: "Section 27",
    act: "Indian Contract Act, 1872",
    note: "Restraint of trade / confidentiality",
  },
  {
    keyword: "nda",
    section: "Section 27",
    act: "Indian Contract Act, 1872",
    note: "Non-disclosure agreements",
  },
  {
    keyword: "non-disclosure",
    section: "Section 27",
    act: "Indian Contract Act, 1872",
    note: "Restraint of trade",
  },
  {
    keyword: "consideration",
    section: "Section 2(d)",
    act: "Indian Contract Act, 1872",
    note: "Lawful consideration",
  },
  {
    keyword: "agreement",
    section: "Section 10",
    act: "Indian Contract Act, 1872",
    note: "Valid agreements",
  },
  {
    keyword: "breach",
    section: "Section 73",
    act: "Indian Contract Act, 1872",
    note: "Compensation for breach",
  },
  {
    keyword: "criminal breach of trust",
    section: "Section 316",
    act: "BNS (Bharatiya Nyaya Sanhita), 2023",
    note: "Criminal breach of trust (replaces IPC 405)",
  },
  {
    keyword: "fraud",
    section: "Section 318",
    act: "BNS (Bharatiya Nyaya Sanhita), 2023",
    note: "Cheating and dishonestly inducing delivery",
  },
  {
    keyword: "arbitration",
    section: "Section 7",
    act: "Arbitration & Conciliation Act, 1996",
    note: "Arbitration agreement",
  },
  {
    keyword: "jurisdiction",
    section: "Section 9",
    act: "Code of Civil Procedure, 1908",
    note: "Courts of jurisdiction",
  },
  {
    keyword: "termination",
    section: "Section 62",
    act: "Indian Contract Act, 1872",
    note: "Effect of novation / termination",
  },
  {
    keyword: "employment",
    section: "Section 2(s)",
    act: "Industrial Disputes Act, 1947",
    note: "Definition of workman",
  },
  {
    keyword: "compensation",
    section: "Section 4",
    act: "Payment of Wages Act, 1936",
    note: "Wage fixation",
  },
  {
    keyword: "tds",
    section: "Section 192",
    act: "Income Tax Act, 1961",
    note: "TDS on salary",
  },
  {
    keyword: "gst",
    section: "Section 9",
    act: "CGST Act, 2017",
    note: "Levy and collection",
  },
  {
    keyword: "gstin",
    section: "Section 25",
    act: "CGST Act, 2017",
    note: "Registration",
  },
  {
    keyword: "digital india act",
    section: "Part II",
    act: "Digital India Act, 2026",
    note: "Digital governance",
  },
  {
    keyword: "personal data",
    section: "Section 4",
    act: "DPDP Act, 2023",
    note: "Consent for personal data processing",
  },
  {
    keyword: "data protection",
    section: "Section 4",
    act: "DPDP Act, 2023",
    note: "Personal data processing & consent",
  },
  {
    keyword: "data principal",
    section: "Section 8",
    act: "DPDP Act, 2023",
    note: "Rights of Data Principal",
  },
  {
    keyword: "data fiduciary",
    section: "Section 6",
    act: "DPDP Act, 2023",
    note: "Obligations of Data Fiduciary",
  },
  {
    keyword: "consent",
    section: "Section 4",
    act: "DPDP Act, 2023",
    note: "Consent requirements for data processing",
  },
  {
    keyword: "intellectual property",
    section: "Section 14",
    act: "Copyright Act, 1957",
    note: "Rights of copyright owner",
  },
  {
    keyword: "indemnity",
    section: "Section 124",
    act: "Indian Contract Act, 1872",
    note: "Contract of indemnity",
  },
  {
    keyword: "guarantee",
    section: "Section 126",
    act: "Indian Contract Act, 1872",
    note: "Contract of guarantee",
  },
  {
    keyword: "stamp",
    section: "Section 3",
    act: "Indian Stamp Act, 1899",
    note: "Instruments chargeable",
  },
  {
    keyword: "governing law",
    section: "Section 28",
    act: "Indian Contract Act, 1872",
    note: "Agreements in restraint of legal proceedings",
  },
  {
    keyword: "notice period",
    section: "Section 25F",
    act: "Industrial Disputes Act, 1947",
    note: "Conditions for retrenchment",
  },
];

function detectLegalReferences(htmlContent) {
  if (!htmlContent) return [];
  const text = htmlContent.toLowerCase();
  const found = [];
  const seenSections = new Set();
  for (const ref of LEGAL_REFERENCES) {
    const key = `${ref.section}-${ref.act}`;
    if (text.includes(ref.keyword) && !seenSections.has(key)) {
      seenSections.add(key);
      found.push(ref);
    }
  }
  return found;
}

export default function DocxRenderer({
  docHtml,
  onDocChange,
  mode = "general",
  // Multi-document props
  documents = [],
  activeDocId = null,
  onTabSwitch,
  onNewTab,
  onElicitSubmit, // For in-canvas missing info forms
  onCloseTab,
  onRenameTab,
  onOpenDashboard, // For generic Document Management Dashboard
  onTranslateDocument, // Translates the whole document
  // Feature panels
  onOpenVersionHistory,
  onOpenClauseLibrary,
  onOpenAuditTrail,
  onOpenTemplates,
}) {
  const canvasRef = useRef(null);
  const [signatureModalOpen, setSignatureModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [auditLogOpen, setAuditLogOpen] = useState(false);
  const [translationModalOpen, setTranslationModalOpen] = useState(false);
  const scrollContainerRef = useRef(null);
  const fileInputRef = useRef(null);
  const [zoom, setZoom] = useState(100);
  const [numPages, setNumPages] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [docTitle, setDocTitle] = useState("Untitled Document");
  const [isRenaming, setIsRenaming] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [complianceOpen, setComplianceOpen] = useState(false);
  const [clauseLibOpen, setClauseLibOpen] = useState(false);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [googleConnected, setGoogleConnected] = useState(false);
  const [driveUploading, setDriveUploading] = useState(false);
  const [driveStatus, setDriveStatus] = useState("");
  const [driveFileLink, setDriveFileLink] = useState("");
  const [integrationConnected, setIntegrationConnected] = useState({
    slack: false,
  });
  const [integrationBusy, setIntegrationBusy] = useState("");
  const [integrationStatus, setIntegrationStatus] = useState("");
  const [integrationLink, setIntegrationLink] = useState("");
  const [contextMenuOpts, setContextMenuOpts] = useState(null);
  const renameInputRef = useRef(null);
  const isLocalEdit = useRef(false);
  const autoSaveTimer = useRef(null);

  // Track content height → calculate pages
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setNumPages(Math.max(1, Math.ceil(el.scrollHeight / A4_HEIGHT)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Sync external docHtml changes (from agent) into the canvas
  useEffect(() => {
    if (isLocalEdit.current) {
      // Skip — this was triggered by user typing
      isLocalEdit.current = false;
      return;
    }
    if (canvasRef.current && docHtml !== undefined) {
      const cleanedHtml = stripInlineRiskBlocks(docHtml || "");
      canvasRef.current.innerHTML = cleanedHtml;
      if (cleanedHtml !== (docHtml || "")) {
        onDocChange(cleanedHtml);
        saveDocToLocal(cleanedHtml);
      }
    }
  }, [docHtml, onDocChange]);

  // ─── Formatting Commands ─────────────────────────────
  const execCmd = useCallback(
    (command, value = null) => {
      document.execCommand(command, false, value);
      if (canvasRef.current) {
        const html = canvasRef.current.innerHTML;
        onDocChange(html);
        saveDocToLocal(html);
      }
    },
    [onDocChange],
  );

  const handleHighlight = () => {
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) {
      execCmd("hiliteColor", "#fde68a");
    }
  };

  // ─── Upload .docx ────────────────────────────────────
  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const html = await parseDocx(file);
      onDocChange(html);
      saveDocToLocal(html);
      if (canvasRef.current) {
        canvasRef.current.innerHTML = html;
      }
    } catch (err) {
      console.error("Error parsing docx:", err);
    }
  };

  // ─── Export .docx ────────────────────────────────────
  const handleExport = async () => {
    const html = canvasRef.current?.innerHTML || docHtml;
    await exportDocx(html);
    logAuditEvent(activeDocId, "DOCUMENT_EXPORTED", "Exported to DOCX format");
  };

  // ─── Export .pdf ─────────────────────────────────────
  const handleExportPdf = () => {
    const html = canvasRef.current?.innerHTML || docHtml;
    exportPdf(html, docTitle);
    logAuditEvent(activeDocId, "DOCUMENT_EXPORTED", "Exported to PDF format");
  };

  const refreshGoogleStatus = useCallback(async () => {
    try {
      const response = await fetch("/api/integrations/status", { cache: "no-store" });
      const data = await response.json();
      const integrations = data?.integrations || {};
      const status = {
        google: !!integrations?.google?.connected,
        slack: !!integrations?.slack?.connected,
      };
      setGoogleConnected(!!integrations?.google?.connected);
      setIntegrationConnected({
        slack: !!integrations?.slack?.connected,
      });
      return status;
    } catch {
      setGoogleConnected(false);
      setIntegrationConnected({
        slack: false,
      });
      return { google: false, slack: false };
    }
  }, []);

  const handleSaveToDrive = useCallback(async () => {
    if (driveUploading) return;

    setDriveStatus("");
    setDriveFileLink("");

    const status = await refreshGoogleStatus();
    if (!status.google) {
      setDriveStatus("Connect Google Workspace to save files.");
      window.location.href = "/api/integrations/google/connect";
      return;
    }

    const html = String(canvasRef.current?.innerHTML || docHtml || "");
    if (!html.trim()) {
      setDriveStatus("Document is empty. Add content first.");
      return;
    }

    setDriveUploading(true);
    try {
      const response = await fetch("/api/integrations/google/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: docTitle || "Untitled Document",
          html,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload?.ok) {
        if (response.status === 401) {
          setGoogleConnected(false);
          setDriveStatus("Google session expired. Reconnecting...");
          window.location.href = "/api/integrations/google/connect";
          return;
        }
        const details = payload?.details ? ` (${payload.details})` : "";
        setDriveStatus(`${payload?.error || "Drive upload failed."}${details}`.slice(0, 220));
        return;
      }

      setDriveStatus(payload?.fallback ? "Saved to Drive as HTML file." : "Saved to Google Drive.");
      setDriveFileLink(payload?.file?.webViewLink || "");
      logAuditEvent(activeDocId, "DOCUMENT_EXPORTED", "Saved document to Google Drive");
    } catch {
      setDriveStatus("Could not reach Google Drive API.");
    } finally {
      setDriveUploading(false);
    }
  }, [activeDocId, docHtml, docTitle, driveUploading, refreshGoogleStatus]);

  const handleIntegrationExport = useCallback(
    async (provider, endpoint, successLabel) => {
      if (integrationBusy) return;
      setIntegrationStatus("");
      setDriveFileLink("");

      const status = await refreshGoogleStatus();
      if (!status?.[provider]) {
        setIntegrationStatus(`Connect ${provider} in Integrations Hub first.`);
        setIntegrationLink("");
        return;
      }

      const html = String(canvasRef.current?.innerHTML || docHtml || "");
      if (!html.trim()) {
        setIntegrationStatus("Document is empty. Add content first.");
        setIntegrationLink("");
        return;
      }

      setIntegrationBusy(provider);
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: docTitle || "Untitled Document",
            html,
            driveLink: driveFileLink || "",
          }),
        });

        const payload = await response.json().catch(() => ({}));
        if (!response.ok || !payload?.ok) {
          const details = payload?.details ? ` (${payload.details})` : "";
          setIntegrationStatus(`${payload?.error || `${provider} action failed.`}${details}`.slice(0, 220));
          setIntegrationLink("");
          return;
        }

        setIntegrationStatus(payload?.message || successLabel);
        const link = payload?.result?.webViewLink || payload?.openUrl || "";
        setIntegrationLink(link || "");
        logAuditEvent(activeDocId, "INTEGRATION_SYNC", `${provider} integration action completed`);
      } catch {
        setIntegrationStatus(`Could not reach ${provider} integration API.`);
        setIntegrationLink("");
      } finally {
        setIntegrationBusy("");
      }
    },
    [activeDocId, docHtml, docTitle, driveFileLink, integrationBusy, refreshGoogleStatus],
  );

  useEffect(() => {
    refreshGoogleStatus();
  }, [refreshGoogleStatus]);

  // ─── Content change (user typing) ─────────────────────
  const handleInput = () => {
    if (canvasRef.current) {
      isLocalEdit.current = true;
      const html = canvasRef.current.innerHTML;
      onDocChange(html);
      saveDocToLocal(html);

      // Auto-save version after 30s of idle (debounced)
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
      autoSaveTimer.current = setTimeout(() => {
        saveVersion(html, "Auto-save");
      }, 30000);
    }
  };

  // ─── E-Signature Logic ───────────────────────────────────────────────
  const handleApplySignature = ({ signer, signatureImage }) => {
    // We insert a signature block at the very end of the document HTML
    const signatureHtml = `
      <div style="margin-top: 50px; display: inline-block; min-width: 250px; max-width: 300px; padding-top: 20px;">
          <p style="margin: 0; font-family: 'Courier New', monospace; color: #1e3a8a; font-weight: bold;">Digitally Signed By</p>
          <img src="${signatureImage}" alt="${signer.name} Signature" width="180" height="70" style="width: 180px; height: auto; max-height: 70px; object-fit: contain; display: block; margin-top: 10px; border-bottom: 2px solid #ccc; padding-bottom: 5px;" />
          <p style="margin: 5px 0 0 0; font-weight: bold; font-size: 14px;">${signer.name}</p>
          <p style="margin: 2px 0 0 0; color: #666; font-size: 12px;">${signer.role}</p>
          <p style="margin: 2px 0 0 0; color: #999; font-size: 10px;">Date: ${new Date().toLocaleString()}</p>
      </div>
    `;
    
    // Append to existing HTML
    const newHtml = docHtml + signatureHtml;
    saveDocToLocal(newHtml);
    onDocChange(newHtml);
    saveVersion(newHtml, `Signed by ${signer.name}`);
    logAuditEvent(activeDocId, "SIGNATURE_APPLIED", `E-signature applied by ${signer.name} (${signer.role})`);
    setSignatureModalOpen(false);
  };

  // ─── Insert HTML at Cursor ───────────────────────────
  const insertHtmlAtCursor = (htmlString) => {
    if (!canvasRef.current) return;
    canvasRef.current.focus();

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      // If no valid selection, simply append to the end of the content
      const div = document.createElement("div");
      div.innerHTML = htmlString;
      canvasRef.current.appendChild(div);
      handleInput();
      return;
    }

    const range = selection.getRangeAt(0);
    // Ensure selection is inside the editor
    if (!canvasRef.current.contains(range.commonAncestorContainer)) {
      const div = document.createElement("div");
      div.innerHTML = htmlString;
      canvasRef.current.appendChild(div);
      handleInput();
      return;
    }

    range.deleteContents();
    const el = document.createElement("div");
    el.innerHTML = htmlString;

    const frag = document.createDocumentFragment();
    let node, lastNode;
    while ((node = el.firstChild)) {
      lastNode = frag.appendChild(node);
    }
    range.insertNode(frag);

    if (lastNode) {
      range.setStartAfter(lastNode);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    }

    handleInput(); // Trigger auto-save/sync
  };

  // Save version on upload
  const handleUploadWithVersion = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const html = await parseDocx(file);
      saveVersion(docHtml, "Before upload"); // save current state
      onDocChange(html);
      saveDocToLocal(html);
      if (canvasRef.current) {
        canvasRef.current.innerHTML = html;
      }
    } catch (err) {
      console.error("Error parsing docx:", err);
    }
  };

  // Restore from version history
  const handleVersionRestore = useCallback((html) => {
    saveVersion(docHtml, "Before restore"); // save current before restoring
    logAuditEvent(activeDocId, "VERSION_RESTORED", "Document restored from version history");
    onDocChange(html);
    saveDocToLocal(html);
    if (canvasRef.current) {
      canvasRef.current.innerHTML = html;
    }
  }, [docHtml, onDocChange, activeDocId]);

  // Cleanup auto-save timer
  useEffect(() => {
    return () => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    };
  }, []);

  // ─── AI Inline Actions ──────────────────────────────
  const handleAiAction = async (action, text) => {
    if (action === "risk") {
      // Do not inject risk HTML into the document body; open the compliance panel instead.
      const currentHtml = canvasRef.current?.innerHTML || docHtml || "";
      const cleanedHtml = stripInlineRiskBlocks(currentHtml);
      if (cleanedHtml !== currentHtml) {
        onDocChange(cleanedHtml);
        saveDocToLocal(cleanedHtml);
        if (canvasRef.current) canvasRef.current.innerHTML = cleanedHtml;
      }
      setComplianceOpen(true);
      return;
    }

    try {
      const res = await fetch("/api/inline-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, text, context: docTitle }),
      });
      if (!res.ok) throw new Error("AI request failed");
      const data = await res.json();

      // Insert AI output without re-inserting raw selected text.
      document.execCommand("insertHTML", false, data.result);

      handleInput(); // Trigger auto-save/sync
    } catch (err) {
      console.error(err);
      alert("AI Action Failed: " + err.message);
    }
  };

  const handleMouseUp = () => {
    // Delay ensures browser selection is fully registered
    setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.toString().trim() === "") {
        setContextMenuOpts(null);
        return;
      }
      if (canvasRef.current && canvasRef.current.contains(sel.anchorNode)) {
        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        
        setContextMenuOpts({
          selectedText: sel.toString(),
          position: {
            top: rect.top + window.scrollY,
            left: rect.left + window.scrollX + rect.width / 2,
          }
        });
      } else {
        setContextMenuOpts(null);
      }
    }, 50);
  };

  // ─── Toolbar groups ─────────────────────────────────
  const ToolbarGroup = ({ children }) => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "2px",
        padding: "2px 4px",
        borderRadius: "8px",
        background: "var(--bg-input)",
      }}
    >
      {children}
    </div>
  );

  const ToolBtn = ({ icon, label, onClick, active = false }) => (
    <button
      title={label}
      onClick={onClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 32,
        height: 32,
        borderRadius: "6px",
        border: "none",
        background: active ? "var(--accent-glow)" : "transparent",
        color: active ? "var(--accent)" : "var(--text-secondary)",
        cursor: "pointer",
        transition: "all 0.12s ease",
      }}
      onMouseEnter={(e) => {
        if (!active) {
          e.currentTarget.style.background = "rgba(0,0,0,0.04)";
          e.currentTarget.style.color = "var(--text-primary)";
        }
      }}
      onMouseLeave={(e) => {
        if (!active) {
          e.currentTarget.style.background = "transparent";
          e.currentTarget.style.color = "var(--text-secondary)";
        }
      }}
    >
      {icon}
    </button>
  );

  const isLegal = mode === "legal";
  const hasTabs = documents.length > 0;

  return (
    <div style={{ display: "flex", flexDirection: "row", height: "100%", width: "100%", overflow: "hidden" }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          height: "100%",
          overflow: "hidden",
          background: "#f0ede8",
        }}
      >
        {/* ── Tab Bar ─────────────────────────────────────── */}
      {hasTabs && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            background: "#e8e5e0",
            borderBottom: "1px solid var(--border-color)",
            flexShrink: 0,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              overflow: "auto hidden",
              flex: 1,
              gap: "0px",
              scrollbarWidth: "none",
            }}
          >
            {documents.map((doc) => (
              <div
                key={doc.id}
                onClick={() => onTabSwitch?.(doc.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "8px 12px",
                  fontSize: "0.78rem",
                  fontWeight: doc.id === activeDocId ? 600 : 500,
                  color: doc.id === activeDocId ? "var(--text-primary)" : "var(--text-muted)",
                  background: doc.id === activeDocId ? "#ffffff" : "transparent",
                  borderBottom: doc.id === activeDocId ? "2px solid var(--accent)" : "2px solid transparent",
                  cursor: "pointer",
                  transition: "all 0.15s",
                  whiteSpace: "nowrap",
                  minWidth: 0,
                  maxWidth: 180,
                  position: "relative",
                  fontFamily: "var(--font-sans)",
                }}
              >
                <FileText size={12} style={{ flexShrink: 0, opacity: 0.6 }} />
                <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                  {doc.title || "Untitled"}
                </span>
                {documents.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onCloseTab?.(doc.id);
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 16,
                      height: 16,
                      borderRadius: "4px",
                      border: "none",
                      background: "transparent",
                      color: "var(--text-muted)",
                      cursor: "pointer",
                      flexShrink: 0,
                      padding: 0,
                      transition: "all 0.12s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "rgba(220,38,38,0.1)";
                      e.currentTarget.style.color = "#dc2626";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.color = "var(--text-muted)";
                    }}
                  >
                    <X size={10} />
                  </button>
                )}
              </div>
            ))}
          </div>
        
          <button
            onClick={() => onOpenDashboard?.()}
            title="Search Documents (Cmd+K)"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 32,
              height: 32,
              borderRadius: "6px",
              border: "none",
              background: "transparent",
              color: "var(--text-muted)",
              cursor: "pointer",
              flexShrink: 0,
              marginLeft: "auto",
              marginRight: "4px",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--bg-input)";
              e.currentTarget.style.color = "var(--text-primary)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "var(--text-muted)";
            }}
          >
            <Search size={14} />
          </button>

          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title="Toggle Legal Copilot"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 32,
              height: 32,
              borderRadius: "6px",
              border: "none",
              background: sidebarOpen ? "var(--bg-input)" : "transparent",
              color: sidebarOpen ? "var(--text-primary)" : "var(--text-muted)",
              cursor: "pointer",
              flexShrink: 0,
              marginRight: "4px",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              if (!sidebarOpen) {
                e.currentTarget.style.background = "var(--bg-input)";
                e.currentTarget.style.color = "var(--text-primary)";
              }
            }}
            onMouseLeave={(e) => {
              if (!sidebarOpen) {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = "var(--text-muted)";
              }
            }}
          >
            <BookOpen size={14} />
          </button>

          <button
            onClick={() => setTranslationModalOpen(true)}
            title="Translate Document"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 32,
              height: 32,
              borderRadius: "6px",
              border: "none",
              background: "transparent",
              color: "var(--text-muted)",
              cursor: "pointer",
              flexShrink: 0,
              marginRight: "4px",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--bg-input)";
              e.currentTarget.style.color = "var(--text-primary)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "var(--text-muted)";
            }}
          >
            <Globe size={14} />
          </button>

          <button
            onClick={() => setAuditLogOpen(true)}
            title="Audit Trail & Ledger"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 32,
              height: 32,
              borderRadius: "6px",
              border: "none",
              background: "transparent",
              color: "var(--text-muted)",
              cursor: "pointer",
              flexShrink: 0,
              marginRight: "4px",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--bg-input)";
              e.currentTarget.style.color = "var(--text-primary)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "var(--text-muted)";
            }}
          >
            <Activity size={14} />
          </button>

          <button
            onClick={() => onNewTab?.()}
            title="New Document"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 32,
              height: 32,
              borderRadius: "6px",
              border: "none",
              background: "transparent",
              color: "var(--text-muted)",
              cursor: "pointer",
              flexShrink: 0,
              margin: "0 6px",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--accent-glow)";
              e.currentTarget.style.color = "var(--accent)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "var(--text-muted)";
            }}
          >
            <Plus size={16} />
          </button>
        </div>
      )}
      {/* ── Top bar — file name + actions ───────────────── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 20px",
          background: "#ffffff",
          borderBottom: "1px solid var(--border-color)",
          flexShrink: 0,
          height: 64,
        }}
      >
        {/* Left — Doc icon + title */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "8px",
              background: "var(--accent-glow)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FileText size={16} color="var(--accent)" />
          </div>
          <div>
            {isRenaming ? (
              <input
                ref={renameInputRef}
                autoFocus
                defaultValue={docTitle}
                onBlur={(e) => {
                  const v = e.target.value.trim();
                  if (v) setDocTitle(v);
                  setIsRenaming(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const v = e.target.value.trim();
                    if (v) setDocTitle(v);
                    setIsRenaming(false);
                  }
                  if (e.key === "Escape") setIsRenaming(false);
                }}
                style={{
                  fontSize: "1rem",
                  fontWeight: 700,
                  color: "var(--text-primary)",
                  letterSpacing: "-0.01em",
                  border: "1px solid var(--border-active)",
                  borderRadius: "4px",
                  padding: "2px 6px",
                  outline: "none",
                  background: "var(--bg-input)",
                  width: 180,
                }}
              />
            ) : (
              <div
                onClick={() => setIsRenaming(true)}
                title="Click to rename"
                style={{
                  fontSize: "1rem",
                  fontWeight: 700,
                  color: "var(--text-primary)",
                  letterSpacing: "-0.01em",
                  cursor: "pointer",
                  borderRadius: "4px",
                  padding: "2px 6px",
                  transition: "background 0.15s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "var(--bg-input)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
              >
                {docTitle}
              </div>
            )}
          </div>
        </div>

        {/* Right — file actions */}
        <div style={{ 
          display: "flex", 
          alignItems: "center", 
          gap: "8px",
          overflowX: "auto",
          whiteSpace: "nowrap",
          paddingBottom: "2px", // padding to avoid strict clip
          flexShrink: 1, // allow it to shrink if needed
          maxWidth: "calc(100vw - 320px)" // Adjust width to not push title off-screen
        }} className="hide-scrollbar">
          <input
            ref={fileInputRef}
            type="file"
            accept=".docx"
            style={{ display: "none" }}
            onChange={handleUpload}
          />
          <button
            onClick={() => setClauseLibOpen(true)}
            title="Clause Library"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 14px",
              borderRadius: "8px",
              border: "1px solid rgba(59,130,246,0.3)",
              background: "rgba(59,130,246,0.04)",
              color: "#3b82f6",
              fontSize: "1rem",
              fontWeight: 500,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(59,130,246,0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(59,130,246,0.04)";
            }}
          >
            <Library size={13} /> Clauses
          </button>
          <button
            onClick={() => setComplianceOpen(true)}
            title="Compliance Scanner"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 14px",
              borderRadius: "8px",
              border: "1px solid rgba(22,163,74,0.3)",
              background: "rgba(22,163,74,0.04)",
              color: "#16a34a",
              fontSize: "1rem",
              fontWeight: 500,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(22,163,74,0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(22,163,74,0.04)";
            }}
          >
            <Shield size={13} /> Compliance
          </button>
          <button
            onClick={() => setAnalyticsOpen(true)}
            title="Document Analytics"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 14px",
              borderRadius: "8px",
              border: "1px solid rgba(139,92,246,0.3)",
              background: "rgba(139,92,246,0.04)",
              color: "#8b5cf6",
              fontSize: "1rem",
              fontWeight: 500,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(139,92,246,0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(139,92,246,0.04)";
            }}
          >
            <BarChart2 size={13} /> Analytics
          </button>
          <button
            onClick={() => setHistoryOpen(true)}
            title="Version History"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 14px",
              borderRadius: "8px",
              border: "1px solid var(--border-color)",
              background: "#fff",
              color: "var(--text-secondary)",
              fontSize: "1rem",
              fontWeight: 500,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--accent)";
              e.currentTarget.style.color = "var(--accent)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--border-color)";
              e.currentTarget.style.color = "var(--text-secondary)";
            }}
          >
            <Clock size={13} /> History
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 14px",
              borderRadius: "8px",
              border: "1px solid var(--border-color)",
              background: "#fff",
              color: "var(--text-secondary)",
              fontSize: "1rem",
              fontWeight: 500,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--text-muted)";
              e.currentTarget.style.color = "var(--text-primary)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--border-color)";
              e.currentTarget.style.color = "var(--text-secondary)";
            }}
          >
            <Upload size={13} /> Import
          </button>
          <button
            onClick={handleSaveToDrive}
            disabled={driveUploading}
            title={googleConnected ? "Save to Google Drive" : "Connect Google and save to Drive"}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 14px",
              borderRadius: "8px",
              border: "1px solid var(--border-color)",
              background: "#fff",
              color: "var(--text-secondary)",
              fontSize: "1rem",
              fontWeight: 500,
              cursor: driveUploading ? "wait" : "pointer",
              opacity: driveUploading ? 0.65 : 1,
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#34a853";
              e.currentTarget.style.color = "#1f6f3d";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--border-color)";
              e.currentTarget.style.color = "var(--text-secondary)";
            }}
          >
            <Upload size={13} /> {driveUploading ? "Saving..." : "Save to Drive"}
          </button>
          <button
            onClick={() =>
              handleIntegrationExport("slack", "/api/integrations/slack/push", "Sent to Slack.")
            }
            disabled={integrationBusy === "slack"}
            title={integrationConnected.slack ? "Send this document to Slack" : "Connect Slack in Integrations Hub"}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 12px",
              borderRadius: "8px",
              border: "1px solid var(--border-color)",
              background: "#fff",
              color: "var(--text-secondary)",
              fontSize: "0.9rem",
              fontWeight: 500,
              cursor: integrationBusy === "slack" ? "wait" : "pointer",
              opacity: integrationBusy === "slack" ? 0.65 : 1,
              transition: "all 0.15s",
            }}
          >
            {integrationBusy === "slack" ? "Sending..." : "Slack"}
          </button>
          {driveStatus ? (
            <div
              style={{
                maxWidth: 220,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                fontSize: "0.8rem",
                color: driveStatus.toLowerCase().includes("saved") ? "#15803d" : "#b45309",
                padding: "0 4px",
              }}
              title={driveStatus}
            >
              {driveStatus}
            </div>
          ) : null}
          {integrationStatus ? (
            <div
              style={{
                maxWidth: 280,
                minWidth: 180,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                fontSize: "0.78rem",
                color: integrationStatus.toLowerCase().includes("failed") ? "#b45309" : "#0f766e",
                padding: "6px 10px",
                borderRadius: "999px",
                border: "1px solid #bbf7d0",
                background: "#ecfdf5",
                flexShrink: 0,
              }}
              title={integrationStatus}
            >
              {integrationStatus}
            </div>
          ) : null}
          {integrationLink ? (
            <a
              href={integrationLink}
              target="_blank"
              rel="noreferrer"
              style={{
                fontSize: "0.8rem",
                color: "#2563eb",
                textDecoration: "none",
                fontWeight: 600,
                flexShrink: 0,
              }}
            >
              Open
            </a>
          ) : null}
          {driveFileLink ? (
            <a
              href={driveFileLink}
              target="_blank"
              rel="noreferrer"
              style={{
                fontSize: "0.8rem",
                color: "#2563eb",
                textDecoration: "none",
                fontWeight: 600,
              }}
            >
              Open
            </a>
          ) : null}
          
          <div style={{ width: "1px", height: "24px", background: "var(--border-color)", margin: "0 4px" }} />
          
          <button
            onClick={() => setSignatureModalOpen(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 16px",
              borderRadius: "8px",
              border: "1px solid #c9a84c", // Gold accent for premium feel
              background: "transparent",
              color: "#c9a84c",
              fontSize: "1rem",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#c9a84c";
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "#c9a84c";
            }}
          >
            <PenTool size={13} /> Sign Document
          </button>

          <button
            onClick={handleExportPdf}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 16px",
              borderRadius: "8px",
              border: "1px solid var(--accent)",
              background: "transparent",
              color: "var(--accent)",
              fontSize: "1rem",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--accent)";
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "var(--accent)";
            }}
          >
            <Download size={13} /> PDF
          </button>
          <button
            onClick={handleExport}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 16px",
              borderRadius: "8px",
              border: "none",
              background: "var(--accent)",
              color: "#fff",
              fontSize: "1rem",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = "0.9";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = "1";
            }}
          >
            <Download size={13} /> DOCX
          </button>
        </div>
      </div>

      {/* ── Toolbar — floating grouped buttons ──────────── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          padding: "8px 20px",
          background: "#ffffff",
          borderBottom: "1px solid var(--border-color)",
          flexWrap: "wrap",
          flexShrink: 0,
        }}
      >
        {/* History */}
        <ToolbarGroup>
          <ToolBtn
            icon={<Undo2 size={14} />}
            label="Undo"
            onClick={() => execCmd("undo")}
          />
          <ToolBtn
            icon={<Redo2 size={14} />}
            label="Redo"
            onClick={() => execCmd("redo")}
          />
        </ToolbarGroup>

        {/* Text style */}
        <ToolbarGroup>
          <ToolBtn
            icon={<Bold size={14} />}
            label="Bold (Ctrl+B)"
            onClick={() => execCmd("bold")}
          />
          <ToolBtn
            icon={<Italic size={14} />}
            label="Italic (Ctrl+I)"
            onClick={() => execCmd("italic")}
          />
          <ToolBtn
            icon={<Underline size={14} />}
            label="Underline (Ctrl+U)"
            onClick={() => execCmd("underline")}
          />
          <ToolBtn
            icon={<Strikethrough size={14} />}
            label="Strikethrough"
            onClick={() => execCmd("strikeThrough")}
          />
        </ToolbarGroup>

        {/* Heading */}
        <ToolbarGroup>
          <ToolBtn
            icon={<Heading1 size={14} />}
            label="Heading 1"
            onClick={() => execCmd("formatBlock", "h1")}
          />
          <ToolBtn
            icon={<Heading2 size={14} />}
            label="Heading 2"
            onClick={() => execCmd("formatBlock", "h2")}
          />
          <ToolBtn
            icon={<Type size={14} />}
            label="Normal text"
            onClick={() => execCmd("formatBlock", "p")}
          />
        </ToolbarGroup>

        {/* Color and highlight */}
        <ToolbarGroup>
          <ToolBtn
            icon={<Highlighter size={14} />}
            label="Highlight"
            onClick={handleHighlight}
          />
        </ToolbarGroup>

        {/* List */}
        <ToolbarGroup>
          <ToolBtn
            icon={<List size={14} />}
            label="Bullet list"
            onClick={() => execCmd("insertUnorderedList")}
          />
          <ToolBtn
            icon={<ListOrdered size={14} />}
            label="Numbered list"
            onClick={() => execCmd("insertOrderedList")}
          />
        </ToolbarGroup>

        {/* Align */}
        <ToolbarGroup>
          <ToolBtn
            icon={<AlignLeft size={14} />}
            label="Align left"
            onClick={() => execCmd("justifyLeft")}
          />
          <ToolBtn
            icon={<AlignCenter size={14} />}
            label="Align center"
            onClick={() => execCmd("justifyCenter")}
          />
          <ToolBtn
            icon={<AlignRight size={14} />}
            label="Align right"
            onClick={() => execCmd("justifyRight")}
          />
        </ToolbarGroup>

        {/* Horizontal rule */}
        <ToolbarGroup>
          <ToolBtn
            icon={<Minus size={14} />}
            label="Horizontal line"
            onClick={() => execCmd("insertHorizontalRule")}
          />
        </ToolbarGroup>

        <div style={{ flex: 1 }} />

        {/* Zoom controls */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
            fontSize: "0.72rem",
            color: "var(--text-muted)",
          }}
        >
          <button
            onClick={() => setZoom((z) => Math.max(60, z - 10))}
            style={{
              width: 26,
              height: 26,
              borderRadius: "6px",
              border: "none",
              background: "var(--bg-input)",
              color: "var(--text-secondary)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ZoomOut size={12} />
          </button>
          <span style={{ minWidth: 36, textAlign: "center", fontWeight: 500 }}>
            {zoom}%
          </span>
          <button
            onClick={() => setZoom((z) => Math.min(150, z + 10))}
            style={{
              width: 26,
              height: 26,
              borderRadius: "6px",
              border: "none",
              background: "var(--bg-input)",
              color: "var(--text-secondary)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ZoomIn size={12} />
          </button>
        </div>

        {/* Feature Panel Buttons */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "0 8px",
            borderLeft: "1px solid var(--border-color)",
            marginLeft: "8px",
          }}
        >
          {onOpenClauseLibrary && (
            <button
              onClick={onOpenClauseLibrary}
              title="Clause Library"
              style={{
                width: 32,
                height: 32,
                borderRadius: "6px",
                border: "none",
                background: "transparent",
                color: "var(--text-secondary)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.12s ease",
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "rgba(0,0,0,0.04)";
                e.target.style.color = "var(--text-primary)";
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "transparent";
                e.target.style.color = "var(--text-secondary)";
              }}
            >
              <BookOpen size={14} />
            </button>
          )}
          {onOpenAuditTrail && (
            <button
              onClick={onOpenAuditTrail}
              title="Audit Trail"
              style={{
                width: 32,
                height: 32,
                borderRadius: "6px",
                border: "none",
                background: "transparent",
                color: "var(--text-secondary)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.12s ease",
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "rgba(0,0,0,0.04)";
                e.target.style.color = "var(--text-primary)";
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "transparent";
                e.target.style.color = "var(--text-secondary)";
              }}
            >
              <ScrollText size={14} />
            </button>
          )}
          {onOpenTemplates && (
            <button
              onClick={onOpenTemplates}
              title="Templates"
              style={{
                width: 32,
                height: 32,
                borderRadius: "6px",
                border: "none",
                background: "transparent",
                color: "var(--text-secondary)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.12s ease",
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "rgba(0,0,0,0.04)";
                e.target.style.color = "var(--text-primary)";
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "transparent";
                e.target.style.color = "var(--text-secondary)";
              }}
            >
              <LayoutGrid size={14} />
            </button>
          )}
        </div>
      </div>

      {/* ── Page canvas area ────────────────────────────── */}
      <div
        style={{
          flex: 1,
          overflow: "auto",
          display: "flex",
          position: "relative",
        }}
      >
        {/* Main document area */}
        <div
          style={{
            flex: 1,
            overflow: "auto",
            padding: "32px 40px 64px",
          }}
        >
          {docHtml ? (
            <div
              style={{
                width: "100%",
                maxWidth: 816,
                minHeight: numPages * A4_HEIGHT,
                margin: "0 auto",
                background: "#ffffff",
                borderRadius: "2px",
                boxShadow:
                  "0 1px 4px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.06)",
                transform: `scale(${zoom / 100})`,
                transformOrigin: "top center",
                transition: "transform 0.15s ease",
                position: "relative",
              }}
            >
              <div
                key={activeDocId || "doc-canvas"}
                ref={canvasRef}
                className="doc-canvas"
                contentEditable
                suppressContentEditableWarning
                onInput={handleInput}
                onMouseUp={handleMouseUp}
                style={{ position: "relative", zIndex: 1 }}
              />
            </div>
          ) : (
            /* ── Empty state ─────────────────────────── */
            <div
              style={{
                width: "100%",
                maxWidth: 816,
                minHeight: A4_HEIGHT,
                margin: "0 auto",
                background: "#ffffff",
                borderRadius: "2px",
                boxShadow:
                  "0 1px 4px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.06)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "20px",
              }}
            >
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: "16px",
                  background: "var(--bg-input)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FileText
                  size={32}
                  color="var(--text-muted)"
                  strokeWidth={1.2}
                />
              </div>
              <div style={{ textAlign: "center" }}>
                <p
                  style={{
                    fontSize: "1.2rem",
                    fontWeight: 600,
                    color: "var(--text-primary)",
                    marginBottom: "6px",
                  }}
                >
                  No document yet
                </p>
                <p className="font-semibold"
                  style={{
                    fontSize: "1rem",
                    color: "var(--text-muted)",
                    lineHeight: 1.5,
                    maxWidth: 300,
                  }}
                >
                  Use the chat to draft a new document or click{" "}
                  <strong>Import</strong> to upload an existing{" "}
                  <strong>.docx</strong> file.
                </p>
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "9px 20px",
                  borderRadius: "8px",
                  border: "1px solid var(--border-color)",
                  background: "#ffffff",
                  color: "var(--text-secondary)",
                  fontSize: "0.9rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--accent)";
                  e.currentTarget.style.color = "var(--accent)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--border-color)";
                  e.currentTarget.style.color = "var(--text-secondary)";
                }}
              >
                <Upload size={14} /> Upload .docx
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".docx"
                style={{ display: "none" }}
                onChange={handleUpload}
              />
            </div>
          )}
        </div>

        {/* ── Legal Compliance Drawer ──────────────────── */}
        {mode === "legal" &&
          docHtml &&
          (() => {
            const refs = detectLegalReferences(docHtml);
            return (
              <>
                {/* Floating trigger button — bottom-right */}
                <button
                  onClick={() => setDrawerOpen((o) => !o)}
                  title="Compliance Panel"
                  style={{
                    position: "absolute",
                    bottom: 24,
                    right: 24,
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    border: "2px solid #c9a84c",
                    background: drawerOpen ? "rgba(30,42,74,0.95)" : "#1e2a4a",
                    color: "#d4a843",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 12,
                    boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
                    transition: "transform 0.2s, box-shadow 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "scale(1.1)";
                    e.currentTarget.style.boxShadow =
                      "0 6px 24px rgba(0,0,0,0.4)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.boxShadow =
                      "0 4px 16px rgba(0,0,0,0.3)";
                  }}
                >
                  {drawerOpen ? (
                    <X size={20} />
                  ) : (
                    <>
                      <Shield size={20} fill="#d4a843" />
                      {refs.length > 0 && (
                        <span
                          style={{
                            position: "absolute",
                            top: -4,
                            right: -4,
                            width: 20,
                            height: 20,
                            borderRadius: "50%",
                            background: "#d4a843",
                            color: "#1e2a4a",
                            fontSize: "0.65rem",
                            fontWeight: 800,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {refs.length}
                        </span>
                      )}
                    </>
                  )}
                </button>

                {/* Drawer panel */}
                <div
                  style={{
                    position: "absolute",
                    bottom: 80,
                    right: 24,
                    width: 300,
                    maxHeight: drawerOpen ? 460 : 0,
                    opacity: drawerOpen ? 1 : 0,
                    background: "#1e2a4a",
                    border: drawerOpen
                      ? "2px solid #c9a84c"
                      : "2px solid transparent",
                    borderRadius: "14px",
                    overflow: "hidden",
                    zIndex: 11,
                    boxShadow: drawerOpen
                      ? "0 8px 32px rgba(0,0,0,0.4)"
                      : "none",
                    transition:
                      "max-height 0.3s ease, opacity 0.2s ease, border-color 0.2s ease",
                    display: "flex",
                    flexDirection: "column",
                    pointerEvents: drawerOpen ? "auto" : "none",
                  }}
                >
                  {/* Drawer header */}
                  <div
                    style={{
                      padding: "14px 16px",
                      borderBottom: "1px solid rgba(201,168,76,0.2)",
                      background: "#1e2a4a",
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: "4px",
                      }}
                    >
                      <Shield size={14} color="#d4a843" fill="#d4a843" />
                      <span
                        style={{
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                          color: "#d4a843",
                        }}
                      >
                        Compliance Panel
                      </span>
                      <span
                        style={{
                          marginLeft: "auto",
                          fontSize: "0.7rem",
                          fontWeight: 700,
                          color: "#d4a843",
                          background: "rgba(212,168,67,0.15)",
                          padding: "2px 10px",
                          borderRadius: "10px",
                        }}
                      >
                        {refs.length}
                      </span>
                    </div>
                    <p
                      style={{
                        fontSize: "0.68rem",
                        color: "rgba(255,255,255,0.45)",
                        margin: 0,
                        lineHeight: 1.4,
                      }}
                    >
                      Live references detected from your document
                    </p>
                  </div>

                  {/* Reference list — scrollable */}
                  <div
                    style={{
                      flex: 1,
                      overflowY: "auto",
                      padding: "4px 0",
                    }}
                  >
                    {refs.length === 0 ? (
                      <p
                        style={{
                          fontSize: "0.72rem",
                          color: "rgba(255,255,255,0.3)",
                          textAlign: "center",
                          padding: "24px 16px",
                          margin: 0,
                        }}
                      >
                        No legal references detected yet. Start drafting to see
                        live references.
                      </p>
                    ) : (
                      refs.map((ref, i) => (
                        <div
                          key={i}
                          style={{
                            padding: "10px 16px",
                            borderBottom: "1px solid rgba(255,255,255,0.05)",
                            transition: "background 0.15s",
                            cursor: "default",
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.background =
                              "rgba(212,168,67,0.06)")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.background = "transparent")
                          }
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                              marginBottom: "3px",
                            }}
                          >
                            <span
                              style={{
                                fontSize: "0.7rem",
                                fontWeight: 700,
                                color: "#d4a843",
                              }}
                            >
                              {ref.section}
                            </span>
                            <span
                              style={{
                                width: 3,
                                height: 3,
                                borderRadius: "50%",
                                background: "rgba(255,255,255,0.2)",
                                display: "inline-block",
                              }}
                            />
                            <span
                              style={{
                                fontSize: "0.65rem",
                                color: "rgba(255,255,255,0.5)",
                                fontStyle: "italic",
                              }}
                            >
                              {ref.act}
                            </span>
                          </div>
                          <p
                            style={{
                              fontSize: "0.68rem",
                              color: "rgba(255,255,255,0.65)",
                              margin: 0,
                              lineHeight: 1.3,
                            }}
                          >
                            {ref.note}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Footer */}
                  <div
                    style={{
                      padding: "10px 16px",
                      borderTop: "1px solid rgba(201,168,76,0.15)",
                      background: "#1e2a4a",
                      flexShrink: 0,
                    }}
                  >
                    <p
                      style={{
                        fontSize: "0.62rem",
                        color: "rgba(255,255,255,0.3)",
                        margin: 0,
                        textAlign: "center",
                        lineHeight: 1.4,
                      }}
                    >
                      References are auto-detected. Verify with qualified legal
                      counsel.
                    </p>
                  </div>
                </div>
              </>
            );
          })()}
      </div>

      {/* ── Version History Panel ──────────────────────── */}
      <VersionHistory
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        onRestore={handleVersionRestore}
        currentHtml={docHtml}
        mode={mode}
      />

      {/* ── Compliance Dashboard Panel ──────────────────── */}
      <ComplianceDashboard
        isOpen={complianceOpen}
        onClose={() => setComplianceOpen(false)}
        docHtml={docHtml}
        mode={mode}
      />

      {/* ── Analytics Dashboard Panel ──────────────────── */}
      <AnalyticsDashboard
        isOpen={analyticsOpen}
        onClose={() => setAnalyticsOpen(false)}
        docHtml={docHtml}
      />

      {/* E-Signature Modal */}
      <ESignatureModal 
        isOpen={signatureModalOpen} 
        onClose={() => setSignatureModalOpen(false)} 
        onApplySignature={handleApplySignature} 
      />

      {/* ── Clause Library Panel ───────────────────────── */}
      <ClauseLibrary
        isOpen={clauseLibOpen}
        onClose={() => setClauseLibOpen(false)}
        onInsert={(clauseText) => {
          // Wrapped in a paragraph tag to ensure proper block formatting
          insertHtmlAtCursor(`<p>${clauseText}</p>`);
        }}
      />

      {/* ── Editor Context Menu ───────────────────────── */}
      <EditorContextMenu
        selectedText={contextMenuOpts?.selectedText}
        position={contextMenuOpts?.position}
        onAction={handleAiAction}
        onClose={() => setContextMenuOpts(null)}
      />
      </div>

      <LegalCopilotSidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />

      {/* ── Audit Trail Modal ───────────────────────────── */}
      <AuditTrailModal 
        isOpen={auditLogOpen}
        onClose={() => setAuditLogOpen(false)}
        docId={activeDocId}
        docTitle={documents.find((d) => d.id === activeDocId)?.title || "Document"}
      />

      {/* ── Translation Modal ───────────────────────────── */}
      <TranslationModal
        isOpen={translationModalOpen}
        onClose={() => setTranslationModalOpen(false)}
        docTitle={documents.find((d) => d.id === activeDocId)?.title || "Document"}
        onTranslate={async (targetLang) => {
          if (onTranslateDocument) {
            await onTranslateDocument(targetLang);
          }
          setTranslationModalOpen(false);
        }}
      />
    </div>
  );
}
