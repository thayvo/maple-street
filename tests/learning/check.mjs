import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import {
  ContentRepository,
  ContentValidator,
  SpeakingPractice,
  QuestPractice,
} from "../../src/learning/repository.ts";
import { VocabularyEngine, vocab } from "../../src/learning/catalog.ts";
import {
  ExerciseEngine,
  OfflineQueue,
  AnswerEvaluator,
  DialogueEngine,
  HintEngine,
} from "../../src/learning/practice.ts";
import { districts } from "../../city.js";
const r = (p) => readFileSync(p, "utf8");
const src = {
  parts: Array.from({ length: 9 }, (_, i) =>
    r("vocabulary/part-0" + i + ".tsv"),
  ),
  ielts: r("ielts.tsv"),
  local: r("content/vocabulary/local.tsv"),
  pilot: r("content/sentences/pilot.txt"),
  dialogues: r("content/dialogues/pilot.txt"),
  speaking: r("content/ielts/speaking.txt"),
  paths: r("content/objects/paths.txt"),
  chains: r("content/quests/chains.txt"),
  milo: r("content/quests/milo.txt"),
};
const repo = new ContentRepository(src);
const senses = repo.entries.flatMap((e) => e.senses);
test("migration and provenance", () => {
  assert.equal(repo.legacy.size, 5000);
  assert.equal(repo.entries.length, 5029);
  assert.equal(senses.filter((s) => s.license === "CC BY-SA 4.0").length, 4980);
  assert.match(r("vocabulary/ATTRIBUTION.txt"), /thichhoc-dict/);
  const lookup = new VocabularyEngine(repo.entries);
  for (const line of [...src.parts, src.local]
    .join("\n")
    .trim()
    .split("\n")
    .filter(Boolean)) {
    const [word, ipa] = line.split("\t");
    const e = lookup.lookup(repo.legacy.get(word));
    assert.equal(e.headword, word);
    assert.equal(e.ipa.original, ipa);
  }
  assert.equal(
    senses.filter((s) => s.review === "automated").flatMap((s) => s.examples)
      .length,
    152,
  );
  const old = JSON.parse(r("content/objects/legacy.json"));
  for (const d of districts)
    for (const n of d.staff)
      assert.equal(
        old.districts.find((o) => o.legacyId === d.id).staff[n.id],
        n.name,
      );
  for (const name of Object.values(old.objects))
    assert.ok(r("game.js").includes('"' + name + "|"));
});
test("pilot totals and object bindings", () => {
  assert.equal(
    senses.filter((s) => s.review === "unreviewed").flatMap((s) => s.examples)
      .length,
    300,
  );
  assert.deepEqual(
    [
      repo.dialogues.length,
      repo.exercises.length,
      repo.quests.length,
      repo.scenarios.length,
    ],
    [10, 100, 5, 5],
  );
  const v = new VocabularyEngine(repo.entries, [
    {
      objectId: "fixture",
      districtId: "demo",
      vocabularyIds: [vocab("moss"), vocab("rock")],
    },
  ]);
  assert.equal(v.lessons("fixture").length, 2);
  for (const p of repo.paths) assert.equal(p.levels.length, 6);
});
test("strict boundaries", () => {
  for (const f of readdirSync("src/learning").filter((f) => f.endsWith(".ts")))
    assert.doesNotMatch(
      r("src/learning/" + f),
      /(?:from\s*|import\s*\(?\s*)["'](?:three|@?babylon|react)|\b(?:document|window|localStorage)\b|fetch\s*\(/i,
    );
});
test("duplicate and dangling IDs rejected", () => {
  assert.throws(
    () =>
      new ContentRepository({
        ...src,
        paths: src.paths.replace("freight", "unknown"),
      }),
    /Broken/,
  );
  assert.throws(
    () =>
      new ContentValidator().check({
        ...repo,
        entries: [...repo.entries, repo.entries[0]],
      }),
    /Duplicate/,
  );
});
test("all clozes, retries, assisted recall, privacy", () => {
  for (const { question: q } of repo.exercises) {
    assert.match(q.prompt, /___/);
    const sink = new OfflineQueue(),
      ex = new ExerciseEngine(q, sink);
    assert.ok(ex.submit("private input", "a", "1").retry);
    assert.equal(ex.retry().vi, q.vi);
    assert.equal(
      ex.submit(q.answers[0], "b", "2").event.status,
      "correct-independently",
    );
    ex.viewHint(2, "b", "h1");
    assert.equal(
      ex.submit(q.answers[0], "c", "3").event.status,
      "correct-after-hint",
    );
    ex.viewHint(5, "c", "h2");
    ex.viewHint(0, "c", "h3");
    assert.equal(
      ex.submit(q.answers[0], "d", "4").event.status,
      "model-answer-viewed",
    );
    assert.ok(!JSON.stringify([...sink.pending]).includes("private input"));
    assert.throws(() => new HintEngine().reveal(q, 6));
  }
});
test("dialogue alternatives and wrong turn", () => {
  for (const d of repo.dialogues)
    for (const index of [0, 1]) {
      const engine = new DialogueEngine(d, new OfflineQueue());
      assert.ok(engine.reply("no match", "a", "a").retry);
      for (const q of d.turns)
        assert.ok(
          !engine.reply(q.answers[index].toUpperCase(), "b", q.questionId)
            .retry,
        );
      assert.ok(!engine.active);
    }
});
test("open speaking, no band and no online rewards", () => {
  for (const s of repo.scenarios) {
    const p = new SpeakingPractice(s.prompts);
    assert.equal(p.respond("It helps.").stage, "why");
    assert.equal(
      new AnswerEvaluator().evaluate({ open: true }, "A different view", 0),
      "open-response-practiced",
    );
  }
  const q = new QuestPractice(repo, "quest.milo");
  assert.deepEqual(
    repo.milo.map((m) => m.stage),
    [0, 0, 1, 1, 2, 3, 4, 5, 5],
  );
  assert.equal(q.observe("give-water"), "retry-required");
  let status;
  for (const m of repo.milo) status = q.observe(m.action);
  assert.equal(status, "pending-evaluation");
});
test("resume after model reveal and alternate answers", () => {
  const sink = new OfflineQueue();
  const q = repo.dialogues.find((d) => d.role === "Mia").turns[0];
  new ExerciseEngine(q, sink).viewHint(5, "a", "reveal");
  const saved = sink.pending.get("reveal");
  assert.equal(saved.status, "model-answer-viewed");
  const engine = new ExerciseEngine(q, sink, saved.hintLevel);
  assert.equal(
    engine.submit("May I have some water for my dog?", "b", "b").event.status,
    "model-answer-viewed",
  );
  const p = new SpeakingPractice(repo.scenarios[0].prompts);
  assert.match(
    p.respond("Higher taxes can reduce pollution.").prompt,
    /consumer behavior/,
  );
});
test("migrate without position-based IDs and retain English and Vietnamese", () => {
  const reversed = new ContentRepository({
    ...src,
    parts: [...src.parts].reverse(),
  });
  assert.deepEqual(reversed.legacy, repo.legacy);
  const lookup = new VocabularyEngine(repo.entries);
  for (const row of src.ielts.trim().split("\n").slice(1)) {
    const [name, pos, vi, topic, en, tr] = row.split("\t");
    const original = lookup.lookup(vocab(name)).senses[0];
    assert.deepEqual(
      [
        original.pos,
        original.vi,
        original.topic,
        original.examples[0].en,
        original.examples[0].vi,
      ],
      [pos, vi, topic, en, tr],
    );
  }
});
