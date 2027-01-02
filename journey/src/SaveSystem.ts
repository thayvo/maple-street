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

function recover(p: Pose, stage: number, issues: string[]): Pose {
  const f = spawn(stage);
  const safeSpawn = point(p?.safeSpawn) ? p.safeSpawn : f.safeSpawn;
  const valid = point(p?.player);
  const player = valid ? p.player : safeSpawn;
  const location = inside(player) ? "home" : "street";
  if (
    !valid ||
    !point(p?.safeSpawn) ||
    location !== p?.location ||
    !Number.isFinite(p?.rotation)
  )
    issues.push("vị trí");
  const c = p?.camera;
  let camera = f.camera;
  if (
    c &&
    typeof c.first === "boolean" &&
    [c.pitch, c.yaw, c.zoom].every(Number.isFinite) &&
    c.pitch >= -0.88 &&
    c.pitch <= 1.18 &&
    c.zoom >= 1 &&
    c.zoom <= 5
  )
    camera = { pitch: c.pitch, yaw: c.yaw, first: c.first, zoom: c.zoom };
  else issues.push("camera");
  const result: Pose = {
    camera,
    player,
    safeSpawn,
    location,
    rotation: Number.isFinite(p?.rotation) ? p.rotation : f.rotation,
    milo: { x: player.x + 0.75, z: player.z },
  };
  if (valid && point(p.milo)) result.milo = p.milo;
  else issues.push("Milo");
  if (p?.trail !== undefined) {
    if (
      valid &&
      point(p.milo) &&
      Array.isArray(p.trail) &&
      p.trail.length <= 300 &&
      p.trail.every(point)
    )
      result.trail = p.trail;
    else issues.push("đường đi");
  }
  const h = p?.house;
  if (h !== undefined) {
    if (
      h &&
      [h.open, h.fridge, h.tap, h.mail, h.light].every(
        (v) => typeof v === "boolean",
      ) &&
      ["floor", "held", "full", "served"].includes(h.bowl)
    )
      result.house = {
        open: h.open,
        fridge: h.fridge,
        tap: h.tap,
        mail: h.mail,
        light: h.light,
        bowl: h.bowl,
      };
    else {
      issues.push("đồ vật");
      result.house = {
        open: true,
        fridge: false,
        tap: false,
        mail: false,
        light: true,
        bowl: stage === 6 ? "served" : "floor",
      };
    }
  }
  return result;
}
function foreign(d: Record<string, unknown>) {
  return (
    ["accountId", "userId", "username", "profileId", "account", "ownerId"].some(
      (k) => d[k] != null,
    ) ||
    (d.profile !== undefined && d.profile !== "guest")
  );
}
export const wordKey = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/^vocab\./, "")
    .replace(/\s+/g, "-");
export function distinct(names: string[]) {
  const seen = new Set<string>();
  return names.filter((n) => {
    const id = wordKey(n);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}
export function parse(
  raw: string | null,
  issues: string[] = [],
): Save | undefined {
  if (!raw) return;
  try {
    const d = JSON.parse(raw);
    if (
      !d ||
      typeof d !== "object" ||
      Array.isArray(d) ||
      foreign(d) ||
      ![undefined, 1, 2].includes(d.version) ||
      !("stage" in d || Array.isArray(d.words))
    )
      return;
    const stage =
      Number.isInteger(d.stage) && d.stage >= 0 && d.stage <= 6 ? d.stage : 0;
    if (stage !== d.stage) issues.push("nhiệm vụ");
    function strings(a: unknown, label: string) {
      const valid = Array.isArray(a)
        ? a.filter((s) => typeof s === "string" && s.trim() && s.length <= 256)
        : [];
      if (!Array.isArray(a) || valid.length !== a.length) issues.push(label);
      return valid as string[];
    }
    const save: Save = {
      version: 2,
      stage,
      words: distinct(strings(d.words, "sổ từ")),
      completed: strings(d.completed ?? [], "lịch sử"),
      pose: d.pose === undefined ? undefined : recover(d.pose, stage, issues),
    };
    if (d.action !== undefined) {
      if (
        typeof d.action === "string" &&
        stage === d.stage &&
        stage < 6 &&
        /^[a-z-]{1,64}$/.test(d.action)
      )
        save.action = d.action;
      else issues.push("bước nhiệm vụ");
    }
    if (d.learning !== undefined) {
      const a = attempt(d.learning);
      if (a !== d.learning) issues.push("bài học");
      const t = a.session;
      if (
        t !== undefined &&
        (!t ||
          typeof t.dialogueId !== "string" ||
          typeof t.questionId !== "string" ||
          typeof t.contentVersion !== "string" ||
          !Number.isInteger(t.hintLevel) ||
          t.hintLevel < 0 ||
          t.hintLevel > 5 ||
          !["challenge", "practice", "beginner"].includes(t.mode))
      ) {
        delete a.session;
        issues.push("hội thoại");
      }
      if (a.attemptId !== undefined && typeof a.attemptId !== "string") {
        delete a.attemptId;
        issues.push("lượt trả lời");
      }
      save.learning = a;
    }
    return save;
  } catch {
    return;
  }
}
export class LocalSaveAdapter {
  observed?: string | null;
  restore() {
    const empty: Save = { version: 2, stage: 0, words: [], completed: [] };
    try {
      const sources = [key, backup, "mapleV1"].map((k) =>
        localStorage.getItem(k),
      );
      this.observed = sources[0];
      for (const [i, raw] of sources.entries()) {
        const issues: string[] = [];
        const save = parse(raw, issues);
        if (save)
          return {
            save,
            notice: issues.length
              ? "Đã khôi phục một phần. Cần kiểm tra " + issues.join(", ") + "."
              : i && sources.slice(0, i).some((v) => v !== null)
                ? "Dữ liệu lưu lỗi. Đã dùng " +
                  (i === 1 ? "bản sao gần nhất" : "tiến độ khách cũ") +
                  "."
                : "",
          };
      }
      return {
        save: empty,
        notice: sources.some((v) => v !== null)
          ? "Không đọc được tiến độ khách. Giữ riêng bản gốc."
          : "",
      };
    } catch {
      return {
        save: empty,
        notice: "Không truy cập được bộ nhớ. Chơi tạm thời.",
      };
    }
  }
  write(save: Save) {
    try {
      const data = JSON.stringify(save),
        errors: string[] = [];
      if (
        new Blob([data]).size > 3 * 1024 * 1024 ||
        !parse(data, errors) ||
        errors.length
      )
        return false;
      if (
        this.observed !== undefined &&
        this.observed !== localStorage.getItem(key)
      )
        return false;
      for (const k of [key, backup]) {
        const raw = localStorage.getItem(k);
        if (raw === null || raw === data) continue;
        const issues: string[] = [];
        if (!parse(raw, issues) || issues.length) {
          try {
            const d = JSON.parse(raw);
            if (d && typeof d === "object" && (foreign(d) || d.version > 2))
              return false;
          } catch {
            /* archive invalid JSON */
          }
          const archive = k + ".corrupt." + crypto.randomUUID();
          localStorage.setItem(archive, raw);
          if (localStorage.getItem(archive) !== raw) return false;
        }
      }
      localStorage.setItem(backup, data);
      localStorage.setItem(key, data);
      this.observed = data;
      return true;
    } catch {
      return false;
    }
  }
}
let local = new LocalSaveAdapter();
export function restore() {
  local = new LocalSaveAdapter();
  return local.restore();
}
export const write = (save: Save) => local.write(save);
