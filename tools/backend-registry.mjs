// Run from repo root with a separate checkout of the reviewed learning revision.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {districts} from '../city.js';
const read=p=>readFileSync(p,'utf8');
const rows=p=>read(process.argv[2]+'/content/'+p).trim().split(/\r?\n/);
const slug=w=>w.trim().toLowerCase().replaceAll(' ','-');
const original=[...rows('vocabulary/local.tsv'),...readdirSync('vocabulary').filter(p=>/^part-.*tsv$/.test(p)).sort().flatMap(p=>read('vocabulary/'+p).trim().split(/\r?\n/))].map(r=>slug(r.split('\t')[0]));
const pilot=rows('sentences/pilot.txt').filter(r=>!r.startsWith('#')).map(r=>slug(r.split('|')[0]));
const keys={};
const root=process.argv[2];
const release=JSON.parse(read('tools/backend-content.json'));
const turns={},topics={};
const {migrate,extend,contentVersion,schemaVersion}=await import(root+'/src/learning/catalog.ts');
const {exercises,readDialogues}=await import(root+'/src/learning/practice.ts');
const parts=readdirSync('vocabulary').filter(p=>/^part-.*tsv$/.test(p)).sort().map(p=>read('vocabulary/'+p));
const catalog=extend(migrate(parts,read('ielts.tsv'),read(root+'/content/vocabulary/local.tsv')),read(root+'/content/sentences/pilot.txt'));
for(const item of exercises([...catalog.entries.values()])) keys[item.question.questionId]=[item.question.answers];
for(const d of readDialogues(read(root+'/content/dialogues/pilot.txt'))){
 keys[d.dialogueId]=d.turns.map(t=>t.answers);
 turns[d.dialogueId]=d.turns.map(({questionId,intent})=>({questionId,intent}));
}
for(const entry of catalog.entries.values())for(const sense of entry.senses)
 if(sense.senseId.endsWith('.pilot')) topics['question.'+sense.senseId]=sense.topic;
for(const d of districts) for(const s of d.staff) keys['city:staff:'+s.id]=s.fields.map(f=>f.values);
const chartSource=read('charts.js').split('const css =')[0];
for(const q of runInNewContext(chartSource+'\nall')) keys['chart:'+q.id]=[[q.answers[0]]];
if(!original.length||!pilot.length||new Set(original).size!==original.length||
  new Set([...original,...pilot]).size!==catalog.entries.size||
  pilot.some(x=>!keys['question.sense.'+x+'.pilot'])) throw Error('invalid catalog');
const manifest={...release,contentVersion,schemaVersion,words:catalog.entries.size,pilot:pilot.length};
const data=JSON.stringify({original,pilot,keys,turns,topics,manifest},null,1)+'\n';
if(process.argv.includes('--check')){
 if(read('api/registry.json')!==data) throw Error('registry drift');
}else writeFileSync('api/registry.json',data);
