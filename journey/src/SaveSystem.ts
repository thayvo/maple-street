export const key = "mapleJourney.preview.v1";
export interface Save {
  stage: number;
  words: string[];
  completed: string[];
}
export function read(): Save {
  const empty = { stage: 0, words: [], completed: [] };
  try {
    const raw = localStorage.getItem(key) ?? localStorage.getItem("mapleV1");
    if (!raw) return empty;
    const data = JSON.parse(raw);
    const list = (a: unknown) =>
      Array.isArray(a)
        ? a.filter((s): s is string => typeof s === "string")
        : [];
    return {
      stage:
        Number.isInteger(data.stage) && data.stage >= 0 && data.stage <= 6
          ? data.stage
          : 0,
      words: list(data.words),
      completed: list(data.completed),
    };
  } catch {
    return empty;
  }
}
export function write(save: Save) {
  try {
    localStorage.setItem(key, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}
