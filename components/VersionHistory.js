"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import {
  Clock,
  RotateCcw,
  Trash2,
  X,
  Tag,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  AlertTriangle,
} from "lucide-react";
import {
  getVersions,
  deleteVersion,
  labelVersion,
  formatTimestamp,
  formatSize,
  computeDiff,
} from "../lib/versionManager";

/**
 * VersionHistory — Slide-out panel showing document version timeline.
 *
 * Props:
 *   - isOpen          : boolean
 *   - onClose         : () => void
 *   - onRestore       : (html: string) => void
 *   - currentHtml     : string (for diff comparison)
 *   - mode            : 'general' | 'legal'
 */
export default function VersionHistory({
  isOpen,
  onClose,
  onRestore,
  currentHtml = "",
  mode = "general",
}) {
  const [versions, setVersions] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [editingLabelId, setEditingLabelId] = useState(null);
  const [labelInput, setLabelInput] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [diffViewId, setDiffViewId] = useState(null);

  const isLegal = mode === "legal";

  // Refresh versions when panel opens
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setVersions(getVersions());
        setExpandedId(null);
        setConfirmDeleteId(null);
        setDiffViewId(null);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  // ── Actions ────────────────────────────────────────────────────
  const handleRestore = useCallback(
    (version) => {
      onRestore(version.html);
      onClose();
    },
    [onRestore, onClose],
  );

  const handleDelete = useCallback((id) => {
    deleteVersion(id);
    setVersions(getVersions());
    setConfirmDeleteId(null);
  }, []);

  const handleSaveLabel = useCallback(
    (id) => {
      labelVersion(id, labelInput);
      setVersions(getVersions());
      setEditingLabelId(null);
      setLabelInput("");
    },
    [labelInput],
  );

  // ── Diff view ─────────────────────────────────────────────────
  const diffLines = useMemo(() => {
    if (!diffViewId) return [];
    const version = versions.find((v) => v.id === diffViewId);
    if (!version) return [];
    return computeDiff(version.html, currentHtml);
  }, [diffViewId, versions, currentHtml]);

  if (!isOpen) return null;

  return (
    <div className="version-history-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`version-history-panel ${isLegal ? "legal" : ""}`}>
        {/* ── Header ──────────────────────────────────── */}
        <div className="version-history-header">
          <div className="version-history-header-left">
            <div className="version-history-header-icon">
              <Clock size={18} />
            </div>
            <div>
              <h3 className="version-history-title">Version History</h3>
              <p className="version-history-subtitle">
                {versions.length} version{versions.length !== 1 ? "s" : ""} saved
              </p>
            </div>
          </div>
          <button className="version-history-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* ── Version List ────────────────────────────── */}
        <div className="version-history-list">
          {versions.length === 0 ? (
            <div className="version-history-empty">
              <FileText size={36} strokeWidth={1} />
              <p>No versions saved yet</p>
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                Versions are auto-saved as you edit your document
              </p>
            </div>
          ) : (
            versions.map((version, idx) => (
              <div
                key={version.id}
                className={`version-card ${expandedId === version.id ? "expanded" : ""}`}
              >
                {/* Timeline dot */}
                <div className="version-timeline">
                  <div className={`version-dot ${idx === 0 ? "latest" : ""}`} />
                  {idx < versions.length - 1 && <div className="version-line" />}
                </div>

                {/* Card body */}
                <div className="version-card-body">
                  {/* Main row */}
                  <button
                    className="version-card-main"
                    onClick={() =>
                      setExpandedId(
                        expandedId === version.id ? null : version.id,
                      )
                    }
                  >
                    <div className="version-card-info">
                      {/* Label or timestamp */}
                      {editingLabelId === version.id ? (
                        <div
                          className="version-label-edit"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            value={labelInput}
                            onChange={(e) => setLabelInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleSaveLabel(version.id);
                              if (e.key === "Escape") setEditingLabelId(null);
                            }}
                            placeholder="Version name..."
                            autoFocus
                            className="version-label-input"
                          />
                          <button
                            className="version-label-save"
                            onClick={() => handleSaveLabel(version.id)}
                          >
                            <Check size={12} />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="version-card-time">
                            {formatTimestamp(version.timestamp)}
                          </span>
                          {version.label && (
                            <span className="version-card-label">
                              {version.label}
                            </span>
                          )}
                        </>
                      )}
                      <span className="version-card-size">
                        {formatSize(version.size)}
                      </span>
                    </div>
                    <div className="version-card-preview">
                      {version.preview || "Empty document"}
                    </div>
                    <div className="version-card-chevron">
                      {expandedId === version.id ? (
                        <ChevronUp size={14} />
                      ) : (
                        <ChevronDown size={14} />
                      )}
                    </div>
                  </button>

                  {/* Expanded actions */}
                  {expandedId === version.id && (
                    <div className="version-card-actions">
                      <button
                        className="version-action-btn restore"
                        onClick={() => handleRestore(version)}
                      >
                        <RotateCcw size={13} />
                        Restore
                      </button>
                      <button
                        className="version-action-btn label-btn"
                        onClick={() => {
                          setEditingLabelId(version.id);
                          setLabelInput(version.label || "");
                        }}
                      >
                        <Tag size={13} />
                        {version.label ? "Rename" : "Label"}
                      </button>
                      <button
                        className="version-action-btn diff-btn"
                        onClick={() =>
                          setDiffViewId(
                            diffViewId === version.id ? null : version.id,
                          )
                        }
                      >
                        <FileText size={13} />
                        {diffViewId === version.id ? "Hide Diff" : "Compare"}
                      </button>
                      {confirmDeleteId === version.id ? (
                        <div className="version-confirm-delete">
                          <span><AlertTriangle size={12} /> Delete?</span>
                          <button
                            className="version-action-btn delete-confirm"
                            onClick={() => handleDelete(version.id)}
                          >
                            Yes
                          </button>
                          <button
                            className="version-action-btn"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          className="version-action-btn delete"
                          onClick={() => setConfirmDeleteId(version.id)}
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>
                      )}

                      {/* Diff view */}
                      {diffViewId === version.id && diffLines.length > 0 && (
                        <div className="version-diff-view">
                          <div className="version-diff-header">
                            Changes from this version → current
                          </div>
                          <div className="version-diff-lines">
                            {diffLines.slice(0, 60).map((line, i) => (
                              <div
                                key={i}
                                className={`version-diff-line ${line.type}`}
                              >
                                <span className="version-diff-marker">
                                  {line.type === "added"
                                    ? "+"
                                    : line.type === "removed"
                                      ? "−"
                                      : " "}
                                </span>
                                <span>{line.text}</span>
                              </div>
                            ))}
                            {diffLines.length > 60 && (
                              <div className="version-diff-line same" style={{ fontStyle: "italic" }}>
                                ...and {diffLines.length - 60} more lines
                              </div>
                            )}
                            {diffLines.length === 0 && (
                              <div className="version-diff-line same" style={{ fontStyle: "italic" }}>
                                No differences found
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
