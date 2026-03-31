/**
 * versionManager.js — Document Version History for DocFlow AI
 *
 * localStorage-backed versioning system with auto-save, named versions,
 * diff computation, and auto-pruning.
 */

const STORAGE_KEY = "docflow_versions";
const MAX_VERSIONS = 50;

// ─── Core CRUD ──────────────────────────────────────────────────────

/** Get all saved versions (newest first) */
export function getVersions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const versions = JSON.parse(raw);
    return versions.sort((a, b) => b.timestamp - a.timestamp);
  } catch {
    return [];
  }
}

/** Save a new version snapshot */
export function saveVersion(html, label = "") {
  if (!html || !html.trim()) return null;

  const versions = getVersions();

  // Skip if identical to most recent version
  if (versions.length > 0 && versions[0].html === html) return null;

  const version = {
    id: `v_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    timestamp: Date.now(),
    label: label || "",
    html,
    size: new Blob([html]).size,
    preview: stripHtml(html).slice(0, 120),
  };

  versions.unshift(version);

  // Auto-prune oldest beyond max
  while (versions.length > MAX_VERSIONS) {
    versions.pop();
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(versions));
  return version;
}

/** Get a specific version by ID */
export function getVersionById(id) {
  return getVersions().find((v) => v.id === id) || null;
}

/** Delete a specific version */
export function deleteVersion(id) {
  const versions = getVersions().filter((v) => v.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(versions));
}

/** Rename / label a version */
export function labelVersion(id, label) {
  const versions = getVersions();
  const v = versions.find((v) => v.id === id);
  if (v) {
    v.label = label;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(versions));
  }
}

/** Clear all versions */
export function clearAllVersions() {
  localStorage.removeItem(STORAGE_KEY);
}

// ─── Diff Helpers ───────────────────────────────────────────────────

/** Strip HTML tags to get plain text */
function stripHtml(html) {
  const div = document.createElement("div");
  div.innerHTML = html;
  return div.textContent || div.innerText || "";
}

/**
 * Simple line-based diff between two texts.
 * Returns array of { type: 'same' | 'added' | 'removed', text }
 */
export function computeDiff(oldHtml, newHtml) {
  const oldLines = stripHtml(oldHtml).split("\n").filter(Boolean);
  const newLines = stripHtml(newHtml).split("\n").filter(Boolean);

  const diff = [];
  const maxLen = Math.max(oldLines.length, newLines.length);

  // Simple line-by-line comparison (not LCS, but sufficient for UI)
  const oldSet = new Set(oldLines);
  const newSet = new Set(newLines);

  // Track which new lines are genuinely new
  const result = [];

  // Removed lines (in old but not in new)
  for (const line of oldLines) {
    if (!newSet.has(line)) {
      result.push({ type: "removed", text: line });
    }
  }

  // Added + Same
  for (const line of newLines) {
    if (!oldSet.has(line)) {
      result.push({ type: "added", text: line });
    } else {
      result.push({ type: "same", text: line });
    }
  }

  return result;
}

// ─── Formatting Helpers ─────────────────────────────────────────────

/** Format timestamp for display */
export function formatTimestamp(ts) {
  const d = new Date(ts);
  const now = new Date();
  const diffMs = now - d;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);

  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;

  // Same year — show date
  if (d.getFullYear() === now.getFullYear()) {
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Format byte size */
export function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}
