import { test } from "node:test";
import assert from "node:assert/strict";
import {
  restore,
  spawn,
  parse,
  write,
  key,
  backup,
} from "../src/SaveSystem.ts";
function memory() {
  const m = new Map();
  globalThis.localStorage = {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, v),
  };
  return m;
}
for (let stage = 0; stage <= 6; stage++)
  test("reload " + stage, () => {
    const m = memory();
    m.set("mapleV1", JSON.stringify({ stage, words: ["Jar"] }));
    const save = restore().save;
    assert.equal(save.stage, stage);
    save.pose = spawn(stage);
    assert.equal(
      save.pose.location,
      [0, 5, 6].includes(stage) ? "home" : "street",
    );
    save.pose.camera.yaw = 0.51;
    assert.ok(write(save));
    assert.deepEqual(restore().save, save);
  });
test("recover, quarantine, prefer backup and never merge guest/account", () => {
  const m = memory();
  m.set(key, "{");
  m.set("mapleV1", JSON.stringify({ stage: 4, words: ["Moss"] }));
  m.set(key + ":user:X", JSON.stringify({ stage: 6, words: ["Jar"] }));
  const { save, notice } = restore();
  assert.ok(notice);
  assert.equal(save.stage, 4);
  assert.deepEqual(save.words, ["Moss"]);
  assert.ok(write({ ...save, stage: 5 }));
  assert.ok([...m.values()].includes("{"));
  m.set(key, "broken");
  assert.equal(restore().save.stage, 5);
  m.set(backup, "[]");
  assert.equal(restore().save.stage, 4);
  assert.equal(parse('{"stage":3,"words":[],"accountId":2}'), undefined);
});
test("archive failure protects source", () => {
  const m = memory();
  m.set(key, "bad");
  globalThis.localStorage.setItem = () => {
    throw Error("quota");
  };
  assert.equal(write(restore().save), false);
  assert.equal(m.get(key), "bad");
});
import { fresh, evidence } from "../src/Attempts.ts";
test("hint exposure survives reload and mode switch, never grants independent credit", () => {
  memory();
  const learning = { ...fresh("Practice"), seen: ["Mia"] };
  write({ stage: 2, version: 2, words: [], completed: [], learning });
  const a = { ...restore().save.learning, mode: "Challenge" };
  assert.equal(evidence(a, "Mia", false), "assisted");
  assert.equal(evidence(a, "Sam", true), "sample");
  assert.equal(evidence(a, "Sam", false), "typed");
});
