import { useState } from "react";
import { ChevronRight, Search, Shuffle, FolderGit2 } from "lucide-react";
import { NAVIGATION_DESTINATIONS } from "../../data/navigation";
import { PROJECTS } from "../../data/projects";
import { SKILLS } from "../../data/profile";
import type { NavDestination } from "../../types/agent";
import { ModuleIcon } from "../Navigation/NavNode";

const skills = SKILLS.flatMap(group => group.skills).join(" ");
const projects = NAVIGATION_DESTINATIONS.find(item => item.id === "projects")!;

export function CommandPalette({ onSelect, onQuickDispatch }: {
  onSelect: (item: NavDestination, projectId?: string) => void; onQuickDispatch: () => void;
}) {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const matches = NAVIGATION_DESTINATIONS.filter(item =>
    (item.label + " " + item.keywords + (item.id === "skills" ? " " + skills : "")).toLowerCase().includes(term)
  // A destination’s own name beats a keyword, so “GitHub” opens GitHub rather than Skills.
  ).sort((a, b) => Number(b.label.toLowerCase().includes(term)) - Number(a.label.toLowerCase().includes(term)));
  const results = term ? PROJECTS.filter(item =>
    (item.title + " " + item.stack.join(" ")).toLowerCase().includes(term)
  ) : [];

  return (
    <div className="module-list" onKeyDown={event => {
      if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
      event.preventDefault();
      const elements = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("input,button"));
      const index = elements.indexOf(event.target as HTMLElement);
      elements[(index + (event.key === "ArrowUp" ? -1 : 1) + elements.length) % elements.length].focus();
    }}>
      <label><Search size={18} /><input type="search" aria-label="Search modules and projects"
        placeholder="Search modules and projects" value={query}
        onChange={event => setQuery(event.target.value)} onKeyDown={event => {
          if (event.key === "Enter") {
            // Otherwise this same key press activates the Close button of the module it opens.
            event.preventDefault();
            if (matches.length) onSelect(matches[0]);
            else if (results.length) onSelect(projects, results[0].id);
          }
        }} /></label>
      <div>
        {matches.map(item => <button key={item.id} onClick={() => onSelect(item)}>
          <ModuleIcon destination={item} />{item.label}<ChevronRight size={16} />
        </button>)}
        {!term && <button onClick={onQuickDispatch}><Shuffle className="module-icon" />Surprise me<ChevronRight size={16} /></button>}
        {results.map(project => <button key={project.id} onClick={() => onSelect(projects, project.id)}>
          <FolderGit2 className="module-icon" />{project.title}<ChevronRight size={16} />
        </button>)}
      </div>
      {!matches.length && !results.length && <p role="status">No matches. Try Projects, Contact or Skills.</p>}
    </div>
  );
}
