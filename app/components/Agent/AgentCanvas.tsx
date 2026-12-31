"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { AgentState, ToolInfo } from "../../types/agent";
import { AgentFallback } from "./AgentFallback";

type Point = { x: number; y: number };
interface AgentCanvasProps {
  state: AgentState;
  activeTool: ToolInfo | null;
  targetCoords: Point | null;
  onHandScreenPosition: (pos: Point) => void;
  reducedMotion: boolean;
  /** Stop drawing while a module covers the robot. */
  paused: boolean;
}

function createAgent(scene: THREE.Scene) {
  const shell = new THREE.MeshStandardMaterial({ color: 0xeff5ff, roughness: .32, metalness: .26 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x66869f, roughness: .29, metalness: .65 });
  const graphite = new THREE.MeshStandardMaterial({ color: 0x162335, roughness: .38, metalness: .35 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x041224, metalness: .48, roughness: .17 });
  const glow = new THREE.MeshBasicMaterial({ color: 0x42f5ff });
  const highlight = new THREE.MeshBasicMaterial({ color: 0xe3ffff });
  const hologram = new THREE.MeshBasicMaterial({ color: 0x50eeff, wireframe: true });

  function add<T extends THREE.Object3D>(parent: THREE.Object3D, object: T, x: number, y: number, z: number) {
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }
  function box(parent: THREE.Object3D, material: THREE.Material, x: number, y: number, z: number,
    w: number, h: number, d: number, radius: number) {
    return add(parent, new THREE.Mesh(new RoundedBoxGeometry(w, h, d, radius > .12 ? 5 : 2, radius), material), x, y, z);
  }
  function cylinder(parent: THREE.Object3D, material: THREE.Material, x: number, y: number, z: number,
    top: number, bottom: number, height: number) {
    return add(parent, new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, 48), material), x, y, z);
  }
  function disc(parent: THREE.Object3D, material: THREE.Material, x: number, y: number, z: number, radius: number, depth: number) {
    const part = cylinder(parent, material, x, y, z, radius, radius, depth);
    part.rotation.x = Math.PI / 2;
    return part;
  }

  const robot = add(scene, new THREE.Group(), 0, 0, 0);
  const head = add(robot, new THREE.Group(), 0, .92, 0);
  // Split ceramic helmet, inset glass face and paired luminous optical sensors.
  box(head, shell, 0, 0, -.075, 1.53, 1.06, 1.15, .41);
  box(head, graphite, 0, -.02, .12, 1.56, .88, .94, .36);
  box(head, glass, 0, -.015, .18, 1.49, .815, .91, .35);
  box(head, steel, 0, .526, -.07, .38, .016, .35, .008);
  box(head, graphite, 0, -.465, .17, .49, .09, .34, .04);
  cylinder(robot, graphite, 0, .38, 0, .235, .21, .33);
  cylinder(robot, steel, 0, .346, 0, .244, .244, .044);

  // Armor wraps around an exposed alloy frame.
  box(robot, graphite, 0, -.267, 0, 1.08, 1.05, .81, .32);
  box(robot, shell, 0, -.14, .02, 1.23, .84, .95, .27);
  box(robot, steel, 0, -.59, 0, .88, .16, .69, .076);
  box(robot, graphite, 0, -.7, 0, .78, .2, .67, .095);
  box(robot, shell, 0, -.89, 0, .94, .39, .74, .18);
  cylinder(robot, graphite, 0, -1.09, 0, .36, .29, .18);
  cylinder(robot, steel, 0, -1.17, 0, .304, .315, .065);
  cylinder(robot, glow, 0, -1.214, 0, .27, .23, .035);

  // Machined concentric reactor housing.
  disc(robot, steel, 0, -.133, .47, .243, .086);
  disc(robot, graphite, 0, -.133, .51, .222, .094);
  disc(robot, glow, 0, -.133, .56, .166, .028);
  disc(robot, glass, 0, -.133, .577, .14, .015);
  disc(robot, glow, 0, -.133, .59, .085, .018);
  disc(robot, highlight, 0, -.133, .604, .057, .012);
  const eyes = [];
  const arms = [];
  for (const sign of [-1, 1]) {
    const ear = add(head, new THREE.Group(), sign * .75, 0, -.05);
    ear.rotation.y = sign * Math.PI / 2;
    disc(ear, graphite, 0, 0, 0, .311, .13);
    disc(ear, glow, 0, 0, .06, .274, .052);
    disc(ear, shell, 0, 0, .118, .252, .105);
    disc(ear, steel, 0, 0, .176, .155, .024);
    const eye = add(head, new THREE.Group(), sign * .26, -.002, .636);
    box(eye, glow, 0, 0, 0, .103, .255, .056, .028);
    box(eye, highlight, 0, 0, .029, .045, .202, .011, .005);
    eyes.push(eye);
    for (let i = 0; i < 3; i++) {
      box(head, steel, sign * (.426 + i * .048), -.18, .611 - i * .013, .023, .055, .02, .008).rotation.z = -.32;
      box(robot, graphite, sign * (.31 + i * .052), -.29, .494 - i * .006, .023, .106, .024, .01).rotation.z = -.32;
    }
    box(robot, graphite, sign * .412, .08, .451, .21, .07, .045, .022).rotation.z = sign * .12;
    box(robot, glow, sign * .412, .08, .476, .124, .024, .022, .009).rotation.z = sign * .12;

    const arm = add(robot, new THREE.Group(), sign * .727, .016, 0);
    const elbow = add(arm, new THREE.Group(), 0, -.653, 0);
    arms.push({ arm, elbow });
    cylinder(arm, graphite, 0, -.348, 0, .148, .123, .59);
    cylinder(arm, steel, 0, -.477, 0, .152, .152, .16);
    box(arm, graphite, 0, 0, 0, .447, .462, .54, .194);
    box(arm, shell, sign * .03, .06, .006, .491, .439, .613, .185);
    box(arm, glow, sign * .03, -.121, .12, .32, .028, .22, .013);
    box(arm, steel, sign * .035, .067, .31, .104, .035, .02, .01);
    disc(elbow, graphite, 0, 0, 0, .15, .31);
    disc(elbow, steel, 0, 0, .17, .103, .03);
    box(elbow, shell, 0, -.315, 0, .378, .507, .417, .142);
    cylinder(elbow, graphite, 0, -.555, 0, .17, .147, .112);
    cylinder(elbow, glow, 0, -.567, 0, .164, .164, .025);
    box(elbow, graphite, 0, -.664, .02, .271, .206, .277, .079);
    for (let i = -1; i <= 1; i++) box(elbow, steel, i * .082, -.742, .079, .07, .149, .19, .031);
    box(elbow, graphite, -sign * .139, -.682, .123, .102, .165, .114, .05);
  }
  const tool = add(arms[1].elbow, new THREE.Mesh(new THREE.IcosahedronGeometry(.19), hologram), 0, -.95, .1);
  return { robot, head, arms, eyes, tool, glow, hologram };
}

export function AgentCanvas(props: AgentCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [unavailable, setUnavailable] = useState(false);
  const latest = useRef(props);
  useEffect(() => { latest.current = props; }, [props]);
  const { reducedMotion } = props;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || unavailable) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      const fallback = requestAnimationFrame(() => setUnavailable(true));
      return () => cancelAnimationFrame(fallback);
    }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, 1, .1, 40);
    camera.position.set(0, .04, 7);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    scene.add(new THREE.HemisphereLight(0xd4eeff, 0x426397, 1.55));
    function light(color: number, intensity: number, x: number, y: number, z: number) {
      const source = new THREE.DirectionalLight(color, intensity);
      source.position.set(x, y, z);
      scene.add(source);
    }
    light(0xfffaf6, 2.22, -4, 6, 4);
    light(0x5aeaff, 3.5, 4, 2, -2);
    light(0x357eff, 2.9, -4, .2, -3);
    light(0x1bcfff, 1.1, 0, -3, 1);
    const { robot, head, arms, eyes, tool, glow, hologram } = createAgent(scene);
    const eyeLight = new THREE.PointLight(0x00dfff, .038, .63);
    eyeLight.position.set(0, 0, .87);
    head.add(eyeLight);
    const position = new THREE.Vector3();
    const pointer = new THREE.Vector2();
    const color = new THREE.Color();
    let dragging = false;
    let last = 0;
    let pressed = 0;
    let waveUntil = 0;
    let turn = 0;
    let frame = 0;
    const start = performance.now();
    const track = (e: PointerEvent) => {
      if (dragging) {
        turn = THREE.MathUtils.clamp(turn + (e.clientX - last) * .012, -1.45, 1.45);
        last = e.clientX;
      }
      pointer.set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
    };
    const grab = (e: PointerEvent) => {
      dragging = true;
      last = pressed = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    };
    const drop = () => {
      // A tap without a drag makes Aegis wave.
      if (dragging && Math.abs(last - pressed) < 6) waveUntil = performance.now() + 1800;
      dragging = false;
    };

    function render() {
      if (latest.current.paused && !reducedMotion) {
        frame = requestAnimationFrame(render);
        return;
      }
      const t = reducedMotion ? 0 : (performance.now() - start) / 1000;
      const { targetCoords, state, activeTool, onHandScreenPosition } = latest.current;
      const rect = canvas!.getBoundingClientRect();
      const dx = targetCoords ? (targetCoords.x - rect.left - rect.width / 2) / (innerWidth / 2) : pointer.x;
      const dy = targetCoords ? (targetCoords.y - rect.top - rect.height / 2) / (innerHeight / 2) : pointer.y;
      const aiming = state === "AIM" || state === "TARGET_LOCK";
      const travel = state === "TOOL_TRAVEL";
      if (!dragging) turn *= .94;
      robot.position.y = .045 * Math.sin(2 * t);
      robot.rotation.y += (turn - .12 - robot.rotation.y) * .15;
      head.rotation.y += (.15 + dx * (aiming ? .57 : .29) - head.rotation.y) * .16;
      head.rotation.x += (dy * .21 - .06 - head.rotation.x) * .13;
      const blink = Math.abs(t % 5 - 4.8);
      for (const eye of eyes) eye.scale.y = Math.min(1, .08 + blink * 12);
      glow.color.lerp(color.set(activeTool?.color ?? "#42f5ff"), .15);
      hologram.color.copy(glow.color);
      tool.visible = aiming;
      tool.rotation.set(2 * t, 3 * t, 0);
      arms.forEach(({ arm, elbow }, index) => {
        const active = index === 1 && aiming;
        const sign = index === 1 ? 1 : -1;
        const waving = index === 0 && performance.now() < waveUntil;
        const angle = active ? (state === "AIM" ? -1.45 : -.89) : -.05;
        arm.rotation.x += (angle - arm.rotation.x) * .22;
        arm.rotation.y += ((active ? dx : 0) - arm.rotation.y) * .23;
        arm.rotation.z += ((active ? .26 : waving ? -2.5 + .28 * Math.sin(t * 13) : sign * (.264 + .04 * Math.sin(t * 2))) - arm.rotation.z) * .15;
        elbow.rotation.x += ((active ? -.68 : -.23) - elbow.rotation.x) * .2;
      });
      renderer.render(scene, camera);
      if (!reducedMotion && !travel) {
        tool.getWorldPosition(position).project(camera);
        onHandScreenPosition({ x: rect.left + (position.x + 1) * rect.width / 2, y: rect.top + (1 - position.y) * rect.height / 2 });
      }
      if (!reducedMotion) frame = requestAnimationFrame(render);
    }

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.position.z = Math.max(7, 5.4 / camera.aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      cancelAnimationFrame(frame);
      render();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    const lost = () => setUnavailable(true);
    canvas.addEventListener("webglcontextlost", lost);
    if (!reducedMotion) {
      canvas.addEventListener("pointerdown", grab);
      canvas.addEventListener("lostpointercapture", drop);
      window.addEventListener("pointermove", track);
    }

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("pointerdown", grab);
      canvas.removeEventListener("lostpointercapture", drop);
      window.removeEventListener("pointermove", track);
      scene.traverse(part => {
        if (part instanceof THREE.Mesh) {
          part.geometry.dispose();
          part.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [reducedMotion, unavailable]);

  if (unavailable) return <AgentFallback />;
  return <canvas ref={ref} className="agent-canvas" aria-label="Aegis, an interactive 3D robot" />;
}
