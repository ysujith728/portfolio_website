import { test } from "node:test";
import assert from "node:assert/strict";
import { startWatch, stepWatch } from "../app/lib/arrival";
import { checkSql } from "../app/lib/sqlGate";
import { decide } from "../app/lib/lineFollower";
import { LENGTH, LINE, NAME_END, STATIONS, headingAt, nearest, pointAt } from "../app/world/path";
import { PROJECTS } from "../app/data/projects";
import { RESUME_PROJECTS } from "../app/data/profile";

function watch(arrives: number | null, cameraOn: (t: number) => boolean) {
  let state = startWatch(6);
  const seen: string[] = [];
  for (let t = 0; t <= 9; t += .1) {
    state = stepWatch(state, t, cameraOn(t), arrives !== null && t >= arrives);
    if (seen.at(-1) !== state.status) seen.push(state.status);
  }
  return seen;
}

test("arrival watch separates missing people from missing evidence", () => {
  assert.deepEqual(watch(4, () => true), ["waiting", "arrived"]);
  assert.deepEqual(watch(8, () => true), ["waiting", "missing", "late"]);
  assert.deepEqual(watch(null, () => true), ["waiting", "missing"]);
  assert.deepEqual(watch(null, t => t < 2 || t > 3), ["waiting", "unverifiable"]);
  assert.deepEqual(watch(4, () => false), ["waiting", "unverifiable"]);
  assert.deepEqual(watch(4, t => t > 3), ["waiting", "arrived"]);
});

test("SQL gate behaves like the project's pattern", () => {
  assert.equal(checkSql("SELECT 1").allowed, true);
  assert.equal(checkSql("  with a as (select 1) select * from a").allowed, true);
  assert.equal(checkSql("DROP VIEW trips").allowed, false);
  assert.equal(checkSql("SELECTED").allowed, false);
  assert.equal(checkSql("SELECT 1;").gap, false);
  assert.equal(checkSql("SELECT 1; DROP VIEW trips").gap, true);
});

test("the robot uses the sketch's four rules", () => {
  assert.deepEqual([decide(true, true), decide(true, false), decide(false, true), decide(false, false)], ["forward", "left", "right", "stop"]);
});

test("the line reaches every station in order", () => {
  const stops = STATIONS.map(s => s.along);
  assert.deepEqual(stops, [...stops].sort((x, y) => x - y));
  assert.ok(stops[0] > NAME_END && stops[stops.length - 1] <= LENGTH);
  for (const s of STATIONS) {
    const p = pointAt(s.along);
    assert.ok(nearest(s.prop.x, s.prop.z).distance > 4, s.id + " model sits clear of the line");
    assert.ok(Math.hypot(p.x - s.prop.x, p.z - s.prop.z) < 12, s.id + " stop is beside its model");
  }
  assert.ok(LINE.every(p => Number.isFinite(p.x) && Number.isFinite(p.z)));
  assert.ok(Number.isFinite(headingAt(0)) && Number.isFinite(headingAt(LENGTH)));
});

test("project references resolve", () => {
  const ids = new Set(PROJECTS.map(p => p.id));
  assert.equal(ids.size, PROJECTS.length);
  for (const id of RESUME_PROJECTS) assert.ok(ids.has(id), id);
  for (const p of PROJECTS) assert.ok(p.points.length >= 3 && p.concepts.length >= 4, p.id + " has specs and concepts");
  for (const p of PROJECTS) if (p.how?.some(h => h.file)) assert.ok(p.repo, p.id);
});
