# City Journey · proposed frontend boundary

This preview lives entirely under journey/. Main d3948e4 is the reference. The old build stays at the root. Keep the six changes from speaking-studio 6d8f92f (two commits ahead and two behind) on their branch, including its separate recording, draft and exercise data. After integration upstream, rebase, rerun both builds and test all eight speaking turns, draft restoration and optional recording. Do not copy or overwrite its entry, packaging or Docker files.

## Content owner

Use the existing headword as the save value. For now vocabularyId is the lowercase trimmed legacy headword, independent of array position. A permanent ID from the content owner requires an alias table first. Resolve objectId using the frozen list, including shared Bowl and Stool hits. Milo is a separate companion and resolves Dog and Leash. Preserve district numbers, staff IDs and city:staff:<district>-<slot>, city:tick: and city:badge: keys. Do not reorder city.js. The 48 staff names are pinned to detect changes.

Request a supported content export for entries {name,ipa,vi,line,tr}, prompts and choices, and a pure reply(speaker,text) returning bilingual feedback and an optional candidate step. Until then the preview imports exactly the existing reply, suggestions and step guard at build time with source checks. No new scoring or dialogue rules. A change to the legacy source requires review of the adapter.

## Save owner

Read only the local guest snapshot mapleV1 on first launch on the same origin. Never read user profiles. Store a separate versioned preview, including stage (0–6), words and completed. Do not sync, alter the original, submit preview progress to a leaderboard or infer login state. Replay resets only the preview stage. Request a supported profile-scoped progress client and validated quest event contract before server sync. No new endpoint or SQL change.

## Art and technology

First slice uses authored procedural geometry at metre scale, simple colliders and a follow trail. Replace hero characters with rigged GLBs, then modular home and vehicle kits with separate collision proxies, LODs and compressed textures. Keep interaction identity on the root. Evaluate Havok and Recast independently on stairs, doorways and mobile before adding dependencies. No WebGPU or city streaming claim for this single block.

## Phase 4 · content handoff

Reviewed the separate feature/ielts-scenarios Learning 1.0.0 proposal. Its 20 legacy indices match ids.json. Use src/Learning.ts as the swap point when upstream provides ContentRepository, WorldBinding and DialogueEngine on this branch. Require the content owner to confirm sense IDs, Mia/Sam bindings, explicit question alternatives, and the six-step mapping before replacing virtual:legacy. New scene aliases are lookup keys only. Do not fabricate dictionary IDs or grant learning credit for viewing samples. Never submit preview evidence to the backend. The local dialogue flags distinguish typed, assisted after a hint, and sample use. The existing Beginner route can progress with assistance.
