import { SKILLS } from "../../data/profile";
import { findProject } from "../../data/projects";

export function SkillsSection({ onProject }: { onProject: (id: string) => void }) {
  return (
    <div className="prose-panel">
      <p>Open a project to see these skills in use.</p>
      <ul className="skill-rows">
        {SKILLS.map(group => (
          <li key={group.title}>
            <h3>{group.title}</h3>
            <p>{group.skills.join(", ")}</p>
            <div>{group.projects.map(id => <button key={id} className="text-link" onClick={() => onProject(id)}>{findProject(id)!.title}</button>)}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
