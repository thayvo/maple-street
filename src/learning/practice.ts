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
const norm = (s: string) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/[,!?."“”]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
export class AnswerEvaluator {
  evaluate(q: Question, input: string, hint: number) {
    if (!norm(input)) return "retry-required";
    if (q.open) return "open-response-practiced";
    if (!q.answers.some((a) => norm(a) === norm(input))) return "incorrect";
    return hint === 5
      ? "model-answer-viewed"
      : hint
        ? "correct-after-hint"
        : "correct-independently";
  }
}
export type LearningEvent = {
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
  private sink: EventSink;
  readonly question: Question;
  constructor(question: Question, sink: EventSink, previousLevel = 0) {
    this.question = question;
    this.sink = sink;
    this.hint(previousLevel);
  }
  viewHint(level: number, attemptId: string, eventId: string) {
    if (!attemptId.trim() || !eventId.trim()) throw Error("Missing id");
    const text = this.hint(level);
    this.sink.append({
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
      status = new AnswerEvaluator().evaluate(q, input, this.level);
    const event: LearningEvent = {
      eventId,
      attemptId,
      questionId: q.questionId,
      status,
      hintLevel: this.level,
      contentVersion,
      schemaVersion,
    };
    this.sink.append(event);
    const retry = status === "incorrect" || status === "retry-required";
    return {
      event,
      retry,
      feedback: retry
        ? q.feedback
        : q.open
          ? "Đã luyện tập. Chưa đánh giá nội dung."
          : q.explanation,
      vi: q.vi,
    };
  }
}
export class DialogueEngine {
  private turns: Question[];
  private sink: EventSink;
  private current?: ExerciseEngine;
  constructor(d: Dialogue, sink: EventSink) {
    this.turns = [...d.turns];
    this.sink = sink;
    this.next();
  }
  private next() {
    const q = this.turns.shift();
    this.current = q ? new ExerciseEngine(q, this.sink) : undefined;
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
