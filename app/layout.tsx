import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffc629" };
export const metadata: Metadata = {
  title: "Y Sri Sai Sujith, backend and AI developer",
  description: "Follow a line-following robot through the work of Y Sri Sai Sujith, a computer science student building backends and AI software.",
  authors: [{ name: "Y Sri Sai Sujith", url: "https://github.com/ysujith728" }],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={archivo.variable}><body>{children}</body></html>;
}
