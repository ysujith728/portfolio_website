import { ArrowUpRight } from "lucide-react";
import { EDUCATION, PROFILE } from "../../data/profile";
import type { DestinationId } from "../../types/agent";

export function AboutSection({ onOpen }: { onOpen: (id: DestinationId, projectId?: string) => void }) {
  return (
    <div className="prose-panel">
      <p className="lead">I’m {PROFILE.name}, a computer science student at Amrita Vishwa Vidyapeetham in Coimbatore. I build backends, full-stack apps and tools that put AI models to practical use.</p>
      <p>Most of my projects are team projects, and each case study says which part was mine. I like systems that are clear about what they don’t know: a camera that was offline, a source that didn’t answer, a result nobody has tested yet.</p>
      <dl className="facts">
        <div><dt>Studying</dt><dd>{EDUCATION[0].course}, {EDUCATION[0].when}. {EDUCATION[0].score}</dd></div>
        <div><dt>Interested in</dt><dd>{PROFILE.interests.join(". ")}</dd></div>
        <div><dt>Languages</dt><dd>{PROFILE.languages.join(", ")}</dd></div>
      </dl>
      <div className="actions">
        <button className="send-button" onClick={() => onOpen("projects", "orbit-edge-x")}>See my strongest project</button>
        <a className="text-link" href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={16} /></a>
        <a className="text-link" href={PROFILE.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={16} /></a>
      </div>
    </div>
  );
}
