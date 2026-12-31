import type { Metadata } from "next";
import Link from "next/link";
import { ResumeSection } from "../components/Sections/ResumeSection";

export const metadata: Metadata = { title: "Résumé, Y Sri Sai Sujith" };

export default function Resume() {
  return (
    <main className="resume-page">
      <Link className="link" href="/">Back to the portfolio</Link>
      <ResumeSection />
    </main>
  );
}
