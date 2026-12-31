"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, FileCode2 } from "lucide-react";
import { PROJECTS, findProject } from "../../data/projects";
import type { DemoId, Project } from "../../types/portfolio";
import { ArrivalDemo } from "../Demos/ArrivalDemo";
import { LineFollowerDemo } from "../Demos/LineFollowerDemo";
import { SqlGateDemo } from "../Demos/SqlGateDemo";

const groups = [
  { title: "Main projects", items: PROJECTS.filter(project => project.featured) },
  { title: "More work", items: PROJECTS.filter(project => !project.featured) },
];

function Demo({ id, reducedMotion }: { id: DemoId; reducedMotion: boolean }) {
  if (id === "arrival") return <ArrivalDemo reducedMotion={reducedMotion} />;
  if (id === "sql") return <SqlGateDemo />;
  return <LineFollowerDemo reducedMotion={reducedMotion} />;
}

function CaseStudy({ project, reducedMotion }: { project: Project; reducedMotion: boolean }) {
  return (
    <>
      <p className="lead">{project.summary}</p>
      <div className="actions">
        {project.repo && <a className="send-button" href={project.repo} target="_blank" rel="noopener noreferrer">View code <ArrowUpRight size={16} /></a>}
        {project.live && <a className="text-link" href={project.live.url} target="_blank" rel="noopener noreferrer">{project.live.label} <ArrowUpRight size={16} /></a>}
      </div>
      <dl className="facts">
        <div><dt>Status</dt><dd>{project.status}</dd></div>
        <div><dt>Team</dt><dd>{project.team}</dd></div>
        <div><dt>When</dt><dd>{project.when}</dd></div>
      </dl>
      {project.demo && <Demo id={project.demo} reducedMotion={reducedMotion} />}
      <section><h4>What I did</h4><ul className="points">{project.mine.map(item => <li key={item}>{item}</li>)}</ul></section>
      {project.how && <section><h4>How it works</h4>
        <ul className="evidence">{project.how.map(({ text, file }) => (
          <li key={text}>{text}{file && <a href={project.repo + "/blob/main/" + file} target="_blank" rel="noopener noreferrer"><FileCode2 size={15} /> {file.split("/").at(-1)}</a>}</li>
        ))}</ul>
      </section>}
      {project.results && <section><h4>Measured</h4>
        <ul className="results">{project.results.map(result => (
          <li key={result.label}><strong>{result.value}</strong> {result.label}<small>{result.note}</small></li>
        ))}</ul>
      </section>}
      {project.image && <Image className="shot" {...project.image} alt={project.image.alt} sizes="(max-width: 760px) 90vw, 760px" />}
      <section><h4>Limits</h4><p>{project.limits}</p></section>
      <section><h4>Built with</h4><p>{project.stack.join(", ")}</p></section>
    </>
  );
}

export function ProjectsSection({ projectId, reducedMotion }: { projectId?: string; reducedMotion: boolean }) {
  const [selected, setSelected] = useState(() => findProject(projectId) ?? PROJECTS[0]);
  const heading = useRef<HTMLHeadingElement>(null);

  const moveFocus = useRef(false);

  // The case study is rebuilt for each project, so focus its new heading after it renders.
  useEffect(() => {
    heading.current?.closest(".module-body")?.scrollTo({ top: 0 });
    if (moveFocus.current) heading.current?.focus({ preventScroll: true });
    moveFocus.current = false;
  }, [selected]);

  function choose(id: string, focus = false) {
    moveFocus.current = focus;
    setSelected(findProject(id)!);
  }

  return (
    <div className="projects">
      <nav aria-label="Choose a project">
        {groups.map(group => (
          <div key={group.title}>
            <h3>{group.title}</h3>
            {group.items.map(project => (
              <button key={project.id} aria-current={project === selected || undefined} onClick={() => choose(project.id, true)}>{project.title}</button>
            ))}
          </div>
        ))}
      </nav>
      <label className="project-picker">Project
        <select value={selected.id} onChange={event => choose(event.target.value)}>
          {groups.map(group => <optgroup key={group.title} label={group.title}>
            {group.items.map(project => <option key={project.id} value={project.id}>{project.title}</option>)}
          </optgroup>)}
        </select>
      </label>
      <article className="case" key={selected.id}>
        <h3 ref={heading} tabIndex={-1}>{selected.title}</h3>
        <CaseStudy project={selected} reducedMotion={reducedMotion} />
      </article>
    </div>
  );
}
