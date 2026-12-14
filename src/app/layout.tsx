import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import { appUrl } from "@/lib/email";
import "./globals.css";

const DESCRIPTION =
  "Free basketball drill library with videos and step-by-step instructions. Collect drills, share them with your team and plan timed practices.";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  title: { default: "Drillpin – basketball drills and practice planner for coaches", template: "%s · Drillpin" },
  description: DESCRIPTION,
  applicationName: "Drillpin",
  keywords: ["basketball drills", "youth basketball", "practice plan", "coaching", "basketball practice planner", "drills for kids"],
  openGraph: { type: "website", siteName: "Drillpin", title: "Drillpin", description: DESCRIPTION, url: "/" },
  twitter: { card: "summary_large_image", title: "Drillpin", description: DESCRIPTION },
  alternates: { canonical: "/" },
  // Search Console / Bing verification codes can be added in Vercel without code changes.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="no-print border-t border-slate-200 bg-white py-6 text-center text-xs text-ink-500">
          <p>Drillpin · Videos are embedded from their original creators — please support them on their channels.</p>
          <p className="mt-2 space-x-4">
            <Link href="/terms" className="hover:text-brand-700">Terms</Link>
            <Link href="/privacy" className="hover:text-brand-700">Privacy</Link>
          </p>
        </footer>
      </body>
    </html>
  );
}
