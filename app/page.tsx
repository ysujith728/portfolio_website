"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { ArrowUpRight, MoveHorizontal } from "lucide-react";
import { NAVIGATION_DESTINATIONS, destination } from "./data/navigation";
import { PROFILE } from "./data/profile";
import type { NavDestination, AgentState, DestinationId } from "./types/agent";
import { soundEngine } from "./lib/sound";
import { AgentFallback } from "./components/Agent/AgentFallback";
import { ToolProjectile } from "./components/ToolTrajectory/ToolProjectile";
import { CommandNavRing } from "./components/Navigation/CommandNavRing";
import { HeaderHUD } from "./components/HUD/HeaderHUD";
import { SectionModal } from "./components/Sections/SectionModal";
import { Orbit } from "./components/Agent/Orbit";
import { GithubIcon } from "./components/Icons/GithubIcon";
// Individual Section Components
import { AboutSection } from "./components/Sections/AboutSection";
import { ProjectsSection } from "./components/Sections/ProjectsSection";
import { SkillsSection } from "./components/Sections/SkillsSection";
import { ExperienceSection } from "./components/Sections/ExperienceSection";
import { CertificatesSection } from "./components/Sections/CertificatesSection";
import { GitHubSection } from "./components/Sections/GitHubSection";
import { ResumeSection } from "./components/Sections/ResumeSection";
import { ContactSection, useContactDraft } from "./components/Sections/ContactSection";
import { AIAssistantSection } from "./components/Sections/AIAssistantSection";
import { CommandPalette } from "./components/HUD/CommandPalette";

const Robot = dynamic(() => import("./components/Agent/AgentCanvas").then(module => module.AgentCanvas), {
  ssr: false,
  loading: () => <AgentFallback />,
});

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(update: () => void) {
  const media = matchMedia(motionQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

type Point = { x: number; y: number };
type Target = { dest: NavDestination; point: Point };
const targetAt = (dest: NavDestination, rect: DOMRect): Target => ({
  dest, point: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
});

export default function Home() {
  const systemReduced = useSyncExternalStore(subscribeMotion, () => matchMedia(motionQuery).matches, () => false);
  const [motionOverride, setMotionOverride] = useState<boolean>();
  const reduced = motionOverride ?? systemReduced;
  const [muted, setMuted] = useState(false);
  const [menu, setMenu] = useState(false);
  const [section, setSection] = useState<NavDestination>();
  const [projectId, setProjectId] = useState<string>();
  const contact = useContactDraft();
  const [hover, setHover] = useState<Target>();
  const [launch, setLaunch] = useState<Target>();
  const [origin, setOrigin] = useState<Point>();
  const hand = useRef<Point | null>(null);
  const reportHand = useCallback((point: Point) => { hand.current = point; }, []);
  const target = launch ?? hover;
  const state: AgentState = launch ? (origin ? "TOOL_TRAVEL" : "AIM") : hover ? "TARGET_LOCK" : "IDLE";

  const open = useCallback((dest: NavDestination, id?: string) => {
    setLaunch(undefined);
    setOrigin(undefined);
    setHover(undefined);
    setMenu(false);
    setProjectId(id);
    setSection(dest);
  }, []);

  const openId = useCallback((id: DestinationId, project?: string) => open(destination(id), project), [open]);

  function openMenu() {
    setHover(undefined);
    setLaunch(undefined);
    setOrigin(undefined);
    setMenu(true);
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (section || menu || event.defaultPrevented) return;
      if ((event.key === "/" && !event.ctrlKey && !event.metaKey) ||
          ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k")) {
        event.preventDefault();
        openMenu();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [section, menu]);

  // React only needs a hand coordinate at launch, never on every animation frame.
  useEffect(() => {
    if (!launch) return;
    const aim = window.setTimeout(() => {
      setOrigin(hand.current ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 });
    }, 155);
    // A suspended or failed canvas must never block navigation.
    const timeout = window.setTimeout(() => open(launch.dest), 850);
    return () => { clearTimeout(aim); clearTimeout(timeout); };
  }, [launch, open]);

  const impact = useCallback(() => {
    if (launch) open(launch.dest);
  }, [launch, open]);

  return (
    <main className="console" data-reduced={reduced}>
      <HeaderHUD reducedMotion={reduced} soundMuted={muted}
        onToggleSound={() => setMuted(soundEngine.toggleMute())}
        onToggleReducedMotion={() => setMotionOverride(!reduced)}
        onOpenCommandPalette={openMenu} />
      <div className="console-title">
        <h1>Y Sujith<span>.</span></h1>
        <p>{PROFILE.headline}</p>
      </div>
      <CommandNavRing locked={launch?.dest.id}
        onHover={(dest, rect) => {
          if (launch) return;
          setHover(targetAt(dest, rect));
          soundEngine.playHover();
        }}
        onLeave={() => setHover(undefined)}
        onSelect={(dest, rect) => {
          if (launch) return;
          if (reduced || !hand.current) return open(dest);
          soundEngine.playLock();
          setLaunch(targetAt(dest, rect));
        }}>
        <div className="robot-stage">
          <Orbit />
          <div className="agent-model">
            <Robot state={state} activeTool={target?.dest.tool ?? null} targetCoords={target?.point ?? null}
              onHandScreenPosition={reportHand} reducedMotion={reduced} paused={menu || Boolean(section)} />
          </div>
        </div>
      </CommandNavRing>
      <footer className="console-foot">
        <button onClick={() => openId("projects", "orbit-edge-x")}>Start with Orbit-Edge X</button>
        <span className="drag-hint">{target ? "Aegis is aiming at " + target.dest.label : reduced ? "Motion is reduced" : <><MoveHorizontal size={18} /> Drag Aegis to turn, tap to wave</>}</span>
        <a href="https://github.com/ysujith728" target="_blank" rel="noopener noreferrer">
          <GithubIcon /> GitHub <ArrowUpRight size={15} />
        </a>
      </footer>
      {origin && launch && <ToolProjectile startPos={origin} targetPos={launch.point}
        tool={launch.dest.tool} reducedMotion={reduced} onImpact={impact} />}
      {menu && <SectionModal compact title="All modules" onClose={() => setMenu(false)}>
        <CommandPalette onSelect={open} onQuickDispatch={() => open(NAVIGATION_DESTINATIONS[Math.floor(Math.random() * NAVIGATION_DESTINATIONS.length)])} />
      </SectionModal>}
      {section && (
        <SectionModal key={section.id} wide={section.id === "projects"} title={section.label} onClose={() => setSection(undefined)}>
          {section.id === "about" && <AboutSection onOpen={openId} />}
          {section.id === "projects" && <ProjectsSection key={projectId} projectId={projectId} reducedMotion={reduced} />}
          {section.id === "skills" && <SkillsSection onProject={id => openId("projects", id)} />}
          {section.id === "experience" && <ExperienceSection />}
          {section.id === "certifications" && <CertificatesSection />}
          {section.id === "github" && <GitHubSection />}
          {section.id === "resume" && <ResumeSection />}
          {section.id === "contact" && <ContactSection {...contact} />}
          {section.id === "assistant" && <AIAssistantSection onOpen={openId} />}
        </SectionModal>
      )}
    </main>
  );
}
