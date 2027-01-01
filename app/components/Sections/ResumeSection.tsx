"use client";

import { Printer } from "lucide-react";
import { CONTACT_EMAIL } from "../../data/contact";
import { AWARDS, CERTIFICATIONS, COURSES, EDUCATION, EXPERIENCE, PROFILE, RESUME_PROJECTS, SKILLS } from "../../data/profile";
import { findProject } from "../../data/projects";

export function ResumeSection() {
  return (
    <>
      <div className="resume-bar">
        <p>Choose “Save as PDF” in the print window to keep a copy.</p>
        <button className="button" onClick={() => window.print()}><Printer size={17} /> Print or save as PDF</button>
      </div>
      <article className="sheet">
        <header>
          <h1>{PROFILE.name}</h1>
          <p>
            <a href={"mailto:" + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>
            <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">github.com/ysujith728</a>
          </p>
        </header>
        <section><h2>Objective</h2><p>{PROFILE.objective}</p></section>
        <section><h2>Education</h2>
          {EDUCATION.map(item => <div className="entry" key={item.place}>
            <div><strong>{item.place}</strong><span>{item.when}</span></div>
            <div><span>{item.course}</span><strong>{item.score}</strong></div>
          </div>)}
        </section>
        <section><h2>Technical skills</h2>
          <dl>{SKILLS.map(group => <div key={group.title}><dt>{group.title}</dt><dd>{group.skills.join(", ")}</dd></div>)}</dl>
        </section>
        <section><h2>Experience</h2>
          {EXPERIENCE.map(item => <div className="entry" key={item.role}>
            <div><strong>{item.role}</strong><span>{item.when}</span></div>
            <ul>{item.points.map(point => <li key={point}>{point}</li>)}</ul>
          </div>)}
        </section>
        <section><h2>Projects</h2>
          {RESUME_PROJECTS.map(id => {
            const project = findProject(id)!;
            return <div className="entry" key={id}>
              <div><strong>{project.title}</strong>{project.repo && <a href={project.repo} target="_blank" rel="noopener noreferrer">GitHub</a>}</div>
              <div><em>{project.stack.join(", ")}</em><span>{project.team === "Solo" ? "Solo project" : "Team project"}</span></div>
              <ul>{project.points.map(point => <li key={point}>{point}</li>)}</ul>
              <p><strong>Concepts:</strong> {project.concepts.join(", ")}</p>
            </div>;
          })}
        </section>
        <section><h2>Certifications</h2>
          {CERTIFICATIONS.map(item => <div className="entry" key={item.name}><div><span>{item.name}, {item.issuer}</span><span>{item.when}</span></div></div>)}
        </section>
        <section><h2>Courses</h2>
          {COURSES.map(item => <div className="entry" key={item.name}><div><span>{item.name}, {item.issuer}</span><span>{item.when}</span></div></div>)}
        </section>
        <section><h2>Awards</h2>{AWARDS.map(item => <p key={item.name}>{item.name}, {item.when}</p>)}</section>
        <section><h2>Languages</h2><p>{PROFILE.languages.join(", ")}</p></section>
      </article>
    </>
  );
}
