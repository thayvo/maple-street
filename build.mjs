import { build } from "esbuild";
import { copyFileSync as cp, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const resolve = createRequire(import.meta.url).resolve;

// Keep the advertised speaking practice count reproducible after content edits.
const { topics, roles, limits, templates } = createRequire(import.meta.url)(
  "./speaking-data.json",
);
const variants = new Set();
topics.forEach((topic, i) =>
  roles.forEach((role, j) =>
    limits.forEach((limit, k) => {
      const batch = templates[(i + j + k) % templates.length];
      if (batch.length !== 8)
        throw Error("Each speaking scenario needs 8 turns");
      for (const q of batch) {
        const question = q
          .replaceAll("{topic}", topic.en)
          .replaceAll("{role}", role)
          .replaceAll("{limit}", limit);
        if (!question.trim() || /[{}]/.test(question))
          throw Error("Invalid speaking prompt");
        variants.add(question);
      }
    }),
  ),
);
if (variants.size !== 24000)
  throw Error("Expected 24,000 distinct speaking prompts");
mkdirSync("dist", { recursive: true });
cp("index.html", "dist/index.html");
for (const subset of ["latin", "latin-ext", "vietnamese"])
  cp(
    resolve(
      "@fontsource-variable/nunito/files/nunito-" +
        subset +
        "-wght-normal.woff2",
    ),
    "dist/" + subset + ".woff2",
  );
for (const pkg of ["three", "lucide", "@fontsource-variable/nunito"])
  cp(
    "node_modules/" + pkg + "/LICENSE",
    "dist/" + pkg.split("/").pop() + ".txt",
  );
await build({
  entryPoints: ["game.js"],
  bundle: true,
  loader: { ".tsv": "text" },
  minify: true,
  outfile: "dist/game.js",
});
import { writeFileSync } from "node:fs";
writeFileSync("dist/mode.txt", "local");
import { cpSync } from "node:fs";
cpSync("voice", "dist/voice", { recursive: true });
cp("vocabulary/ATTRIBUTION.txt", "dist/ATTRIBUTION.txt");
