// These TSV files are embedded by esbuild. No runtime dictionary requests.
import examples from "./ielts.tsv";
import a from "./vocabulary/part-00.tsv";
import b from "./vocabulary/part-01.tsv";
import c from "./vocabulary/part-02.tsv";
import d from "./vocabulary/part-03.tsv";
import e from "./vocabulary/part-04.tsv";
import f from "./vocabulary/part-05.tsv";
import g from "./vocabulary/part-06.tsv";
import h from "./vocabulary/part-07.tsv";
import i from "./vocabulary/part-08.tsv";

const labels = {
  noun: "Danh từ",
  verb: "Động từ",
  adjective: "Tính từ",
  adverb: "Trạng từ",
  conjunction: "Liên từ",
};

function rows(text, width) {
  return text.split(/\r?\n/).filter(Boolean).map((row) => {
    const fields = row.split("\t");
    if (fields.length !== width)
      throw new Error("Invalid vocabulary row: " + fields[0]);
    return fields;
  });
}

export function catalog(lexicon) {
  // Project the vocabulary fields only. The original scene graph has cycles.
  const result = lexicon.map(({ name, ipa, vi, line, tr }) => ({
    name, ipa, vi, line, tr, pos: "noun", topic: "Maple Street", ielts: false,
  }));
  const lessons = new Map(
    rows(examples, 6).slice(1).map(([name, pos, vi, topic, line, tr]) =>
      [name, { pos, vi, topic, line, tr }]),
  );
  for (const part of [a, b, c, d, e, f, g, h, i]) {
    for (const [name, ipa, pos, tag, meaning] of rows(part, 5)) {
      const lesson = lessons.get(name);
      if ((!meaning && !lesson) || (lesson && (lesson.pos !== pos || lesson.topic !== tag)))
        throw new Error("Check vocabulary data for " + name);
      result.push({
        name, ipa, pos,
        vi: lesson?.vi ?? meaning,
        topic: tag || "Nền tảng · " + labels[pos],
        ielts: Boolean(tag),
        line: lesson?.line ?? "",
        tr: lesson?.tr ?? "",
      });
    }
  }
  return result;
}
