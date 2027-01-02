import type { EventSink, LearningEvent } from "./practice.ts";
export type Envelope = LearningEvent & {
  sessionId: string;
  occurredAt: string;
  exerciseId?: string;
  dialogueId?: string;
  questId?: string;
  vocabularyId?: string;
  senseId?: string;
};
export type Profile = `guest:${string}` | `account:${string}`;
export interface JournalStore {
  // Must be atomic across tabs. Preserve acknowledged IDs as tombstones.
  insertOnce(profile: Profile, event: Envelope): void;
  pending(profile: Profile): Envelope[];
  acknowledge(profile: Profile, eventId: string): void;
}
export class PersistentOutbox implements EventSink {
  private db: JournalStore;
  private profile: Profile;
  private context: Pick<
    Envelope,
    | "sessionId"
    | "exerciseId"
    | "dialogueId"
    | "questId"
    | "vocabularyId"
    | "senseId"
  >;
  constructor(
    db: JournalStore,
    profile: Profile,
    context: PersistentOutbox["context"],
  ) {
    if (!/^(guest|account):.+/.test(profile) || !context.sessionId)
      throw Error("Profile or session missing");
    this.db = db;
    this.profile = profile;
    this.context = context;
  }
  append(e: LearningEvent) {
    const {
      kind,
      eventId,
      attemptId,
      questionId,
      status,
      hintLevel,
      contentVersion,
      schemaVersion,
    } = e;
    const {
      sessionId,
      exerciseId,
      dialogueId,
      questId,
      vocabularyId,
      senseId,
    } = this.context;
    this.db.insertOnce(this.profile, {
      kind,
      eventId,
      attemptId,
      questionId,
      status,
      hintLevel,
      contentVersion,
      schemaVersion,
      sessionId,
      exerciseId,
      dialogueId,
      questId,
      vocabularyId,
      senseId,
      occurredAt: new Date().toISOString(),
    });
  }
  pending() {
    return this.db.pending(this.profile);
  }
  acknowledge(eventId: string) {
    this.db.acknowledge(this.profile, eventId);
  }
}
