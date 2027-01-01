export interface Project {
  id: string;
  title: string;
  summary: string;
  /** What a visitor could actually run or see today. */
  status: string;
  team: string;
  when: string;
  stack: string[];
  /** What the project is and how it is built, as on a résumé. */
  points: string[];
  concepts: string[];
  /** Mechanisms confirmed in source. `file` is a path in the repository. */
  how?: { text: string; file?: string }[];
  results?: { value: string; label: string; note: string }[];
  limits: string;
  repo?: string;
  live?: { url: string; label: string };
  image?: { src: string; alt: string; width: number; height: number };
}

export interface SkillGroup {
  title: string;
  skills: string[];
}
