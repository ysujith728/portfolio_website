import type { ComponentType } from "react";
import { User, FolderGit2, Cpu, GraduationCap, Award, FileText, Mail, Bot, ChevronRight } from "lucide-react";
import { GithubIcon } from "../Icons/GithubIcon";
import type { NavDestination } from "../../types/agent";

const icons: Record<string, ComponentType<{ className?: string }>> = {
  User, FolderGit2, Cpu, GraduationCap, Award, FileText,
  Radio: Mail, Github: GithubIcon, Bot,
};

export function ModuleIcon({ destination }: { destination: NavDestination }) {
  const Icon = icons[destination.iconName] ?? FolderGit2;
  return <Icon className="module-icon" />;
}

export interface NodeActions {
  onHover: (dest: NavDestination, rect: DOMRect) => void;
  onLeave: () => void;
  onSelect: (dest: NavDestination, rect: DOMRect) => void;
}

export function NavNode({ destination, locked, onHover, onLeave, onSelect }: NodeActions & {
  destination: NavDestination; locked: boolean;
}) {
  return (
    <button className="nav-node" data-id={destination.id} data-locked={locked}
      aria-haspopup="dialog"
      onPointerEnter={event => { if (event.pointerType !== "touch") onHover(destination, event.currentTarget.getBoundingClientRect()); }}
      onPointerLeave={onLeave}
      onFocus={event => { if (event.currentTarget.matches(":focus-visible")) onHover(destination, event.currentTarget.getBoundingClientRect()); }}
      onBlur={onLeave}
      onClick={event => onSelect(destination, event.currentTarget.getBoundingClientRect())}>
      <svg className="leader" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 3H52L84 35H96" /><circle cx="96" cy="35" r="3" />
      </svg>
      <span className="node-face">
        <ModuleIcon destination={destination} />
        {destination.label}
        <ChevronRight size={17} />
      </span>
    </button>
  );
}
