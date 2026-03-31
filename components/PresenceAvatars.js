"use client";

import { useState, useEffect } from "react";

const DEMO_USERS = [
  { id: 1, name: "Sarah J.", color: "#8b5cf6", initial: "S" },
  { id: 2, name: "Arjun M.", color: "#10b981", initial: "A" },
  { id: 3, name: "Priya D.", color: "#f59e0b", initial: "P" },
];

export default function PresenceAvatars() {
  const [activeUsers, setActiveUsers] = useState([DEMO_USERS[0]]); // Start with 1 user

  // Simulate users joining/leaving randomly
  useEffect(() => {
    const presenceInterval = setInterval(() => {
        // Randomly decide to add or remove a user (keep at least 1, max 3)
        setActiveUsers(current => {
            const shouldAdd = Math.random() > 0.5;
            if (shouldAdd && current.length < DEMO_USERS.length) {
                const available = DEMO_USERS.filter(u => !current.find(cu => cu.id === u.id));
                return [...current, available[0]];
            } else if (!shouldAdd && current.length > 1) {
                // Remove random user
                const toRemoveIdx = Math.floor(Math.random() * current.length);
                return current.filter((_, idx) => idx !== toRemoveIdx);
            }
            return current;
        });
    }, 15000); // Check every 15s

    return () => clearInterval(presenceInterval);
  }, []);

  if (activeUsers.length === 0) return null;

  return (
    <div className="flex items-center gap-3 mr-4 flex-shrink-0">
      {/* Avatar Stack */}
      <div className="flex -space-x-2">
        {activeUsers.map((user, i) => (
          <div
            key={user.id}
            className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold border-2 border-[#e8e5e0] shadow-sm relative group cursor-pointer"
            style={{ backgroundColor: user.color, zIndex: 10 - i }}
          >
            {user.initial}
            
            {/* Tooltip */}
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[0.6rem] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                {user.name}
            </div>
          </div>
        ))}
      </div>
      
      {/* Share / Invite Button (Fake) */}
      <button className="flex items-center justify-center w-7 h-7 rounded-full bg-white border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-indigo-600 transition shadow-sm ml-1" title="Share Document">
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
      </button>
    </div>
  );
}
