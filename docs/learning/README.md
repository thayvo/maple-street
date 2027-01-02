# Maple Street · Learning 1.0.0

## Phases 5–7

See [Journey](Journey.md), [review and events](Review.md), [pilot review](Pilot.md) and [studio](Studio.md) for current interfaces. Dialogue scoring distinguishes intent, exact and open responses. The pilot has undergone author review only. Legacy mappings have been checked against the pinned Journey fixture. Use event.kind to separate hint previews from answer submissions.

## Run from repository root

Use Node 24 and TypeScript 5.8+ on PATH. Tested with Node 24.24 and tsc 7.1.2 installed outside the project. No root package changes.

```sh
tsc -p tests/learning/tsconfig.json
node --test tests/learning/*.mjs
```

The check file also shows the complete loader. Use ContentRepository from src/learning/repository.ts with UTF-8 strings. Supply parts from vocabulary/part-00.tsv through part-08.tsv and ielts from ielts.tsv. Supply local from content/vocabulary/local.tsv, pilot from content/sentences/pilot.txt, dialogues from content/dialogues/pilot.txt, paths from content/objects/paths.txt, speaking from content/ielts/speaking.txt, chains and milo from content/quests/*.txt. A Vite host may load these as raw text. Build once and reuse. The learning modules never read files or browser APIs.

## Catalog and review

Migration runs on load. The 4,980 dictionary entries retain their attribution in vocabulary/ATTRIBUTION.txt (CC BY-SA 4.0). Keep this file in distributions. The 132 bilingual lessons overlay the matching dictionary records. The 20 local entries are a snapshot of game.js at d3948e47 including Dog and Leash. No regional IPA inferred. Original IPA is preserved separately. Null license means no license asserted for original project material. Do not assume distribution rights.

Use legacy.get(savedName) for original spelling or vocab(name) for case normalization. Original and pilot sense IDs are distinct even when meanings overlap. For example litter has an animal sense and a separate waste sense. Keep the original intact. Do not replace saved words with every new item. There are 5,029 headwords and the old save cap is 5,000.

Pilot rows use headword, Vietnamese target gloss and three sentences separated by pipes. An asterisk inserts the headword. Headings set the topic. A sentence text edit can change its derived ID. Freeze IDs or supply an alias migration before editing published sentences. Never use array position as a saved ID. Original entries pass structural checks only. Independent pilot review is pending, including IPA, semantic duplication, idiomatic usage and translations. No 24,000 template variants included. Track automated, unreviewed, language-reviewed and needs-revision separately. Only approved evidence should count toward the long-term target.

## AI 1 integration

No world contract is declared here. WorldBinding is a local projection from your authoritative src/contracts catalog. Map actual objectId and districtId plus optional npcId to vocabularyIds. Reject missing catalog IDs in the adapter. See content/objects/legacy.json for old object indices, district IDs and staff keys to names. Dog and Leash were notebook extras. Match names manually once and persist approved mappings. Do not assign new world IDs from positions. Mia and Sam are role labels until bound. No renderer, UI or world changes in this branch.

Call VocabularyEngine.forObject and lessons. Join each vocabularyId to repository.paths. Render recognition as a typed exercise, description as a prompt, daily conversation as a dialogue, analysis as an open question, then use the linked scenario for SpeakingPractice and its writing prompt for Task 2. Resolve the five paths by ID. SpeakingPractice.respond returns a follow-up, ending after six nonempty turns. It does not rate quality. Use only closed exercises for answer keys. DialogueEngine accepts listed alternatives and retries the same turn on a mismatch. Unlisted paraphrases need review. An unmatched closed answer is not evidence of a grammar mistake.

Create ExerciseEngine per question. Render prompt and vi only, call viewHint with levels 0–5 and distinct attempt/event identifiers. Persist the highest hintLevel per practice session and restore it via the constructor. Display retry().vi after mistakes. Do not show answer keys in advance. End a session before starting a new independent review. DialogueEngine.active exposes the current exercise.

QuestPractice starts on explicit selection. Only pass the expected action after its world interaction or practice completes. For non-Milo quests finish the listed dialogues in order then the associated exercises. Use dialogue practiceFinished or a successful exercise submission as the practice gate. For Milo use the nine ordered actions in milo.txt. Old stages 0 to 5 are preconditions. Advance only after the final substep at a stage and preserve 6 for completion. The initial legacy flow has Mia at 2, Sam at 3 and home at 4. The new substeps are local guidance. Keep the existing quest unchanged until server integration is agreed.

## AI 3 proposal

Adapt EventSink.append to a local outbox. OfflineQueue is memory only. Persist in a host adapter if needed, scoped per profile. Submit batches to a proposed POST /api/learning/events with authenticated context, eventId as idempotency key, attemptId, questionId, schemaVersion, contentVersion, hintLevel and status. Distinguish pending-evaluation, open-response-practiced, retry-required, incorrect, model-answer-viewed, correct-after-hint and correct-independently. Ignore duplicate acknowledgments and retain unacknowledged events for retry. Never upload raw answers, audio or private drafts automatically. Keep anonymous and signed-in queues separate.

The server validates content version, ownership, action sequence and any evidence required under its own policy. A client event alone cannot prove a correct answer. Only the backend can confirm online completion or rewards. No new route is assumed live. Keep GET and PUT /api/save unchanged. Coordinate larger word limits and versioned progress before syncing pilot words.

## Remaining checks

Review the canonical Babylon catalog with AI 1. Verify world actions, free typing, suggested answers, refresh and replay in the browser, and API validation with AI 3 before activation. No browser or database is required for these isolated tests.
