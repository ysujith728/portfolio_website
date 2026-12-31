// A differential-drive robot running the decision table from Autostrider.ino.
export const WIDTH = 640, HEIGHT = 340, LINE_WIDTH = 34;
const WHEEL_BASE = 36, SENSOR_AHEAD = 26, SENSOR_SIDE = 9;

export type Move = "forward" | "left" | "right" | "stop";
export interface Robot { x: number; y: number; angle: number; move: Move; sinceRead: number; left: boolean; right: boolean; travelled: number; /** Seconds since it last moved forward. */ turning: number }

const TRACK = Array.from({ length: 720 }, (_, i) => {
  const a = i / 720 * Math.PI * 2;
  const r = 1 + .17 * Math.sin(3 * a);
  return { x: WIDTH / 2 + 225 * r * Math.cos(a), y: HEIGHT / 2 + 112 * r * Math.sin(a) };
});
export const trackPoints = () => TRACK;

export function onLine(x: number, y: number) {
  let best = Infinity;
  for (const p of TRACK) best = Math.min(best, (p.x - x) ** 2 + (p.y - y) ** 2);
  return best <= (LINE_WIDTH / 2) ** 2;
}

/** The four cases in the Arduino loop. True means the sensor sees the black line. */
export function decide(left: boolean, right: boolean): Move {
  if (left && right) return "forward";
  if (left) return "left";
  if (right) return "right";
  return "stop";
}

export function sensors(robot: Robot) {
  const cos = Math.cos(robot.angle), sin = Math.sin(robot.angle);
  const at = (side: number) => ({ x: robot.x + SENSOR_AHEAD * cos - side * sin, y: robot.y + SENSOR_AHEAD * sin + side * cos });
  // Screen y grows downward, so the robot's left is the negative side.
  return { left: at(-SENSOR_SIDE), right: at(SENSOR_SIDE) };
}

export function startRobot(): Robot {
  const [a, b] = TRACK;
  return { x: a.x, y: a.y, angle: Math.atan2(b.y - a.y, b.x - a.x), move: "forward", sinceRead: Infinity, left: true, right: true, travelled: 0, turning: 0 };
}

/** Advance by `dt` seconds. Sensors are read only every `interval` seconds, like delay() in the sketch. */
export function stepRobot(previous: Robot, dt: number, speed: number, interval: number): Robot {
  const robot = { ...previous, sinceRead: previous.sinceRead + dt };
  if (robot.sinceRead >= interval) {
    const at = sensors(robot);
    robot.left = onLine(at.left.x, at.left.y);
    robot.right = onLine(at.right.x, at.right.y);
    robot.move = decide(robot.left, robot.right);
    robot.sinceRead = 0;
  }
  if (robot.move === "forward") {
    robot.x += Math.cos(robot.angle) * speed * dt;
    robot.y += Math.sin(robot.angle) * speed * dt;
    robot.travelled += speed * dt;
    robot.turning = 0;
  } else if (robot.move !== "stop") {
    // Wheels run in opposite directions, so the robot pivots on the spot.
    robot.angle += (robot.move === "left" ? -1 : 1) * 2 * speed / WHEEL_BASE * dt;
    robot.turning += dt;
  }
  return robot;
}
