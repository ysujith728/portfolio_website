"use client";

import { useEffect, useRef, useState } from "react";
import { startWatch, stepWatch, type ArrivalStatus } from "../../lib/arrival";
import { checkSql } from "../../lib/sqlGate";
import { CITIES, send as signal, signals } from "../../world/signals";

type Tone = "calm" | "good" | "warn" | "bad";
function Verdict({ tone, title, children }: { tone: Tone; title: string; children: React.ReactNode }) {
  return <p className="verdict" role="status" data-tone={tone}><strong>{title}</strong> {children}</p>;
}

const PEOPLE = [{ label: "Arrives on time", at: 4 }, { label: "Arrives late", at: 7.5 }, { label: "Never arrives", at: null }];
const ARRIVAL: Record<ArrivalStatus, [Tone, string, string]> = {
  waiting: ["calm", "Waiting.", "No camera can see the stairs."],
  arrived: ["good", "Arrived.", "The upper camera saw them in time."],
  missing: ["bad", "Someone did not arrive.", "The upper camera was on and saw nobody. Check the stairs."],
  late: ["warn", "Arrived late.", "The alert went out, then they appeared."],
  unverifiable: ["warn", "Cannot tell.", "The upper camera was off for a while, so the system won’t claim that anyone is missing."],
};

export function ArrivalControls({ reduced }: { reduced: boolean }) {
  const [person, setPerson] = useState(2);
  const [camera, setCamera] = useState(true);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<ArrivalStatus>();
  useEffect(() => { signals.arrival.camera = camera; }, [camera]);

  useEffect(() => {
    if (!running) return;
    const at = PEOPLE[person].at;
    let frame = 0, last = performance.now(), time = 0, watch = startWatch(6);
    const step = (dt: number) => {
      time += dt;
      watch = stepWatch(watch, time, signals.arrival.camera, at !== null && time >= at);
      signals.arrival.walker = at === null ? Math.min(.52, time / 7.5) : Math.min(1, time / at);
      signals.arrival.alarm = watch.status === "missing";
    };
    const tick = (now: number) => {
      if (reduced) while (time < 9) step(.1); else step(Math.min(.1, (now - last) / 1000));
      last = now;
      setStatus(watch.status);
      if (time >= 9 || !["waiting", "missing"].includes(watch.status)) setRunning(false);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, person, reduced]);

  const [tone, title, text] = status ? ARRIVAL[status] : ["calm", "Try it.", "Send someone up the stairs, then switch the upper camera off while they climb."] as const;
  return (
    <div className="play">
      <div className="chips" role="group" aria-label="What the person does">
        {PEOPLE.map((item, i) => <button key={item.label} aria-pressed={i === person} disabled={running} onClick={() => setPerson(i)}>{item.label}</button>)}
      </div>
      <div className="row">
        <button className="button" disabled={running} onClick={() => { signals.arrival.alarm = false; setRunning(true); }}>Send someone up</button>
        <label className="switch"><input type="checkbox" role="switch" checked={camera} onChange={event => setCamera(event.target.checked)} /> Upper camera {camera ? "on" : "off"}</label>
      </div>
      <Verdict tone={tone} title={title}>{text}</Verdict>
    </div>
  );
}

const QUERIES = [
  { label: "Average fare", sql: "SELECT AVG(fare_amount) FROM trips" },
  { label: "Delete the data", sql: "DROP VIEW trips" },
  { label: "Hide a second command", sql: "SELECT 1; DROP VIEW trips" },
];

export function GateControls() {
  const [sql, setSql] = useState(QUERIES[0].sql);
  const [sent, setSent] = useState<string>();
  const result = sent === undefined ? undefined : checkSql(sent);
  function send(text: string) {
    setSql(text);
    setSent(text);
    signal("gate", { runs: signals.gate.runs + 1, allowed: checkSql(text).allowed });
  }
  return (
    <form className="play" onSubmit={event => { event.preventDefault(); send(sql); }}>
      <div className="chips">{QUERIES.map(item => <button type="button" key={item.label} aria-pressed={sent === item.sql} onClick={() => send(item.sql)}>{item.label}</button>)}</div>
      <div className="row">
        <input aria-label="SQL query" spellCheck={false} maxLength={200} value={sql} onChange={event => setSql(event.target.value)} />
        <button className="button">Send query</button>
      </div>
      {!result ? <Verdict tone="calm" title="Try it.">Each query drives up to the barrier. The project’s own rule decides whether it opens.</Verdict>
        : !result.allowed ? <Verdict tone="bad" title="Stopped.">Only queries that start with SELECT or WITH get through.</Verdict>
        : result.gap ? <Verdict tone="warn" title="Let through, but it shouldn’t be.">The guard reads only the first word. A read-only connection would close this gap.</Verdict>
        : <Verdict tone="good" title="Let through.">It starts with a read command.</Verdict>}
    </form>
  );
}

export function BalanceControls() {
  const [weights, setWeights] = useState({ supports: 1, contradicts: 1 });
  useEffect(() => { signals.scale = weights; }, [weights]);
  const gap = weights.supports - weights.contradicts;
  const change = (side: keyof typeof weights, by: number) => setWeights(now => ({ ...now, [side]: Math.max(0, Math.min(5, now[side] + by)) }));
  return (
    <div className="play">
      {([["supports", "Supports the claim"], ["contradicts", "Contradicts it"]] as const).map(([side, label]) => (
        <div className="counter" key={side}>
          <i data-side={side} /> <span>{label}</span>
          <button aria-label={"Remove a source: " + label} disabled={!weights[side]} onClick={() => change(side, -1)}>−</button>
          <b>{weights[side]}</b>
          <button aria-label={"Add a source: " + label} disabled={weights[side] === 5} onClick={() => change(side, 1)}>+</button>
        </div>
      ))}
      <Verdict tone={gap > 0 ? "good" : gap < 0 ? "bad" : "warn"} title={gap > 0 ? "Supported." : gap < 0 ? "Contradicted." : "Not enough to say."}>
        This balance is a simple picture of the idea. The project compares the text itself.
      </Verdict>
    </div>
  );
}

export function RadioControls() {
  const [city, setCity] = useState<number>();
  const [seconds, setSeconds] = useState(0);
  const [log, setLog] = useState<{ city: number; seconds: number }[]>([]);
  const started = useRef(0);
  useEffect(() => {
    if (city === undefined) return;
    const timer = setInterval(() => setSeconds((performance.now() - started.current) / 1000), 100);
    return () => clearInterval(timer);
  }, [city]);
  useEffect(() => () => { signals.radio.on = false; }, []);

  // Changing station closes the current session first, as it does in the project.
  function tune(now: number, next?: number) {
    if (city !== undefined) {
      const heard = (now - started.current) / 1000;
      setLog(items => [...items, { city, seconds: heard }].slice(-4));
    }
    started.current = now;
    setSeconds(0);
    setCity(next);
    signal("radio", { on: next !== undefined, city: next ?? signals.radio.city });
  }
  const total = log.reduce((sum, item) => sum + item.seconds, city === undefined ? 0 : seconds);
  return (
    <div className="play">
      <div className="chips">{CITIES.map((item, i) => <button key={item.name} aria-pressed={i === city} onClick={event => { if (i !== city) tune(event.timeStamp, i); }}>{item.name}</button>)}
        <button disabled={city === undefined} onClick={event => tune(event.timeStamp)}>Stop</button></div>
      <p className="verdict" data-tone="calm"><strong>{city === undefined ? "Pick a city." : `Listening to ${CITIES[city].name}, ${seconds.toFixed(1)} s.`}</strong> {log.length ? `Last sessions: ${log.map(item => `${CITIES[item.city].name} ${item.seconds.toFixed(1)} s`).join(", ")}. Total ${total.toFixed(1)} s.` : "Each station change closes one session and opens another. This demo is silent."}</p>
    </div>
  );
}
