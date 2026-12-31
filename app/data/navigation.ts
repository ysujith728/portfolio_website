import type { NavDestination } from "../types/agent";

export const NAVIGATION_DESTINATIONS: NavDestination[] = [
  { id: "projects", label: "Projects", iconName: "FolderGit2", keywords: "work case studies demos code", tool: { type: "cube", color: "#38bdf8", glyph: "❖" } },
  { id: "resume", label: "Resume", iconName: "FileText", keywords: "cv résumé print pdf download", tool: { type: "capsule", color: "#ec4899", glyph: "⎙" } },
  { id: "about", label: "About Me", iconName: "User", keywords: "bio interests languages linkedin", tool: { type: "core", color: "#00f0ff", glyph: "◈" } },
  { id: "contact", label: "Contact", iconName: "Radio", keywords: "email message hire", tool: { type: "beacon", color: "#14b8a6", glyph: "✉" } },
  { id: "skills", label: "Skills", iconName: "Cpu", keywords: "", tool: { type: "chip", color: "#a855f7", glyph: "⬡" } },
  { id: "experience", label: "Experience and education", iconName: "GraduationCap", keywords: "degree college amrita cgpa school mentor", tool: { type: "timeline", color: "#3b82f6", glyph: "⧖" } },
  { id: "certifications", label: "Certificates and awards", iconName: "Award", keywords: "achievements amazon google qualcomm courses", tool: { type: "badge", color: "#f59e0b", glyph: "★" } },
  { id: "github", label: "GitHub", iconName: "Github", keywords: "repositories commits activity code", tool: { type: "cube", color: "#6366f1", glyph: "⟨⟩" } },
  { id: "assistant", label: "Ask Aegis", iconName: "Bot", keywords: "assistant chat questions robot", tool: { type: "core", color: "#8b5cf6", glyph: "?" } },
];

export const destination = (id: NavDestination["id"]) => NAVIGATION_DESTINATIONS.find(item => item.id === id)!;
