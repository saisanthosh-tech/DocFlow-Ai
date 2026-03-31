import "./globals.css";

import PWADocker from "@/components/PWADocker";

export const viewport = {
  themeColor: "#4f46e5",
};

export const metadata = {
  title: "DocFlow AI — Sovereign Legal Drafting Engine",
  description:
    "India-specific agentic legal workspace for SMEs. Create and edit legal documents through AI chat.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "DocFlow",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <PWADocker />
        {children}
      </body>
    </html>
  );
}
