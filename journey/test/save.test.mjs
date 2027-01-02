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
  restore();
  const learning = { ...fresh("Practice"), seen: ["Mia"] };
  write({ stage: 2, version: 2, words: [], completed: [], learning });
  const a = { ...restore().save.learning, mode: "Challenge" };
  assert.equal(evidence(a, "Mia", false), "assisted");
  assert.equal(evidence(a, "Sam", true), "sample");
  assert.equal(evidence(a, "Sam", false), "typed");
});
test("independent recovery and stale tab protection", () => {
  const m = memory(),
    pose = spawn(3);
  pose.camera.zoom = 900;
  pose.house = { tap: 1 };
  pose.milo = null;
  const raw = JSON.stringify({
    stage: 3,
    pose,
    words: ["Jar", false, "Moss"],
    learning: { mode: "Practice", seen: [], session: 42 },
  });
  m.set(key, raw);
  const { save, notice } = restore();
  assert.ok(notice);
  assert.equal(save.stage, 3);
  assert.deepEqual(save.words, ["Jar", "Moss"]);
  assert.deepEqual(save.pose.camera, spawn(3).camera);
  assert.equal(save.pose.house.bowl, "floor");
  assert.equal(save.learning.session, undefined);
  assert.equal(save.pose.milo.z, pose.player.z);
  assert.ok(write(save));
  assert.ok([...m.values()].includes(raw));
  m.set(key, JSON.stringify({ ...save, stage: 4 }));
  assert.equal(write(save), false);
  pose.player = { x: 100, z: 100 };
  assert.deepEqual(
    parse(JSON.stringify({ stage: 3, pose, words: [] })).pose.player,
    pose.safeSpawn,
  );
});
for (const count of [4999, 5000, 5001, 5029, 10000])
  test("round trip " + count, () => {
    memory();
    restore();
    const words = Array.from({ length: count }, (_, i) => "vocab.term-" + i);
    assert.ok(write({ stage: 4, version: 2, words, completed: [] }));
    assert.deepEqual(restore().save.words, words);
  });
test("keep legacy spelling when meeting its ID and report quota", () => {
  const m = memory();
  m.set(
    key,
    JSON.stringify({
      stage: 4,
      words: ["Front door", "vocab.front-door", "Front door", "Jar"],
    }),
  );
  const s = restore().save;
  assert.deepEqual(s.words, ["Front door", "Jar"]);
  globalThis.localStorage.setItem = () => {
    throw Error("quota");
  };
  assert.equal(write({ ...s, words: [...s.words, "New"] }), false);
  assert.equal(restore().save.stage, 4);
});
import { SyncCoordinator } from "../src/Offline.ts";
test("conflict retains event ID and only matching ack commits", async () => {
  const sync = new SyncCoordinator();
  let commits = 0;
  const store = {
    scope: "guest",
    pending: async () => [
      { scope: "guest", id: "id1", event: { eventId: "id1" } },
    ],
    transaction: async (_, f) =>
      f({
        put: (r) => {
          assert.ok(r.acked);
          commits++;
        },
      }),
  };
  for (const [status, scope, outcome] of [
    [409, "guest", "conflict"],
    [200, "other", "pending"],
    [200, "guest", "done"],
  ]) {
    assert.equal(
      await sync.flush(store, async (_, e) => {
        assert.equal(e.eventId, "id1");
        return { status, scope, eventId: e.eventId };
      }),
      outcome,
    );
  }
  assert.equal(commits, 1);
});
