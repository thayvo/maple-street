export const contentVersion = "1.0.0",
  schemaVersion = "1";
export type Review =
  "unreviewed" | "automated" | "language-reviewed" | "needs-revision";
export type Sense = {
  senseId: string;
  pos: string;
  vi: string;
  topic: string;
  definitionEn?: string;
  cefr?: string;
  collocations?: string[];
  synonyms?: string[];
  antonyms?: string[];
  commonMistakes?: string[];
  source: string;
  license: string | null;
  review: Review;
  examples: { sentenceId: string; en: string; vi?: string }[];
};
export type Entry = {
  vocabularyId: string;
  headword: string;
  ipa?: { us?: string; uk?: string; original?: string };
  wordFamily?: string[];
  audioRef?: string;
  senses: Sense[];
};
export const slug = (name: string) =>
  name.trim().toLowerCase().replaceAll(" ", "-");
export const vocab = (name: string) => "vocab." + slug(name);
export function unique<T>(rows: T[], key: (v: T) => string) {
  const map = new Map<string, T>();
  for (const row of rows) {
    const id = key(row);
    if (!id || map.has(id)) throw Error("Invalid or duplicate ID " + id);
    map.set(id, row);
  }
  return map;
}
function parse(s: string, width: number) {
  return s
    .trimEnd()
    .split(/\r?\n/)
    .map((line) => {
      const row = line.split("\t");
      if (row.length !== width) throw Error(line);
      return row;
    });
}
export function migrate(parts: string[], ielts: string, local: string) {
  const lessons = unique(parse(ielts, 6).slice(1), (r) => r[0]);
  const entries: Entry[] = [];
  const legacy = new Map<string, string>();
  function add(
    name: string,
    ipa: string,
    pos: string,
    topic: string,
    vi: string,
    en: string,
    tr: string,
    source: string,
    isLocal = false,
  ) {
    const id = vocab(name);
    if (!ipa || !vi || !!en !== !!tr) throw Error(name);
    legacy.set(name, id);
    entries.push({
      vocabularyId: id,
      headword: name,
      ipa: { original: ipa },
      ...(isLocal ? { audioRef: "voice/" + slug(name) + ".mp3" } : {}),
      senses: [
        {
          senseId: "sense." + slug(name) + ".original",
          vi,
          pos,
          topic,
          source,
          license: isLocal ? null : "CC BY-SA 4.0",
          review: "automated",
          examples: en
            ? [
                {
                  sentenceId: "sentence." + slug(name) + ".original",
                  en,
                  vi: tr,
                },
              ]
            : [],
        },
      ],
    });
  }
  for (const [name, ipa, vi, en, tr] of parse(local, 5))
    add(
      name,
      ipa,
      "noun",
      "Maple Street",
      vi,
      en,
      tr,
      "game.js@d3948e47",
      true,
    );
  const labels: Record<string, string> = {
    noun: "Danh từ",
    verb: "Động từ",
    adjective: "Tính từ",
    adverb: "Trạng từ",
    conjunction: "Liên từ",
  };
  for (const part of parts)
    for (const [name, ipa, pos, topic, vi] of parse(part, 5)) {
      const l = lessons.get(name);
      if (l && (l[1] !== pos || l[3] !== topic)) throw Error(name);
      add(
        name,
        ipa,
        pos,
        topic || "Nền tảng · " + labels[pos],
        l?.[2] ?? vi,
        l?.[4] ?? "",
        l?.[5] ?? "",
        "vocabulary/ATTRIBUTION.txt" + (l ? " + ielts.tsv" : ""),
      );
      lessons.delete(name);
    }
  if (entries.length !== 5000 || legacy.size !== 5000 || lessons.size)
    throw Error("Legacy data mismatch");
  return { entries: unique(entries, (e) => e.vocabularyId), legacy };
}
export function extend(data: ReturnType<typeof migrate>, pilot: string) {
  let topic = "";
  for (const line of pilot.trim().split(/\r?\n/)) {
    if (line.startsWith("#")) {
      topic = line.slice(1);
      continue;
    }
    const [name, vi, ...templates] = line.split("|");
    const key = slug(name),
      vocabularyId = vocab(name);
    if (!topic || !vi || templates.length !== 3) throw Error(line);
    const entry: Entry = data.entries.get(vocabularyId) ?? {
      headword: name,
      vocabularyId,
      senses: [],
    };
    entry.senses.push({
      senseId: "sense." + key + ".pilot",
      pos: "noun",
      topic,
      vi,
      license: null,
      source: "content/sentences/pilot.txt",
      review: "unreviewed",
      examples: templates.map((t) => {
        if (t.split("*").length !== 2) throw Error(t);
        const en = t.replace("*", name);
        return {
          sentenceId: "sentence." + key + "." + slug(t).replace(/[^a-z-]/g, ""),
          en: en[0].toUpperCase() + en.slice(1),
        };
      }),
    });
    data.entries.set(vocabularyId, entry);
  }
  return data;
}
export type WorldBinding = {
  objectId: string;
  districtId: string;
  vocabularyIds: string[];
  npcId?: string;
};
export class VocabularyEngine {
  private bindings: Map<string, WorldBinding>;
  private entries: Map<string, Entry>;
  constructor(entries: Entry[], bindings: WorldBinding[] = []) {
    this.entries = unique(entries, (e) => e.vocabularyId);
    this.bindings = unique(bindings, (b) => b.objectId);
    for (const b of bindings) for (const id of b.vocabularyIds) this.lookup(id);
  }
  lookup(id: string) {
    const e = this.entries.get(id);
    if (!e) throw Error(id);
    return e;
  }
  forObject(id: string) {
    return (
      this.bindings.get(id)?.vocabularyIds.map((v) => this.lookup(v)) ?? []
    );
  }
  lessons(id: string) {
    return this.forObject(id).flatMap((e) =>
      e.senses
        .filter((s) => s.senseId.endsWith(".pilot"))
        .map((s) => ({
          lessonId: "lesson." + s.senseId,
          topic: s.topic,
          vocabularyId: e.vocabularyId,
        })),
    );
  }
}
