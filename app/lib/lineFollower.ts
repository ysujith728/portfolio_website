export type Move = "forward" | "left" | "right" | "stop";

/** The four cases in the Autostrider.ino loop. True means the sensor sees the black line. */
export function decide(left: boolean, right: boolean): Move {
  if (left && right) return "forward";
  if (left) return "left";
  if (right) return "right";
  return "stop";
}
