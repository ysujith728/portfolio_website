// A small port of ArrivalMonitor in orbit-edge-x (orbit_edge/arrival/monitor.py).
export type ArrivalStatus = "waiting" | "arrived" | "missing" | "late" | "unverifiable";

export interface Watch {
  status: ArrivalStatus;
  deadline: number;
  /** Set once the next camera has been down, and never cleared. */
  blind: boolean;
}

export const startWatch = (deadline: number): Watch => ({ status: "waiting", deadline, blind: false });

/** `seen` means the person is in front of the next camera at this moment. */
export function stepWatch(watch: Watch, now: number, cameraOn: boolean, seen: boolean): Watch {
  if (cameraOn && seen) {
    if (watch.status === "waiting") return { ...watch, status: now <= watch.deadline ? "arrived" : "late" };
    if (watch.status === "missing") return { ...watch, status: "late" };
  }
  if (watch.status !== "waiting") return watch;
  const blind = watch.blind || !cameraOn;
  if (now <= watch.deadline) return blind === watch.blind ? watch : { ...watch, blind };
  // A camera that was down cannot prove that anyone is missing.
  return { ...watch, blind, status: blind ? "unverifiable" : "missing" };
}
