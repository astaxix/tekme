import {ARENAS} from '../src/lib/arenas';
import test from 'node:test';
import assert from 'node:assert/strict';
import {CAMPAIGN_STAGES,CAMPAIGN_MAX_TICKS,CAMPAIGN_STEP,AIRPODS_PRO_PRICE,campaignInput,campaignInputMask,campaignRandom,campaignReward,replayCampaign,validateCampaignRuns,type CampaignRun} from '../src/lib/campaign-shop';
import {createWorld,step} from '../src/lib/engine';
import {createTrainingOpponent} from '../src/lib/training-opponent';

test('campaign input codec keeps all controller buttons and rejects excessive/malformed logs',()=>{
 for(let i=0;i<65536;i++)assert.equal(campaignInputMask(campaignInput(i)),i);
 for(const log of [[],[[0,0]],[[1,65536]],[[CAMPAIGN_MAX_TICKS,0],[1,0]],[[1,'0']],[[1,-1]],[[1,0,1]]])assert.equal(validateCampaignRuns(log),null);
 assert.deepEqual(validateCampaignRuns([[1,1023]]),[[1,1023]]);
});
test('a complete first act can buy AirPods Pro; no client-supplied payout is used',()=>{
 const rewards=Array.from({length:9},(_,n)=>campaignReward(n));
 assert.equal(rewards.reduce((a,b)=>a+b.coins,0),AIRPODS_PRO_PRICE);
 assert.equal(rewards.reduce((a,b)=>a+b.xp,0),920);
});
test('fixed-tick player inputs replay a real three-round win but not a truncated or fabricated win',()=>{
 const seed=42,world=campaignWorld(0,0),ai=createTrainingOpponent(campaignRandom(seed)),runs:CampaignRun[]=[];
 for(let i=0;i<CAMPAIGN_MAX_TICKS&&world.phase!=='over';i++){
  const [self,rival]=world.players;
  const input={...campaignInput(0),punch:true,block:false,right:rival.x>self.x+62,left:rival.x<self.x-62,special3:self.energy>=50};
  const mask=campaignInputMask(input),last=runs.at(-1);
  if(last?.[1]===mask)last[0]++;else runs.push([1,mask]);
  self.input=input;
  rival.input=ai.input(world);
  step(world,CAMPAIGN_STEP);
 }
 assert.equal(world.winner,0);
 assert.equal(replayCampaign(0,0,seed,runs),true);
 assert.equal(replayCampaign(0,0,seed,runs.slice(0,-1)),false);
 assert.equal(replayCampaign(0,0,seed,[[CAMPAIGN_MAX_TICKS,0]]),false);
});

import {campaignWorld} from '../src/lib/campaign-shop';
import {STORY,ACTS,ACT_LENGTH,storyArena,openingPower} from '../src/lib/story';
import {FIGHTERS} from '../src/lib/fighters';

test('five acts cover every fighter, with the original nine encounters preserved',()=>{
 assert.equal(CAMPAIGN_STAGES,45);
 assert.equal(STORY.length,ACTS.length*ACT_LENGTH);
 assert.deepEqual(STORY.slice(0,9).map(([id])=>id),[0,1,2,3,4,5,6,7,8]);
 assert.equal(new Set(STORY.map(([id])=>id)).size,FIGHTERS.length);
 for(let stage=0;stage<STORY.length;stage++){
  const w=campaignWorld(1,stage);
  assert.equal(w.players[1].character,STORY[stage][0]);
  assert.ok(FIGHTERS[w.players[1].character]);
  assert.deepEqual(w.players.map(p=>p.energy),openingPower(stage));
  assert.ok(Object.hasOwn(ARENAS,storyArena(stage)));
  assert.equal(campaignReward(stage).coins,stage%9===8?220:35);
 }
});
