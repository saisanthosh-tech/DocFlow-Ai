/**
 * documentStore.js — Multi-Document Store for DocFlow AI
 *
 * localStorage-backed store managing multiple open documents with
 * independent state (content, title, lastModified).
 */

const STORAGE_KEY = "docflow_documents";
const ACTIVE_KEY = "docflow_active_doc";

import { logAuditEvent } from "./auditLogger";

// ─── Generate unique ID ─────────────────────────────────────────────
function generateId() {
  return `doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// ─── Core CRUD ──────────────────────────────────────────────────────

/** Get all documents */
export function getDocuments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/** Save documents array back to storage */
function persistDocuments(docs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
}

/** Create a new document */
export function createDocument(title = "Untitled Document", html = "<p><br/></p>") {
  const docs = getDocuments();
  const doc = {
    id: generateId(),
    title,
    html,
    createdAt: Date.now(),
    lastModified: Date.now(),
  };
  docs.push(doc);
  persistDocuments(docs);
  setActiveDocumentId(doc.id);
  logAuditEvent(doc.id, "DOCUMENT_CREATED", `Created document: "${title}"`);
  return doc;
}

/** Update document content */
export function updateDocument(id, updates) {
  const docs = getDocuments();
  const idx = docs.findIndex((d) => d.id === id);
  if (idx === -1) return null;
  docs[idx] = { ...docs[idx], ...updates, lastModified: Date.now() };
  persistDocuments(docs);
  return docs[idx];
}

/** Delete / close a document */
export function deleteDocument(id) {
  let docs = getDocuments();
  const deletedDoc = docs.find((d) => d.id === id);
  docs = docs.filter((d) => d.id !== id);
  persistDocuments(docs);

  if (deletedDoc) {
    logAuditEvent(id, "DOCUMENT_DELETED", `Deleted document: "${deletedDoc.title}"`);
  }

  // If deleted doc was active, switch to the most recent remaining
  if (getActiveDocumentId() === id) {
    if (docs.length > 0) {
      setActiveDocumentId(docs[docs.length - 1].id);
    } else {
      localStorage.removeItem(ACTIVE_KEY);
    }
  }
  return docs;
}

/** Get a specific document by ID */
export function getDocumentById(id) {
  return getDocuments().find((d) => d.id === id) || null;
}

// ─── Active Document Management ─────────────────────────────────────

/** Get active document ID */
export function getActiveDocumentId() {
  return localStorage.getItem(ACTIVE_KEY) || null;
}

/** Set active document ID */
export function setActiveDocumentId(id) {
  localStorage.setItem(ACTIVE_KEY, id);
}

/** Get the currently active document object */
export function getActiveDocument() {
  const id = getActiveDocumentId();
  if (!id) return null;
  return getDocumentById(id);
}

// ─── Initialization ─────────────────────────────────────────────────

/**
 * Initialize the document store.
 * If no documents exist, creates a default one.
 * Returns { documents, activeId }
 */
export function initDocumentStore(existingHtml = "") {
  let docs = getDocuments();
  let activeId = getActiveDocumentId();

  if (docs.length === 0) {
    // Create initial document
    const initialHtml = existingHtml && existingHtml.trim() ? existingHtml : "<p><br/></p>";
    const doc = createDocument("Untitled Document", initialHtml);
    return { documents: [doc], activeId: doc.id };
  }

  // Ensure active ID is valid
  if (!activeId || !docs.find((d) => d.id === activeId)) {
    activeId = docs[docs.length - 1].id;
    setActiveDocumentId(activeId);
  }

  return { documents: docs, activeId };
}
