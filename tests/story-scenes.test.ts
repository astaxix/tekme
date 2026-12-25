import test from 'node:test';
import assert from 'node:assert/strict';
import {FIGHTERS} from '../src/lib/fighters';
import {ACTS,ACT_LENGTH,STORY} from '../src/lib/story';
import {journey} from '../src/lib/expedition';
import {BARKS,CAMPAIGN,CHOICES,ENDINGS,EVIDENCE,WORLD,chapterMood,chapterScene,emptyLog,evidence,parseLines,trust,visible,watched} from '../src/lib/story-scenes';

const parseTrust=(id:'crew'|'quote')=>({1:id,2:id,3:id,4:id});
test('every chapter has a scene before and after the fight',()=>{
 assert.equal(CAMPAIGN.length,STORY.length);
 CAMPAIGN.forEach(({before,after},stage)=>{
  assert.ok(before.length>1&&after.length>1,'Kapitel '+(stage+1));
  assert.ok(chapterMood(stage),'Stimmung '+(stage+1));
  for(const picks of [{},parseTrust('crew'),parseTrust('quote')])
   for(const part of [before,after])assert.ok(visible(part,picks).length>1,'Kapitel '+(stage+1));
 });
});
test('the online journey has one scene per stop plus an epilogue',()=>{
 assert.equal(WORLD.length,journey.length+1);
 for(const scene of WORLD)assert.ok(scene.length>1);
});
test('each act ends in a decision whose replies and endings can be read',()=>{
 assert.deepEqual(Object.keys(CHOICES).map(Number),ACTS.map((_,i)=>(i+1)*ACT_LENGTH-1));
 for(const {act,options} of Object.values(CHOICES))for(const o of options)
  assert.ok(parseLines(act===5?ENDINGS[o.id as keyof typeof ENDINGS].script:o.reply).length>1);
});
test('every fighter has battle lines and lines fit the text box',()=>{
 for(const f of FIGHTERS)assert.equal(BARKS[f.id]?.length,3,f.name);
 for(const line of [...CAMPAIGN.flatMap(c=>[...c.before,...c.after]),...WORLD.flat()])assert.ok(line.text.length<=190,line.text);
});
test('choices filter lines, count trust and stay out of the default log',()=>{
 assert.deepEqual(visible(parseLines('{1:crew}DU: a\n{1:quote}DU: b\nDU: c'),{1:'crew'}).map(l=>l.text),['a','c']);
 assert.deepEqual(visible(parseLines('{1:crew}DU: a\n{1:quote}DU: b'),{}).map(l=>l.text),['b']);
 assert.equal(trust({1:'crew',2:'quote',4:'crew',5:'live'}),2);
 const log=watched(watched(emptyLog(),'before0'),'before0');assert.deepEqual(log.seen,['before0']);
 assert.equal(chapterScene(0,'before',{},STORY[0][0],STORY[0][0])[0].who,'regie');
 assert.throws(()=>parseLines('NIEMAND: hallo'));
});
test('evidence unlocks in story order',()=>{
 assert.equal(evidence(0).filter(e=>e.found).length,0);
 assert.equal(evidence(STORY.length).filter(e=>e.found).length,EVIDENCE.length);
 EVIDENCE.forEach((e,i)=>assert.ok(!i||e.after>EVIDENCE[i-1].after));
});
