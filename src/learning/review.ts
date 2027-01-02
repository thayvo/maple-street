import type { LearningEvent } from "./practice.ts";
const day = 86400000;
type State =
  "seen" | "saved" | "learning" | "needs-review" | "familiar" | "mastered";
export type Card = {
  questionId: string;
  vi: string;
  vocabularyId?: string;
  exerciseId?: string;
  topic?: string;
  districtId?: string;
  npcId?: string;
  grammarRuleId?: string;
  saved: boolean;
  state: State;
  last: number;
  due: number;
  streak: number;
  errors: number;
  lastIndependent?: number;
};
export type Mistake = Pick<
  Card,
  "questionId" | "vocabularyId" | "exerciseId" | "grammarRuleId"
> & {
  mistakeId: string;
  mistakeType: string;
  attemptedAt: number;
  incorrectAttempts: number;
  successfulRetries: number;
  hintLevel: number;
  nextReviewAt: number;
  resolvedAt?: number;
};
type Metric = {
  eventId: string;
  at: number;
  topic?: string;
  wrong: boolean;
  independent: boolean;
  assisted: boolean;
  repaired: boolean;
};
export type History = {
  cards: Card[];
  mistakes: Mistake[];
  metrics: Metric[];
  session: string[];
};
export class ReviewEngine {
  readonly data: History;
  private intervals: number[];
  constructor(
    data: History = { cards: [], mistakes: [], metrics: [], session: [] },
    intervals = [1, 3, 7, 14, 30, 60, 90],
  ) {
    if (
      !intervals.length ||
      intervals.some(
        (n, i) =>
          !Number.isFinite(n) || n <= 0 || (i > 0 && n <= intervals[i - 1]),
      )
    )
      throw Error("Invalid intervals");
    this.data = data;
    this.intervals = [...intervals];
  }
  see(
    info: Omit<Card, "last" | "due" | "state" | "streak" | "errors" | "saved">,
    at: number,
    saved = false,
  ) {
    let c = this.data.cards.find((x) => x.questionId === info.questionId);
    if (!c) {
      c = {
        ...info,
        last: at,
        due: at,
        state: "seen",
        streak: 0,
        errors: 0,
        saved: false,
      };
      this.data.cards.push(c);
    }
    if (saved) {
      c.saved = true;
      if (c.state === "seen") c.state = "saved";
    }
    return c;
  }
  record(e: LearningEvent, at: number, rule?: string) {
    const c = this.data.cards.find((x) => x.questionId === e.questionId);
    if (!c) throw Error("Unknown card");
    if (
      e.kind === "hint" ||
      this.data.metrics.some((m) => m.eventId === e.eventId) ||
      ["pending-evaluation", "open-response-practiced"].includes(e.status)
    )
      return c;
    if (!Number.isFinite(at) || at < c.last) throw Error("Out of order");
    const wrong = e.status === "incorrect" || e.status === "retry-required";
    const independent =
      e.status === "correct-independently" && e.hintLevel === 0;
    const assisted =
      e.hintLevel > 0 ||
      e.status === "model-answer-viewed" ||
      e.status === "correct-after-hint";
    if (rule) c.grammarRuleId = rule;
    const key = JSON.stringify([
      c.questionId,
      rule ?? c.grammarRuleId ?? "recall",
    ]);
    let m = this.data.mistakes.find((m) => m.mistakeId === key);
    const repaired = !!m && m.resolvedAt === undefined && independent;
    if (wrong || !independent) {
      c.streak = 0;
      c.state = "needs-review";
      c.errors += Number(wrong);
      c.due = wrong ? at : at + (day * this.intervals[0]) / (1 + e.hintLevel);
    } else if (at >= c.due || c.state === "needs-review") {
      if (
        c.lastIndependent === undefined ||
        at - c.lastIndependent >= day * this.intervals[0]
      ) {
        c.streak++;
        c.lastIndependent = at;
      }
      const i = Math.max(
        0,
        Math.min(
          this.intervals.length - 1,
          c.streak - 1 - Math.min(2, Math.floor(c.errors / 2)),
        ),
      );
      c.state =
        c.streak >= this.intervals.length && i === this.intervals.length - 1
          ? "mastered"
          : c.streak >= 3
            ? "familiar"
            : "learning";
      c.due = at + this.intervals[i] * day;
    }
    c.last = at;
    if (wrong && !m) {
      m = {
        mistakeId: key,
        mistakeType: rule ? "grammar" : "recall",
        questionId: c.questionId,
        vocabularyId: c.vocabularyId,
        exerciseId: c.exerciseId,
        grammarRuleId: rule,
        attemptedAt: at,
        incorrectAttempts: 0,
        successfulRetries: 0,
        hintLevel: e.hintLevel,
        nextReviewAt: c.due,
      };
      this.data.mistakes.push(m);
    }
    if (m) {
      if (wrong) {
        m.incorrectAttempts++;
        delete m.resolvedAt;
        m.attemptedAt = at;
      }
      if (repaired) {
        m.resolvedAt = at;
        m.successfulRetries++;
      }
      m.hintLevel = e.hintLevel;
      m.nextReviewAt = c.due;
    }
    this.data.metrics.push({
      eventId: e.eventId,
      at,
      topic: c.topic,
      wrong,
      independent,
      assisted,
      repaired,
    });
    this.data.session = this.data.session.filter((id) => id !== c.questionId);
    if (wrong) this.data.session.unshift(c.questionId);
    return c;
  }
  select(
    now: number,
    filter: Partial<
      Pick<Card, "saved" | "topic" | "districtId" | "npcId" | "grammarRuleId">
    > & { wrong?: boolean; due?: boolean; unusedDays?: number } = {},
    rng?: () => number,
  ) {
    const { wrong, due, unusedDays, ...fields } = filter;
    const queue = this.data.cards
      .filter(
        (c) =>
          (!wrong || c.errors > 0) &&
          (!due || c.due <= now) &&
          (unusedDays === undefined || now - c.last >= unusedDays * day) &&
          Object.entries(fields).every(([k, v]) => c[k as keyof Card] === v),
      )
      .sort((a, b) => a.due - b.due)
      .map((c) => c.questionId);
    if (rng)
      for (let i = queue.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [queue[i], queue[j]] = [queue[j], queue[i]];
      }
    this.data.session = queue;
    return this.resume();
  }
  resume() {
    return this.data.session.map((id) =>
      this.data.cards.find((c) => c.questionId === id)!,
    );
  }
  stats(period: "day" | "week" | "month") {
    const metrics = this.data.metrics;
    const groups = new Map<string, Metric[]>();
    for (const m of metrics) {
      const d = new Date(m.at);
      if (period === "week")
        d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
      const k = d.toISOString().slice(0, period === "month" ? 7 : 10);
      groups.set(k, [...(groups.get(k) ?? []), m]);
    }
    function rates(rows: Metric[]) {
      const count = (
        field: "independent" | "assisted" | "repaired" | "wrong",
      ) => rows.filter((m) => m[field]).length;
      return {
        attempts: rows.length,
        independent: count("independent") / (rows.length || 1),
        assisted: count("assisted") / (rows.length || 1),
        repairs: count("repaired"),
        errors: count("wrong"),
      };
    }
    const rank = (field: "vocabularyId" | "grammarRuleId") => {
      const sums = new Map<string, number>();
      for (const m of this.data.mistakes) {
        const id = m[field];
        if (id) sums.set(id, (sums.get(id) ?? 0) + m.incorrectAttempts);
      }
      return [...sums].sort((a, b) => b[1] - a[1]);
    };
    const topics = [...new Set(metrics.map((m) => m.topic))]
      .filter(Boolean)
      .map((topic) => ({
        topic,
        ...rates(metrics.filter((m) => m.topic === topic)),
      }))
      .sort((a, b) => a.independent - b.independent);
    return {
      ...rates(metrics),
      topics,
      words: rank("vocabularyId"),
      rules: rank("grammarRuleId"),
      progress: [...groups].map(([date, rows]) => ({ date, ...rates(rows) })),
    };
  }
}
