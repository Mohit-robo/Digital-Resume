import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { asset } from "@/config";

// Same font and body classes as the ModelOps app (services/web/src/app/layout.tsx).
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: "ModelOps · computer vision, end to end",
  description: "Label, version, train, evaluate and deploy vision models on hardware you own.",
  icons: { icon: asset("/logo-mark.png") },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={montserrat.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };" }} />
        <script defer src="/_vercel/insights/script.js" />
      </head>
      <body className="bg-background min-h-screen font-sans text-neutral-900 antialiased selection:bg-neutral-900 selection:text-white">{children}</body>
    </html>
  );
}
