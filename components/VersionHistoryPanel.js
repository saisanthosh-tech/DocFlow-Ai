"use client";

import { useMemo, useState } from "react";
import { X, Clock } from "lucide-react";
import {
  getVersions,
  getVersionById,
  deleteVersion,
  formatTimestamp,
} from "../lib/versionManager";

export default function VersionHistoryPanel({ isOpen, onClose, onRestore }) {
  const [refreshTick, setRefreshTick] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");

  const safeVersions = useMemo(() => {
    void refreshTick;
    if (!isOpen) return [];
    const versions = getVersions();
    if (!Array.isArray(versions)) return [];
    return versions.filter(Boolean).map((v, idx) => ({
      id: v?.id || `version_${idx}`,
      title:
        (typeof v?.label === "string" && v.label.trim()) ||
        (typeof v?.title === "string" && v.title.trim()) ||
        "Untitled Version",
      timestamp: v?.timestamp || null,
      preview: typeof v?.preview === "string" ? v.preview : "",
    }));
  }, [isOpen, refreshTick]);

  const filteredVersions = safeVersions.filter((v) =>
    v.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRestore = (versionId) => {
    const version = getVersionById(versionId);
    const content =
      version?.html ||
      version?.content ||
      null;
    if (content && typeof content === "string") {
      onRestore(content);
      onClose();
    }
  };

  const handleDelete = (versionId) => {
    deleteVersion(versionId);
    setRefreshTick((x) => x + 1);
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-80 bg-white shadow-2xl z-50">
        <div className="p-4 border-b flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Clock size={20} />
            <h3 className="font-semibold">Version History</h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
            <X size={20} />
          </button>
        </div>

        <div className="p-4 border-b">
          <input
            type="text"
            placeholder="Search versions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 border rounded text-sm"
          />
        </div>

        <div className="overflow-y-auto h-[calc(100%-120px)]">
          {filteredVersions.length === 0 ? (
            <div className="p-4 text-center text-gray-500 text-sm">
              No versions saved yet
            </div>
          ) : (
            <div className="space-y-2 p-4">
              {filteredVersions.map((version) => (
                <div
                  key={version.id}
                  className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer group"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div
                      onClick={() => handleRestore(version.id)}
                      className="flex-1 min-w-0"
                    >
                      <p className="font-medium text-sm truncate">
                        {version.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatTimestamp(version.timestamp)}
                      </p>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-2">
                        {version.preview}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(version.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 text-red-600 rounded"
                      title="Delete"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <button
                    onClick={() => handleRestore(version.id)}
                    className="w-full mt-2 px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
                  >
                    Restore
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
