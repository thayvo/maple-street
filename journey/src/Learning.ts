import { createJourney } from "../../.learning/src/learning/journey";
import { ContentRepository } from "../../.learning/src/learning/repository";
import type { LearningEvent } from "../../.learning/src/learning/practice";
import legacy from "../../.learning/content/objects/legacy.json";
import sources from "virtual:journey-content";
import type { Mode } from "./Attempts";
export const repo = new ContentRepository(sources);
let sink: (event: LearningEvent) => void = (e: LearningEvent) => {
  throw Error("Offline event store unavailable: " + e.eventId);
};
export function connectEvents(append: typeof sink) {
  sink = append;
}
export const learning = createJourney(
  repo,
  legacy as unknown as Parameters<typeof createJourney>[1],
  {
    append(e) {
      sink({ ...learning.exportLearningEvent(e), status: e.status });
    },
  },
  { 3: ["tire", "windshield"] },
);
export const modeMap = {
  Beginner: "beginner",
  Practice: "practice",
  Challenge: "challenge",
} as const;
export type Session = ReturnType<
  ReturnType<typeof learning.startDialogue>["snapshot"]
>;
export function openTurn(speaker: string, mode: Mode, prior?: Session) {
  const id = learning.resolveNpcDialogue(speaker)[0]?.dialogueId;
  if (!id) return;
  if (prior?.dialogueId === id && prior.questionId) {
    try {
      return learning.restoreLearningSession({ ...prior, mode: modeMap[mode] });
    } catch {
      /* version change: open the current question */
    }
  }
  return learning.startDialogue(id, modeMap[mode]);
}
export const vocabulary = (name: string) =>
  learning.resolveLegacyVocabulary(name);
