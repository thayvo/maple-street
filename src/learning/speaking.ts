// Data and legacy local draft keys correspond to speaking-studio 6d8f92f.
export interface StudioData {
  topics: { category: string; en: string; vi: string }[];
  roles: string[];
  limits: string[];
  templates: string[][];
}
export type SceneKey = [number, number, number];
export const partOne = {
  personal: "What name do your friends usually call you?",
  routine: "How do you usually start your day?",
  home: "Which room do you spend the most time in?",
  hometown: "What has changed in your hometown recently?",
  study: "How do you keep track of what you learn?",
  work: "What kind of work would you like to do in the future?",
  transport: "How do you normally travel around your neighborhood?",
  food: "What meal do you enjoy making at home?",
  hobbies: "What do you like doing on a free afternoon?",
};
export const partThree = {
  society: "How could a town reduce loneliness among residents?",
  environment: "Who should pay for cleaning up urban rivers?",
  education: "Should schools spend more time teaching practical skills?",
  technology: "How might automated services affect older residents?",
  transportation: "Should deliveries be restricted during rush hour?",
  policy: "How should governments decide which local projects to fund?",
  employment: "How could flexible hours change access to jobs?",
  health: "How could urban planning encourage regular exercise?",
};
export const cueCard = {
  prompt: "Describe a place where you enjoy spending time outdoors.",
  points: [
    "Where it is",
    "Who goes there with you",
    "What you do there",
    "Why this place matters to you",
  ],
  followUp: "Has the place changed since your first visit?",
};
export class CueSession {
  notes = "";
  private started: number;
  private prep: number;
  private talk: number;
  constructor(now: number, prepSeconds = 60, talkSeconds = 120) {
    if (
      ![now, prepSeconds, talkSeconds].every(Number.isFinite) ||
      prepSeconds < 0 ||
      talkSeconds <= 0
    )
      throw Error("Invalid timer");
    this.started = now;
    this.prep = prepSeconds;
    this.talk = talkSeconds;
  }
  phase(now: number) {
    const elapsed = Math.max(0, (now - this.started) / 1000);
    if (elapsed < this.prep)
      return { phase: "prepare", seconds: Math.ceil(this.prep - elapsed) };
    if (elapsed < this.prep + this.talk)
      return {
        phase: "speak",
        seconds: Math.ceil(this.prep + this.talk - elapsed),
      };
    return { phase: "follow-up", seconds: 0, question: cueCard.followUp };
  }
}
export function discussion(topic: keyof typeof partThree, conclusion = true) {
  const prompts = [
    partThree[topic],
    "Why do you take that view?",
    "How would that work in practice?",
    "What effect might it have on residents?",
    "Can you illustrate this with an example?",
    "What would someone who disagrees say?",
  ];
  if (conclusion)
    prompts.push("Having considered both sides, what would you recommend?");
  return prompts;
}
export class SpeakingEngine {
  private data: StudioData;
  private drafts: Record<string, string>;
  private clips = new Map<string, unknown>();
  private tried = new Set<string>();
  constructor(data: StudioData, drafts: Record<string, string> = {}) {
    this.data = data;
    this.drafts = {};
    for (const [k, v] of Object.entries(drafts)) {
      if (!/^\d+-\d+-\d+-[0-7]$/.test(k) || typeof v !== "string" || !v.trim())
        continue;
      const [t, r, l] = k.split("-").map(Number);
      if (data.topics[t] && data.roles[r] && data.limits[l]) this.drafts[k] = v;
    }
  }
  topics(category: string) {
    return this.data.topics.filter((t) => t.category === category);
  }
  card(scene: SceneKey, turn: number) {
    const [t, r, l] = scene,
      { topics, roles, limits, templates } = this.data;
    if (
      ![...scene, turn].every(Number.isInteger) ||
      !topics[t] ||
      !roles[r] ||
      !limits[l] ||
      turn < 0 ||
      turn > 7
    )
      throw Error("Unknown speaking card");
    const key = [...scene, turn].join("-");
    const prompt = templates[(t + r + l) % templates.length][turn]
      .replaceAll("{topic}", topics[t].en)
      .replaceAll("{role}", roles[r])
      .replaceAll("{limit}", limits[l]);
    return {
      key,
      prompt,
      vi: topics[t].vi,
      draft: this.drafts[key] ?? "",
      clip: this.clips.get(key),
    };
  }
  write(scene: SceneKey, turn: number, text: string) {
    const { key } = this.card(scene, turn);
    delete this.drafts[key];
    if (text.trim()) {
      this.drafts[key] = text;
      this.tried.add(key);
    }
  }
  record(scene: SceneKey, turn: number, localHandle: unknown) {
    if (localHandle == null) throw Error("Missing clip");
    const { key } = this.card(scene, turn);
    this.clips.set(key, localHandle);
    this.tried.add(key);
  }
  clearClips() {
    this.clips.clear();
  }
  localDrafts() {
    return { ...this.drafts };
  }
  recent() {
    const key = Object.keys(this.drafts).at(-1);
    if (!key) return;
    const [t, r, l, i] = key.split("-").map(Number);
    return this.card([t, r, l], i);
  }
  practice(questionId: string, text: string) {
    if (!text.trim()) return "retry-required";
    this.tried.add(questionId);
    return "open-response-practiced";
  }
  model(questionId: string, load: () => string) {
    if (this.tried.has(questionId) || this.drafts[questionId]?.trim())
      return load();
    return undefined;
  }
}
