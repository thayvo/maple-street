export const modes = ["Beginner", "Practice", "Challenge"] as const;
export type Mode = (typeof modes)[number];
export type Evidence = "typed" | "assisted" | "sample";
export type Attempt = {
  mode: Mode;
  seen: string[];
  session?: import("./Learning").Session;
  attemptId?: string;
  mia?: Evidence;
  sam?: Evidence;
};
export const fresh = (mode: Mode = "Beginner"): Attempt => ({ mode, seen: [] });
export function attempt(value: Attempt): Attempt {
  const valid = (e?: Evidence) =>
    !e || ["typed", "assisted", "sample"].includes(e);
  return value &&
    modes.includes(value.mode) &&
    Array.isArray(value.seen) &&
    value.seen.every((n) => n === "Mia" || n === "Sam") &&
    valid(value.mia) &&
    valid(value.sam)
    ? value
    : fresh();
}
export function evidence(
  a: Attempt,
  speaker: string,
  sample: boolean,
): Evidence {
  return sample ? "sample" : a.seen.includes(speaker) ? "assisted" : "typed";
}
