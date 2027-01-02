export type Recording = {
  audioId: string;
  filePath: string;
  transcript: string;
  speakerId: string;
  speakingStyle: string;
  senseId?: string;
  sentenceId?: string;
  dialogueId?: string;
  durationMs: number;
  checksum: string;
  reviewStatus: string;
  includedInPreview: boolean;
};
export type ListeningItem = {
  questionId: string;
  audioId: string;
  part: number;
  question: string;
  answer: string;
  alternatives: string[];
  distractor: string;
  locatingSignal: string;
  paraphrase: string;
  answerWindow: number[];
  explanationVi: string;
};
export class AudioCatalog {
  private records = new Map<string, Recording>();
  constructor(manifest: { schemaVersion: string; recordings: Recording[] }) {
    if (manifest.schemaVersion !== "1") throw Error("Unknown audio schema");
    for (const r of manifest.recordings) {
      if (
        this.records.has(r.audioId) ||
        !/^audio\/[a-zA-Z0-9.\/-]+\.mp3$/.test(r.filePath) ||
        r.filePath.includes("..") ||
        !r.transcript.trim() ||
        !(r.durationMs > 0)
      )
        throw Error(r.audioId);
      this.records.set(r.audioId, r);
    }
  }
  resolve(
    id: string,
    base = "",
    scope: "production" | "preview" | "review" = "production",
  ) {
    const r = this.records.get(id);
    if (!r || r.reviewStatus === "needs-regeneration") return;
    if (scope === "production" && r.reviewStatus !== "approved") return;
    if (scope === "preview" && !r.includedInPreview) return;
    return {
      ...r,
      url: (base ? base.replace(/\/+$/, "") + "/" : "") + r.filePath,
    };
  }
  pronunciation(senseId: string, style: "normal" | "slow" | "context") {
    return [...this.records.values()].find(
      (r) =>
        r.senseId === senseId &&
        r.speakingStyle === style &&
        r.reviewStatus !== "needs-regeneration",
    )?.audioId;
  }
  dialogue(dialogueId: string, line: string) {
    const canonical = (s: string) =>
      s.trim().normalize("NFC").replaceAll("’", "'");
    return [...this.records.values()].find(
      (r) =>
        r.dialogueId === dialogueId &&
        canonical(r.transcript) === canonical(line) &&
        r.reviewStatus !== "needs-regeneration",
    )?.audioId;
  }
}
export class ListeningEngine {
  private item: ListeningItem;
  private tried = false;
  constructor(item: ListeningItem, record: Recording) {
    const [start, end] = item.answerWindow;
    if (
      item.audioId !== record.audioId ||
      !(start >= 0 && start < end && end <= record.durationMs) ||
      record.reviewStatus === "needs-regeneration"
    )
      throw Error("Unavailable listening item");
    this.item = item;
  }
  prompt() {
    const { question, part, audioId, questionId } = this.item;
    return { question, part, audioId, questionId };
  }
  submit(input: string) {
    const clean = (s: string) => s.toLowerCase().trim().replace(/\s+/g, " ");
    if (!clean(input)) return "retry-required";
    this.tried = true;
    return [this.item.answer, ...this.item.alternatives].some(
      (a) => clean(a) === clean(input),
    )
      ? "correct"
      : "retry-required";
  }
  feedback() {
    if (this.tried) return { ...this.item };
  }
}
