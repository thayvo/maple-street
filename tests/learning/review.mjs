import assert from "node:assert/strict";
import { test } from "node:test";
import { ReviewEngine } from "../../src/learning/review.ts";
import { PersistentOutbox } from "../../src/learning/outbox.ts";
import { GrammarEngine } from "../../src/learning/grammar.ts";
const grammar = new GrammarEngine();
for (const [input, output] of [
  [
    "The government should reduces pollution.",
    "The government should reduce pollution.",
  ],
  [
    "It helps reduce the finance burden.",
    "It helps reduce the financial burden.",
  ],
  [
    "People are at risk of sustain serious injuries.",
    "People are at risk of sustaining serious injuries.",
  ],
  [
    "There was an increase by 15 million VND.",
    "There was an increase of 15 million VND.",
  ],
  ["The number of vehicles increased to 20 percent.", null],
  ["Can you give my dog some waters?", "Can you give my dog some water?"],
  ["My dog need water.", "My dog needs water."],
  ["We bought two bottle.", "We bought two bottles."],
  ["I ate a apple.", "I ate an apple."],
  ["Yesterday I go to work.", "Yesterday I went to work."],
  ["I want to going home.", "I want to go home."],
  ["It was more easier.", "It was easier."],
  ["People which live nearby.", "People who live nearby."],
  ["Because it was late.", null],
  ["I did a mistake.", "I made a mistake."],
])
  test(input, () => {
    const [m] = grammar.inspect(input, "dog-water");
    assert.equal(m.suggestedCorrection, output);
    assert.ok(m.explanation && m.followUp && input.slice(m.start, m.end));
  });
test("avoid overcorrecting beverage orders", () =>
  assert.deepEqual(grammar.inspect("We ordered some waters."), []));
const info = {
  questionId: "q",
  vocabularyId: "v",
  vi: "Hãy xin nước.",
  topic: "pets",
  npcId: "7",
  districtId: "d",
};
const event = (eventId, status = "correct-independently", hintLevel = 0) => ({
  eventId,
  questionId: "q",
  status,
  hintLevel,
  attemptId: eventId,
  contentVersion: "1",
  schemaVersion: "1",
});
const day = 86400000;
test("spacing and distinct days", () => {
  const r = new ReviewEngine(),
    card = r.see(info, 0);
  assert.equal(card.state, "seen");
  r.see(info, 0, true);
  assert.equal(card.state, "saved");
  for (const n of [1, 3, 7, 14, 30, 60, 90]) {
    const t = card.due;
    r.record(event(String(n)), t);
    assert.equal(card.due, t + day * n);
    r.record(event("early" + n), t + 100);
  }
  assert.equal(card.streak, 7);
  assert.equal(card.state, "mastered");
});
test("retry translation and mistake recovery", () => {
  const r = new ReviewEngine(),
    c = r.see(info, 0, true);
  r.record(event("a", "incorrect"), 0, "grammar.modal");
  assert.equal(r.resume()[0].vi, info.vi);
  for (const f of [
    { saved: true },
    { topic: "pets" },
    { npcId: "7" },
    { districtId: "d" },
    { wrong: true },
    { due: true },
    { grammarRuleId: "grammar.modal" },
    { unusedDays: 10 },
  ])
    assert.equal(r.select(day * 11, f).length, 1);
  const resumed = new ReviewEngine(JSON.parse(JSON.stringify(r.data)));
  assert.equal(resumed.resume()[0].vi, c.vi);
  resumed.record(event("b", "model-answer-viewed", 5), 100);
  assert.equal(resumed.data.cards[0].streak, 0);
  resumed.record(event("c"), day);
  resumed.record(event("c"), day);
  for (const period of ["day", "week", "month"]) {
    const stats = resumed.stats(period);
    assert.equal(stats.repairs, 1);
    assert.equal(stats.assisted, 1 / 3);
    assert.equal(stats.rules[0][0], "grammar.modal");
    assert.equal(stats.independent, 1 / 3);
  }
});
test("outbox reload, idempotence and profile isolation", () => {
  let rows = {};
  const db = {
    insertOnce(p, e) {
      rows[p + e.eventId] ??= { p, e };
    },
    pending(p) {
      return Object.values(rows)
        .filter((row) => row.p === p && !row.ack)
        .map((row) => row.e);
    },
    acknowledge(p, id) {
      rows[p + id].ack = true;
    },
  };
  const open = (p) => new PersistentOutbox(db, p, { sessionId: "s" });
  const a = open("guest:a");
  a.append({ ...event("1"), input: "secret", audio: "private" });
  rows = JSON.parse(JSON.stringify(rows));
  const b = open("guest:a");
  b.append(event("1"));
  assert.equal(b.pending().length, 1);
  assert.doesNotMatch(JSON.stringify(rows), /secret|private/);
  assert.equal(open("account:a").pending().length, 0);
  b.acknowledge("1");
  a.append(event("1"));
  assert.equal(b.pending().length, 0);
});
test("model preview is not a second answer", () => {
  const r = new ReviewEngine();
  r.see(info, 0);
  r.record({ ...event("preview", "model-answer-viewed", 5), kind: "hint" }, 1);
  r.record({ ...event("submit", "model-answer-viewed", 5), kind: "answer" }, 2);
  assert.equal(r.stats("week").attempts, 1);
  assert.equal(r.stats("week").independent, 0);
});
