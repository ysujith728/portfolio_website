import * as THREE from "three";
import { decide, type Move } from "../lib/lineFollower";
import { ball, clearPaint, group, paint } from "./kit";
import { CROSSBAR, DOTS, LENGTH, LINE, NAME_END, START_GROUND, STATIONS, STEP, headingAt, nearest, pointAt, type Spot } from "./path";
import { BUILDERS, component } from "./props";
import { createRobot } from "./robot";

/** The part of the canvas that no text covers, in pixels. */
export interface Frame { left: number; top: number; right: number; bottom: number }
export interface Report { ground: string; along: number; near?: string; left: boolean; right: boolean; move: Move }
export interface Controls { gas: number; turn: number }

const TAPE = .62, FOV = 30;
const clamp = THREE.MathUtils.clamp, smooth = THREE.MathUtils.smoothstep;
const mix = THREE.MathUtils.lerp;
const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

function ribbon(points: Spot[]) {
  const position = new Float32Array(points.length * 6), index: number[] = [];
  points.forEach((p, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    const length = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const nx = -(b.z - a.z) / length * TAPE / 2, nz = (b.x - a.x) / length * TAPE / 2;
    position.set([p.x + nx, 0, p.z + nz, p.x - nx, 0, p.z - nz], i * 6);
    if (i) { const o = i * 2; index.push(o - 2, o, o - 1, o - 1, o, o + 1); }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setIndex(index);
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: "#17181c", side: THREE.DoubleSide }));
}

export function createWorld(canvas: HTMLCanvasElement, options: { reduced: boolean; report: (info: Report) => void }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 400);
  scene.add(new THREE.HemisphereLight("#ffffff", "#d9cfe6", 2.1));
  const sun = new THREE.DirectionalLight("#fff6e6", 2.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 110;
  sun.shadow.normalBias = .04;
  sun.shadow.radius = 3;
  scene.add(sun, sun.target);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.ShadowMaterial({ color: "#1c1a3a", opacity: .24 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const tape = ribbon(LINE);
  tape.position.y = .015;
  tape.frustumCulled = false;
  const bar = ribbon([CROSSBAR[0], CROSSBAR[1]]);
  bar.position.y = .03;
  const dots = DOTS.map(({ x, z }) => {
    const dot = new THREE.Mesh(new THREE.CircleGeometry(.5, 32), new THREE.MeshBasicMaterial({ color: "#17181c" }));
    dot.rotation.x = -Math.PI / 2;
    dot.position.set(x, .03, z);
    return dot;
  });
  const cap = new THREE.Mesh(new THREE.CircleGeometry(TAPE / 2, 24), new THREE.MeshBasicMaterial({ color: "#17181c" }));
  cap.rotation.x = -Math.PI / 2;
  cap.position.set(LINE[0].x, .015, LINE[0].z);
  scene.add(tape, bar, cap, ...dots);
  // Dots and the bar land once the robot has written the letter beneath them.
  const marks = [...dots.map((dot, i) => ({ part: dot, at: nearest(DOTS[i].x, DOTS[i].z + 2).along + 3 })), { part: bar, at: NAME_END - 9 }];

  const models = STATIONS.map(({ prop }) => group(scene, prop.x, 0, prop.z));
  const ticks = STATIONS.map(({ id }, i) => BUILDERS[id](models[i]));
  const pop = STATIONS.map(() => ({ size: 0, speed: 0 }));
  const solids = STATIONS.map(({ prop, id }) => ({ ...prop, w: id === "contact" ? 1.5 : id === "about" ? 4 : id === "sciverify" || id === "globeradio" ? 2.6 : 6.4, d: id === "contact" ? 1.8 : id === "about" ? 2 : id === "sciverify" || id === "globeradio" ? 2.6 : id === "nyc-taxi-insight-agent" ? 4.9 : 3.3 }));

  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const colors = ["#f0402f", "#2f6fe4", "#35c46f", "#ffffff", "#8a56d8"];
  const parts: { model: THREE.Group; x: number; z: number; vx: number; vz: number }[] = [];
  for (let tries = 0; tries < 900 && parts.length < 84; tries++) {
    const x = -26 + random() * 96, z = -16 + random() * 172;
    if (nearest(x, z).distance < 2.7 || (z < 27 && x < 24 && z > -13)) continue;
    if (STATIONS.some(({ prop }) => Math.abs(prop.x - x) < 8.6 && Math.abs(prop.z - z) < 7) || parts.some(p => Math.hypot(p.x - x, p.z - z) < 4)) continue;
    const model = component(scene, parts.length % 4, colors[Math.floor(random() * colors.length)]);
    model.position.set(x, 0, z);
    model.rotation.y = random() * 6;
    parts.push({ model, x, z, vx: 0, vz: 0 });
  }
  ball(scene, paint("#ffffff"), .01, 0, -5, 0);

  const { robot, spin, sense } = createRobot(scene);
  robot.scale.setScalar(1.08);

  let reduced = options.reduced, along = reduced ? NAME_END : 0, target = NAME_END, intro = !reduced, reveal = reduced ? LENGTH : 0;
  let driving = false, controls: Controls = { gas: 0, turn: 0 };
  const car = { x: 0, z: 0, heading: 0, speed: 0 };
  const offset = { x: 0, z: 0, heading: 0 };
  let frames: { hero: Frame; station: Frame; whole: Frame } = { hero: { left: 0, top: 0, right: 1, bottom: 1 }, station: { left: 0, top: 0, right: 1, bottom: 1 }, whole: { left: 0, top: 0, right: 1, bottom: 1 } };
  let width = 1, height = 1, drift = { x: 0, y: 0 }, drive = 0;
  const view = { x: 0, z: 0, lift: 0, units: .03, cx: 0, cy: 0, pitch: 1, yaw: 0 };
  const color = new THREE.Color(START_GROUND), next = new THREE.Color();
  let clock = 0, last = 0, frame = 0, fresh = true;

  function resize(w: number, h: number, layout: typeof frames) {
    width = w; height = h; frames = layout;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 800 ? 1.75 : 2));
    renderer.setSize(w, h, false);
    fresh = true;
    if (reduced) render(0);
  }

  function ground(at: number, dt: number) {
    const stops = [{ along: NAME_END, ground: START_GROUND }, ...STATIONS];
    let i = 0;
    while (i < stops.length - 2 && at > stops[i + 1].along) i++;
    const a = stops[i], b = stops[i + 1];
    next.set(at < (a.along + b.along) / 2 ? a.ground : b.ground);
    // Ease over time, not distance, so the floor never rests on a muddy in-between colour.
    color.lerp(next, fresh || reduced ? 1 : 1 - Math.exp(-dt * 4));
    return "#" + color.getHexString();
  }

  function motor(dt: number) {
    car.speed += controls.gas * 30 * dt;
    car.speed *= Math.exp(-dt * (controls.gas ? 1.5 : 4));
    car.speed = clamp(car.speed, -8, 17);
    car.heading -= controls.turn * 2.9 * dt * clamp(car.speed / 5, -1, 1);
    // Turning without power pivots the robot, as its two wheels allow.
    if (!controls.gas && Math.abs(car.speed) < 2) car.heading -= controls.turn * 2.4 * dt;
    car.x = clamp(car.x + Math.sin(car.heading) * car.speed * dt, -38, 78);
    car.z = clamp(car.z + Math.cos(car.heading) * car.speed * dt, -26, 164);
    for (const s of solids) {
      const px = clamp(car.x, s.x - s.w, s.x + s.w), pz = clamp(car.z, s.z - s.d, s.z + s.d);
      const dx = car.x - px, dz = car.z - pz, gap = Math.hypot(dx, dz);
      if (gap < 1.25 && gap > 0) { car.x = px + dx / gap * 1.25; car.z = pz + dz / gap * 1.25; car.speed *= .86; }
    }
    for (const p of parts) {
      const dx = p.x - car.x, dz = p.z - car.z, gap = Math.hypot(dx, dz) || .01;
      if (gap < 1.75) {
        const push = Math.abs(car.speed) * 1.15 + 1.5;
        p.vx = dx / gap * push; p.vz = dz / gap * push;
        p.x = car.x + dx / gap * 1.76; p.z = car.z + dz / gap * 1.76;
      }
      if (p.vx || p.vz) {
        p.x += p.vx * dt; p.z += p.vz * dt;
        p.vx *= Math.exp(-dt * 2.6); p.vz *= Math.exp(-dt * 2.6);
        if (Math.hypot(p.vx, p.vz) < .05) p.vx = p.vz = 0;
        p.model.position.set(p.x, 0, p.z);
        p.model.rotation.y += Math.hypot(p.vx, p.vz) * dt * .8;
      }
    }
  }

  function render(dt: number) {
    clock += dt;
    const before = along;
    if (driving) motor(dt);
    else if (reduced) along = target;
    else if (intro && target < NAME_END + 2) {
      along = Math.min(NAME_END, along + dt * (14 + 16 * smooth(clock, 0, 1.2)));
      if (along >= NAME_END) intro = false;
    } else {
      intro = false;
      along += clamp((target - along) * (1 - Math.exp(-dt * 3.4)), -110 * dt, 110 * dt);
    }
    reveal = reduced || !intro ? Math.min(LENGTH, reveal + (reduced ? LENGTH : dt * 190)) : Math.max(reveal, along);
    tape.geometry.setDrawRange(0, Math.floor(reveal / STEP) * 6);
    for (const { part, at } of marks) {
      const goal = reveal > at ? 1 : .001;
      part.visible = reveal > at;
      part.scale.setScalar(reduced ? 1 : mix(part.scale.x, goal, 1 - Math.exp(-dt * 12)));
    }
    if (bar.scale.x < 1) bar.position.set(CROSSBAR[0].x * (1 - bar.scale.x), .03, CROSSBAR[0].z * (1 - bar.scale.x));

    let x: number, z: number, heading: number;
    if (driving) {
      ({ x, z, heading } = car);
      spin(car.speed * dt, -controls.turn * 1.6 * dt);
      along = nearest(x, z).along;
    } else {
      const p = pointAt(along), fade = reduced ? 0 : Math.exp(-dt * 4);
      offset.x *= fade; offset.z *= fade; offset.heading *= fade;
      x = p.x + offset.x; z = p.z + offset.z; heading = headingAt(along) + offset.heading;
      spin(along - before);
    }
    robot.position.set(x, Math.abs(Math.sin(clock * 31)) * .012 * Math.min(1, Math.abs(along - before) * 20), z);
    robot.rotation.y = heading;
    const eye = (side: number) => ({ x: x + Math.sin(heading) * 1.5 + Math.cos(heading) * side, z: z + Math.cos(heading) * 1.5 - Math.sin(heading) * side });
    const sees = (p: Spot) => nearest(p.x, p.z).distance < TAPE / 2 + .12;
    // Facing +z, the robot's left is +x.
    const left = sees(eye(.18)), right = sees(eye(-.18));
    sense(left, right);
    // Each model springs up as the robot comes near, and all of them do in drive mode.
    models.forEach((model, i) => {
      const goal = driving || Math.abs(STATIONS[i].along - along) < 40 ? 1 : 0, p = pop[i];
      if (reduced) p.size = goal;
      else { p.speed += ((goal - p.size) * 130 - p.speed * 13) * dt; p.size += p.speed * dt; }
      model.visible = p.size > .02;
      if (!model.visible) return;
      model.scale.setScalar(p.size);
      ticks[i](clock, dt);
    });

    let stop = 0, weight = 0;
    STATIONS.forEach((s, i) => { const w = 1 - smooth(Math.abs(s.along - along), 7, 25); if (w > weight) { weight = w; stop = i; } });
    const hero = 1 - smooth(along, NAME_END + 2, NAME_END + 20);
    drive = reduced ? Number(driving) : mix(drive, Number(driving), 1 - Math.exp(-dt * 3.5));
    weight *= 1 - drive;
    const open = hero * (1 - drive);
    for (const { model } of parts) { model.visible = open < .98; model.scale.setScalar(Math.max(.001, 1 - open)); }
    const focus = STATIONS[stop].prop, spot = pointAt(STATIONS[stop].along);
    const box = (f: Frame, w: number, h: number) => ({ cx: (f.left + f.right) / 2, cy: (f.top + f.bottom) / 2, units: Math.max(w / Math.max(60, f.right - f.left), h / Math.max(60, f.bottom - f.top)) });
    const free = box(frames.station, 15.5, 11.2 + STATIONS[stop].lift * 2.2), wide = box(frames.hero, 35, 15), all = box(frames.whole, 24, 21);
    const goal = {
      x: mix(mix(mix(x, focus.x * .72 + spot.x * .28, weight), 0, open), x, drive),
      z: mix(mix(mix(z, focus.z * .62 + spot.z * .38 - 1.6, weight), 0, open), z, drive),
      lift: STATIONS[stop].lift * weight * (1 - open),
      units: mix(mix(free.units * mix(1.12, 1, weight), wide.units, open), all.units, drive),
      cx: mix(mix(free.cx, wide.cx, open), all.cx, drive),
      cy: mix(mix(free.cy, wide.cy, open), all.cy, drive),
      pitch: mix(mix(mix(.86, .6, weight), 1.13, open), .92, drive),
      yaw: mix(mix(mix(0, .32, weight), 0, open), 0, drive),
    };
    const pace = fresh || reduced ? 1 : 1 - Math.exp(-dt * 7);
    (Object.keys(goal) as (keyof typeof goal)[]).forEach(key => { view[key] = mix(view[key], goal[key], pace); });
    fresh = false;
    const distance = view.units * height / 2 / Math.tan(FOV * Math.PI / 360);
    const pitch = view.pitch - drift.y * .05, yaw = view.yaw + drift.x * .09;
    camera.aspect = width / height;
    camera.position.set(view.x + Math.sin(yaw) * Math.cos(pitch) * distance, view.lift + Math.sin(pitch) * distance, view.z + Math.cos(yaw) * Math.cos(pitch) * distance);
    camera.lookAt(view.x, view.lift, view.z);
    camera.setViewOffset(width, height, width / 2 - view.cx, height / 2 - view.cy, width, height);

    const reach = Math.max(17, view.units * Math.max(width, height) * .62);
    sun.target.position.set(view.x, 0, view.z);
    sun.position.set(view.x - 20, 40, view.z + 17);
    const lens = sun.shadow.camera;
    if (Math.abs(lens.right - reach) > .5) { lens.left = lens.bottom = -reach; lens.right = lens.top = reach; lens.updateProjectionMatrix(); }
    renderer.render(scene, camera);

    const near = STATIONS.find(s => Math.hypot(s.prop.x - x, s.prop.z - z) < 12.5)?.id;
    options.report({ ground: ground(along, dt), along, near, left, right, move: decide(left, right) });
  }

  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    if (!document.hidden) render(dt);
  }
  function run() {
    cancelAnimationFrame(frame);
    if (reduced && !driving) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  }

  return {
    start: run,
    resize,
    aim(value: number) { target = clamp(value, NAME_END, LENGTH - 1); if (reduced && !driving) render(1); },
    refresh() { if (reduced && !driving) render(1); },
    look(x: number, y: number) { drift = { x, y }; },
    steer(value: Controls) { controls = value; },
    reduce(value: boolean) { reduced = value; intro = false; run(); if (value) render(1); },
    drive(value: boolean) {
      if (value === driving) return;
      driving = value;
      intro = false;
      if (value) {
        Object.assign(car, { x: robot.position.x, z: robot.position.z, heading: robot.rotation.y, speed: 0 });
      } else {
        const p = pointAt(along);
        Object.assign(offset, { x: car.x - p.x, z: car.z - p.z, heading: angle(car.heading - headingAt(along)) });
      }
      run();
      if (!value && reduced) render(1);
    },
    dispose() {
      cancelAnimationFrame(frame);
      scene.traverse(part => {
        if (!(part instanceof THREE.Mesh)) return;
        part.geometry.dispose();
        for (const material of [part.material].flat()) { material.map?.dispose(); material.dispose(); }
      });
      clearPaint();
      sun.shadow.map?.dispose();
      renderer.dispose();
    },
  };
}
export type World = ReturnType<typeof createWorld>;
