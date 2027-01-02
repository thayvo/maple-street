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
let dialogue;
for(const row of rows('dialogues/pilot.txt')){
 const [id,,,a,b]=row.split('|');
 if(id.startsWith('#')) {dialogue='dialogue.'+id.slice(1);keys[dialogue]=[];}
 else keys[dialogue].push([a,b]);
}
for(const d of districts) for(const s of d.staff) keys['city:staff:'+s.id]=s.fields.map(f=>f.values);
const chartSource=read('charts.js').split('const css =')[0];
for(const q of runInNewContext(chartSource+'\nall')) keys['chart:'+q.id]=[[q.answers[0]]];
if(new Set([...original,...pilot]).size!==5029 || pilot.length!==100) throw Error('catalog drift');
writeFileSync('api/registry.json',JSON.stringify({original,pilot,keys},null,1)+'\n');
