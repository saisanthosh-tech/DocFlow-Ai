"use client";

import { useEffect } from "react";

export default function PWADocker() {
  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      const isDev = process.env.NODE_ENV !== "production";
      if (isDev) {
        // In development, remove stale service workers/caches to avoid serving old bundles.
        navigator.serviceWorker.getRegistrations()
          .then((regs) => Promise.all(regs.map((reg) => reg.unregister())))
          .catch((err) => console.error("Service worker cleanup failed:", err));
        if ("caches" in window) {
          caches.keys()
            .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
            .catch((err) => console.error("Cache cleanup failed:", err));
        }
      } else {
        navigator.serviceWorker
          .register("/sw.js")
          .then((registration) => {
            console.log("PWA Service Worker registered with scope:", registration.scope);
          })
          .catch((err) => {
            console.error("PWA Service worker registration failed:", err);
          });
      }
      // BRUTE FORCE REMOVAL OF NEXT.JS DEV INDICATOR ("N" BUTTON)
      try {
        const observer = new MutationObserver(() => {
          const portal = document.querySelector("nextjs-portal");
          if (portal) portal.remove();
          const toast = document.querySelector("[data-nextjs-toast]");
          if (toast) toast.remove();
          const indicator = document.getElementById("nextjs-dev-indicator");
          if (indicator) indicator.remove();
        });
        observer.observe(document.documentElement, { 
          childList: true, 
          subtree: true 
        });
        
        // Initial cleanup sweep
        document.querySelectorAll("nextjs-portal, [data-nextjs-toast], #nextjs-dev-indicator").forEach(el => el.remove());
      } catch (e) {
        console.error("DOM Observer error:", e);
      }
    }
  }, []);

  return null;
}
