export type DemoId = "arrival" | "sql" | "line";

export interface Project {
  id: string;
  title: string;
  summary: string;
  featured?: boolean;
  /** What a visitor could actually run or see today. */
  status: string;
  team: string;
  when: string;
  stack: string[];
  /** Work the git history attributes to Sujith. */
  mine: string[];
  /** Mechanisms confirmed in source. `file` is a path in the repository. */
  how?: { text: string; file?: string }[];
  results?: { value: string; label: string; note: string }[];
  limits: string;
  repo?: string;
  live?: { url: string; label: string };
  image?: { src: string; alt: string; width: number; height: number };
  demo?: DemoId;
}

export interface SkillGroup {
  title: string;
  skills: string[];
  /** Projects whose source shows these skills in use. */
  projects: string[];
}
