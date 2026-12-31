"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { LENGTH, LINE, NAME_END, STATIONS, STEP, CROSSBAR, DOTS } from "../../world/path";
import type { Report, World } from "../../world/world";

const ease = (value: number, from: number, to: number) => { const k = Math.max(0, Math.min(1, (value - from) / (to - from))); return k * k * (3 - 2 * k); };
const stops = Object.fromEntries(STATIONS.map(s => [s.id, s.along]));

/** Shown when the browser cannot draw in 3D. */
function FlatName() {
  const path = (points: { x: number; z: number }[]) => "M" + points.map(p => p.x.toFixed(3) + " " + p.z.toFixed(3)).join("L");
  return (
    <svg className="flat" viewBox="-18 -9 36 18" aria-hidden="true" fill="none" stroke="#17181c" strokeWidth=".62" strokeLinecap="round" strokeLinejoin="round">
      <path d={path(LINE.slice(0, NAME_END / STEP))} /><path d={path(CROSSBAR)} />
      {DOTS.map(p => <circle key={p.x} cx={p.x} cy={p.z} r=".2" fill="#17181c" />)}
    </svg>
  );
}

export function Stage({ reduced, driving, world, onReport }: {
  reduced: boolean; driving: boolean; world: RefObject<World | null>; onReport: (info: Report) => void;
}) {
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const live = useRef({ driving, onReport, reduced });
  useEffect(() => { live.current = { driving, onReport, reduced }; }, [driving, onReport, reduced]);

  useEffect(() => {
    const root = document.documentElement;
    let gone = false, cleanup = () => {};
    // Three.js loads after the text, so the page is readable straight away.
    import("../../world/world").then(({ createWorld }) => {
      if (gone || !canvas.current) return;
      let made: World;
      try {
        made = createWorld(canvas.current, { reduced: live.current.reduced, report: info => { root.style.setProperty("--ground", info.ground); live.current.onReport(info); } });
      } catch { setFailed(true); return; }
      world.current = made;

      let keys: [number, number][] = [];
      const scroll = () => {
        const y = scrollY;
        const small = innerWidth <= 860;
        if (wrap.current) wrap.current.style.clipPath = small && !live.current.driving ? `inset(0 0 ${ease(y, innerHeight * .12, innerHeight * .62) * 55}% 0)` : "";
        let i = 0;
        while (i < keys.length - 2 && y > keys[i + 1][0]) i++;
        const [a, b] = [keys[i], keys[i + 1]];
        made.aim(a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (y - a[0]) / Math.max(1, b[0] - a[0]))));
      };
      const measure = () => {
        const w = innerWidth, h = innerHeight, small = w <= 860, y = scrollY;
        const hero = document.querySelector(".hero-copy"), sheets = [...document.querySelectorAll<HTMLElement>("[data-stop]")];
        // The page may already be gone when a late resize arrives.
        if (!hero || !sheets.length) return;
        const copy = hero.getBoundingClientRect().top + y;
        const edge = sheets[0].getBoundingClientRect().right;
        const eye = h * (small ? .72 : .5);
        keys = [[0, NAME_END], [h * .22, NAME_END]];
        for (const sheet of sheets) {
          const rect = sheet.getBoundingClientRect(), stop = sheet.dataset.stop!;
          const at = stops[stop];
          keys.push([Math.max(keys[keys.length - 1][0] + 1, rect.top + y - eye), at - 3.5], [Math.max(0, rect.bottom + y - eye), at + 3.5]);
        }
        const end = root.scrollHeight - h;
        keys = keys.filter(([k]) => k < end - 1);
        keys.push([end, LENGTH - 1]);
        made.resize(w, h, {
          hero: { left: 0, right: w, top: 66, bottom: Math.max(200, copy) },
          station: small ? { left: 0, right: w, top: 58, bottom: h * .45 } : { left: edge, right: w, top: 60, bottom: h },
          whole: { left: 0, right: w, top: 60, bottom: small ? h * .72 : h - 60 },
        });
        scroll();
      };
      const point = (event: PointerEvent) => { if (event.pointerType === "mouse") made.look(event.clientX / innerWidth * 2 - 1, event.clientY / innerHeight * 2 - 1); };
      const observer = new ResizeObserver(measure);
      observer.observe(document.querySelector("main")!);
      addEventListener("resize", measure);
      addEventListener("scroll", scroll, { passive: true });
      addEventListener("pointermove", point);
      const lost = () => setFailed(true);
      canvas.current.addEventListener("webglcontextlost", lost);
      const target = canvas.current;
      measure();
      made.start();
      root.dataset.world = "ready";
      cleanup = () => {
        observer.disconnect();
        removeEventListener("resize", measure);
        removeEventListener("scroll", scroll);
        removeEventListener("pointermove", point);
        target.removeEventListener("webglcontextlost", lost);
        delete root.dataset.world;
        root.style.removeProperty("--ground");
        world.current = null;
        made.dispose();
      };
    }).catch(() => setFailed(true));
    return () => { gone = true; cleanup(); };
  }, [world]);

  return (
    <div className="stage" ref={wrap}>
      {failed ? <FlatName /> : <canvas ref={canvas} role="img" aria-label="A line-following robot writes the name Sujith in black tape, then follows the line past a model of each project" />}
    </div>
  );
}
