import { defineConfig } from "vite";
import { readFileSync } from "node:fs";
import { legacyModule } from "./legacy.mjs";
export default defineConfig({
  base: "./",
  plugins: [
    {
      name: "maple-content",
      resolveId(id) {
        if (id === "virtual:legacy") return "\0maple-content";
      },
      load(id) {
        if (id !== "\0maple-content") return;
        this.addWatchFile(new URL("../game.js", import.meta.url).pathname);
        return legacyModule();
      },
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (!/^\/voice\/[a-z-]+\.mp3$/.test(req.url)) return next();
          res.setHeader("Content-Type", "audio/mpeg");
          res.end(readFileSync(new URL(".." + req.url, import.meta.url)));
        });
      },
      generateBundle() {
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
