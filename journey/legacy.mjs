// Temporary build adapter. Never execute the old renderer or compile user input.
import { readFileSync } from "node:fs";
import ids from "./ids.json" with { type: "json" };
export const vocabularyId = (name) => name.trim().toLowerCase();
export function legacyModule() {
  const source = readFileSync(new URL("../game.js", import.meta.url), "utf8");
  function between(start, end) {
    const i = source.indexOf(start),
      j = source.indexOf(end, i + start.length);
    if (i < 0 || j < 0) throw Error("Review legacy bridge: " + start);
    return source.slice(i + start.length, j);
  }
  const entries = Object.keys(ids.objects).map((name) => {
    const [ipa, vi, line, tr] = between('"' + name + "|", '"').split("|");
    if (!line || !tr) throw Error("Missing entry " + name);
    return { name, ipa, vi, line, tr };
  });
  const extra = between("const extra = ", ";\nconst lexicon");
  const choices = between("function chat(o) {", "openPanel(");
  const reply = between("function reply(t) {", '$("form").onsubmit');
  const advance = between("function advance(n) {", "function project(");
  const tasks = between("const tasks = ", ";\nconst modal");
  return `
 export const entries=[...${JSON.stringify(entries)},...${extra}]
 export const tasks=${tasks}
 export function suggestions(o){${choices} return choices}
 export function next(stage,step){
   const state={stage},persist=()=>{},toast=()=>{},task=()=>tasks[state.stage]
   function advance(n){${advance}
   advance(step)
   return state.stage
 }
 export function answer(speaker,text){
  const bar=speaker==='Mia',result={}
  const say=(line,tr,self)=>{if(!self)Object.assign(result,{line,tr})}
  const advance=step=>{result.step=step}
  function reply(t){${reply}
  reply(text)
  return result
 }`;
}
