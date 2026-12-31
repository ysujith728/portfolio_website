import { test } from "node:test";
import assert from "node:assert/strict";
import { startWatch, stepWatch } from "../app/lib/arrival";
import { checkSql } from "../app/lib/sqlGate";
import { decide, startRobot, stepRobot } from "../app/lib/lineFollower";
import { answer } from "../app/lib/answers";
import { PROJECTS } from "../app/data/projects";
import { RESUME_PROJECTS, SKILLS } from "../app/data/profile";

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

function drive(speed: number, interval: number, seconds: number) {
  let robot = startRobot();
  for (let t = 0; t < seconds; t += 1 / 120) robot = stepRobot(robot, 1 / 120, speed, interval);
  return robot;
}

test("line follower uses the sketch's table and its controls matter", () => {
  assert.deepEqual([decide(true, true), decide(true, false), decide(false, true), decide(false, false)], ["forward", "left", "right", "stop"]);
  const steady = drive(90, .04, 60);
  assert.notEqual(steady.move, "stop");
  assert.ok(steady.travelled > 1500, "completes at least one lap: " + steady.travelled);
  assert.equal(drive(160, .3, 60).move, "stop");
  assert.ok(drive(130, .1, 20).turning > 1.5, "overshoots instead of advancing");
});

test("answers stay within published facts", () => {
  assert.equal(answer("Tell me about SciVerify").projectId, "sciverify");
  assert.equal(answer("what is orbit edge x?").projectId, "orbit-edge-x");
  assert.equal(answer("What is Sujith’s CGPA?").section, "experience");
  assert.equal(answer("how do I contact sujith").section, "contact");
  assert.equal(answer("What are Sujith’s best projects?").projectId, "orbit-edge-x");
  assert.equal(answer("What programming languages does Sujith know?").section, "skills");
  assert.match(answer("Does Sujith use React?").text, /^React/);
  assert.match(answer("Does Sujith know Figma").text, /none of the projects/);
  assert.equal(answer("what is the weather in Paris").section, undefined);
});

test("project references resolve", () => {
  const ids = new Set(PROJECTS.map(p => p.id));
  assert.equal(ids.size, PROJECTS.length);
  for (const id of [...SKILLS.flatMap(s => s.projects), ...RESUME_PROJECTS.map(p => p.id)]) assert.ok(ids.has(id), id);
  for (const p of PROJECTS) if (p.how?.some(h => h.file)) assert.ok(p.repo, p.id);
});
