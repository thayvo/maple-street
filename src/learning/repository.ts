import { extend, migrate, vocab, slug, type Entry } from "./catalog.ts";
import { exercises, readDialogues, type Question } from "./practice.ts";
const rows = (text: string) =>
  text
    .trim()
    .split(/\r?\n/)
    .map((r) => r.split("|"));
const stages = ["idea", "why", "how", "result", "example", "counterargument"];
export class SpeakingPractice {
  private prompts: string[];
  private step = 0;
  constructor(prompts: string[]) {
    this.prompts = prompts;
  }
  get current() {
    return this.step < 6
      ? { stage: stages[this.step], prompt: this.prompts[this.step] }
      : undefined;
  }
  respond(answer: string) {
    if (!this.current || !answer.trim()) return this.current;
    this.step++;
    if (this.step < 6 && answer.trim().split(/\s+/).length < 8) {
      const next = this.current!;
      const probe =
        /\btax(es)?\b/i.test(answer) && this.step === 1
          ? "Why would higher taxes change consumer behavior?"
          : next.prompt;
      return { ...next, prompt: probe, shortAnswer: true };
    }
    return this.current;
  }
}
export type Sources = {
  parts: string[];
  ielts: string;
  local: string;
  pilot: string;
  dialogues: string;
  paths: string;
  speaking: string;
  chains: string;
  milo: string;
};
export class ContentRepository {
  readonly entries: Entry[];
  readonly legacy: Map<string, string>;
  readonly dialogues;
  readonly exercises;
  readonly scenarios;
  readonly paths;
  readonly quests;
  readonly milo;
  constructor(src: Sources) {
    const data = extend(migrate(src.parts, src.ielts, src.local), src.pilot);
    this.entries = [...data.entries.values()];
    this.legacy = data.legacy;
    this.dialogues = readDialogues(src.dialogues);
    this.exercises = exercises(this.entries);
    this.scenarios = rows(src.speaking).map(([key, ...prompts]) => ({
      lessonId: "lesson.speaking." + key,
      writing: prompts.pop()!,
      prompts,
    }));
    this.paths = rows(src.paths).map(
      ([name, part, role, issue, scenario, description]) => ({
        vocabularyId: vocab(name),
        levels: [
          {
            lessonId: "lesson.recognize." + slug(name),
            exerciseId: "exercise.sense." + slug(name) + ".pilot",
          },
          {
            lessonId: "lesson.describe." + slug(name),
            vocabularyId: vocab(part),
            description,
          },
          {
            lessonId: "lesson.chat." + slug(name),
            dialogueId: "dialogue." + role,
          },
          {
            lessonId: "lesson.analyze." + slug(name),
            vocabularyId: vocab(issue),
            prompt: "What impact can " + issue + " have on your community?",
          },
          { lessonId: "lesson.speaking." + scenario },
          {
            lessonId: "lesson.writing." + scenario,
            scenarioId: "lesson.speaking." + scenario,
          },
        ],
      }),
    );
    this.quests = rows(src.chains).map(([key, goal, talk, words]) => ({
      questId: "quest." + key,
      goal,
      dialogueIds: talk.split(",").map((t) => "dialogue." + t),
      exerciseIds: words
        ? words.split(",").map((w) => "exercise.sense." + slug(w) + ".pilot")
        : [],
    }));
    this.milo = rows(src.milo).map(([stage, action, talk]) => ({
      stage: Number(stage),
      action,
      dialogueId: talk ? "dialogue." + talk : undefined,
    }));
    new ContentValidator().check(this);
  }
}
export class ContentValidator {
  check(repo: ContentRepository) {
    const ids = new Set<string>(),
      texts = new Set<string>();
    function add(id: string) {
      if (!id || ids.has(id)) throw Error("Duplicate ID " + id);
      ids.add(id);
    }
    function question(q: Question) {
      add(q.questionId);
      if (
        q.hints.length !== 4 ||
        ![
          q.prompt,
          q.vi,
          q.explanation,
          q.feedback,
          ...q.answers,
          ...q.hints,
        ].every((v) => v?.trim()) ||
        !q.answers.length
      )
        throw Error(q.questionId);
    }
    for (const e of repo.entries) {
      add(e.vocabularyId);
      for (const s of e.senses) {
        add(s.senseId);
        if (!s.vi || !s.topic || !s.source || !s.pos) throw Error(s.senseId);
        for (const sentence of s.examples) {
          add(sentence.sentenceId);
          const text = sentence.en
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, " ")
            .trim();
          if (!text || texts.has(text)) throw Error(sentence.en);
          texts.add(text);
        }
      }
    }
    const ensure = (expected: Set<string>, id: string) => {
      if (!expected.has(id)) throw Error("Broken link " + id);
    };
    const vocabulary = new Set(repo.entries.map((e) => e.vocabularyId));
    const talks = new Set(repo.dialogues.map((d) => d.dialogueId));
    const drills = new Set(repo.exercises.map((e) => e.exerciseId));
    const scenarios = new Set(repo.scenarios.map((s) => s.lessonId));
    const senses = new Set(
      repo.entries.flatMap((e) => e.senses.map((s) => s.senseId)),
    );
    for (const id of repo.legacy.values()) ensure(vocabulary, id);
    for (const x of repo.exercises) ensure(senses, x.senseId);
    for (const p of repo.paths) {
      ensure(vocabulary, p.vocabularyId);
      if (p.levels.length !== 6) throw Error("Progression length");
      for (const level of p.levels) {
        if (level.vocabularyId) ensure(vocabulary, level.vocabularyId);
        if (level.dialogueId) ensure(talks, level.dialogueId);
        if (level.exerciseId) ensure(drills, level.exerciseId);
        if (level.scenarioId) ensure(scenarios, level.scenarioId);
      }
      ensure(scenarios, p.levels[4].lessonId);
    }
    for (const q of repo.quests) {
      q.dialogueIds.forEach((id) => ensure(talks, id));
      q.exerciseIds.forEach((id) => ensure(drills, id));
    }
    for (const m of repo.milo) if (m.dialogueId) ensure(talks, m.dialogueId);
    for (const d of repo.dialogues) {
      add(d.dialogueId);
      if (d.turns.length < 2) throw Error(d.role);
      d.turns.forEach(question);
    }
    for (const e of repo.exercises) {
      add(e.exerciseId);
      question(e.question);
    }
    for (const s of repo.scenarios) {
      add(s.lessonId);
      if (s.prompts.length !== 6 || ![...s.prompts, s.writing].every(Boolean))
        throw Error(s.lessonId);
    }
    for (const p of repo.paths) {
      for (const [i, l] of p.levels.entries()) {
        if (i !== 4) add(l.lessonId);
      }
    }
    for (const q of repo.quests) {
      add(q.questId);
    }
    for (const m of repo.milo) {
      add("action." + m.action);
    }
  }
}
export class QuestPractice {
  private remaining: string[];
  constructor(repo: ContentRepository, id: string) {
    const quest = repo.quests.find((q) => q.questId === id);
    if (!quest) throw Error(id);
    this.remaining =
      id === "quest.milo"
        ? repo.milo.map((m) => m.action)
        : [...quest.dialogueIds, ...quest.exerciseIds];
  }
  get expected() {
    return this.remaining.at(0);
  }
  observe(practicedId: string) {
    if (this.expected !== practicedId) return "retry-required";
    this.remaining.shift();
    return this.expected ? "continue" : "pending-evaluation";
  }
}
