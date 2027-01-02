import { defineConfig } from "vite";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
export default defineConfig({
  base: "./",
  server: {
    fs: {
      allow: [
        fileURLToPath(new URL(".", import.meta.url)),
        fileURLToPath(new URL("../.learning/src/learning", import.meta.url)),
        fileURLToPath(new URL("../.learning/content", import.meta.url)),
      ],
    },
  },
  plugins: [
    {
      name: "maple-content",
      resolveId(id) {
        if (id === "virtual:journey-content") return "\0maple-content";
      },
      load(id) {
        if (id !== "\0maple-content") return;
        const read = (path) => {
          const url = new URL("../" + path, import.meta.url);
          this.addWatchFile(fileURLToPath(url));
          return readFileSync(url, "utf8");
        };
        const files = {
          local: "vocabulary/local.tsv",
          pilot: "sentences/pilot.txt",
          dialogues: "dialogues/pilot.txt",
          speaking: "ielts/speaking.txt",
          paths: "objects/paths.txt",
          chains: "quests/chains.txt",
          milo: "quests/milo.txt",
        };
        const data = {
          parts: Array.from({ length: 9 }, (_, i) =>
            read("vocabulary/part-0" + i + ".tsv"),
          ),
          ielts: read("ielts.tsv"),
        };
        for (const [k, path] of Object.entries(files))
          data[k] = read(".learning/content/" + path);
        return "export default " + JSON.stringify(data);
      },
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (!/^\/voice\/[a-z-]+\.mp3$/.test(req.url)) return next();
          res.setHeader("Content-Type", "audio/mpeg");
          res.end(readFileSync(new URL(".." + req.url, import.meta.url)));
        });
      },
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "ATTRIBUTION.txt",
          source: readFileSync(
            new URL("../vocabulary/ATTRIBUTION.txt", import.meta.url),
          ),
        });
        const fsNames = [
          "dog",
          "leash",
          ...Object.keys(ids.objects).filter(
            (n) => !["Mia", "Sam"].includes(n),
          ),
        ];
        for (const name of fsNames) {
          const fileName =
            "voice/" + name.toLowerCase().replaceAll(" ", "-") + ".mp3";
          this.emitFile({
            type: "asset",
            fileName,
            source: readFileSync(new URL("../" + fileName, import.meta.url)),
          });
        }
      },
    },
  ],
});
import ids from "./ids.json" with { type: "json" };
