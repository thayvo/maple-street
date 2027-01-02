import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  CueSession,
  SpeakingEngine,
  partOne,
  partThree,
  discussion,
} from "../../src/learning/speaking.ts";
import {
  amount,
  checkChange,
  questions,
  WritingEngine,
  describeSeries,
} from "../../src/learning/writing.ts";
const data = JSON.parse(
  readFileSync("content/ielts/speaking-studio.json", "utf8"),
);
test("legacy prompt parity, every combination and eight turns", () => {
  const engine = new SpeakingEngine(data);
  let count = 0;
  for (let i = 0; i < data.topics.length; i++)
    for (let j = 0; j < data.roles.length; j++)
      for (let k = 0; k < data.limits.length; k++)
        for (let t = 0; t < 8; t++) {
          const card = engine.card([i, j, k], t);
          const expected = data.templates[(i + j + k) % 5][t]
            .replaceAll("{topic}", data.topics[i].en)
            .replaceAll("{role}", data.roles[j])
            .replaceAll("{limit}", data.limits[k]);
          assert.equal(card.prompt, expected);
          assert.doesNotMatch(card.prompt, /[{}]/);
          count++;
        }
  assert.equal(count, 24000);
});
test("legacy draft restored with no clip persistence", () => {
  const e = new SpeakingEngine(data, { "0-0-0-3": "old", "400-1-0-1": "bad" });
  assert.equal(e.recent().draft, "old");
  e.record([0, 0, 0], 3, "clip");
  e.write([0, 0, 0], 4, "new");
  const restored = new SpeakingEngine(data, e.localDrafts());
  assert.equal(restored.recent().key, "0-0-0-4");
  assert.equal(restored.card([0, 0, 0], 3).clip, undefined);
  restored.write([0, 0, 0], 4, " ");
  assert.equal(restored.recent().draft, "old");
});
test("cue timers, notes and follow-up boundaries", () => {
  const cue = new CueSession(1000);
  cue.notes = "park";
  assert.equal(cue.phase(60999).seconds, 1);
  assert.equal(cue.phase(61000).seconds, 120);
  assert.ok(cue.phase(181000).question);
  assert.equal(cue.notes, "park");
});
test("models stay hidden until a personal attempt", () => {
  const e = new SpeakingEngine(data);
  assert.equal(
    e.model("home", () => assert.fail()),
    undefined,
  );
  assert.equal(e.practice("home", " "), "retry-required");
  assert.equal(
    e.practice("home", partOne.home + " My kitchen."),
    "open-response-practiced",
  );
  assert.equal(
    e.model("home", () => "model"),
    "model",
  );
  assert.equal(
    e.model("routine", () => assert.fail()),
    undefined,
  );
  for (const k of Object.keys(partThree)) assert.equal(discussion(k).length, 7);
});
test("restore chart progress, reject distractors and complete all 13", () => {
  let w = new WritingEngine();
  assert.equal(questions.length, 13);
  for (const q of questions) {
    assert.equal(w.next().id, q.id);
    assert.ok(!w.submit(q.id, q.answers[1]).correct);
    assert.ok(w.submit(q.id, q.answers[0]).correct);
    w = new WritingEngine(w.snapshot());
  }
  assert.equal(w.next(), undefined);
  assert.equal(w.snapshot().missed.length, 13);
});
for (const [form, value, unit] of [
  ["by", 20, "USD"],
  ["of", 20, "USD"],
  ["to", 60, "USD"],
  ["percent", 25, "%"],
])
  test("price change " + form, () => {
    const c = { from: 80, to: 60, unit: "USD" };
    const validate = (payload) =>
      checkChange(
        c,
        form === "of" ? "noun" : "verb",
        "decrease",
        form,
        payload,
      );
    assert.ok(validate({ form, values: [value], unit }));
    assert.ok(!validate({ form, values: [value], unit: "VND" }));
    assert.ok(!validate({ form, values: [80], unit }));
    assert.ok(
      !validate({ form: form === "to" ? "by" : "to", values: [value], unit }),
    );
  });
test("percentage points are not relative changes", () => {
  const c = { from: 40, to: 55, unit: "%" };
  assert.deepEqual(amount(c, "percentage-points"), {
    values: [15],
    unit: "percentage points",
  });
  assert.equal(amount(c, "percent").values[0], 37.5);
  assert.throws(() => amount({ ...c, from: 0 }, "percent"));
  assert.throws(() => amount({ ...c, unit: "USD" }, "percentage-points"));
});
test("ordered endpoints and trend features", () => {
  const c = { from: 18, to: 24, unit: "million VND" };
  assert.ok(
    checkChange(c, "verb", "increase", "from-to", {
      form: "from-to",
      values: [18, 24],
      unit: c.unit,
    }),
  );
  assert.ok(describeSeries([5, 5, 5]).stable);
  assert.deepEqual(describeSeries([3, 6, 4, 8]), {
    peak: 8,
    stable: false,
    fluctuates: true,
  });
});
