import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { districts } from "../../city.js";
import ids from "../ids.json" with { type: "json" };
import { legacyModule, vocabularyId } from "../legacy.mjs";
const data = await import(
  "data:text/javascript;base64," +
    Buffer.from(legacyModule()).toString("base64")
);
test("districts, 48 people and object ids", () => {
  assert.deepEqual(
    districts.map((d) => ids.districts[d.name]),
    districts.map((d) => d.id),
  );
  const staff = districts.flatMap((d) => d.staff);
  assert.equal(staff.length, 48);
  for (const m of staff) assert.equal(ids.staff[m.id], m.name);
  assert.deepEqual(
    Object.values(ids.objects),
    Array.from({ length: 20 }, (_, i) => i),
  );
});
test("5000 distinct vocabulary aliases", () => {
  const names = data.entries.filter((e) => e.ipa).map((e) => e.name);
  for (let i = 0; i < 9; i++)
    for (const line of readFileSync("../vocabulary/part-0" + i + ".tsv", "utf8")
      .trim()
      .split("\n"))
      names.push(line.split("\t")[0]);
  assert.equal(names.length, 5000);
  assert.equal(new Set(names.map(vocabularyId)).size, 5000);
});
test("reuse original scoring and sequential stage guard", () => {
  assert.deepEqual(
    data.tasks.slice(0, 6).map((t) => t[2]),
    ids.miloSteps,
  );
  assert.equal(data.answer("Mia", "no water").step, undefined);
  assert.equal(data.answer("Mia", "Water please!").step, 2);
  assert.equal(
    data.answer("Sam", data.suggestions({ name: "Sam" })[1]).step,
    3,
  );
  assert.equal(data.next(1, 3), 1);
  assert.equal(
    ids.miloSteps.reduce((s, _, i) => data.next(s, i), 0),
    6,
  );
});
