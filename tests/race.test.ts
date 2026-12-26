import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Town} from '../src/lib/town';
import {course,finishRace,ghostAt,medal,races,Run} from '../src/lib/race';
import {drive,mount,TOP} from '../src/lib/ride';
import {starter} from '../src/lib/expedition';

const town=new Town(JSON.parse(readFileSync('public/town.json','utf8')));
const open={move:(p:{x:number;y:number},dx:number,dy:number)=>({x:p.x+dx,y:p.y+dy})};
// A careful rider who follows the line and brakes before corners.
function bot(race:number){
 const c=course(town,race),run=new Run(c);run.wait=0;
 let r=mount(c.path[0]),i=1;
 for(let t=0;t<60*400&&!run.done;t++){
  while(i<c.path.length-1&&Math.hypot(c.path[i].x-r.x,c.path[i].y-r.y)<6)i++;
  const p=c.path[i],q=c.path[Math.min(c.path.length-1,i+1)],d=Math.hypot(p.x-r.x,p.y-r.y);
  const bend=Math.abs(Math.atan2(Math.sin(Math.atan2(q.y-p.y,q.x-p.x)-r.a),Math.cos(Math.atan2(q.y-p.y,q.x-p.x)-r.a)));
  const gas=d<22&&bend>.6?.42:1;
  r=drive(r,(p.x-r.x)/d*gas,(p.y-r.y)/d*gas,1/60,town);run.step(1/60,r);
 }
 return run;
}
test('Every race can be finished and a clean ride just about earns gold',()=>{
 races.forEach((race,i)=>{
  const run=bot(i);
  assert.ok(run.done,race.name+' stopped at gate '+run.gate+' of '+run.course.gates.length);
  assert.equal(medal(i,run.time),0,race.name+' took '+Math.round(run.time));
  assert.ok(run.time>race.medals[0]*.85,race.name+' is too easy');
  assert.ok(ghostAt({ms:run.time,fighter:0,trace:run.trace},run.time/2));
 });
});
test('The scooter reaches top speed, slides in hard corners and gains a boost from it',()=>{
 let r=mount({x:0,y:0});
 for(let i=0;i<240;i++)r=drive(r,1,0,1/60,open);
 assert.ok(r.vx>TOP*.95&&r.vx<=TOP*1.01);
 let slide=0,boost=0;
 for(let i=0;i<90;i++){r=drive(r,0,1,1/60,open);slide=Math.max(slide,r.drift);boost=Math.max(boost,r.boost)}
 assert.ok(slide>.4,'drift '+slide);assert.ok(boost>0);
 for(let i=0;i<300;i++)r=drive(r,0,0,1/60,open);
 assert.ok(Math.hypot(r.vx,r.vy)<.5);
});
test('Walls stop the scooter and report the impact',()=>{
 let r={...mount(town.place('markt')!.entry),vx:TOP},bump=0;
 for(let i=0;i<600;i++){r=drive(r,1,0,1/60,town);bump=Math.max(bump,r.bump);assert.ok(town.free(r.x,r.y))}
 assert.ok(bump>0);
});
test('Each medal pays once and only a better time counts',()=>{
 const [gold,silver,bronze]=races[0].medals,s=starter(1);
 const a=finishRace(s,0,bronze);assert.equal(a.coins,30);assert.equal(a.save.coins,30);
 assert.equal(finishRace(a.save,0,bronze+5).save,a.save);
 const b=finishRace(a.save,0,silver-1);assert.equal(b.coins,40);
 const c=finishRace(b.save,0,gold);assert.equal(c.coins,60);
 assert.equal(finishRace(c.save,0,gold-900).coins,0);
 assert.equal(finishRace(s,0,gold).coins,130);
 assert.equal(finishRace(s,0,bronze+1).coins,0);
});
