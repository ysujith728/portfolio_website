import * as THREE from "three";
import { box, cylinder, group, mesh, ownPaint } from "./kit";

/** AutoStrider, modelled on the photo of the real one. It faces +z. */
export function createRobot(scene: THREE.Object3D) {
  const robot = group(scene);
  const outline = new THREE.Shape();
  outline.moveTo(-.62, -1.15);
  outline.lineTo(.62, -1.15);
  outline.quadraticCurveTo(.78, -1.15, .78, -.95);
  outline.lineTo(.78, .55);
  outline.quadraticCurveTo(.74, 1.12, .3, 1.24);
  outline.lineTo(-.3, 1.24);
  outline.quadraticCurveTo(-.74, 1.12, -.78, .55);
  outline.lineTo(-.78, -.95);
  outline.quadraticCurveTo(-.78, -1.15, -.62, -1.15);
  const deck = mesh(robot, new THREE.ExtrudeGeometry(outline, { depth: .1, bevelEnabled: false, curveSegments: 8 }), "#e3b878", 0, .62, 0);
  deck.rotation.x = Math.PI / 2;

  const wheels = [-1, 1].map(side => {
    const wheel = group(robot, side * .98, .52, -.42);
    const tyre = cylinder(wheel, "#1b1d22", .52, .34);
    const hub = cylinder(wheel, "#ffc629", .3, .36);
    tyre.rotation.z = hub.rotation.z = Math.PI / 2;
    for (let i = 0; i < 3; i++) box(wheel, "#1b1d22", .38, .46, .07).rotation.x = i * Math.PI / 3;
    box(robot, "#f6dd8c", .3, .28, .6, side * .62, .42, -.42);
    return wheel;
  });
  mesh(robot, new THREE.SphereGeometry(.17, 16, 12), "#c5ccd6", 0, .2, .78);
  cylinder(robot, "#1b1d22", .07, .3, 0, .43, .78);

  // Arduino Uno, with its USB socket, headers and chip.
  box(robot, "#0b8290", .98, .07, 1.02, 0, .76, .42);
  box(robot, "#d5dbe2", .26, .2, .28, -.3, .88, .02);
  for (const side of [-1, 1]) box(robot, "#1b1d22", .09, .15, .8, side * .42, .86, .5);
  box(robot, "#1b1d22", .17, .09, .56, .12, .83, .52);
  // Motor driver with its heat sink.
  box(robot, "#d8342b", .9, .07, .7, 0, .72, -.68);
  for (let i = 0; i < 4; i++) box(robot, "#1b1d22", .44, .5, .045, 0, 1, -.92 + i * .085);
  box(robot, "#2d6fd2", .16, .17, .44, -.36, .82, -.62);
  box(robot, "#2d6fd2", .16, .17, .44, .36, .82, -.62);
  // Rainbow ribbon cable.
  ["#7b4a2d", "#e5392f", "#ff8a2a", "#ffd43b", "#3dbb62", "#2f7de1", "#8a56d8", "#f1f3f5"].forEach((color, i) => {
    const x = -.2 + i * .056;
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(x, .8, -.5), new THREE.Vector3(x, 1.35, -.42), new THREE.Vector3(x, 1.52, -.12), new THREE.Vector3(x, 1.3, .14), new THREE.Vector3(x, .88, .2)]);
    mesh(robot, new THREE.TubeGeometry(curve, 16, .031, 6), color);
  });
  // Two infrared sensors, each with a light that shows whether it sees the line.
  const lights = [-1, 1].map(side => {
    box(robot, "#273f8f", .22, .06, .4, side * .17, .5, 1.34);
    const material = ownPaint("#ff3b30", { emissive: "#ff2413", emissiveIntensity: 1 });
    mesh(robot, new THREE.SphereGeometry(.085, 14, 10), material, side * .17, .57, 1.44);
    return material;
  });
  const spin = (distance: number, turn = 0) => {
    wheels[0].rotation.x += (distance + turn) / .52;
    wheels[1].rotation.x += (distance - turn) / .52;
  };
  const sense = (left: boolean, right: boolean) => [right, left].forEach((on, i) => {
    lights[i].emissiveIntensity = on ? 1.2 : 0;
    lights[i].color.set(on ? "#ff3b30" : "#5b2320");
  });
  return { robot, spin, sense };
}
