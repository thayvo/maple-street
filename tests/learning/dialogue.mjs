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
import { answer, createJourney } from "../../src/learning/journey.ts";
import { assess } from "../../src/learning/intent.ts";
const legacy = JSON.parse(r("content/objects/legacy.json")),
  ids = JSON.parse(r("tests/learning/journey.json"));
const bridge = createJourney(
  repo,
  legacy,
  new OfflineQueue(),
  { 3: ["windshield", "tire"] },
  { 7: ["dialogue.kitchen"] },
);
const cases = [
  [
    "Mia",
    true,
    [
      "Could I have some water for my dog?",
      "Could you give my dog some water?",
      "May I get some water for Milo?",
      "My dog is thirsty. Could I get him some water?",
      "Can I get a bowl of water for my dog?",
      "My dog does not have any water. Could you give him some?",
      "Would you mind giving Milo some water?",
      "Water, please!",
      "Water please!",
      "Could you please bring my puppy a cup of clean water?",
      "He looks thirsty! May I have a little water for him?",
      "Milo hasn't got any water. Can you bring him some?",
    ],
  ],
  [
    "Mia",
    false,
    [
      "I hate water.",
      "I don't want water.",
      "My dog doesn't need water.",
      "Water is important for our health.",
      "I want coffee instead of water.",
      "Don't give Milo any water.",
      "Water pollution is a serious problem.",
      "I read a book about water.",
      "water",
      "Please",
      "Can I get water for Max?",
      "I don't need water. Water please!",
      "Could you give him some?",
      "Can I have water? Actually, no.",
    ],
  ],
  [
    "Sam",
    true,
    [
      "This is Milo.",
      "Yes, this is Milo.",
      "His name is Milo.",
      "He's called Milo.",
      "Meet Milo.",
      "My dog's name is Milo.",
      "I named him Milo.",
      "Milo is my dog.",
      "His name's Milo.",
      "Let me introduce you to Milo!",
      "I call him Milo.",
      "Say hello to Milo.",
      "He’s called Milo.",
    ],
  ],
  [
    "Sam",
    false,
    [
      "This is not Milo.",
      "His name isn't Milo.",
      "I don't know Milo.",
      "Milo is not my dog.",
      "His name is Max, not Milo.",
      "Who is Milo?",
      "Milo",
      "This is Milo?",
      "This is Max. Meet Milo.",
      "Milo is my neighbor.",
    ],
  ],
];
for (const [speaker, ok, lines] of cases)
  for (const line of lines)
    test(speaker + " " + line, () => {
      const response = answer(speaker, line);
      assert.equal(response.step, ok ? (speaker === "Mia" ? 2 : 3) : undefined);
      const d = bridge.startDialogue("dialogue." + speaker.toLowerCase());
      assert.equal(bridge.submitDialogueAnswer(d, line, "a", "e").retry, !ok);
    });
test("modes and grammatical success", () => {
  const text = "Can you give my dog some waters?";
  assert.equal(answer("Mia", text, "beginner").step, 2);
  assert.equal(answer("Mia", text).communicationSuccess, true);
  assert.equal(answer("Mia", text).step, undefined);
  assert.equal(answer("Mia", "Water please", "challenge").step, undefined);
});
test("unknown input requests clarification", () => {
  const d = bridge.startDialogue("dialogue.mia");
  assert.equal(
    d.reply("Would a refill be possible?", "a", "e").event.status,
    "pending-evaluation",
  );
  assert.equal(d.active.question.intent, "water");
});
test("world aliases agree with Journey", () => {
  for (const [k, v] of Object.entries(ids.objects))
    assert.equal(legacy.objects[v], k);
  for (const d of legacy.districts) {
    assert.equal(ids.districts[d.name], d.legacyId);
    for (const [id, n] of Object.entries(d.staff))
      assert.equal(ids.staff[id], n);
  }
  assert.equal(bridge.resolveObjectLearning(3).length, 3);
  assert.equal(bridge.resolveObjectLearning("Milo").length, 2);
  assert.equal(bridge.resolveNpcDialogue(7).length, 2);
  assert.equal(
    bridge.resolveLegacyVocabulary("pickup truck").headword,
    "Pickup truck",
  );
});
test("restore assisted turn then resume next turn", () => {
  const d = bridge.startDialogue("dialogue.mia");
  bridge.requestHint(d, 5, "a", "e");
  const resumed = bridge.restoreLearningSession(
    JSON.parse(JSON.stringify(d.snapshot())),
  );
  assert.equal(
    resumed.reply("Water please", "b", "f").event.status,
    "model-answer-viewed",
  );
  const last = bridge.restoreLearningSession(resumed.snapshot());
  assert.equal(last.reply("No thank you", "c", "g").practiceFinished, true);
  assert.throws(() =>
    bridge.restoreLearningSession({ ...d.snapshot(), questionId: "missing" }),
  );
});
test("Milo resumes all nine actions without bypassing Mia or Sam", () => {
  let state = bridge.restoreMilo(0);
  for (const step of repo.milo) {
    assert.equal(state.action, step.action);
    const saved = bridge.restoreMilo(state.stage, state.action);
    if ([2, 3].includes(state.stage))
      assert.deepEqual(bridge.evaluateQuestAction(saved, step.action), saved);
    state = bridge.evaluateQuestAction(
      saved,
      step.action,
      state.stage === 2
        ? answer("Mia", "Water please")
        : answer("Sam", "Meet Milo"),
    );
  }
  assert.equal(state.stage, 6);
});
for (const [intent, input] of Object.entries({
  directions: "How can I get to the park?",
  order: "I'd like a sandwich.",
  self: "I'm Anna.",
  price: "How much are these shoes?",
  return: "Could I exchange this jacket?",
  appointment: "Can I book an appointment for Friday?",
}))
  test(intent, () => assert.ok(assess(intent, input).taskCompletion));
test("legacy side prompts give directions without granting water", () => {
  const a = answer("Mia", "Where is the park?");
  assert.match(a.line, /right/);
  assert.equal(a.step, undefined);
});
test("script accepts polite variant and expanded contraction", () => {
  const d = bridge.startDialogue("dialogue.kitchen");
  assert.equal(d.reply("Please put it in the fridge.", "1", "1").retry, false);
  const result = d.reply("They are in the cupboard.", "2", "2");
  assert.ok(result.practiceFinished);
  assert.equal(bridge.exportLearningEvent(result.event).kind, "answer");
});
