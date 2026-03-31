// Audit Trial service for DocFlow AI
// Stores immutable events to track document lifecycle

const AUDIT_STORAGE_KEY = "docflow_audit_trail";

export function logAuditEvent(docId, action, details = "") {
  if (typeof window === "undefined") return;

  const currentLog = getAuditTrail();
  
  const newEvent = {
    id: Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toISOString(),
    docId,
    action, // e.g., "CREATED", "MODIFIED", "SIGNED", "EXPORTED_PDF"
    details,
    user: "Sai Santhosh" // Hardcoded active user for demo purposes
  };

  currentLog.unshift(newEvent); // Prepended for latest-first 
  
  try {
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(currentLog));
  } catch (e) {
    console.error("Failed to write audit log:", e);
  }
}

export function getAuditTrail(docId = null) {
  if (typeof window === "undefined") return [];
  
  try {
    const data = localStorage.getItem(AUDIT_STORAGE_KEY);
    const logs = data ? JSON.parse(data) : [];
    
    if (docId) {
        return logs.filter(log => log.docId === docId);
    }
    return logs;
  } catch (e) {
    console.warn("Failed to parse audit log:", e);
    return [];
  }
}

export function clearAuditTrail() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(AUDIT_STORAGE_KEY);
}
