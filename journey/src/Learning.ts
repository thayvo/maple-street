import * as legacy from "virtual:legacy";
import type { Entry } from "virtual:legacy";
export type LearningPort = {
  entries: Entry[];
  tasks: [string, string, string][];
  next: (stage: number, step: number) => number;
  suggestions: (person: Pick<Entry, "name">) => string[];
  answer: (
    speaker: string,
    text: string,
  ) => { line: string; tr: string; step?: number };
};
// Only this boundary depends on the interim legacy build adapter.
export const learning: LearningPort = legacy;
