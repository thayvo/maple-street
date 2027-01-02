import { assess, type Intent, type Mode } from "./intent.ts";
import {
  contentVersion,
  schemaVersion,
  unique,
  type Entry,
} from "./catalog.ts";
export type Question = {
  questionId: string;
  prompt: string;
  vi: string;
  answers: string[];
  hints: string[];
  feedback: string;
  explanation: string;
  open?: boolean;
  intent?: Intent;
  entity?: string;
};
export type Dialogue = { dialogueId: string; role: string; turns: Question[] };
export type Exercise = {
  exerciseId: string;
  senseId: string;
  question: Question;
};
const alternatives: Record<string, string[]> = {
  fridge: ["refrigerator"],
  refrigerator: ["fridge"],
  tire: ["tyre"],
  windshield: ["windscreen"],
  faucet: ["tap"],
  "trash can": ["garbage can", "rubbish bin"],
  sidewalk: ["pavement"],
  crosswalk: ["pedestrian crossing"],
  bicycle: ["bike"],
  curb: ["kerb"],
  "power outlet": ["electrical outlet", "power socket"],
  microwave: ["microwave oven"],
};
export function exercises(entries: Entry[]): Exercise[] {
  return entries.flatMap((e) =>
    e.senses
      .filter((s) => s.senseId.endsWith(".pilot"))
      .map((s) => {
        const word = e.headword.toLowerCase();
        const prompt = s.examples[0].en.replace(
          new RegExp("\\b" + word + "\\b", "i"),
          "___",
        );
        const vi = "Điền từ tiếng Anh có nghĩa là “" + s.vi + "”.";
        return {
          exerciseId: "exercise." + s.senseId,
          senseId: s.senseId,
          question: {
            questionId: "question." + s.senseId,
            prompt,
            vi,
            answers: [word, ...(alternatives[word] ?? [])],
            hints: [
              "Xác định vật hoặc khái niệm còn thiếu.",
              s.topic + " · " + word[0] + "…",
              "Dùng danh từ hoặc cụm danh từ.",
              word
                .split(" ")
                .map((w) => w[0] + "_".repeat(w.length - 1))
                .join(" "),
            ],
            feedback: "Kiểm tra chính tả và nghĩa trong câu.",
            explanation: s.examples[0].en + " — " + s.vi,
          },
        };
      }),
  );
}
export class HintEngine {
  reveal(q: Question, level: number) {
    if (!Number.isInteger(level) || level < 0 || level > 5)
      throw Error("Hint level");
    return level === 0
      ? ""
      : level === 5
        ? [q.answers[0], q.explanation].join(" — ")
        : q.hints[level - 1];
  }
}
const exact = (value: string) =>
  value.normalize("NFC").trim().toLowerCase().replace(/\s+/g, " ");
export class AnswerEvaluator {
  evaluate(q: Question, input: string, hint: number, mode: Mode = "practice") {
    if (!input.trim()) return "retry-required";
    if (q.open) return "open-response-practiced";
    if (q.intent) {
      const decision = assess(q.intent, input, mode, q.answers, q.entity);
      if (!decision.taskCompletion)
        return decision.communicationSuccess === null
          ? "pending-evaluation"
          : "retry-required";
    } else if (!q.answers.some((a) => exact(a) === exact(input)))
      return "incorrect";
    return hint === 5
      ? "model-answer-viewed"
      : hint
        ? "correct-after-hint"
        : "correct-independently";
  }
}
export type LearningEvent = {
  kind?: "hint" | "answer";
  eventId: string;
  attemptId: string;
  questionId: string;
  contentVersion: string;
  schemaVersion: string;
  hintLevel: number;
  status: ReturnType<AnswerEvaluator["evaluate"]> | "pending-evaluation";
};
export interface EventSink {
  append(event: LearningEvent): void;
}
export class OfflineQueue implements EventSink {
  readonly pending = new Map<string, LearningEvent>();
  append(event: LearningEvent) {
    this.pending.set(event.eventId, event);
  }
}
export class ExerciseEngine {
  private level = 0;
  private mode: Mode;
  private sink: EventSink;
  readonly question: Question;
  constructor(
    question: Question,
    sink: EventSink,
    previousLevel = 0,
    mode: Mode = "practice",
  ) {
    this.mode = mode;
    this.question = question;
    this.sink = sink;
    this.hint(previousLevel);
  }
  viewHint(level: number, attemptId: string, eventId: string) {
    if (!attemptId.trim() || !eventId.trim()) throw Error("Missing id");
    const text = this.hint(level);
    this.sink.append({
      kind: "hint",
      attemptId,
      eventId,
      contentVersion,
      schemaVersion,
      questionId: this.question.questionId,
      hintLevel: this.level,
      status: this.level === 5 ? "model-answer-viewed" : "pending-evaluation",
    });
    return text;
  }
  private hint(level: number) {
    const text = new HintEngine().reveal(this.question, level);
    this.level = Math.max(this.level, level);
    return text;
  }
  retry() {
    return {
      prompt: this.question.prompt,
      vi: this.question.vi,
      hintLevel: this.level,
    };
  }
  submit(input: string, attemptId: string, eventId: string) {
    if (!attemptId.trim() || !eventId.trim()) throw Error("Missing id");
    const q = this.question,
      status = new AnswerEvaluator().evaluate(q, input, this.level, this.mode);
    const assessment = q.intent
      ? assess(q.intent, input, this.mode, q.answers, q.entity)
      : undefined;
    const event: LearningEvent = {
      kind: "answer",
      eventId,
      attemptId,
      questionId: q.questionId,
      status,
      hintLevel: this.level,
      contentVersion,
      schemaVersion,
    };
    this.sink.append(event);
    const retry =
      status === "pending-evaluation" ||
      status === "incorrect" ||
      status === "retry-required";
    return {
      event,
      retry,
      assessment,
      feedback:
        assessment?.feedback ??
        (retry
          ? q.feedback
          : q.open
            ? "Đã luyện tập. Chưa đánh giá nội dung."
            : q.explanation),
      vi: q.vi,
    };
  }
}
export class DialogueEngine {
  private turns: Question[];
  private sink: EventSink;
  private current?: ExerciseEngine;
  private mode: Mode;
  private id: string;
  snapshot() {
    return {
      dialogueId: this.id,
      mode: this.mode,
      questionId: this.active?.question.questionId ?? null,
      hintLevel: this.active?.retry().hintLevel ?? 0,
      contentVersion,
    };
  }
  constructor(
    d: Dialogue,
    sink: EventSink,
    mode: Mode = "practice",
    resume?: {
      dialogueId: string;
      questionId: string | null;
      hintLevel: number;
      contentVersion: string;
      mode: Mode;
    },
  ) {
    this.id = d.dialogueId;
    this.mode = resume?.mode ?? mode;
    if (
      resume &&
      (resume.dialogueId !== this.id ||
        resume.contentVersion !== contentVersion)
    )
      throw Error("Stale dialogue");
    const index = resume
      ? resume.questionId === null
        ? d.turns.length
        : d.turns.findIndex((q) => q.questionId === resume.questionId)
      : 0;
    if (index < 0) throw Error("Missing turn");

    this.turns = d.turns.slice(index);
    this.sink = sink;
    this.next(resume?.hintLevel);
  }
  private next(level = 0) {
    const q = this.turns.shift();
    this.current = q
      ? new ExerciseEngine(q, this.sink, level, this.mode)
      : undefined;
  }
  get active() {
    return this.current;
  }
  reply(input: string, attemptId: string, eventId: string) {
    if (!this.current) throw Error("Dialogue ended");
    const result = this.current.submit(input, attemptId, eventId);
    if (!result.retry) this.next();
    return { ...result, practiceFinished: !this.current };
  }
}
export function readDialogues(text: string) {
  const list: Dialogue[] = [];
  for (const row of text.trim().split(/\r?\n/)) {
    if (row.startsWith("#")) {
      const [key, role] = row.slice(1).split("|");
      list.push({ dialogueId: "dialogue." + key, role, turns: [] });
      continue;
    }
    const [key, prompt, vi, a, b, keyword, grammar, frame, feedback] =
      row.split("|");
    const d = list.at(-1)!;
    d.turns.push({
      intent:
        key === "water"
          ? "water"
          : key === "introduce" || key === "name"
            ? "introduce"
            : "script",
      questionId: "question." + d.dialogueId + "." + key,
      prompt,
      vi,
      answers: [
        a,
        b,
        ...(key === "water"
          ? [
              "Could I get some water for my dog?",
              "May I have some water for my dog?",
              "Can I have some water for my dog?",
            ]
          : key === "introduce"
            ? ["Meet Milo.", "My dog’s name is Milo.", "He’s called Milo."]
            : []),
      ],
      hints: [
        "Hãy nghĩ đến mục tiêu của lượt nói này.",
        keyword,
        grammar,
        frame,
      ],
      feedback,
      explanation: grammar + " " + vi,
    });
  }
  unique(list, (d) => d.dialogueId);
  return list;
}
