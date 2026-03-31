/**
 * auditTrail.js — Track all document changes and actions
 */

const AUDIT_KEY = "docflow_audit_trail";

export function logAuditEvent(eventType, details = {}) {
  if (typeof window === "undefined") return null;

  const trail = getAuditTrail();
  const event = {
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
    type: eventType, // "create", "edit", "download", "share", "compliance_check", "version_save"
    userAgent: navigator.userAgent.substring(0, 100),
    ...details
  };

  trail.push(event);

  // Keep last 500 events
  if (trail.length > 500) {
    trail.shift();
  }

  localStorage.setItem(AUDIT_KEY, JSON.stringify(trail));
  return event;
}

export function getAuditTrail() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(AUDIT_KEY)) || [];
  } catch {
    return [];
  }
}

export function getAuditSummary() {
  const trail = getAuditTrail();
  
  const summary = {
    totalEvents: trail.length,
    lastModified: trail.length > 0 ? trail[trail.length - 1].timestamp : null,
    eventCounts: {}
  };

  trail.forEach(event => {
    summary.eventCounts[event.type] = (summary.eventCounts[event.type] || 0) + 1;
  });

  return summary;
}

export function getEventsByType(type) {
  return getAuditTrail().filter(e => e.type === type);
}

export function formatAuditLog() {
  const trail = getAuditTrail();
  return trail.filter(event => event && event.timestamp).reverse().map(event => ({
    ...event,
    formattedTime: new Date(event.timestamp).toLocaleString(),
    icon: getEventIcon(event.type || "")
  }));
}

function getEventIcon(type) {
  const icons = {
    create: "📄",
    edit: "✏️",
    download: "⬇️",
    share: "🔗",
    compliance_check: "✅",
    version_save: "💾",
    template_used: "📋"
  };
  return icons[type || ""] || "📌";
}

export const EVENT_TYPES = {
  DOCUMENT_CREATED: "create",
  DOCUMENT_EDITED: "edit",
  DOCUMENT_DOWNLOADED: "download",
  DOCUMENT_SHARED: "share",
  COMPLIANCE_CHECKED: "compliance_check",
  VERSION_SAVED: "version_save",
  TEMPLATE_USED: "template_used"
};
