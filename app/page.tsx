"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { ContactSection, useContactDraft } from "./components/Sections/ContactSection";
import { ArrivalControls, BalanceControls, GateControls, RadioControls } from "./components/Track/controls";
import { Driver } from "./components/Track/Driver";
import { Stage } from "./components/Track/Stage";
import { AWARDS, CERTIFICATIONS, COURSES, EDUCATION, EXPERIENCE, PROFILE, SKILLS } from "./data/profile";
import { PROJECTS, findProject } from "./data/projects";
import type { Project } from "./types/portfolio";
import { signals } from "./world/signals";
import type { Report, World } from "./world/world";

const STOPS = ["orbit-edge-x", "nyc-taxi-insight-agent", "sciverify", "globeradio"];
const TITLES: Record<string, string> = { ...Object.fromEntries(STOPS.map(id => [id, findProject(id)!.title])), more: "more projects", about: "about me", contact: "contact" };

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (update: () => void) => { const media = matchMedia(query); media.addEventListener("change", update); return () => media.removeEventListener("change", update); };

function External({ href, children, className = "link" }: { href: string; children: ReactNode; className?: string }) {
  return <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children} <ArrowUpRight size={17} aria-hidden="true" /></a>;
}

function Specs({ project }: { project: Project }) {
  return (
    <>
      <p className="tech">{project.stack.join(", ")}</p>
      <ul>{project.points.map(item => <li key={item}>{item}</li>)}</ul>
      <h3>Concepts used</h3>
      <ul className="concepts">{project.concepts.map(item => <li key={item}>{item}</li>)}</ul>
    </>
  );
}

function Details({ project }: { project: Project }) {
  return (
    <>
      {project.how && <><h3>Design decisions</h3>
        <ul>{project.how.map(({ text, file }) => <li key={text}>{text} {file && <a href={`${project.repo}/blob/main/${file}`} target="_blank" rel="noopener noreferrer">See {file.split("/").at(-1)}</a>}</li>)}</ul></>}
      {project.results && <><h3>Measured</h3>
        <ul>{project.results.map(item => <li key={item.label}><strong>{item.value}</strong> {item.label}. {item.note}.</li>)}</ul></>}
      <h3>Limits</h3><p>{project.limits}</p>
    </>
  );
}

function ProjectSheet({ id, children }: { id: string; children: ReactNode }) {
  const project = findProject(id)!;
  return (
    <section className="sheet-card" id={id} data-stop={id} aria-labelledby={id + "-title"}>
      <h2 id={id + "-title"} tabIndex={-1}>{project.title}</h2>
      <p className="lead">{project.summary}</p>
      <p className="meta">{project.team}, {project.when}. {project.status}.</p>
      {children}
      <h3>About the project</h3>
      <Specs project={project} />
      <div className="row">
        {project.repo && <External className="button" href={project.repo}>View code</External>}
        {project.live && <External href={project.live.url}>{project.live.label}</External>}
      </div>
      <details><summary>Read the case study</summary>
        {project.image && <Image {...project.image} alt={project.image.alt} sizes="(max-width: 860px) 92vw, 540px" />}
        <Details project={project} />
      </details>
    </section>
  );
}

export default function Home() {
  const systemReduced = useSyncExternalStore(subscribe, () => matchMedia(query).matches, () => false);
  const [override, setOverride] = useState<boolean>();
  const reduced = override ?? systemReduced;
  const [driving, setDriving] = useState(false);
  const [near, setNear] = useState<string>();
  const [onLine, setOnLine] = useState(true);
  const world = useRef<World | null>(null);
  const contact = useContactDraft();
  const wrote = Boolean(contact.draft.message.trim());

  useEffect(() => { signals.mail = wrote; }, [wrote]);
  useEffect(() => { world.current?.reduce(reduced); }, [reduced]);
  useEffect(() => {
    world.current?.drive(driving);
    document.documentElement.toggleAttribute("data-driving", driving);
    // Lets the stage uncover itself on phones.
    dispatchEvent(new Event("scroll"));
  }, [driving]);
  // With motion off nothing is redrawn on its own, so redraw after a control changes.
  useEffect(() => {
    if (!reduced) return;
    const redraw = () => { setTimeout(() => world.current?.refresh(), 60); };
    addEventListener("click", redraw);
    addEventListener("input", redraw);
    return () => { removeEventListener("click", redraw); removeEventListener("input", redraw); };
  }, [reduced]);

  const report = useCallback((info: Report) => { setNear(info.near); setOnLine(info.move === "forward"); }, []);
  const open = useCallback((id: string) => {
    setDriving(false);
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" });
      document.getElementById(id + "-title")?.focus({ preventScroll: true });
    });
  }, []);

  const rest = PROJECTS.filter(project => !STOPS.includes(project.id));
  return (
    <>
      <a className="skip" href="#orbit-edge-x">Skip to projects</a>
      <Stage reduced={reduced} driving={driving} world={world} onReport={report} />
      <header className="bar">
        <a href="#top" className="who" aria-label={PROFILE.name}><span>Y Sri Sai </span>Sujith</a>
        <nav aria-label="Main"><a href="#orbit-edge-x">Projects</a><a href="#about">About</a><Link href="/resume">Résumé</Link><a href="#contact">Contact</a></nav>
        <button onClick={() => setOverride(!reduced)} aria-label={reduced ? "Turn motion on" : "Turn motion off"} title={reduced ? "Turn motion on" : "Turn motion off"}>{reduced ? <Play size={18} /> : <Pause size={18} />}</button>
      </header>

      <main id="top" inert={driving}>
        <section className="hero">
          <div className="hero-copy">
            <h1>I’m Sujith. I build backends and AI software.</h1>
            <div>
              <p>Computer science student at Amrita Vishwa Vidyapeetham. My team once built a robot that follows a line. Follow it to see my work.</p>
              <div className="row">
                <a className="button" href="#orbit-edge-x">See my projects</a>
                <button className="button plain" onClick={() => setDriving(true)}>Drive the robot</button>
              </div>
            </div>
          </div>
        </section>

        <ProjectSheet id="orbit-edge-x"><ArrivalControls reduced={reduced} /></ProjectSheet>
        <ProjectSheet id="nyc-taxi-insight-agent"><GateControls /></ProjectSheet>
        <ProjectSheet id="sciverify"><BalanceControls /></ProjectSheet>
        <ProjectSheet id="globeradio"><RadioControls /></ProjectSheet>

        <section className="sheet-card" id="more" data-stop="more" aria-labelledby="more-title">
          <h2 id="more-title" tabIndex={-1}>More projects</h2>
          <p className="lead">Course work, experiments and team builds. Open one to see what it does and where it stops.</p>
          <div className="stack">
            {rest.map(project => (
              <details key={project.id} name="more">
                <summary><strong>{project.title}</strong><span>{project.summary}</span></summary>
                {project.image && <Image {...project.image} alt={project.image.alt} sizes="(max-width: 860px) 92vw, 540px" />}
                <p className="meta">{project.team}, {project.when}. {project.status}.</p>
                <Specs project={project} />
                <Details project={project} />
                {project.repo && <External href={project.repo}>View code</External>}
              </details>
            ))}
          </div>
        </section>

        <section className="sheet-card" id="about" data-stop="about" aria-labelledby="about-title">
          <h2 id="about-title" tabIndex={-1}>About me</h2>
          <p className="lead">I like software that is honest about what it doesn’t know: a camera that was offline, a source that never answered, a result nobody has tested yet.</p>
          <h3>Education</h3>
          <dl className="ledger">{EDUCATION.map(item => <div key={item.place}><dt>{item.place}<small>{item.course}</small></dt><dd>{item.score}<small>{item.when}</small></dd></div>)}</dl>
          {EXPERIENCE.map(item => <div key={item.role}><h3>{item.role}</h3><p className="meta">{item.when}</p><ul>{item.points.map(point => <li key={point}>{point}</li>)}</ul></div>)}
          <h3>Awards and certificates</h3>
          <dl className="ledger">
            {AWARDS.map(item => <div key={item.name}><dt>{item.name}</dt><dd><small>{item.when}</small></dd></div>)}
            {[...CERTIFICATIONS, ...COURSES].map(item => <div key={item.name}><dt>{item.name}<small>{item.issuer}</small></dt><dd><small>{item.when}</small></dd></div>)}
          </dl>
          <h3>Skills</h3>
          <dl className="skills">{SKILLS.map(group => <div key={group.title}><dt>{group.title}</dt><dd>{group.skills.join(", ")}</dd></div>)}</dl>
          <div className="row"><Link className="button" href="/resume">Open my résumé</Link><External href={PROFILE.linkedin}>LinkedIn</External></div>
        </section>

        <section className="sheet-card" id="contact" data-stop="contact" aria-label="Contact" tabIndex={-1}>
          <ContactSection {...contact} />
        </section>
      </main>

      {driving && <Driver world={world} near={near ? { id: near, title: TITLES[near] } : undefined} onLine={onLine} onOpen={open} onExit={() => setDriving(false)} />}
    </>
  );
}
