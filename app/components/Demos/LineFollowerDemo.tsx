"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { HEIGHT, LINE_WIDTH, WIDTH, sensors, startRobot, stepRobot, trackPoints, type Move, type Robot } from "../../lib/lineFollower";

const TEXT: Record<Move, string> = {
  forward: "Both sensors see the line: go forward",
  left: "Only the left sensor sees the line: turn left",
  right: "Only the right sensor sees the line: turn right",
  stop: "Neither sensor sees the line: stop",
};

function draw(canvas: HTMLCanvasElement, robot: Robot) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const scale = canvas.width / WIDTH;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.fillStyle = "#dfe8ee";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.beginPath();
  trackPoints().forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
  ctx.closePath();
  ctx.lineJoin = "round";
  ctx.lineWidth = LINE_WIDTH;
  ctx.strokeStyle = "#0b131c";
  ctx.stroke();

  ctx.save();
  ctx.translate(robot.x, robot.y);
  ctx.rotate(robot.angle);
  ctx.fillStyle = "#24333f";
  ctx.fillRect(-9, -22, 18, 7);
  ctx.fillRect(-9, 15, 18, 7);
  ctx.fillStyle = "#e2bd84";
  ctx.strokeStyle = "#6f5227";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-20, -15, 42, 30, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#0b7f86";
  ctx.fillRect(-12, -8, 20, 16);
  ctx.restore();

  const at = sensors(robot);
  for (const [point, active] of [[at.left, robot.left], [at.right, robot.right]] as const) {
    ctx.beginPath();
    ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = active ? "#ff4b3e" : "#fff";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = active ? "#fff" : "#51626e";
    ctx.stroke();
  }
}

export function LineFollowerDemo({ reducedMotion }: { reducedMotion: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const robot = useRef(startRobot());
  const [running, setRunning] = useState(false);
  const [move, setMove] = useState<Move>("forward");
  const [stuck, setStuck] = useState(false);
  const [speed, setSpeed] = useState(90);
  const [delay, setDelay] = useState(40);

  useEffect(() => { if (canvas.current) draw(canvas.current, robot.current); }, []);

  useEffect(() => {
    if (!running) return;
    let frame = 0, last = performance.now();
    const tick = (now: number) => {
      let rest = Math.min(.1, (now - last) / 1000);
      last = now;
      for (; rest > 0; rest -= 1 / 120) robot.current = stepRobot(robot.current, Math.min(rest, 1 / 120), speed, delay / 1000);
      if (canvas.current) draw(canvas.current, robot.current);
      setMove(robot.current.move);
      setStuck(robot.current.turning > 1.5);
      if (robot.current.move === "stop") setRunning(false);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, speed, delay]);

  function reset() {
    robot.current = startRobot();
    setMove("forward");
    setStuck(false);
    if (canvas.current) draw(canvas.current, robot.current);
  }

  const lost = move === "stop";
  return (
    <section className="demo" aria-labelledby="line-title">
      <h4 id="line-title">Drive the line follower</h4>
      <p>This simulation follows the same four rules as the Arduino sketch. Raise the speed or wait longer between readings, and the robot turns too far before it looks again.</p>
      <canvas ref={canvas} width={WIDTH * 2} height={HEIGHT * 2} role="img" aria-label="Robot following a black line around a closed track" />
      <p className="verdict" data-tone={lost ? "bad" : stuck ? "warn" : "calm"}><span><strong>{lost ? "Lost the line" : stuck ? "Swinging in place" : running ? "Following" : "Ready"}</strong>{stuck && !lost ? "Each turn overshoots the line before the next reading. Shorten the wait or slow down." : TEXT[move]}</span></p>
      <div className="sliders">
        <label>Speed <span>{speed}</span><input type="range" min={40} max={220} step={10} value={speed} onChange={event => setSpeed(+event.target.value)} /></label>
        <label>Time between readings <span>{delay} ms</span><input type="range" min={20} max={300} step={10} value={delay} onChange={event => setDelay(+event.target.value)} /></label>
      </div>
      <div className="actions">
        <button className="send-button" onClick={() => { if (lost) reset(); setRunning(!running); }}>
          {running ? <Pause size={16} /> : <Play size={16} />} {running ? "Pause" : lost ? "Try again" : "Start"}
        </button>
        <button className="text-link" onClick={() => { setRunning(false); reset(); }}><RotateCcw size={16} /> Reset</button>
        {reducedMotion && <span className="clock">Moves only after you press Start</span>}
      </div>
    </section>
  );
}
