import test from 'node:test';
import assert from 'node:assert/strict';
import {CAMPAIGN_STAGES,CAMPAIGN_MAX_TICKS,CAMPAIGN_STEP,AIRPODS_PRO_PRICE,campaignInput,campaignInputMask,campaignRandom,campaignReward,replayCampaign,validateCampaignRuns,type CampaignRun} from '../src/lib/campaign-shop';
import {createWorld,step} from '../src/lib/engine';
import {createTrainingOpponent} from '../src/lib/training-opponent';

test('campaign input codec keeps all controller buttons and rejects excessive/malformed logs',()=>{
 for(let i=0;i<1024;i++)assert.equal(campaignInputMask(campaignInput(i)),i);
 for(const log of [[],[[0,0]],[[1,1024]],[[CAMPAIGN_MAX_TICKS,0],[1,0]],[[1,'0']],[[1,-1]],[[1,0,1]]])assert.equal(validateCampaignRuns(log),null);
 assert.deepEqual(validateCampaignRuns([[1,1023]]),[[1,1023]]);
});
test('a complete first campaign can buy AirPods Pro; no client-supplied payout is used',()=>{
 const rewards=Array.from({length:CAMPAIGN_STAGES},(_,n)=>campaignReward(n));
 assert.equal(rewards.reduce((a,b)=>a+b.coins,0),AIRPODS_PRO_PRICE);
 assert.equal(rewards.reduce((a,b)=>a+b.xp,0),920);
});
test('fixed-tick player inputs replay a real three-round win but not a truncated or fabricated win',()=>{
 const seed=42,world=createWorld(0,0),ai=createTrainingOpponent(campaignRandom(seed)),runs:CampaignRun[]=[];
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
