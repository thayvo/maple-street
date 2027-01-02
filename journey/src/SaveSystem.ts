import type { Household } from "./Household";
import { type Attempt, attempt } from "./Attempts.ts";
export const key = "mapleJourney.preview.v1",
  backup = key + ".backup";
export type Point = { x: number; z: number };
export type Pose = {
  house?: Household;
  trail?: Point[];
  player: Point;
  rotation: number;
  location: "home" | "street";
  milo: Point;
  safeSpawn: Point;
  camera: { yaw: number; pitch: number; first: boolean; zoom: number };
};
export type Save = {
  version: 2;
  action?: string;
  learning?: Attempt;
  stage: number;
  words: string[];
  completed: string[];
  pose?: Pose;
};
export const inside = (p: Point) => Math.abs(p.x) < 5 && p.z < 4 && p.z > -11;
export function spawn(stage: number): Pose {
  const [x, z] = [
    [0, -1],
    [0, 5.4],
    [4, 9],
    [12.5, 9],
    [0, 7],
    [0.65, 1.35],
    [0.65, 1.35],
  ][stage];
  const yaw = stage === 4 ? Math.PI : stage >= 2 ? Math.PI / 2 : 0;
  return {
    player: { x, z },
    safeSpawn: { x, z },
    location: inside({ x, z }) ? "home" : "street",
    rotation: yaw,
    milo:
      stage === 0
        ? { x: -0.87, z: 0.75 }
        : { x, z: z + (stage === 4 ? 1 : -0.85) },
    camera: { yaw, pitch: 0.31, first: false, zoom: 3.36 },
  };
}
function point(p: Point) {
  return (
    p &&
    Number.isFinite(p.x) &&
    Number.isFinite(p.z) &&
    p.x > -10 &&
    p.x < 22 &&
    p.z > -13 &&
    p.z < 19
  );
}
function validPose(p: Pose) {
  const c = p?.camera;
  return (
    point(p?.player) &&
    (p.house === undefined ||
      (p.house &&
        [
          p.house.open,
          p.house.fridge,
          p.house.tap,
          p.house.mail,
          p.house.light,
        ].every((v) => typeof v === "boolean") &&
        ["floor", "held", "full", "served"].includes(p.house.bowl))) &&
    (p.trail === undefined ||
      (Array.isArray(p.trail) &&
        p.trail.length <= 300 &&
        p.trail.every(point))) &&
    point(p.milo) &&
    point(p.safeSpawn) &&
    Number.isFinite(p.rotation) &&
    p.location === (inside(p.player) ? "home" : "street") &&
    c &&
    typeof c.first === "boolean" &&
    [c.pitch, c.yaw, c.zoom].every(Number.isFinite) &&
    c.pitch >= -0.88 &&
    c.pitch <= 1.18 &&
    c.zoom >= 1 &&
    c.zoom <= 5
  );
}
export function parse(raw: string | null): Save | undefined {
  if (!raw) return;
  try {
    const d = JSON.parse(raw);
    const list = (a: unknown, n: number, len: number) =>
      Array.isArray(a) &&
      a.length <= n &&
      a.every((s) => typeof s === "string" && s.trim() && s.length <= len);
    if (
      !d ||
      d.username ||
      d.accountId ||
      (d.profile && d.profile !== "guest") ||
      ![undefined, 1, 2].includes(d.version) ||
      !Number.isInteger(d.stage) ||
      d.stage < 0 ||
      d.stage > 6 ||
      !list(d.words, 5000, 45) ||
      !list(d.completed ?? [], 2000, 100)
    )
      return;
    if (d.pose !== undefined && !validPose(d.pose)) return;
    return {
      version: 2,
      stage: d.stage,
      ...(typeof d.action === "string" ? { action: d.action } : {}),
      words: d.words,
      completed: d.completed ?? [],
      pose: d.pose,
      ...(d.learning ? { learning: attempt(d.learning) } : {}),
    };
  } catch {
    return;
  }
}
export function restore() {
  const empty: Save = { version: 2, stage: 0, words: [], completed: [] };
  try {
    const sources = [key, backup, "mapleV1"].map((k) =>
      localStorage.getItem(k),
    );
    const saves = sources.map(parse);
    const index = saves.findIndex(Boolean);
    const damaged = sources.some(
      (raw, i) => raw !== null && !saves[i] && (index < 0 || i < index),
    );
    const source =
      index === 1
        ? "bản sao gần nhất"
        : index === 2
          ? "tiến độ khách cũ"
          : "phiên mới";
    return {
      save: saves[index] ?? empty,
      notice: damaged
        ? "Dữ liệu lưu lỗi. Đã dùng " + source + ". Bản lỗi được giữ riêng."
        : "",
    };
  } catch {
    return {
      save: empty,
      notice: "Không truy cập được bộ nhớ. Chơi tạm thời.",
    };
  }
}
export function write(save: Save) {
  try {
    const data = JSON.stringify(save);
    if (!parse(data)) return false;
    for (const k of [key, backup]) {
      const raw = localStorage.getItem(k);
      if (raw !== null && !parse(raw)) {
        const archive = k + ".corrupt." + crypto.randomUUID();
        localStorage.setItem(archive, raw);
        if (localStorage.getItem(archive) !== raw) return false;
      }
    }
    localStorage.setItem(backup, data);
    localStorage.setItem(key, data);
    return true;
  } catch {
    return false;
  }
}
