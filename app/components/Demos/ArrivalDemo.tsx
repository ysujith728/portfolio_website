"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Play } from "lucide-react";
import { startWatch, stepWatch, type ArrivalStatus } from "../../lib/arrival";

const DEADLINE = 6, END = 9;
const PEOPLE = [
  { label: "Arrives on time", at: 4 },
  { label: "Arrives late", at: 7.5 },
  { label: "Never arrives", at: null },
];
const MESSAGES: Record<ArrivalStatus, { title: string; text: string; tone: string }> = {
  waiting: { title: "Waiting for an arrival", text: "The stairs have no camera. The system can only wait for the next one.", tone: "calm" },
  arrived: { title: "Arrived", text: "The person reached the first floor in time. No alert is needed.", tone: "good" },
  missing: { title: "Someone did not arrive", text: "The first-floor camera was on the whole time and saw nobody. Check the stairs.", tone: "bad" },
  late: { title: "Arrived late", text: "The alert was raised, then the person appeared.", tone: "warn" },
  unverifiable: { title: "Cannot tell", text: "The first-floor camera was off for part of the wait, so the system does not claim that anyone is missing.", tone: "warn" },
};
const fresh = () => ({ time: 0, watch: startWatch(DEADLINE) });

export function ArrivalDemo({ reducedMotion }: { reducedMotion: boolean }) {
  const [person, setPerson] = useState(0);
  const [cameraOn, setCameraOn] = useState(true);
  const [running, setRunning] = useState(false);
  const [started, setStarted] = useState(false);
  const [sim, setSim] = useState(fresh);
  const camera = useRef(cameraOn);
  useEffect(() => { camera.current = cameraOn; }, [cameraOn]);
  const at = PEOPLE[person].at;

  useEffect(() => {
    if (!running) return;
    let frame = 0, last = performance.now(), state = fresh();
    const advance = (dt: number) => {
      const time = Math.min(END, state.time + dt);
      state = { time, watch: stepWatch(state.watch, time, camera.current, at !== null && time >= at) };
    };
    const tick = (now: number) => {
      if (reducedMotion) while (state.time < END) advance(.1);
      else advance(Math.min(.1, (now - last) / 1000));
      last = now;
      setSim(state);
      const settled = ["arrived", "late", "unverifiable"].includes(state.watch.status);
      if (settled || state.time >= END) setRunning(false);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, at, reducedMotion]);

  const message = started ? MESSAGES[sim.watch.status] : { title: "Ready", text: "Someone is about to leave the ground floor. Choose what happens, then start.", tone: "calm" };
  // Someone who never arrives stops partway up, out of every camera’s view.
  const progress = at === null ? Math.min(.55, sim.time / 7) : Math.min(1, sim.time / at);

  return (
    <section className="demo" aria-labelledby="arrival-title">
      <h4 id="arrival-title">Try the arrival check</h4>
      <p>This runs the project’s rules on a made-up person and two pretend cameras. Turn the first-floor camera off while they climb to see what changes.</p>
      <div className="choices" role="group" aria-label="What the person does">
        {PEOPLE.map((item, index) => <button key={item.label} disabled={running} aria-pressed={index === person} onClick={() => { setPerson(index); setStarted(false); setSim(fresh()); }}>{item.label}</button>)}
      </div>
      <div className="route" aria-hidden="true">
        <span className="stop"><Camera size={20} /> Ground floor</span>
        <span className="stairs" data-tone={message.tone}><i style={{ left: progress * 100 + "%" }} /><b>Stairs, no camera</b></span>
        <span className="stop" data-off={!cameraOn}>{cameraOn ? <Camera size={20} /> : <CameraOff size={20} />} First floor</span>
      </div>
      <p className="verdict" role="status" data-tone={message.tone}><span><strong>{message.title}</strong>{message.text}</span></p>
      <div className="actions">
        <button className="send-button" disabled={running} onClick={() => { setSim(fresh()); setStarted(true); setRunning(true); }}><Play size={16} /> {started && !running ? "Run again" : "Start"}</button>
        <label className="switch"><input type="checkbox" role="switch" checked={cameraOn} onChange={event => setCameraOn(event.target.checked)} /> First-floor camera {cameraOn ? "on" : "off"}</label>
        <span className="clock">{sim.time.toFixed(1)} s, expected by {DEADLINE} s</span>
      </div>
    </section>
  );
}
