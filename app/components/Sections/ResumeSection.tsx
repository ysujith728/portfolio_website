import { Printer } from "lucide-react";
import { CONTACT_EMAIL } from "../../data/contact";
import { AWARDS, CERTIFICATIONS, COURSES, EDUCATION, EXPERIENCE, PROFILE, RESUME_PROJECTS, SKILLS } from "../../data/profile";
import { findProject } from "../../data/projects";

export function ResumeSection() {
  return (
    <>
      <div className="resume-bar">
        <p>Choose “Save as PDF” in the print window to keep a copy.</p>
        <button className="send-button" onClick={() => window.print()}><Printer size={17} /> Print or save as PDF</button>
      </div>
      <article className="sheet">
        <header>
          <h3>{PROFILE.name}</h3>
          <p>
            <a href={"mailto:" + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>
            <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">github.com/ysujith728</a>
          </p>
        </header>
        <section><h4>Objective</h4><p>{PROFILE.objective}</p></section>
        <section><h4>Education</h4>
          {EDUCATION.map(item => <div className="entry" key={item.place}>
            <div><strong>{item.place}</strong><span>{item.when}</span></div>
            <div><span>{item.course}</span><strong>{item.score}</strong></div>
          </div>)}
        </section>
        <section><h4>Technical skills</h4>
          <dl>{SKILLS.map(group => <div key={group.title}><dt>{group.title}</dt><dd>{group.skills.join(", ")}</dd></div>)}</dl>
        </section>
        <section><h4>Experience</h4>
          {EXPERIENCE.map(item => <div className="entry" key={item.role}>
            <div><strong>{item.role}</strong><span>{item.when}</span></div>
            <ul>{item.points.map(point => <li key={point}>{point}</li>)}</ul>
          </div>)}
        </section>
        <section><h4>Projects</h4>
          {RESUME_PROJECTS.map(({ id, points }) => {
            const project = findProject(id)!;
            return <div className="entry" key={id}>
              <div><strong>{project.title}</strong>{project.repo && <a href={project.repo} target="_blank" rel="noopener noreferrer">GitHub</a>}</div>
              <div><em>{project.stack.join(", ")}</em></div>
              <ul>{points.map(point => <li key={point}>{point}</li>)}</ul>
            </div>;
          })}
        </section>
        <section><h4>Certifications</h4>
          {CERTIFICATIONS.map(item => <div className="entry" key={item.name}><div><span>{item.name}, {item.issuer}</span><span>{item.when}</span></div></div>)}
        </section>
        <section><h4>Courses</h4>
          {COURSES.map(item => <div className="entry" key={item.name}><div><span>{item.name}, {item.issuer}</span><span>{item.when}</span></div></div>)}
        </section>
        <section><h4>Awards</h4>{AWARDS.map(item => <p key={item.name}>{item.name}, {item.when}</p>)}</section>
        <section><h4>Languages</h4><p>{PROFILE.languages.join(", ")}</p></section>
      </article>
    </>
  );
}
