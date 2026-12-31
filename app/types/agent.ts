export type AgentState = "IDLE" | "TARGET_LOCK" | "AIM" | "TOOL_TRAVEL";

export type DestinationId =
  | "about" | "projects" | "skills" | "experience" | "certifications"
  | "github" | "resume" | "contact" | "assistant";

export type ToolType = "cube" | "chip" | "capsule" | "beacon" | "core" | "prism" | "badge" | "seal" | "timeline";

/** The object Aegis throws at a destination. */
export interface ToolInfo {
  type: ToolType;
  color: string;
  glyph: string;
}

export interface NavDestination {
  id: DestinationId;
  label: string;
  iconName: string;
  /** Extra words the search box should match. */
  keywords: string;
  tool: ToolInfo;
}

export interface TrajectoryVector {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  controlX: number;
  controlY: number;
}
