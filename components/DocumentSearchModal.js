"use client";

import { useState, useEffect, useRef } from "react";
import { Search, FileText, X } from "lucide-react";

export default function DocumentSearchModal({ 
    isOpen, 
    onClose, 
    documents = [], 
    onSelectDocument 
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
        const resetTimer = setTimeout(() => setQuery(""), 0);
        const focusTimer = setTimeout(() => inputRef.current?.focus(), 100);
        return () => {
          clearTimeout(resetTimer);
          clearTimeout(focusTimer);
        };
    }
  }, [isOpen]);

  // Handle global Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            // We can't actually toggle it OPEN from here if isOpen is controlled entirely
            // by the parent, but we can assume the parent is also listening, or we just 
            // handle the CLOSE part here. 
            // The parent page.js will handle the actual Cmd+K open.
        }
        if (e.key === 'Escape' && isOpen) {
            onClose();
        }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Simple search logic
  const normalizedQuery = query.toLowerCase().trim();
  const results = normalizedQuery 
    ? documents.filter(doc => {
        const titleMatch = (doc.title || "Untitled Document").toLowerCase().includes(normalizedQuery);
        // Basic plain text extraction from html for deeper search
        const contentMatch = doc.html ? doc.html.toLowerCase().includes(normalizedQuery) : false;
        return titleMatch || contentMatch;
    })
    : documents;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[3000] flex justify-center items-start pt-[15vh] p-4">
      <div 
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl flex flex-col overflow-hidden animate-slide-up border border-gray-200"
        onClick={e => e.stopPropagation()}
      >
        
        {/* Search Input Area */}
        <div className="relative flex items-center p-4 border-b border-gray-100">
            <Search className="absolute left-6 text-gray-400" size={20} />
            <input 
                ref={inputRef}
                type="text"
                placeholder="Search documents by title or content..."
                className="w-full pl-10 pr-10 py-3 bg-transparent border-none outline-none text-gray-800 text-lg placeholder-gray-400"
                value={query}
                onChange={e => setQuery(e.target.value)}
            />
            {query && (
                <button 
                  onClick={() => setQuery("")}
                  className="absolute right-16 p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
                >
                    <X size={16} />
                </button>
            )}
            <div className="absolute right-4 px-2 py-1 bg-gray-100 text-gray-500 rounded text-xs font-semibold uppercase tracking-wider">
                ESC
            </div>
        </div>

        {/* Results Area */}
        <div className="max-h-[50vh] overflow-y-auto p-2 bg-gray-50/50">
            {results.length > 0 ? (
                <div className="flex flex-col gap-1">
                    <div className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                        {query ? 'Search Results' : 'Recent Documents'}
                    </div>
                    {results.map((doc) => (
                        <button
                            key={doc.id}
                            onClick={() => {
                                onSelectDocument(doc.id);
                                onClose();
                            }}
                            className="flex items-start gap-4 p-4 hover:bg-white rounded-lg transition-colors group border border-transparent hover:border-indigo-100 hover:shadow-sm text-left w-full"
                        >
                            <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500 flex-shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                <FileText size={20} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-gray-800 truncate text-sm">
                                    {doc.title || "Untitled Document"}
                                </h3>
                                <p className="text-xs text-gray-500 truncate mt-1">
                                    {doc.html ? doc.html.replace(/<[^>]*>?/gm, '').substring(0, 100) + '...' : 'Empty document'}
                                </p>
                            </div>
                        </button>
                    ))}
                </div>
            ) : (
                <div className="px-6 py-12 text-center flex flex-col items-center justify-center">
                    <Search className="text-gray-300 mb-4" size={40} />
                    <p className="text-gray-500 font-medium">No documents found for &quot;{query}&quot;</p>
                    <p className="text-gray-400 text-sm mt-1">Try searching with different keywords.</p>
                </div>
            )}
        </div>
        
        {/* Footer */}
        <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 text-xs text-gray-500 flex justify-between items-center">
            <div className="flex gap-4">
                <span className="flex items-center gap-1"><kbd className="bg-white border rounded px-1.5 py-0.5 shadow-sm">↑</kbd><kbd className="bg-white border rounded px-1.5 py-0.5 shadow-sm">↓</kbd> to navigate</span>
                <span className="flex items-center gap-1"><kbd className="bg-white border rounded px-1.5 py-0.5 shadow-sm">Enter</kbd> to select</span>
            </div>
            <span>{results.length} {results.length === 1 ? 'document' : 'documents'}</span>
        </div>
      </div>
    </div>
  );
}
