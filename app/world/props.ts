import * as THREE from "three";
import { ball, box, cylinder, group, mesh, ownPaint, paint, picture } from "./kit";
import { CITIES, signals } from "./signals";

type Tick = (time: number, dt: number) => void;
const INK = "#1b1d22", WHITE = "#ffffff", RED = "#f0402f";
const ease = (from: number, to: number, dt: number, speed = 6) => from + (to - from) * (1 - Math.exp(-dt * speed));

/** Orbit-Edge X: two watched floors joined by stairs that no camera can see. */
function building(at: THREE.Group): Tick {
  box(at, WHITE, 12, .35, 6.4, 0, .175, 0);
  box(at, "#1f7a66", 4.1, 3.2, 6.4, 3.95, 1.95, 0);
  box(at, WHITE, 4.3, .22, 6.6, 3.95, 3.62, 0);
  for (let i = 0; i < 3; i++) box(at, "#c9fff0", .75, 1.2, .06, 2.75 + i * 1.2, 1.9, 3.21);
  box(at, "#1f7a66", .3, 2.3, 6.4, -5.85, 1.5, 0);
  box(at, "#1f7a66", 5.6, 2.3, .3, -3.2, 1.5, -3.05);
  const stairs = ownPaint("#ffffff"), dark = paint("#23302e");
  for (let i = 0; i < 8; i++) box(at, i % 2 ? dark : stairs, .5, .42 * (i + 1), 2.4, -1.85 + i * .5, .35 + .21 * (i + 1), .6);

  function watcher(x: number, y: number, z: number, turn: number) {
    const mount = group(at, x, y, z);
    cylinder(mount, INK, .07, 1.9, 0, .95, 0);
    const head = group(mount, 0, 2, 0);
    head.rotation.set(.5, turn, 0, "YXZ");
    box(head, WHITE, .46, .42, .8, 0, 0, .1);
    const lens = cylinder(head, INK, .16, .2, 0, 0, .56);
    lens.rotation.x = Math.PI / 2;
    const lamp = ownPaint("#35e07c", { emissive: "#18c95f", emissiveIntensity: .9 });
    mesh(head, new THREE.SphereGeometry(.07, 10, 8), lamp, 0, .27, .3);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.9, 28, 1, true), new THREE.MeshBasicMaterial({ color: "#fff3a6", transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false }));
    beam.position.set(0, 0, 2);
    beam.rotation.x = -Math.PI / 2;
    head.add(beam);
    return { beam, lamp };
  }
  watcher(-5.1, .35, -2.2, .75);
  const upper = watcher(5.3, 3.73, -2.4, -.75);

  const person = group(at);
  mesh(person, new THREE.CapsuleGeometry(.27, .55, 6, 16), RED, 0, .55, 0);
  ball(person, "#ffd9b8", .25, 0, 1.25, 0);
  const route = [[-4.3, .35], [-2.2, .35], [1.95, 3.73], [4, 3.73]];
  return time => {
    const { walker, camera, alarm } = signals.arrival;
    const lengths = [.2, .62, .18];
    let rest = walker, i = 0;
    while (i < 2 && rest > lengths[i]) rest -= lengths[i++];
    const k = Math.min(1, rest / lengths[i]), [a, b] = [route[i], route[i + 1]];
    person.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.abs(Math.sin(walker > 0 && walker < 1 ? walker * 60 : time * 2)) * .07, .6);
    upper.beam.visible = camera;
    upper.lamp.color.set(camera ? "#35e07c" : "#59605e");
    upper.lamp.emissiveIntensity = camera ? .9 : 0;
    stairs.color.set(alarm && Math.sin(time * 9) > -.3 ? RED : WHITE);
  };
}

function taxi(parent: THREE.Object3D) {
  const car = group(parent);
  box(car, "#ffc629", .72, .3, 1.5, 0, .33, 0);
  box(car, "#ffc629", .62, .28, .78, 0, .6, -.06);
  box(car, INK, .64, .19, .7, 0, .6, -.06);
  box(car, INK, .735, .07, 1.1, 0, .36, 0);
  box(car, WHITE, .3, .12, .16, 0, .8, -.06);
  for (const x of [-.34, .34]) for (const z of [-.46, .46]) cylinder(car, INK, .17, .12, x, .17, z).rotation.z = Math.PI / 2;
  return car;
}

/** NYC Taxi: a city block whose front road has a barrier, like the project's SQL guard. */
function city(at: THREE.Group): Tick {
  box(at, "#39404d", 13, .16, 9.6, 0, .08, 0);
  const facades = ["#ffffff", "#ff7d5e", "#fff1cf", "#4766b8"].map(color => picture(64, 128, ctx => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 64, 128);
    ctx.fillStyle = color === "#4766b8" ? "#ffe08a" : "#2c3f6e";
    for (let y = 8; y < 120; y += 16) for (let x = 7; x < 60; x += 14) if ((x * 7 + y * 3) % 5) ctx.fillRect(x, y, 8, 9);
  }));
  const heights = [3.2, 5.6, 2.6, 2.1, 3.9, 6.6];
  [-3.7, 0, 3.7].forEach((x, column) => [-2.5, .5].forEach((z, row) => {
    box(at, "#dfe6f2", 2.5, .14, 1.9, x, .23, z);
    const i = column * 2 + row, h = row ? heights[i] * .62 : heights[i] + .8;
    box(at, facades[i % 4], 1.75, h, 1.3, x, .3 + h / 2, z);
    box(at, i % 2 ? INK : "#ffffff", .7, .3, .5, x + .2, .3 + h + .15, z);
  }));
  for (let x = -5.6; x < 6; x += 1.4) box(at, "#ffe48a", .7, .02, .08, x, .17, 2.55);
  const cabs = [0, .3, .62].map(offset => ({ car: taxi(at), offset }));
  const loop = [[-5.75, -4.1], [5.75, -4.1], [5.75, 2.1], [-5.75, 2.1]], sides = [11.5, 6.2, 11.5, 6.2], total = 35.4;

  const post = group(at, .4, .16, 4.55);
  box(post, INK, .4, 1.2, .4, 0, .6, 0);
  const lamp = ownPaint("#39d47a", { emissive: "#1fb45c", emissiveIntensity: .8 });
  mesh(post, new THREE.SphereGeometry(.17, 14, 10), lamp, 0, 1.36, 0);
  const arm = group(post, 0, 1, 0);
  for (let i = 0; i < 5; i++) box(arm, i % 2 ? WHITE : RED, .12, .16, .42, 0, 0, -.3 - i * .42);
  const query = taxi(at);
  query.rotation.y = Math.PI / 2;
  let seen = 0, started = -99, open = 0;
  return (time, dt) => {
    for (const { car, offset } of cabs) {
      let d = (time * .055 + offset) % 1 * total, i = 0;
      while (d > sides[i]) d -= sides[i++];
      const a = loop[i], b = loop[(i + 1) % 4], k = d / sides[i];
      car.position.set(a[0] + (b[0] - a[0]) * k, .16, a[1] + (b[1] - a[1]) * k);
      car.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]);
    }
    if (signals.gate.runs !== seen) { seen = signals.gate.runs; started = time; }
    const age = time - started, { allowed } = signals.gate;
    const waiting = seen === 0 || age > 8;
    const stop = -.75, approach = Math.min(1, age / 1.1);
    let x = waiting ? stop : -5.7 + (stop + 5.7) * (1 - (1 - approach) ** 2);
    if (allowed && !waiting && age > 1.9) x = Math.min(5.7, stop + (age - 1.9) ** 2 * 2.6);
    query.position.set(x, .16, 3.55);
    open = ease(open, allowed && age > 1.2 && age < 5.5 ? 1 : 0, dt, 7);
    arm.rotation.x = open * 1.35;
    const refused = !allowed && !waiting && age > 1.1;
    lamp.color.set(refused ? "#ff4433" : "#39d47a");
    lamp.emissive.set(refused ? "#e02a1a" : "#1fb45c");
    arm.rotation.z = refused && age < 1.7 ? Math.sin(age * 45) * .06 : 0;
  };
}

/** SciVerify: evidence for and against a claim, on a balance. */
function balance(at: THREE.Group): Tick {
  // Square to the camera, so a level beam looks level.
  at.rotation.y = .32;
  cylinder(at, "#8c2154", 2.3, .4, 0, .2, 0, 2.1);
  cylinder(at, "#8c2154", .8, .5, 0, .62, 0, .3);
  cylinder(at, WHITE, .2, 5.2, 0, 3.2, 0);
  ball(at, "#ffc629", .42, 0, 6, 0);
  const beam = group(at, 0, 5.4, 0);
  box(beam, INK, 8.4, .22, .3);
  const colors = ["#2f6fe4", "#ff7a2e"];
  const pans = [-1, 1].map((side, i) => {
    const pan = group(at);
    for (const turn of [0, 1, 2]) {
      const a = turn * Math.PI * 2 / 3 + .5;
      const end = new THREE.Vector3(Math.cos(a) * 1.5, -2.45, Math.sin(a) * 1.5);
      const cord = cylinder(pan, INK, .03, end.length(), end.x / 2, end.y / 2, end.z / 2);
      cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().normalize());
    }
    cylinder(pan, "#ffffff", 1.35, .2, 0, -2.5, 0, 1.6);
    const blocks = Array.from({ length: 5 }, (_, n) => {
      const block = box(pan, colors[i], .95, .52, .95, (n % 2 ? .36 : -.36) * (n < 4 ? 1 : 0), -2.12 + Math.floor(n / 2) * .54, n % 2 ? .1 : -.1);
      block.rotation.y = n * .35;
      block.scale.setScalar(.001);
      return block;
    });
    return { side, pan, blocks };
  });
  let tilt = 0;
  return (time, dt) => {
    const { supports, contradicts } = signals.scale;
    tilt = ease(tilt, THREE.MathUtils.clamp((supports - contradicts) * .1, -.3, .3), dt, 3.5);
    beam.rotation.z = tilt + Math.sin(time * 1.3) * .008;
    for (const { side, pan, blocks } of pans) {
      pan.position.set(side * 4.05 * Math.cos(beam.rotation.z), 5.4 + side * 4.05 * Math.sin(beam.rotation.z), 0);
      const count = side < 0 ? supports : contradicts;
      blocks.forEach((block, n) => block.scale.setScalar(ease(block.scale.x, n < count ? 1 : .001, dt, 10)));
    }
  };
}

const LAND = [[62, -105, 17, 40], [44, -98, 13, 26], [22, -101, 9, 11], [-6, -60, 14, 19], [-26, -62, 16, 11], [-44, -70, 10, 5], [72, -40, 9, 16], [50, 12, 11, 20], [62, 18, 8, 12],
  [16, 6, 17, 22], [4, 24, 17, 17], [-20, 25, 15, 11], [58, 85, 14, 52], [42, 85, 13, 40], [25, 48, 10, 11], [20, 79, 11, 8], [30, 108, 12, 14], [12, 103, 9, 7], [-3, 116, 5, 20], [-25, 134, 11, 19], [37, 139, 6, 4], [-42, 173, 5, 4], [-19, 47, 7, 3], [54, -3, 5, 4]];
const onGlobe = (lat: number, lon: number, r: number) => {
  const a = lat * Math.PI / 180, b = lon * Math.PI / 180;
  return new THREE.Vector3(Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)).multiplyScalar(r);
};

/** GlobeRadio: a globe that turns to the chosen city and broadcasts from it. */
function globe(at: THREE.Group): Tick {
  cylinder(at, "#3a2a86", 1.9, .4, 0, .2, 0, 1.7);
  cylinder(at, "#3a2a86", .3, 1.2, 0, .9, 0);
  const frame = group(at, 0, 4.4, 0);
  frame.rotation.z = -.32;
  const ring = mesh(frame, new THREE.TorusGeometry(3.25, .12, 12, 60, Math.PI), "#ffc629");
  ring.rotation.z = -Math.PI / 2;
  ring.rotation.y = Math.PI;
  const earth = group(frame);
  ball(earth, "#4a35b0", 2.85).geometry.dispose();
  (earth.children[0] as THREE.Mesh).geometry = new THREE.SphereGeometry(2.85, 56, 36);
  const spots: THREE.Vector3[] = [];
  for (let i = 0; i < 3400; i++) {
    const y = 1 - 2 * (i + .5) / 3400, lat = Math.asin(y) * 180 / Math.PI, lon = (i * 137.508) % 360 - 180;
    if (LAND.some(([a, b, h, w]) => ((lat - a) / h) ** 2 + ((lon - b) / w) ** 2 < 1)) spots.push(onGlobe(lat, lon, 2.88));
  }
  const dots = new THREE.InstancedMesh(new THREE.CircleGeometry(.085, 8), new THREE.MeshBasicMaterial({ color: "#ffffff" }), spots.length);
  const dummy = new THREE.Object3D();
  spots.forEach((spot, i) => { dummy.position.copy(spot); dummy.lookAt(spot.clone().multiplyScalar(2)); dummy.updateMatrix(); dots.setMatrixAt(i, dummy.matrix); });
  earth.add(dots);
  const masts = CITIES.map(({ lat, lon }) => {
    const mast = group(earth);
    mast.position.copy(onGlobe(lat, lon, 2.85));
    mast.lookAt(mast.position.clone().multiplyScalar(2));
    mast.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), mast.position.clone().normalize());
    cylinder(mast, WHITE, .06, .8, 0, .4, 0, .025);
    ball(mast, RED, .13, 0, .85, 0);
    const waves = [0, 1, 2].map(() => {
      const wave = new THREE.Mesh(new THREE.TorusGeometry(1, .035, 8, 40), new THREE.MeshBasicMaterial({ color: "#ffd84d", transparent: true }));
      wave.rotation.x = Math.PI / 2;
      wave.position.y = .85;
      mast.add(wave);
      return wave;
    });
    return waves;
  });
  let turn = 0;
  return (time, dt) => {
    const { on, city: chosen } = signals.radio;
    const goal = on ? -CITIES[chosen].lon * Math.PI / 180 + .25 : turn + dt * .16;
    const gap = Math.atan2(Math.sin(goal - turn), Math.cos(goal - turn));
    turn += on ? gap * (1 - Math.exp(-dt * 4)) : dt * .16;
    earth.rotation.y = turn;
    masts.forEach((waves, i) => waves.forEach((wave, n) => {
      wave.visible = on && i === chosen;
      const k = (time * .55 + n / 3) % 1;
      wave.scale.setScalar(.15 + k * 1.7);
      wave.position.y = .85 + k * .5;
      wave.material.opacity = 1 - k;
    }));
  };
}

/** Smaller projects: PDF pages, a Light Up board, an EXIT sign, a map pin and a laptop. */
function bench(at: THREE.Group): Tick {
  const pages = group(at, -4.6, 0, -1.4);
  for (let i = 0; i < 9; i++) box(pages, i % 3 ? WHITE : "#f0e6e1", 2.1, .13, 2.8, Math.sin(i * 2) * .09, .07 + i * .14, 0).rotation.y = Math.sin(i * 5) * .09;
  box(pages, RED, 1, .05, .5, -.3, 1.3, -.8);
  for (let i = 0; i < 4; i++) box(pages, "#a9b0ba", 1.4 - (i % 2) * .4, .04, .1, -.12 - (i % 2) * .2, 1.3, .05 + i * .28);

  const board = group(at, -.9, 0, 1.2);
  box(board, INK, 3.3, .3, 3.3, 0, .15, 0);
  const bulbs: THREE.MeshLambertMaterial[] = [];
  const layout = ["*....", "..#.*", ".*.#.", "#...*", "..*.."];
  layout.forEach((row, r) => [...row].forEach((cell, c) => {
    const x = (c - 2) * .62, z = (r - 2) * .62;
    box(board, cell === "#" ? "#4a4f5a" : "#fff3b8", .55, .12, .55, x, .34, z);
    if (cell !== "*") return;
    const glow = ownPaint("#ffe14d", { emissive: "#ffb700", emissiveIntensity: .7 });
    mesh(board, new THREE.SphereGeometry(.2, 16, 12), glow, x, .6, z);
    bulbs.push(glow);
  }));

  const sign = group(at, -.5, 0, -2.6);
  for (const x of [-1.2, 1.2]) cylinder(sign, INK, .08, 3.2, x, 1.6, 0);
  const face = picture(256, 110, ctx => {
    ctx.fillStyle = "#0f8f52";
    ctx.fillRect(0, 0, 256, 110);
    ctx.fillStyle = "#fff";
    ctx.font = "800 82px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("EXIT", 128, 60);
  });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, .22), [paint("#0f8f52"), paint("#0f8f52"), paint("#0f8f52"), paint("#0f8f52"), face, paint("#0f8f52")]);
  panel.position.y = 3.3;
  panel.castShadow = true;
  sign.add(panel);

  const pin = group(at, 2.7, 0, -1.4);
  const tip = cylinder(pin, "#2f6fe4", .04, 1.7, 0, .95, 0, .72);
  tip.castShadow = true;
  ball(pin, "#2f6fe4", .86, 0, 2.25, 0);
  ball(pin, WHITE, .42, 0, 2.3, .58);

  const laptop = group(at, 4.4, 0, 1.3);
  laptop.rotation.y = -.35;
  box(laptop, "#d5dbe2", 2.7, .16, 1.8, 0, .1, 0);
  box(laptop, "#59606c", 2.3, .02, .9, 0, .19, -.2);
  const lid = group(laptop, 0, .16, -.9);
  lid.rotation.x = -.25;
  box(lid, "#d5dbe2", 2.7, 1.8, .1, 0, .9, 0);
  box(lid, picture(256, 160, ctx => {
    ctx.fillStyle = "#1d2440";
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = "#fff";
    ctx.fillRect(48, 34, 160, 92);
    ctx.fillStyle = "#1d2440";
    ctx.fillRect(66, 52, 110, 9);
    ctx.fillRect(66, 70, 76, 9);
    ctx.fillStyle = "#39d47a";
    ctx.fillRect(66, 94, 54, 18);
    ctx.fillStyle = "#cdd3dd";
    ctx.fillRect(128, 94, 54, 18);
  }), 2.45, 1.55, .04, 0, .92, .05);
  return time => {
    bulbs.forEach((bulb, i) => { bulb.emissiveIntensity = .55 + .35 * Math.sin(time * 2 + i * 1.7); });
    pin.position.y = .06 + Math.abs(Math.sin(time * 1.8)) * .28;
  };
}

/** About: books, a graduation cap and a cup. */
function desk(at: THREE.Group): Tick {
  const books = group(at, -2.1, 0, .2);
  [["#f0402f", 4], ["#ffffff", 3.7], ["#2f6fe4", 3.9], ["#ffc629", 3.4]].forEach(([color, w], i) => {
    const book = group(books, 0, .32 + i * .62, 0);
    book.rotation.y = [.12, -.16, .05, .3][i];
    box(book, color as string, w as number, .58, 2.7);
    box(book, "#fff8ea", (w as number) - .12, .4, 2.62, .1, 0, .08);
  });
  const hat = group(books, .1, 2.6, 0);
  hat.rotation.y = .5;
  cylinder(hat, INK, .95, .6, 0, .3, 0, .85);
  box(hat, INK, 2.9, .12, 2.9, 0, .68, 0).rotation.y = Math.PI / 4;
  cylinder(hat, "#ffc629", .1, .1, 0, .78, 0);
  const tassel = group(hat, 1.72, .7, .5);
  cylinder(tassel, "#ffc629", .04, 1.1, 0, -.5, 0);
  cylinder(tassel, "#ffc629", .13, .45, 0, -1.2, 0, .07);
  const cup = group(at, 2.6, 0, .4);
  box(cup, INK, 1.9, .7, 1.9, 0, .35, 0);
  cylinder(cup, "#ffc629", .6, .3, 0, .85, 0, .3);
  cylinder(cup, "#ffc629", .16, .9, 0, 1.4, 0);
  cylinder(cup, "#ffc629", .3, 1.7, 0, 2.6, 0, 1.05);
  for (const side of [-1, 1]) mesh(cup, new THREE.TorusGeometry(.48, .1, 10, 24), "#ffc629", side * 1, 2.75, 0);
  return time => { tassel.rotation.x = Math.sin(time * 1.6) * .12; };
}

/** The end of the line. The flag goes up when a message is ready. */
function mailbox(at: THREE.Group): Tick {
  box(at, "#7b4a2d", .5, 3.2, .5, 0, 1.6, 0);
  const body = group(at, 0, 3.2, 0);
  body.rotation.y = .5;
  box(body, RED, 1.9, 1.1, 3, 0, .55, 0);
  const roof = cylinder(body, RED, .95, 3, 0, 1.1, 0);
  roof.rotation.x = Math.PI / 2;
  const door = cylinder(body, WHITE, .8, .06, 0, 1.05, 1.5);
  door.rotation.x = Math.PI / 2;
  box(body, WHITE, 1.6, .95, .06, 0, .58, 1.5);
  box(body, INK, .5, .14, .1, 0, 1.2, 1.56);
  const flag = group(body, 1, .8, .5);
  box(flag, WHITE, .1, 1.5, .14, 0, .7, 0);
  box(flag, "#2f6fe4", .12, .55, .8, 0, 1.25, -.35);
  let up = 0;
  return (_, dt) => { up = ease(up, signals.mail ? 1 : 0, dt); flag.rotation.x = (1 - up) * 1.5; };
}

export const BUILDERS: Record<string, (at: THREE.Group) => Tick> = {
  "orbit-edge-x": building, "nyc-taxi-insight-agent": city, sciverify: balance, globeradio: globe, more: bench, about: desk, contact: mailbox,
};

/** Oversized electronic parts scattered on the workbench. The robot can bump into them. */
export function component(parent: THREE.Object3D, kind: number, color: string) {
  const part = group(parent);
  if (kind === 0) { // LED
    cylinder(part, color, .56, .2, 0, .1, 0);
    cylinder(part, color, .46, .6, 0, .45, 0);
    ball(part, color, .46, 0, .75, 0);
  } else if (kind === 1) { // resistor
    const body = group(part, 0, .34, 0);
    body.rotation.z = Math.PI / 2;
    cylinder(body, "#f1d9a7", .3, 1.5);
    for (const y of [-.62, .62]) cylinder(body, "#f1d9a7", .36, .34, 0, y, 0);
    ["#7b4a2d", "#e5392f", "#2f7de1"].forEach((band, i) => cylinder(body, band, .312, .15, 0, -.28 + i * .28, 0));
    cylinder(body, "#c5ccd6", .05, 3);
  } else if (kind === 2) { // capacitor
    cylinder(part, "#26324d", .52, 1.4, 0, .7, 0);
    cylinder(part, "#d5dbe2", .45, .04, 0, 1.42, 0);
    box(part, "#dfe6f2", .3, 1.2, .1, 0, .7, .49);
  } else { // screw
    cylinder(part, "#c5ccd6", .56, .26, 0, .13, 0, .46);
    box(part, "#7d8592", .8, .06, .13, 0, .25, 0);
    box(part, "#7d8592", .13, .06, .8, 0, .25, 0);
  }
  return part;
}
