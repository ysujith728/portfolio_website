import { Grid2X2, Pause, Play, Volume2, VolumeX } from "lucide-react";

interface HeaderProps {
  reducedMotion: boolean;
  soundMuted: boolean;
  onToggleReducedMotion: () => void;
  onToggleSound: () => void;
  onOpenCommandPalette: () => void;
}

export function HeaderHUD({ reducedMotion, soundMuted, onToggleReducedMotion, onToggleSound, onOpenCommandPalette }: HeaderProps) {
  const audio = soundMuted ? "Enable sound" : "Mute sound";
  const motion = reducedMotion ? "Enable motion" : "Reduce motion";
  return (
    <header className="console-head">
      <div className="console-brand">
        <svg viewBox="0 0 40 36" aria-hidden="true">
          <path fill="currentColor" d="M20 0 40 34H31L20 15 9 34H0Z" />
          <path fill="white" d="M20 22 27 34H13Z" />
        </svg>
        <span>Aegis</span>
      </div>
      <span className="affiliation">B.Tech CSE, Amrita Vishwa Vidyapeetham, 2024–2028</span>
      <div className="console-tools">
        <button className="console-control" onClick={onToggleSound} title={audio} aria-label={audio}>
          {soundMuted ? <VolumeX /> : <Volume2 />}
        </button>
        <button className="console-control" onClick={onToggleReducedMotion} title={motion} aria-label={motion}>
          {reducedMotion ? <Play /> : <Pause />}
        </button>
        <button className="menu-trigger" aria-haspopup="dialog" onClick={onOpenCommandPalette} title="All modules (Ctrl+K or /)">
          <Grid2X2 size={17} /> <span>All modules</span>
        </button>
      </div>
    </header>
  );
}
