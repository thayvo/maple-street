import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { build } from "esbuild";

// Run from the repository root with node catalog-test.mjs.
const result = await build({
  entryPoints: ["catalog.js"],
  bundle: true,
  format: "esm",
  loader: { ".tsv": "text" },
  write: false,
});
const moduleUrl = "data:text/javascript;base64," +
  Buffer.from(result.outputFiles[0].contents).toString("base64");
const { catalog } = await import(moduleUrl);
const gameSource = readFileSync("game.js", "utf8");
const scene = {};
scene.parent = scene;
const local = readdirSync("voice").filter((file) => file.endsWith(".mp3")).map((file) => {
  const word = file.slice(0, -4).replaceAll("-", " ");
  const name = word[0].toUpperCase() + word.slice(1);
  const literal = gameSource.split('"'+name+"|")[1]?.split('"')[0];
  if (literal) {
    const [ipa, vi, line, tr] = literal.split("|");
    return { name, ipa, vi, line, tr, scene };
  }
  const extra = gameSource.split('name: "' + name + '"')[1]?.split("}")[0];
  assert.ok(extra, "Missing local entry " + name);
  const field = (key) => extra.split(key + ': "')[1]?.split('"')[0];
  return { name, ipa: field("ipa"), vi: field("vi"), line: field("line"), tr: field("tr"), scene };
});
assert.equal(local.length, 20);
const entries = catalog(local);
assert.equal(entries.length, 5000);
assert.equal(new Set(entries.map((entry) => entry.name.trim().toLowerCase())).size, 5000);
assert.equal(entries.filter((entry) => entry.ielts).length, 1416);
assert.equal(entries.filter((entry) => entry.ielts && entry.line && entry.tr).length, 132);
for (const [index, entry] of entries.entries()) {
  for (const key of ["name", "ipa", "vi", "pos", "topic"]) {
    assert.ok(entry[key]?.trim(), entry.name + " missing " + key);
  }
  assert.ok(!entry.topic.includes("undefined"));
  assert.ok(entry.name.length <= 45);
  assert.equal(Boolean(entry.line), Boolean(entry.tr), entry.name);
  if (index < local.length) {
    assert.equal(entry.name, local[index].name);
    assert.equal(entry.topic, "Maple Street");
    assert.ok(entry.line && entry.tr);
  }
}
assert.doesNotThrow(() => JSON.stringify(entries));
console.log("Catalog passed: 5,000 distinct entries, 1,416 IELTS topics, 132 IELTS examples, 20 local words.");
