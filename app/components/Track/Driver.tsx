"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import type { World } from "../../world/world";

const KEYS: Record<string, string> = { ArrowUp: "up", w: "up", ArrowDown: "down", s: "down", ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right" };
const PADS = [["left", ArrowLeft, "Turn left"], ["right", ArrowRight, "Turn right"], ["down", ArrowDown, "Reverse"], ["up", ArrowUp, "Forward"]] as const;

export function Driver({ world, near, onLine, onOpen, onExit }: {
  world: RefObject<World | null>; near?: { id: string; title: string }; onLine: boolean; onOpen: (id: string) => void; onExit: () => void;
}) {
  const held = useRef(new Set<string>());
  const panel = useRef<HTMLDivElement>(null);
  const latest = useRef({ near, onOpen, onExit });
  const [moved, setMoved] = useState(false);
  useEffect(() => { latest.current = { near, onOpen, onExit }; }, [near, onOpen, onExit]);

  function press(direction: string, down: boolean) {
    if (down) { held.current.add(direction); setMoved(true); } else held.current.delete(direction);
    const on = (name: string) => Number(held.current.has(name));
    world.current?.steer({ gas: on("up") - on("down"), turn: on("right") - on("left") });
  }
  const pressRef = useRef(press);
  useEffect(() => { pressRef.current = press; });

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === "Escape" && event.type === "keydown") return latest.current.onExit();
      if (event.key === "Enter" && event.type === "keydown" && latest.current.near && !(event.target instanceof HTMLButtonElement)) {
        // Focus returns to the Drive button, and this key press must not click it.
        event.preventDefault();
        return latest.current.onOpen(latest.current.near.id);
      }
      const direction = KEYS[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (!direction) return;
      event.preventDefault();
      pressRef.current(direction, event.type === "keydown");
    };
    const release = () => { held.current.clear(); world.current?.steer({ gas: 0, turn: 0 }); };
    addEventListener("keydown", key);
    addEventListener("keyup", key);
    addEventListener("blur", release);
    return () => {
      removeEventListener("keydown", key);
      removeEventListener("keyup", key);
      removeEventListener("blur", release);
      release();
      before?.focus({ preventScroll: true });
    };
  }, [world]);

  return (
    <div className="driver" ref={panel} tabIndex={-1} role="region" aria-label="Drive the robot">
      <div className="driver-top">
        <p>{!moved ? <><span className="for-keys">Drive with the arrow keys or WASD. </span><span className="for-touch">Hold the arrows to drive. </span>Bump into anything you like.</> : onLine ? "Both sensors see the line." : "Off the line. Explore, or find your way back."}</p>
        <button className="button" onClick={onExit}>Back to the line</button>
      </div>
      {near && <button className="button near" onClick={() => onOpen(near.id)}>Open {near.title}<kbd className="for-keys">Enter</kbd></button>}
      <div className="pads">
        {PADS.map(([direction, Icon, label]) => (
          <button key={direction} aria-label={label} data-pad={direction}
            onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); press(direction, true); }}
            onLostPointerCapture={() => press(direction, false)} onContextMenu={event => event.preventDefault()}><Icon size={26} /></button>
        ))}
      </div>
    </div>
  );
}
