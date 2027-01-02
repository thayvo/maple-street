import { options, earnings, routes, modes, courses } from "./charts.ts";
export type Visual =
  | { kind: "line" | "bars" | "pie" | "table"; unit: string; values: number[] }
  | { kind: "mixed"; charts: Visual[] }
  | { kind: "process"; steps: string[] }
  | { kind: "map"; places: string[] };
export type Change = { from: number; to: number; unit: string };
type Form = "by" | "to" | "of" | "from-to" | "percentage-points" | "percent";
export function amount(c: Change, form: Form) {
  const { from, to, unit } = c;
  if (!Number.isFinite(from) || !Number.isFinite(to) || !unit.trim())
    throw Error("Invalid figure");
  if (form === "percent") {
    if (from <= 0) throw Error("Undefined relative change");
    return { values: [(100 * Math.abs(to - from)) / from], unit: "%" };
  }
  if (form === "percentage-points") {
    if (unit !== "%" || Math.min(from, to) < 0 || Math.max(from, to) > 100)
      throw Error("Expected shares");
    return { values: [Math.abs(to - from)], unit: "percentage points" };
  }
  return {
    values:
      form === "from-to"
        ? [from, to]
        : [form === "to" ? to : Math.abs(to - from)],
    unit,
  };
}
export function checkChange(
  c: Change,
  structure: "noun" | "verb",
  direction: "increase" | "decrease",
  expected: Form,
  submitted: { form: Form; values: number[]; unit: string },
) {
  const result = amount(c, expected);
  return (
    (direction === "increase" ? c.to > c.from : c.to < c.from) &&
    (structure === "noun" ? expected === "of" : expected !== "of") &&
    (c.unit !== "%" || !["by", "of"].includes(expected)) &&
    submitted.form === expected &&
    submitted.unit === result.unit &&
    submitted.values.length === result.values.length &&
    result.values.every((v, i) => Math.abs(v - submitted.values[i]) < 1e-8)
  );
}
export function describeSeries(values: number[]) {
  if (!values.length || !values.every(Number.isFinite))
    throw Error("Invalid series");
  const peak = Math.max(...values);
  const deltas = values.slice(1).map((v, i) => v - values[i]);
  return {
    peak,
    stable: deltas.every((d) => d === 0),
    fluctuates: deltas.some((d) => d > 0) && deltas.some((d) => d < 0),
  };
}
export const drills = [
  ["The price fell ___ $20, from $80 to $60.", "by"],
  ["The price fell ___ $60, down from $80.", "to"],
  ["There was a decrease ___ $20, from $80 to $60.", "of"],
  ["The price decreased by ___ (relative change from $80 to $60).", "25%"],
  ["The share stayed at 20% throughout. It ___.", "remained stable"],
  ["The rate rose, fell and rose again. It ___.", "fluctuated"],
  [
    "Sales reached their highest level of 40 units. Sales ___ 40 units.",
    "peaked at",
  ],
] as const;
export const questions = options.flatMap((section) =>
  section.questions.map(([id, en, vi, answers, tr, why]) => ({
    id,
    en,
    vi,
    answers,
    tr,
    why,
    chart: section.chart,
    unit: section.unit,
  })),
);
export function verifyFigures() {
  const [, , a, b, c] = earnings;
  const [[, bus], [, rail], [, ferry]] = routes;
  const [[, share], [, car], [, bike], [, walk]] = modes;
  const [[, s, t], [, u, v], [, x, y]] = courses;
  const checks: Record<string, boolean> = {
    "salary-by": c - earnings[0] === 15,
    "salary-to": c === 30,
    "salary-from": a === 18 && b === 24,
    "salary-of": c - b === 6,
    "trips-difference": (bus - rail) * 1000 === 15000,
    "trips-ratio": rail / ferry === 3,
    "trips-respectively": rail * 1000 === 45000 && ferry * 1000 === 15000,
    "mode-account": share === 40 && share + car + bike + walk === 100,
    "mode-fraction": bike / 100 === 1 / 5,
    "mode-combined": bike + walk === car,
    "study-points": t - s === 15,
    "study-relative": ((x - y) * 100) / x === 20,
    "study-overview":
      s > Math.max(u, x) &&
      t > Math.max(v, y) &&
      s + u + x === 100 &&
      t + v + y === 100,
  };
  for (const q of questions) if (!checks[q.id] || !q.unit) throw Error(q.id);
}
export class WritingEngine {
  private solved = new Set<string>();
  private missed = new Set<string>();
  constructor(
    saved: { solved: string[]; missed: string[] } = { solved: [], missed: [] },
  ) {
    verifyFigures();
    for (const { id } of questions) {
      if (saved.solved.includes(id)) this.solved.add(id);
      if (saved.missed.includes(id)) this.missed.add(id);
    }
  }
  submit(id: string, choice: string) {
    const q = questions.find((q) => q.id === id);
    if (!q) throw Error(id);
    const correct = q.answers[0] === choice.trim();
    if (correct) this.solved.add(id);
    else this.missed.add(id);
    return { correct, feedback: correct ? q.why : q.vi, translation: q.tr };
  }
  next() {
    return questions.find((q) => !this.solved.has(q.id));
  }
  snapshot() {
    return { solved: [...this.solved], missed: [...this.missed] };
  }
}
