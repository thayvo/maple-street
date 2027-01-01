import { build } from "esbuild";
import { copyFileSync as cp, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const resolve = createRequire(import.meta.url).resolve;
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
