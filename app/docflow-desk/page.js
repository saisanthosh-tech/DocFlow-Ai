"use client";


import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useChat } from "@ai-sdk/react";
import {
  DefaultChatTransport,
  lastAssistantMessageIsCompleteWithToolCalls,
} from "ai";
import ChatSection from "../../components/ChatSection";
import DocxRenderer from "../../components/DocxRenderer";
import BulkGenerateModal from "../../components/BulkGenerateModal";
import IntegrationsHub from "../../components/IntegrationsHub";
import DocsDashboardV2 from "../../components/DocsDashboardV2";
import { useVoiceAgent } from "../../components/VoiceAgent";
import { sentinelScan } from "../../lib/agents";
import { loadDocFromLocal, saveDocToLocal } from "../../lib/docxProcessor";
import VersionHistoryPanel from "../../components/VersionHistoryPanel";
import ClauseLibraryPanel from "../../components/ClauseLibraryPanel";
import AuditTrailPanel from "../../components/AuditTrailPanel";
import TemplatesPanel from "../../components/TemplatesPanel";
import ComplianceReportPanel from "../../components/ComplianceReportPanel";
import UserProfileModal from "../../components/UserProfileModal";
import { saveVersion } from "../../lib/versionManager";
import { logAuditEvent, EVENT_TYPES } from "../../lib/auditTrail";
import { getTemplateById, TEMPLATES } from "../../lib/templates";
import {
  initDocumentStore,
  createDocument,
  updateDocument,
  deleteDocument,
  getDocumentById,
  setActiveDocumentId,
} from "../../lib/documentStore";

const VOICE_COMMANDS_ENABLED =
  process.env.NEXT_PUBLIC_ENABLE_BROWSER_VOICE === "true";

function normalizeText(value = "") {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function inferTemplateIdFromText(text = "") {
  const t = normalizeText(text);
  if (!t) return null;

  const best = (TEMPLATES || [])
    .map((template) => {
      const keywordPool = new Set([
        template.id,
        template.name,
        ...(template.tags || []),
        ...String(template.name || "")
          .split(/[\s/,-]+/)
          .filter(Boolean),
      ]);

      let score = 0;
      for (const rawKeyword of keywordPool) {
        const keyword = normalizeText(rawKeyword);
        if (!keyword || keyword.length < 3) continue;
        if (t.includes(keyword)) score += Math.min(6, Math.max(2, keyword.length / 3));
      }

      return { id: template.id, score };
    })
    .sort((a, b) => b.score - a.score)[0];

  return best?.score > 0 ? best.id : null;
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function applyTemplateValues(templateHtml, values = {}) {
  if (!templateHtml) return "";
  let html = templateHtml;

  const entries = Object.entries(values || {});
  for (const [rawKey, rawVal] of entries) {
    const val = String(rawVal ?? "");
    if (!val) continue;

    const keyUpper = rawKey.toUpperCase();
    const keySpaced = keyUpper.replace(/_/g, " ");
    const keyUnderscored = keySpaced.replace(/ /g, "_");

    const candidates = new Set([keyUpper, keySpaced, keyUnderscored]);
    for (const candidate of candidates) {
      const rx = new RegExp(`\\[\\s*${escapeRegExp(candidate)}\\s*\\]`, "g");
      html = html.replace(rx, val);
    }
  }

  return html;
}

function remapTemplateValueAliases(values = {}, templateId = "") {
  const mapped = { ...(values || {}) };
  const id = String(templateId || "");
  const aliasMapByTemplate = {
    nda: {
      company_name: "party_a_name",
      disclosing_party_name: "party_a_name",
      recipient_name: "party_b_name",
      receiving_party_name: "party_b_name",
      date: "effective_date",
      agreement_date: "effective_date",
      purpose: "purpose_of_disclosure",
      confidential_info: "confidentiality_period",
      confidentiality_info: "confidentiality_period",
      term: "confidentiality_period",
    },
    "service-agreement": {
      service_provider_name: "provider_name",
      provider: "provider_name",
      customer_name: "client_name",
      recipient_name: "client_name",
      fee: "amount",
      service_fee: "amount",
      start: "start_date",
      end: "end_date",
      city: "jurisdiction",
    },
    "rental-agreement": {
      owner_name: "landlord_name",
      lessor_name: "landlord_name",
      renter_name: "tenant_name",
      lessee_name: "tenant_name",
      rent: "monthly_rent",
      deposit: "security_deposit",
      start_date: "lease_start",
      duration: "lease_duration",
      city: "jurisdiction",
    },
    "power-of-attorney": {
      grantor_name: "principal_name",
      principal: "principal_name",
      attorney_name: "agent_name",
      agent: "agent_name",
      scope: "purpose",
      date: "effective_date",
      city: "jurisdiction",
    },
    "partnership-deed": {
      first_partner_name: "partner_a_name",
      second_partner_name: "partner_b_name",
      business_name: "firm_name",
      partnership_name: "firm_name",
      nature_of_business: "business_nature",
      capital: "capital_contribution",
      contribution: "capital_contribution",
      revenue_share: "profit_ratio",
      share_ratio: "profit_ratio",
      date: "effective_date",
      city: "jurisdiction",
    },
  };

  const aliases = aliasMapByTemplate[id] || {};
  for (const [source, target] of Object.entries(aliases)) {
    if (!mapped[target] && mapped[source]) {
      mapped[target] = mapped[source];
    }
  }

  return mapped;
}

function collectRecentConversationText(messages = []) {
  return (messages || [])
    .slice(-8)
    .flatMap((m) => m?.parts || [])
    .filter((p) => p?.type === "text" && p?.text)
    .map((p) => p.text)
    .join(" ");
}

function inferMissingInfoFieldsFromText(text = "") {
  const t = String(text || "").toLowerCase();

  if (t.includes("nda") || t.includes("non-disclosure")) {
    return [
      { id: "party_a_name", label: "Disclosing Party Name", type: "text" },
      { id: "party_a_address", label: "Disclosing Party Address", type: "text" },
      { id: "party_b_name", label: "Receiving Party Name", type: "text" },
      { id: "party_b_address", label: "Receiving Party Address", type: "text" },
      { id: "effective_date", label: "Effective Date", type: "date" },
      { id: "purpose_of_disclosure", label: "Purpose of Disclosure", type: "text" },
      { id: "confidentiality_period", label: "Term of Confidentiality", type: "text" },
      { id: "jurisdiction", label: "Jurisdiction City", type: "text" },
    ];
  }

  if (t.includes("rental") || t.includes("lease")) {
    return [
      { id: "landlord_name", label: "Landlord Name", type: "text" },
      { id: "tenant_name", label: "Tenant Name", type: "text" },
      { id: "property_address", label: "Property Address", type: "text" },
      { id: "monthly_rent", label: "Monthly Rent (INR)", type: "number" },
      { id: "security_deposit", label: "Security Deposit (INR)", type: "number" },
      { id: "lease_start", label: "Lease Start Date", type: "date" },
      { id: "lease_duration", label: "Lease Duration", type: "text" },
      { id: "jurisdiction", label: "Jurisdiction City", type: "text" },
    ];
  }

  if (t.includes("service agreement") || t.includes("service contract")) {
    return [
      { id: "provider_name", label: "Service Provider Name", type: "text" },
      { id: "client_name", label: "Client Name", type: "text" },
      { id: "service_description", label: "Description of Services", type: "text" },
      { id: "amount", label: "Service Fee (INR)", type: "number" },
      { id: "start_date", label: "Start Date", type: "date" },
      { id: "end_date", label: "End Date", type: "date" },
      { id: "jurisdiction", label: "Jurisdiction City", type: "text" },
    ];
  }

  if (t.includes("project proposal") || t.includes("proposal")) {
    return [
      { id: "project_title", label: "Project Title", type: "text" },
      { id: "client_name", label: "Client Name", type: "text" },
      { id: "prepared_by", label: "Prepared By", type: "text" },
      { id: "budget", label: "Estimated Budget (INR)", type: "number" },
      { id: "timeline", label: "Timeline", type: "text" },
      { id: "date", label: "Proposal Date", type: "date" },
    ];
  }

  if (t.includes("weekly") || t.includes("status report")) {
    return [
      { id: "week_ending_date", label: "Week Ending Date", type: "date" },
      { id: "author_name", label: "Prepared By", type: "text" },
      { id: "department", label: "Department", type: "text" },
      { id: "key_achievements", label: "Key Achievements", type: "text" },
      { id: "upcoming_tasks", label: "Upcoming Tasks", type: "text" },
    ];
  }

  const inferredTemplateId = inferTemplateIdFromText(text);
  const inferredTemplate = inferredTemplateId ? getTemplateById(inferredTemplateId) : null;
  if (inferredTemplate?.fields?.length) {
    return inferredTemplate.fields.map((field) => ({
      id: field.id,
      label: field.label,
      type: field.type || "text",
    }));
  }

  return [
    { id: "party_a_name", label: "First Party Name", type: "text" },
    { id: "party_b_name", label: "Second Party Name", type: "text" },
    { id: "effective_date", label: "Effective Date", type: "date" },
    { id: "jurisdiction", label: "Jurisdiction City", type: "text" },
  ];
}

export default function Home() {
  const [docHtml, setDocHtml] = useState("");
  const [mode, setMode] = useState("general");
  const [input, setInput] = useState("");
  const [overlayPhase, setOverlayPhase] = useState(null);
  
  // New feature panels
  const [versionHistoryOpen, setVersionHistoryOpen] = useState(false);
  const [clauseLibraryOpen, setClauseLibraryOpen] = useState(false);
  const [auditTrailOpen, setAuditTrailOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [integrationsOpen, setIntegrationsOpen] = useState(false);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [userProfileOpen, setUserProfileOpen] = useState(false);
  const [complianceOpen, setComplianceOpen] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [activeDocId, setActiveDocIdState] = useState(null);

  const docHtmlRef = useRef(docHtml);
  const modeRef = useRef(mode);
  const addToolResultRef = useRef(null);
  const shouldScanRef = useRef(false);
  const fallbackShownForUserRef = useRef(new Set());

  // ─── Per-mode chat history stores ─────────────────────────────
  const generalMessagesRef = useRef([]);
  const legalMessagesRef = useRef([]);
  const messagesRef = useRef([]);
  const setMessagesRef = useRef(null);

  // Keep refs in sync
  useEffect(() => {
    docHtmlRef.current = docHtml;
  }, [docHtml]);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  // ─── Initialize multi-document store on mount ────────────────
  useEffect(() => {
    const timer = setTimeout(() => {
      const saved = loadDocFromLocal();
      const { documents: docs, activeId } = initDocumentStore(saved || "");
      setDocuments(docs);
      setActiveDocIdState(activeId);
      // Load the active document's content
      const activeDoc = docs.find((d) => d.id === activeId);
      if (activeDoc?.html) {
        setDocHtml(activeDoc.html);
      } else if (saved) {
        setDocHtml(saved);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // ─── Sync doc content to store when it changes ───────────────
  useEffect(() => {
    if (activeDocId && docHtmlRef.current) {
      const interval = setInterval(() => {
        updateDocument(activeDocId, { html: docHtmlRef.current });
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [activeDocId]);

  // ─── Tab handlers ───────────────────────────────────────────
  const handleTabSwitch = useCallback((targetId) => {
    if (targetId === activeDocId) return;
    // Save current doc before switching
    if (activeDocId) {
      updateDocument(activeDocId, { html: docHtmlRef.current });
    }
    // Load target doc
    const targetDoc = getDocumentById(targetId);
    if (targetDoc) {
      setDocHtml(targetDoc.html || "");
      setActiveDocumentId(targetId);
      setActiveDocIdState(targetId);
      saveDocToLocal(targetDoc.html || "");
    }
  }, [activeDocId]);

  const handleNewTab = useCallback(() => {
    const blankHtml = "<p><br/></p>";
    // Save current doc before creating new
    if (activeDocId) {
      updateDocument(activeDocId, { html: docHtmlRef.current });
    }
    const newDoc = createDocument("Untitled Document", blankHtml);
    setDocuments(prev => [...prev, newDoc]);
    setDocHtml(blankHtml);
    setActiveDocIdState(newDoc.id);
    setActiveDocumentId(newDoc.id);
    saveDocToLocal(blankHtml);
    try {
      window.getSelection?.()?.removeAllRanges?.();
    } catch {}
  }, [activeDocId]);

  const handleCloseTab = useCallback((targetId) => {
    const remaining = deleteDocument(targetId);
    setDocuments(remaining);
    if (targetId === activeDocId && remaining.length > 0) {
      const newActive = remaining[remaining.length - 1];
      setDocHtml(newActive.html || "");
      setActiveDocIdState(newActive.id);
      setActiveDocumentId(newActive.id);
      saveDocToLocal(newActive.html || "");
    }
  }, [activeDocId]);

  const handleRenameTab = useCallback((id, title) => {
    updateDocument(id, { title });
    setDocuments(prev => prev.map(d => d.id === id ? { ...d, title } : d));
  }, []);

  // ─── Toggle .legal-mode class on <html> for theme switching ───
  useEffect(() => {
    document.documentElement.classList.toggle("legal-mode", mode === "legal");
  }, [mode]);

  // ─── Animated mode switch (blur overlay slides up → mode flips → slides down) ─
  // Also swaps chat histories: saves current messages, restores the other mode's.
  const handleModeChange = useCallback(
    (newMode) => {
      if (overlayPhase) return; // already transitioning
      // Phase 1: blur overlay slides in from bottom
      setOverlayPhase("in");
      setTimeout(() => {
        // Save current mode's messages before switching
        const currentMessages = messagesRef.current;
        if (modeRef.current === "general") {
          generalMessagesRef.current = currentMessages;
        } else {
          legalMessagesRef.current = currentMessages;
        }

        // Restore the target mode's messages (blank if never used)
        const restored =
          newMode === "general"
            ? generalMessagesRef.current
            : legalMessagesRef.current;
        setMessagesRef.current(restored);

        // Phase 2: switch the mode while screen is blurred
        setMode(newMode);
        // Phase 3: after a brief pause, slide overlay back down
        setTimeout(() => {
          setOverlayPhase("out");
          // Phase 4: clean up after animation ends
          setTimeout(() => setOverlayPhase(null), 1200);
        }, 1500);
      }, 420);
    },
    [overlayPhase],
  );

  // ─── Transport config (SDK 6.0: body via function for dynamic mode) ─
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: () => ({
          mode,
          currentDocument: docHtml || "",
        }),
      }),
    [mode, docHtml],
  );

  // ─── useChat hook (AI SDK 6.0) ─────────────────────────────────
  const { messages, sendMessage, status, setMessages, addToolResult } = useChat(
    {
      transport,
      // Auto-resubmit when all tool calls have been resolved (replaces maxSteps)
      sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
      async onToolCall({ toolCall }) {
        console.log(
          "[LexiFlow] Tool call:",
          toolCall.toolName,
          toolCall.toolCallId,
        );

        try {
          if (toolCall.toolName === "set_document") {
            const { html, title } = toolCall.input || toolCall.args || {};
            if (html) {
              setDocHtml(html);
              saveDocToLocal(html);
              saveVersion(html, title || "AI Draft");
              console.log("[LexiFlow] Document set:", title);
            }
            if (modeRef.current === "legal") {
              shouldScanRef.current = true;
            }
            // Do NOT call addToolResult here — calling it during streaming
            // deadlocks the SDK's internal job executor. set_document is the
            // final tool so no further resubmit is needed.
          }
        } catch (err) {
          console.error("[LexiFlow] onToolCall error:", err);
        }
        // request_missing_info: NOT resolved here — renders as ElicitationCard,
        // which calls handleElicitSubmit when the user submits the form.
      },
      onError(error) {
        console.error("[Page] useChat onError:", error);
        const all = messagesRef.current || [];
        const lastUser = [...all].reverse().find((m) => m.role === "user");
        if (!lastUser?.id) return;
        if (fallbackShownForUserRef.current.has(lastUser.id)) return;
        fallbackShownForUserRef.current.add(lastUser.id);

        const userText =
          lastUser?.parts
            ?.filter((p) => p?.type === "text")
            .map((p) => p?.text || "")
            .join(" ") || "";
        const fields = inferMissingInfoFieldsFromText(userText);
        const templateId = inferTemplateIdFromText(userText) || "generic";
        const suffix = `${all.length + 1}-${lastUser?.id || "user"}`;
        const toolCallId = `local-missing-info::${templateId}::${suffix}`;

        setMessages((prev) => [
          ...prev,
          {
            id: `local-assistant-${suffix}`,
            role: "assistant",
            parts: [
              {
                type: "text",
                text:
                  "I can draft this for you. Please fill the required details below.",
              },
              {
                type: "dynamic-tool",
                state: "input-available",
                toolName: "request_missing_info",
                toolCallId,
                input: { fields },
              },
            ],
          },
        ]);
      },
    },
  );

  // Keep addToolResult ref in sync (used inside onToolCall callback)
  useEffect(() => {
    addToolResultRef.current = addToolResult;
  }, [addToolResult]);

  // Keep messagesRef and setMessagesRef in sync
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);
  useEffect(() => {
    setMessagesRef.current = setMessages;
  }, [setMessages]);

  const isAgentTyping = status === "streaming" || status === "submitted";

  // ─── Resolve unresolved set_document parts after streaming finishes ──
  // onToolCall can't call addToolResult during streaming (deadlocks the
  // SDK job executor), so we resolve set_document here once status is "ready".
  // This triggers sendAutomaticallyWhen → auto-resubmit → Gemini sends
  // a brief confirmation text → done.
  useEffect(() => {
    if (status !== "ready" || messages.length === 0) return;
    const lastMsg = messages[messages.length - 1];
    if (lastMsg.role !== "assistant") return;

    for (const part of lastMsg.parts || []) {
      const toolName =
        part.toolName ||
        (part.type?.startsWith("tool-") ? part.type.slice(5) : null);
      if (
        toolName === "set_document" &&
        part.state === "input-available" &&
        part.toolCallId
      ) {
        console.log(
          "[Page] Resolving set_document after stream finished:",
          part.toolCallId,
        );
        addToolResult({
          tool: "set_document",
          toolCallId: part.toolCallId,
          output: "Document set successfully.",
        });
        break;
      }
    }
  }, [status, messages, addToolResult]);

  // ─── Local template kickoff fallback (when model replies without tool call) ──
  useEffect(() => {
    if (status !== "ready" || messages.length === 0) return;

    const all = messages;
    let lastUserIndex = -1;
    for (let i = all.length - 1; i >= 0; i--) {
      if (all[i]?.role === "user") {
        lastUserIndex = i;
        break;
      }
    }
    if (lastUserIndex === -1) return;

    const lastUser = all[lastUserIndex];
    if (!lastUser?.id) return;
    if (fallbackShownForUserRef.current.has(lastUser.id)) return;

    const userText =
      (lastUser.parts || [])
        .filter((p) => p?.type === "text")
        .map((p) => p?.text || "")
        .join(" ")
        .trim();
    if (!userText) return;

    const templateId = inferTemplateIdFromText(userText);
    if (!templateId) return;

    const afterUser = all.slice(lastUserIndex + 1).filter((m) => m.role === "assistant");
    const hasToolDrivenProgress = afterUser.some((m) =>
      (m.parts || []).some((p) => {
        const toolName =
          p.toolName ||
          (p.type?.startsWith("tool-") ? p.type.slice(5) : null);
        return (
          p.type === "dynamic-tool" ||
          toolName === "request_missing_info" ||
          toolName === "set_document"
        );
      }),
    );

    if (hasToolDrivenProgress) return;

    fallbackShownForUserRef.current.add(lastUser.id);
    const fields = inferMissingInfoFieldsFromText(userText);
    const suffix = `${all.length + 1}-${lastUser.id}`;
    const toolCallId = `local-missing-info::${templateId}::${suffix}`;
    const templateTitle = getTemplateById(templateId)?.name || "document";

    setMessages((prev) => [
      ...prev,
      {
        id: `local-kickoff-${suffix}`,
        role: "assistant",
        parts: [
          {
            type: "text",
            text: `I can draft the ${templateTitle}. Please fill the required details below.`,
          },
          {
            type: "dynamic-tool",
            state: "input-available",
            toolName: "request_missing_info",
            toolCallId,
            input: { fields },
          },
        ],
      },
    ]);
  }, [messages, setMessages, status]);

  // DEBUG: log messages & status on every render
  useEffect(() => {
    console.log("[Page] status:", status, "messages:", messages.length);
    messages.forEach((m, i) => {
      console.log(
        `[Page] msg[${i}] role=${m.role} parts=`,
        m.parts?.map((p) => p.type),
      );
    });
  }, [messages, status]);

  // ─── Sentinel scan after document is set (legal mode only) ────
  useEffect(() => {
    if (!shouldScanRef.current || !docHtml) return;
    shouldScanRef.current = false;

    const timer = setTimeout(() => {
      const scan = sentinelScan(docHtml);
      if (scan) {
        const toolCallId = `sentinel-${Date.now()}`;
        const fields = [
          {
            id: scan.field || "compliance_check",
            label: scan.field?.replace(/_/g, " ") || "Compliance Check",
          },
        ];
        setMessages((prev) => [
          ...prev,
          {
            id: `sent-msg-${Date.now()}`,
            role: "assistant",
            parts: [
              { type: "text", text: scan.message || "" },
              {
                type: "dynamic-tool",
                state: "input-available",
                toolCallId,
                toolName: "request_missing_info",
                input: { fields },
              },
            ],
          },
        ]);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [docHtml, setMessages]);

  // ─── Handle doc changes from editor ───────────────────────────
  const handleDocChange = useCallback((html) => {
    setDocHtml(html);
    saveDocToLocal(html);
  }, []);

  // ─── Submit from chat input ────────────────────────────────────
  const handleSubmit = useCallback(
    (e) => {
      if (e) e.preventDefault();
      const text = input.trim();
      if (!text) return;
      sendMessage({ text });
      setInput("");
    },
    [input, sendMessage],
  );

  // ─── Send message (from quick chips or voice) ──────────────────
  const handleSendMessage = useCallback(
    (text) => {
      sendMessage({ text });
    },
    [sendMessage],
  );

  // Browser-native Web Speech API (no external voice provider needed).
  const {
    isActive: rawVoiceActive,
    isSpeaking: rawIsSpeaking,
    status: rawVoiceStatus,
    toggleVoice: rawToggleVoice,
  } = useVoiceAgent({
    onTranscript: (speech) => setInput((prev) => (prev + " " + speech).trim()),
  });
  const voiceActive = VOICE_COMMANDS_ENABLED ? rawVoiceActive : false;
  const isSpeaking = VOICE_COMMANDS_ENABLED ? rawIsSpeaking : false;
  const voiceStatus = VOICE_COMMANDS_ENABLED ? rawVoiceStatus : "disconnected";
  const toggleVoice = VOICE_COMMANDS_ENABLED ? rawToggleVoice : () => {};
  // ─── Translate Document (Full) ─────────────────────────────────
  const handleTranslateDocument = useCallback((targetLang) => {
    const currentHtml = docHtmlRef.current;
    if (!currentHtml) return;

    const currentDoc = documents.find((d) => d.id === activeDocId);
    const newTitle = `${currentDoc?.title || "Document"} - ${targetLang}`;
    const newDocId = "doc_" + Date.now().toString(36);
    
    const newDoc = {
      id: newDocId,
      title: newTitle,
      html: `<em>Translating into ${targetLang}, please wait... (this may take a moment for large documents)</em>`,
      lastModified: new Date().toISOString()
    };

    setDocuments((prev) => [...prev, newDoc]);
    setDocHtml(newDoc.html);
    setActiveDocIdState(newDoc.id);
    setActiveDocumentId(newDoc.id);
    saveDocToLocal(newDoc.html);

    const promptText = `Please translate the following legal document into ${targetLang}. Preserve ALL the HTML tags, structure, heading levels, and formatting exactly as the original. Only translate the text content. DO NOT call request_missing_info. Output the FINAL translated HTML using the set_document tool.

<document>
${currentHtml}
</document>`;

    sendMessage({ text: promptText });
  }, [activeDocId, documents, sendMessage]);

  // ─── Handle elicitation card submission (multi-field) ─────────
  const handleElicitSubmit = useCallback(
    async (toolCallId, values) => {
      const recentText = collectRecentConversationText(messagesRef.current);
      const inferredTemplateIdFromContext = inferTemplateIdFromText(
        `${recentText} ${docHtmlRef.current || ""}`,
      );
      const inferredTemplateIdFromLocal =
        String(toolCallId || "").startsWith("local-missing-info::")
          ? String(toolCallId).split("::")[1]
          : null;
      const inferredTemplateId =
        inferredTemplateIdFromLocal || inferredTemplateIdFromContext;
      const matchedTemplate = inferredTemplateId
        ? getTemplateById(inferredTemplateId)
        : null;
      const normalizedValues = remapTemplateValueAliases(
        values,
        inferredTemplateId,
      );

      // If a known template is detected, always fill from our local registry so
      // upgraded template text (including signature sections) is preserved.
      if (matchedTemplate?.html) {
        const filledHtml = applyTemplateValues(matchedTemplate.html, normalizedValues);
        setDocHtml(filledHtml);
        saveDocToLocal(filledHtml);
        saveVersion(filledHtml, `${matchedTemplate.name || "Template"} draft`);
        setMessages((prev) => [
          ...prev,
          {
            id: `local-drafted-${toolCallId || Date.now()}`,
            role: "assistant",
            parts: [
              {
                type: "text",
                text: `Draft created using the ${matchedTemplate.name || "selected"} template and submitted details.`,
              },
            ],
          },
        ]);
        return;
      }

      // Replace placeholders directly in the current document
      const currentDoc = docHtmlRef.current;
      if (currentDoc) {
        let updated = currentDoc;
        let replaced = false;
        for (const [field, value] of Object.entries(normalizedValues)) {
          const fieldUpper = field.toUpperCase().replace(/_/g, " ");
          const variants = [
            `[${fieldUpper}]`,
            `[${field.toUpperCase()}]`,
            `[${fieldUpper.replace(/ /g, "_")}]`,
          ];
          for (const ph of variants) {
            if (updated.includes(ph)) {
              updated = updated.replaceAll(ph, value);
              replaced = true;
            }
          }
        }
        if (replaced) {
          setDocHtml(updated);
          saveDocToLocal(updated);
          saveVersion(updated, "Field values updated");
        }
      }

      // Resolve the tool call so the agent can continue drafting
      console.log(
        "[Page] handleElicitSubmit called. toolCallId:",
        toolCallId,
        "values:",
        values,
      );
      try {
        if (String(toolCallId || "").startsWith("local-missing-info::")) {
          const templateId =
            String(toolCallId).split("::")[1] || inferTemplateIdFromText(docHtmlRef.current);
          const fallbackTemplate = templateId ? getTemplateById(templateId) : null;
          if (fallbackTemplate?.html) {
            const filledHtml = applyTemplateValues(
              fallbackTemplate.html,
              remapTemplateValueAliases(values, templateId),
            );
            setDocHtml(filledHtml);
            saveDocToLocal(filledHtml);
            saveVersion(filledHtml, "Fallback draft");
            setMessages((prev) => [
              ...prev,
              {
                id: `local-drafted-${toolCallId}`,
                role: "assistant",
                parts: [
                  {
                    type: "text",
                    text: "Draft created in the editor using the submitted details.",
                  },
                ],
              },
            ]);
          }
          console.log("[Page] Local fallback form submitted and drafted.");
          return;
        }
        await addToolResult({
          tool: "request_missing_info",
          toolCallId,
          output: JSON.stringify(values),
        });
        console.log(
          "[Page] addToolResult succeeded. Status should auto-resubmit now.",
        );
      } catch (err) {
        console.error("[Page] addToolResult error:", err);
      }
    },
    [addToolResult, setMessages],
  );

  // ─── Render ────────────────────────────────────────────────────
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "2fr 3fr",
        height: "100vh",
        width: "100vw",
        overflow: "hidden",
        background: "var(--bg-primary)",
      }}
    >
      <ChatSection
        messages={messages}
        input={input}
        setInput={setInput}
        handleSubmit={handleSubmit}
        onSendMessage={handleSendMessage}
        onElicitSubmit={handleElicitSubmit}
        isAgentTyping={isAgentTyping}
        mode={mode}
        onModeChange={handleModeChange}
        voiceEnabled={VOICE_COMMANDS_ENABLED}
        voiceActive={voiceActive}
        voiceStatus={voiceStatus}
        isSpeaking={isSpeaking}
        onToggleVoice={toggleVoice}
        onOpenTemplates={() => setTemplatesOpen(true)}
        onOpenBulk={() => setBulkModalOpen(true)}
        onOpenIntegrations={() => setIntegrationsOpen(true)}
        onOpenVersionHistory={() => setVersionHistoryOpen(true)}
        onOpenUserProfile={() => setUserProfileOpen(true)}
        onOpenCompliance={() => setComplianceOpen(true)}
        onOpenClauseLibrary={() => setClauseLibraryOpen(true)}
        onOpenAuditTrail={() => setAuditTrailOpen(true)}
      />
      <DocxRenderer
        docHtml={docHtml}
        onDocChange={handleDocChange}
        mode={mode}
        documents={documents}
        activeDocId={activeDocId}
        onTabSwitch={handleTabSwitch}
        onNewTab={handleNewTab}
        onCloseTab={handleCloseTab}
        onRenameTab={handleRenameTab}
        onOpenDashboard={() => setDashboardOpen(true)}
        onTranslateDocument={handleTranslateDocument}
        onOpenVersionHistory={() => setVersionHistoryOpen(true)}
        onOpenClauseLibrary={() => setClauseLibraryOpen(true)}
        onOpenAuditTrail={() => setAuditTrailOpen(true)}
        onOpenTemplates={() => setTemplatesOpen(true)}
      />

      {/* ── Bulk Generate Form Modal ── */}
      <BulkGenerateModal
        isOpen={bulkModalOpen}
        onClose={() => setBulkModalOpen(false)}
      />

      {/* ── Integrations Hub ── */}
      <IntegrationsHub
        isOpen={integrationsOpen}
        onClose={() => setIntegrationsOpen(false)}
      />

      {/* ── Documents Dashboard ── */}
      <DocsDashboardV2
        isOpen={dashboardOpen}
        onClose={() => setDashboardOpen(false)}
        documents={documents}
        onSelectDocument={(id) => {
          const target = getDocumentById(id);
          if (target) {
            setDocHtml(target.html || "");
            setActiveDocIdState(target.id);
            setActiveDocumentId(target.id);
            saveDocToLocal(target.html || "");
          }
        }}
        onDeleteDocument={handleCloseTab}
      />

      {/* ── NEW FEATURE PANELS ── */}
      {/* Version History */}
      <VersionHistoryPanel
        isOpen={versionHistoryOpen}
        onClose={() => setVersionHistoryOpen(false)}
        onRestore={(content) => {
          setDocHtml(content);
          saveDocToLocal(content);
        }}
        currentDocHtml={docHtml}
      />

      {/* Clause Library */}
      <ClauseLibraryPanel
        isOpen={clauseLibraryOpen}
        onClose={() => setClauseLibraryOpen(false)}
        onInsert={(clauseText) => {
          const selection = window.getSelection();
          if (selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            const newNode = document.createElement("p");
            newNode.innerHTML = clauseText;
            range.insertNode(newNode);
            setDocHtml(document.querySelector('[contenteditable]')?.innerHTML || docHtml);
          }
        }}
      />

      {/* Audit Trail */}
      <AuditTrailPanel
        isOpen={auditTrailOpen}
        onClose={() => setAuditTrailOpen(false)}
      />

      {/* Templates Panel */}
      <TemplatesPanel
        isOpen={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        onSelectTemplate={(templateId) => {
          const template = getTemplateById(templateId);
          if (template) {
            setDocHtml(template.html);
            saveDocToLocal(template.html);
            saveVersion(template.html, `Template: ${template.name || template.title || "Document"}`);
            logAuditEvent(EVENT_TYPES.TEMPLATE_USED, {
              templateId,
              templateTitle: template.name || template.title || "Template",
            });
          }
        }}
      />

      {/* User Profile Modal */}
      <UserProfileModal
        isOpen={userProfileOpen}
        onClose={() => setUserProfileOpen(false)}
      />

      {/* Compliance Report Panel */}
      <ComplianceReportPanel
        isOpen={complianceOpen}
        onClose={() => setComplianceOpen(false)}
        docHtml={docHtml}
      />

      {/* ── Overlay for mode flip animation ── */}
      {overlayPhase && (
        <div
          className={`mode-overlay flex justify-center items-center backdrop-blur-sm ${overlayPhase === "in" ? "phase-in" : "phase-out"}`}
        >
          <div className="flex flex-col items-center gap-[1rem]">
            <img src="/logo-white.png" alt="DocFlow AI" width={100} height={100} />
            <h1 className="text-[2rem] font-bold text-white">DocFlow AI</h1>
            <Spinner />
          </div>
        </div>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.85)",
            animation: "spinnerPulse 1.2s ease-in-out infinite",
            animationDelay: `${i * 0.15}s`,
          }}
        />
      ))}
      <style>{`
        @keyframes spinnerPulse {
          0%, 80%, 100% { transform: scale(0.4); opacity: 0.3; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
