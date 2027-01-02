export const tasks = [
  ["Gặp Milo", "Chọn Milo để đeo dây dắt.", "Milo"],
  ["Tìm rêu", "Bấm vào rêu trên đá bên trái hộp thư.", "Moss"],
  ["Ghé quán cà phê", "Hỏi Mia xin nước cho Milo.", "Mia"],
  ["Đến công viên", "Đi sang phải và giới thiệu Milo với Sam.", "Sam"],
  ["Đưa Milo về nhà", "Trở về và mở cửa nhà màu xanh.", "Front door"],
  ["Về tới bếp", "Tìm chiếc bát để cho Milo uống nước.", "Bowl"],
  ["Hoàn thành!", "Bạn và Milo đã về nhà. Mở sổ để ôn từ.", ""],
];
import { assess, type Mode } from "./intent.ts";
import {
  DialogueEngine,
  type EventSink,
  type LearningEvent,
} from "./practice.ts";
import type { ContentRepository } from "./repository.ts";
import { vocab, contentVersion } from "./catalog.ts";
export function answer(
  speaker: string,
  text: string,
  mode: Mode = "practice",
  hintLevel = 0,
) {
  const mia = speaker === "Mia";
  if (!mia && speaker !== "Sam") throw Error("Unknown speaker");
  const d = assess(mia ? "water" : "introduce", text, mode);
  const side =
    /^(?:hi|hello|hey)\b/i.test(text.trim()) && !d.taskCompletion
      ? ["Hello!", "Xin chào!"]
      : /^where is the park[?!.]*$/i.test(text.trim())
        ? [
            "The park is just past the café, to the right.",
            "Công viên nằm bên phải, ngay qua quán.",
          ]
        : /^how do i get home[?!.]*$/i.test(text.trim())
          ? [
              "Head left. Look for the blue house.",
              "Đi về bên trái và tìm ngôi nhà màu xanh.",
            ]
          : undefined;
  return {
    ...d,
    hintLevel,
    line:
      side?.[0] ??
      (d.taskCompletion
        ? mia
          ? "Of course! Here’s some water for your dog."
          : "Nice to meet you, Milo!"
        : "Could you rephrase that?"),
    tr:
      side?.[1] ??
      (d.taskCompletion
        ? mia
          ? "Được chứ! Nước cho cún của bạn đây."
          : "Chào Milo, rất vui được gặp cậu!"
        : d.feedback),
    ...(d.taskCompletion ? { step: mia ? 2 : 3 } : {}),
  };
}
export const reply = answer;
export const next = (stage: number, step: number) =>
  stage === step && stage >= 0 && stage < 6 ? stage + 1 : stage;
export const suggestions = (o: { name: string }) =>
  o.name === "Mia"
    ? [
        "Hi, how are you?",
        "Could I get some water for Milo?",
        "Where is the park?",
      ]
    : ["Hi, Sam!", "Yes, this is Milo.", "How do I get home?"];
type Legacy = {
  objects: Record<string, string>;
  districts: { legacyId: number; staff: Record<string, string> }[];
};
export function createJourney(
  repo: ContentRepository,
  legacy: Legacy,
  sink: EventSink,
  links: Record<string, string[]> = {},
  talks: Record<string, string[]> = {},
) {
  const byId = new Map(repo.entries.map((e) => [e.vocabularyId, e]));
  function resolveLegacyVocabulary(name: string) {
    return byId.get(name.startsWith("vocab.") ? name : vocab(name));
  }
  const names = [...Object.values(legacy.objects), "Dog", "Leash"];
  const entries = names.map((name) => {
    const e = resolveLegacyVocabulary(name),
      s = e?.senses[0],
      npc = name === "Mia";
    if (!e && !["Mia", "Sam"].includes(name)) throw Error(name);
    return {
      name,
      ipa: e?.ipa?.original ?? "",
      vi: s?.vi ?? "",
      line:
        s?.examples[0]?.en ??
        (npc ? "Hey there! What can I get you?" : "Morning! Is that your dog?"),
      tr:
        s?.examples[0]?.vi ??
        (npc
          ? "Chào bạn! Bạn muốn gọi gì nào?"
          : "Chào buổi sáng! Chó của bạn đấy à?"),
    };
  });
  function resolveObjectLearning(id: string | number) {
    const name = legacy.objects[id] ?? String(id);
    return [
      ...new Set([
        ...(name === "Milo" ? ["Dog", "Leash"] : [name]),
        ...(links[id] ?? []),
      ]),
    ].flatMap((n) => resolveLegacyVocabulary(n) ?? []);
  }
  function resolveNpcDialogue(id: string | number) {
    const name =
      legacy.objects[id] ??
      legacy.districts.find((d) => d.staff[id])?.staff[id] ??
      id;
    return repo.dialogues.filter(
      (d) => d.role === name || talks[id]?.includes(d.dialogueId),
    );
  }
  function startDialogue(
    id: string,
    mode: Mode = "practice",
    state?: ReturnType<DialogueEngine["snapshot"]>,
  ) {
    const d = repo.dialogues.find((d) => d.dialogueId === id);
    if (!d) throw Error(id);
    return new DialogueEngine(d, sink, mode, state);
  }
  function restoreMilo(stage: number, action?: string) {
    if (stage === 6 && !action) return { stage, action: undefined };
    const step = repo.milo.find(
      (m) => m.stage === stage && (action === undefined || m.action === action),
    );
    if (!step) throw Error("Invalid substep");
    return { stage, action: step.action };
  }
  function evaluateQuestAction(
    state: ReturnType<typeof restoreMilo>,
    action: string,
    candidate?: ReturnType<typeof answer>,
  ) {
    const index = repo.milo.findIndex(
      (m) => m.action === action && m.stage === state.stage,
    );
    if (
      index < 0 ||
      action !== state.action ||
      ([2, 3].includes(state.stage) && candidate?.step !== state.stage)
    )
      return state;
    const n = repo.milo[index + 1];
    return restoreMilo(n?.stage ?? 6, n?.action);
  }
  return {
    entries,
    answer,
    suggestions,
    next,
    tasks,
    resolveLegacyVocabulary,
    resolveObjectLearning,
    resolveNpcDialogue,
    startDialogue,
    restoreMilo,
    evaluateQuestAction,
    restoreLearningSession: (s: ReturnType<DialogueEngine["snapshot"]>) =>
      startDialogue(s.dialogueId, s.mode, s),
    submitDialogueAnswer: (
      d: DialogueEngine,
      t: string,
      a: string,
      e: string,
    ) => d.reply(t, a, e),
    requestHint: (d: DialogueEngine, l: number, a: string, e: string) =>
      d.active?.viewHint(l, a, e),
    retryAnswer: (d: DialogueEngine) => d.active?.retry(),
    exportLearningEvent: ({
      kind,
      schemaVersion,
      eventId,
      attemptId,
      questionId,
      hintLevel,
      status,
    }: LearningEvent) => ({
      kind,
      schemaVersion,
      eventId,
      attemptId,
      questionId,
      hintLevel,
      status,
      contentVersion,
    }),
  };
}
