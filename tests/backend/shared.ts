import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir=process.argv[2];
const {AnswerEvaluator,readDialogues}=await import(dir+'/src/learning/practice.ts');
const {ReviewEngine}=await import(dir+'/src/learning/review.ts');
const data=JSON.parse(readFileSync('tests/backend/shared.json','utf8'));
const dialogues=readDialogues(readFileSync(dir+'/content/dialogues/pilot.txt','utf8'));
for(const [id,i,text,status] of data.dialogue){
 const q=dialogues.find(d=>d.dialogueId==='dialogue.'+id).turns[i];
 assert.equal(new AnswerEvaluator().evaluate(q,text,0),status,text);
}
const day=86400000,engine=new ReviewEngine(),questionId='q';
engine.see({questionId,vi:'fixture'},0);
for(const [d,status,hintLevel,level,delay,retry,errors] of data.reviews){
 const at=Math.round(day*d);
 const c=engine.record({questionId,status,hintLevel,eventId:String(d),kind:'answer'},at);
 // The pinned engine overloads due for immediate retries. Split that into two clocks.
 const immediate=engine.data.session.includes(questionId);
 assert.deepEqual([c.streak,(immediate?day:c.due-at)/day,immediate,c.errors],[level,delay,retry,errors]);
}
console.log('PASS shared TypeScript fixtures');
