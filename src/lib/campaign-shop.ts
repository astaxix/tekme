import {uses,type Bag,type Item} from './items';
import {STORY,openingPower,ACT_LENGTH} from './story';
import {FIGHTERS} from '@/lib/fighters';
import {blankInput,createWorld,step,type Input} from './engine';
import {createTrainingOpponent} from './training-opponent';

export const CAMPAIGN_STEP=1/60;
export const CAMPAIGN_STAGES=STORY.length;
export function campaignWorld(fighter:number,stage:number){
 const world=createWorld(fighter,STORY[stage][0]);
 const power=openingPower(stage);
 world.players.forEach((p,i)=>p.energy=power[i]);
 world.players[1].bot=true;
 return world;
}
export const CAMPAIGN_MAX_TICKS=60*60*15;
export const AIRPODS_PRO_PRICE=500;
export const BOTTLE_PRICE=250;
export type CampaignShopItem=Item|'airpods-pro'|'broken-bottle';
export type CampaignRun=[number,number];
export type CampaignProgress={bag?:Bag;stage:number;xp:number;coins:number;airpodsOwned:boolean;airpodsFighters:number[];bottleOwned:boolean;bottleFighters:number[]};
const keys=Object.keys(blankInput()) as (keyof Input)[];
export function campaignInputMask(input:Input){return keys.reduce((mask,key,i)=>input[key]?mask|(1<<i):mask,0);}
export function campaignInput(mask:number){const input=blankInput();keys.forEach((key,i)=>{input[key]=Boolean(mask&(1<<i));});return input;}
export function campaignRandom(seed:number){
 let state=seed>>>0;
 return ()=>{
  state=(state+0x6d2b79f5)>>>0;
  let t=Math.imul(state^(state>>>15),1|state);
  t^=t+Math.imul(t^(t>>>7),61|t);
  return ((t^(t>>>14))>>>0)/4294967296;
 };
}
export function campaignReward(stage:number){return (stage+1)%ACT_LENGTH===0?{xp:280,coins:220}:{xp:80,coins:35};}
export function validateCampaignRuns(payload:unknown):CampaignRun[]|null{
 if(!Array.isArray(payload)||payload.length<1||payload.length>CAMPAIGN_MAX_TICKS)return null;
 let ticks=0;
 for(const run of payload){
  if(!Array.isArray(run)||run.length!==2||!Number.isInteger(run[0])||run[0]<1||!Number.isInteger(run[1])||run[1]<0||run[1]>=(1<<keys.length))return null;
  ticks+=run[0];if(ticks>CAMPAIGN_MAX_TICKS)return null;
 }
 return payload as CampaignRun[];
}
export function replayCampaign(fighter:number,stage:number,seed:number,runs:CampaignRun[],paid:Bag={}){
 if(!Number.isInteger(fighter)||fighter<0||fighter>=FIGHTERS.length||!Number.isInteger(stage)||stage<0||stage>=CAMPAIGN_STAGES)return false;
 const world=campaignWorld(fighter,stage),available={...paid};
 const ai=createTrainingOpponent(campaignRandom(seed));
 let over=false;
 for(const [count,mask] of runs){
  const input=campaignInput(mask);
  for(let i=0;i<count;i++){
   if(over)return false;
   if(world.phase==='fight'&&!world.players[0].itemHeld){
    const key=uses.find(k=>input[k]);
    if(key){
     const left=available[key]??0;if(left<1)return false;
     available[key]=left-1;
    }
   }
   world.players[0].input=input;
   world.players[1].input=ai.input(world);
   step(world,CAMPAIGN_STEP);
   over=world.phase==='over';
  }
 }
 return over&&world.winner===0&&world.players[0].wins===3;
}
