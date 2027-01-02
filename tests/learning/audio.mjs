import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { createHash } from "node:crypto";
import { AudioCatalog, ListeningEngine } from "../../src/learning/audio.ts";
const load = (p) => JSON.parse(read("audio/" + p + ".json", "utf8"));
const preview = load("preview"),
  catalog = new AudioCatalog(preview);
test("preview MP3 byte count and checksum", () => {
  assert.equal(preview.recordings.length, 21);
  for (const r of preview.recordings) {
    const bytes = read(r.filePath);
    assert.equal(bytes.length, r.fileSize);
    assert.equal(
      "sha256:" + createHash("sha256").update(bytes).digest("hex"),
      r.checksum,
    );
    assert.equal(catalog.resolve(r.audioId), undefined);
    assert.equal(
      catalog.resolve(r.audioId, "https://cdn.example/", "preview").url,
      "https://cdn.example/" + r.filePath,
    );
  }
});
test("resolve by sense and line with no fabricated fallback", () => {
  assert.ok(catalog.pronunciation("sense.moss.pilot", "normal"));
  assert.ok(!catalog.pronunciation("sense.moss.original", "normal"));
  assert.ok(
    catalog.dialogue(
      "dialogue.mia",
      "Of course! Here's some water for your dog.",
    ),
  );
  assert.ok(!catalog.dialogue("dialogue.sam", "Nice to meet you, Milo!"));
});
test("production rejects a quarantined recording", () => {
  const bad = { ...preview.recordings[0], reviewStatus: "needs-regeneration" };
  const db = new AudioCatalog({ schemaVersion: "1", recordings: [bad] });
  assert.ok(!db.resolve(bad.audioId, "", "review"));
});
const manifest = load("manifest");
test("385 unique assets and 100 paired senses", () => {
  const rows = manifest.recordings;
  assert.equal(rows.length, 385);
  assert.equal(new Set(rows.map((r) => r.checksum)).size, 385);
  const db = new AudioCatalog(manifest);
  assert.equal(
    rows.filter((r) => r.reviewStatus === "needs-regeneration").length,
    load("regenerate").length,
  );
  for (const r of rows.filter((r) => r.speakingStyle === "normal")) {
    const slow = rows.find(
      (s) => s.senseId === r.senseId && s.speakingStyle === "slow",
    );
    assert.ok(slow.durationMs > r.durationMs);
    assert.ok(db.pronunciation(r.senseId, "context"));
  }
});
for (const q of load("listening"))
  test(q.questionId, () => {
    const row = manifest.recordings.find((r) => r.audioId === q.audioId);
    const lesson = new ListeningEngine(q, row);
    assert.equal(lesson.feedback(), undefined);
    assert.equal(lesson.submit(" "), "retry-required");
    assert.equal(lesson.feedback(), undefined);
    assert.equal(lesson.submit(q.distractor), "retry-required");
    assert.ok(lesson.feedback().explanationVi);
    for (const a of [q.answer, ...q.alternatives])
      assert.equal(lesson.submit(a), "correct");
    assert.ok(
      row.turns.some(
        (t) => t.startMs === q.answerWindow[0] && t.endMs === q.answerWindow[1],
      ),
    );
  });
