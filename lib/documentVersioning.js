/**
 * documentVersioning.js — Version control for documents
 */

const VERSIONS_KEY = "docflow_versions";
const MAX_VERSIONS = 20;

export function saveVersion(docHtml, title = "Untitled Document") {
  if (typeof window === "undefined") return null;
  
  const versions = getVersions();
  const newVersion = {
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
    title: title,
    content: docHtml,
    preview: docHtml.substring(0, 100)
  };

  versions.unshift(newVersion);
  
  // Keep only last 20 versions
  if (versions.length > MAX_VERSIONS) {
    versions.pop();
  }

  localStorage.setItem(VERSIONS_KEY, JSON.stringify(versions));
  return newVersion;
}

export function getVersions() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(VERSIONS_KEY)) || [];
  } catch {
    return [];
  }
}

export function restoreVersion(versionId) {
  const versions = getVersions();
  const version = versions.find(v => v.id === versionId);
  return version ? version.content : null;
}

export function deleteVersion(versionId) {
  const versions = getVersions();
  const filtered = versions.filter(v => v.id !== versionId);
  localStorage.setItem(VERSIONS_KEY, JSON.stringify(filtered));
}

export function compareVersions(versionId1, versionId2) {
  const versions = getVersions();
  const v1 = versions.find(v => v.id === versionId1);
  const v2 = versions.find(v => v.id === versionId2);
  
  if (!v1 || !v2) return null;

  return {
    v1: { ...v1, older: new Date(v1.timestamp) < new Date(v2.timestamp) },
    v2: { ...v2, newer: new Date(v2.timestamp) > new Date(v1.timestamp) }
  };
}

export function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString() + " " + date.toLocaleTimeString();
}
