import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL("../.learning", import.meta.url));
const ref = "0d10d7c0020ac8f7141078e15ac85e80b40de3a2";
const git = (...args) =>
  execFileSync("git", ["-C", dir, ...args], { encoding: "utf8" }).trim();
if (!existsSync(dir)) {
  execFileSync(
    "git",
    [
      "clone",
      "--no-checkout",
      "--filter=blob:none",
      "https://github.com/thayvo/maple-street.git",
      dir,
    ],
    { stdio: "inherit" },
  );
  git("sparse-checkout", "set", "src/learning", "content");
  git("checkout", "--detach", ref);
}
if (
  git("rev-parse", "HEAD") !== ref ||
  git("status", "--porcelain", "--", "src/learning", "content")
)
  throw Error("Check .learning checkout. Expected clean " + ref);
