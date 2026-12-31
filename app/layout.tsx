import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./console.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#020617",
};

export const metadata: Metadata = {
  title: "Y Sujith, backend and AI developer",
  description:
    "Portfolio of Y Sri Sai Sujith, a computer science student at Amrita Vishwa Vidyapeetham building backend, full-stack and AI software.",
  authors: [{ name: "Y Sujith", url: "https://github.com/ysujith728" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-950 text-slate-100 min-h-screen selection:bg-cyan-500 selection:text-black`}
      >
        {children}
      </body>
    </html>
  );
}
