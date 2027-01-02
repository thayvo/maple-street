# Review and event handoff

Keep one History per profile in the persistence owner. Rehydrate ReviewEngine(history) once from the accepted snapshot. Apply record(event, epochMilliseconds, optionalRuleId) only for submitted attempts, never for hint preview events. Process in time order and reuse the same eventId on retries. Use see with explicit card metadata including original Vietnamese text. select(now, filter, optionalRandom) creates a queue. resume returns remaining items including immediate wrong retries. Persist data through AI 3. Do not mirror it to an independent second store. Only independent spaced attempts advance mastery. A model reveal is assistance. Dashboard periods use UTC with Monday weeks. Rates use assessed attempts only. Topics rank by independent rate. Grammar and word rankings count wrong attempts.

GrammarEngine.inspect returns limited pattern suggestions, UTF-16 offsets, prompts and conditional chart clarification. Use dog-water only for a dog drinking request. No findings do not certify correctness. Do not persist original or correction text in the journal.

## Proposed wire contract for AI 3

Use status as the single result field pending server agreement. See Envelope in outbox.ts. Bind one PersistentOutbox per authenticated or guest profile and session context to createJourney. Keep eventId unique for each hint or answer and attemptId stable across the attempt. No client XP or official quest writes. Use insertOnce keyed by profile and eventId. Acknowledge only after a matching server confirmation. Retain deduplication tombstones. The store must commit before returning or fail visibly. Supply a durable host adapter. Mock reload tests do not establish browser persistence. Keep data partitioned on login and logout. The server must independently enforce replay protection, content versions and quest steps.

Run tsc -p tests/learning/tsconfig.json and node --test tests/learning/*.mjs from the root.
