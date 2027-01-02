# Journey adapter · P0

Use src/learning/journey.ts instead of extracting functions from game.js. Load repo as described in README. Pass content/objects/legacy.json and the existing IDs. tests/learning/journey.json pins the compatibility fixture from feature/city-journey. Preserve save keys, lowercase aliases and city:staff keys. Inject additional object vocabulary and NPC dialogues by ID in the fourth and fifth arguments.

```ts
const api = createJourney(repo, legacy, sink, {3:["tire","windshield"]}, {7:["dialogue.kitchen"]})
const {entries, tasks, suggestions, next, answer} = api
const response = answer("Mia", text, "practice", hintLevel)
if (response.step !== undefined) stage = next(stage, response.step)
```

Render line and tr plus feedback for a grammar issue. Only call answer in an active water or introduction turn. Other chat, including directions and greetings, needs separate handling. A missing step never advances. For a structured dialogue use the following flow instead.

```ts
const d = saved ? api.restoreLearningSession(saved) : api.startDialogue("dialogue.mia")
const prompt = api.retryAnswer(d)
const hint = api.requestHint(d, 1, attemptId, hintEventId)
const result = api.submitDialogueAnswer(d, text, attemptId, answerEventId)
const snapshot = d.snapshot()
const event = api.exportLearningEvent(result.event)
```

Use fresh IDs. Mark selected model suggestions as level 5 before submission. Never infer independent success from answer.step. Keep the profile-scoped snapshot including hintLevel. To resume a Milo quest call restoreMilo(stage, action), then evaluateQuestAction(state, action, response) for each substep. Pass the accepted answer result for steps 2 and 3. Save the returned stage and action together. A stage alone starts at its first substep. Stage 6 is a local candidate only.

resolveLegacyVocabulary handles the old name or internal vocabulary ID. resolveObjectLearning and resolveNpcDialogue return lists. Scripted roles without bindings return an empty list. Keep existing district game interactions for staff with no lessons.

Practice requires correction of detected some waters. Beginner permits this with feedback. Before Challenge tell learners to use a full request. Open questions are unscored. Exact answers retain punctuation. Rule-based recognition is limited to familiar constructions. Use entity constraints on generic intents. Unknown wording needs clarification, not a negative grammar verdict. OptionalEvaluator is an opt-in extension point only. No external service runs.
