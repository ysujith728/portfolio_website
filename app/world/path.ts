export interface Spot { x: number; z: number }

// The name as one continuous stroke. x runs right, y runs up, and lowercase letters are one unit tall.
const NAME: [number, number][] = [
  [-1.15, .05], [-.55, .06], [-.05, .42], [.32, .92], [.5, 1.12], [.6, .98], [.66, .72], [.86, .4], [.82, .08], [.5, -.05], [.22, .03],
  [.34, .16], [.8, .02], [1.18, .2], [1.42, .66], [1.55, 1], [1.66, .96], [1.66, .5], [1.76, .12], [2.04, -.02], [2.34, .2], [2.52, .66], [2.62, 1], [2.72, .96], [2.72, .45], [2.84, .1],
  [3.08, .08], [3.3, .42], [3.48, .94], [3.6, 1], [3.64, .6], [3.62, -.3], [3.5, -1], [3.2, -1.3], [2.94, -1.12], [3.06, -.72], [3.5, -.3], [3.95, .12], [4.2, .56],
  [4.36, .96], [4.48, .97], [4.5, .5], [4.62, .1], [4.86, .06], [5.1, .42], [5.28, 1.1], [5.4, 1.78], [5.52, 1.78], [5.52, 1.1], [5.54, .45], [5.68, .08], [5.94, .08],
  [6.24, .5], [6.52, 1.2], [6.66, 1.9], [6.54, 2.24], [6.36, 2.02], [6.32, 1.3], [6.32, .5], [6.35, .06], [6.44, .1], [6.5, .55], [6.72, .94], [7, .98], [7.16, .7], [7.18, .3], [7.32, .04], [7.65, .04],
];
export const SCALE = 3.5;
const MIDDLE = 3.25;
const place = ([x, y]: readonly [number, number]): Spot => ({ x: (x - MIDDLE) * SCALE, z: -(y - .45) * SCALE });

export const DOTS = ([[3.62, 1.52], [4.46, 1.52]] as [number, number][]).map(place);
export const CROSSBAR = ([[5.1, 1.36], [5.92, 1.42]] as [number, number][]).map(place);

const ROUTE: [number, number][] = [
  [20, 1.6], [25, 4], [26, 11], [25, 20], [28, 26], [35, 28], [44, 28], [50, 32], [48, 39], [38, 42], [26, 43], [18, 47], [12, 51], [5, 52],
  [-4, 52], [-9, 57], [-4, 63], [8, 65], [19, 70], [27, 73], [35, 74], [44, 74], [50, 78], [48, 85], [38, 88], [26, 89], [18, 93], [12, 97], [5, 98],
  [-4, 98], [-9, 103], [-4, 109], [8, 111], [19, 116], [27, 119], [35, 120], [44, 120], [50, 124], [48, 131], [38, 135], [26, 137], [16, 142], [8, 144.5], [1, 145],
];

function spline(points: Spot[]) {
  const out: Spot[] = [];
  const at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    // Centripetal spacing keeps tight letter turns free of loops.
    const gap = (p: Spot, q: Spot) => Math.max(1e-4, Math.hypot(q.x - p.x, q.z - p.z) ** .5);
    const t1 = gap(a, b), t2 = t1 + gap(b, c), t3 = t2 + gap(c, d);
    const mix = (p: Spot, q: Spot, from: number, to: number, t: number) => {
      const k = (t - from) / (to - from);
      return { x: p.x + (q.x - p.x) * k, z: p.z + (q.z - p.z) * k };
    };
    for (let s = 0; s < 28; s++) {
      const t = t1 + (t2 - t1) * s / 28;
      const p = mix(a, b, 0, t1, t), q = mix(b, c, t1, t2, t), r = mix(c, d, t2, t3, t);
      out.push(mix(mix(p, q, 0, t2, t), mix(q, r, t1, t3, t), t1, t2, t));
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

export const STEP = .1;
function build() {
  const raw = spline([...NAME.map(place), ...ROUTE.map(([x, z]) => ({ x, z }))]);
  const even: Spot[] = [raw[0]];
  let carry = 0;
  for (let i = 1; i < raw.length; i++) {
    const a = raw[i - 1], b = raw[i], length = Math.hypot(b.x - a.x, b.z - a.z);
    let along = STEP - carry;
    for (; along <= length; along += STEP) even.push({ x: a.x + (b.x - a.x) * along / length, z: a.z + (b.z - a.z) * along / length });
    carry = length - (along - STEP);
  }
  // Round off what is left of the corners between control points.
  let line = even;
  for (let pass = 0; pass < 14; pass++) line = line.map((p, i) => {
    const a = line[Math.max(0, i - 3)], b = line[Math.min(line.length - 1, i + 3)];
    return { x: p.x / 2 + (a.x + b.x) / 4, z: p.z / 2 + (a.z + b.z) / 4 };
  });
  return line;
}
export const LINE = build();
export const LENGTH = (LINE.length - 1) * STEP;

export function nearest(x: number, z: number) {
  let best = 0, distance = Infinity;
  for (let i = 0; i < LINE.length; i++) {
    const d = (LINE[i].x - x) ** 2 + (LINE[i].z - z) ** 2;
    if (d < distance) { distance = d; best = i; }
  }
  return { along: best * STEP, distance: Math.sqrt(distance) };
}

export function pointAt(along: number): Spot {
  const i = Math.max(0, Math.min(LINE.length - 1.001, along / STEP)), a = LINE[Math.floor(i)], b = LINE[Math.floor(i) + 1], k = i % 1;
  return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k };
}

/** Heading over a short window, so the robot turns smoothly through tight letters. */
export function headingAt(along: number) {
  const a = pointAt(along - .55), b = pointAt(along + .55);
  return Math.atan2(b.x - a.x, b.z - a.z);
}

export const NAME_END = nearest(place([7.65, .04]).x, place([7.65, .04]).z).along;

export interface Station { id: string; along: number; prop: Spot; ground: string; /** Height the camera looks at. */ lift: number }
const station = (id: string, ground: string, prop: [number, number], stop: [number, number], lift = 1.2): Station =>
  ({ id, ground, lift, prop: { x: prop[0], z: prop[1] }, along: nearest(stop[0], stop[1]).along });

export const START_GROUND = "#ffc629";
export const STATIONS = [
  station("orbit-edge-x", "#97dcc4", [37, 19], [37, 28]),
  station("nyc-taxi-insight-agent", "#8dbbff", [3, 43], [3, 52]),
  station("sciverify", "#f5a9c9", [37, 65], [37, 74], 2.5),
  station("globeradio", "#b7a5ff", [3, 89], [3, 98], 2.9),
  station("more", "#ff9d73", [37, 111], [37, 120]),
  station("about", "#8ed7ec", [36, 127.6], [35, 135.7], 1.8),
  station("contact", "#ffc629", [1, 137.5], [2, 145], 1.8),
];
