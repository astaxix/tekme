'use client';
import {useState} from 'react';
import {ArrowRight,Check,Coins,FilmSlate,Lightning,LockSimple,MagnifyingGlass} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import {ACTS,ACT_LENGTH,STORY,openingPower,storyArena} from '@/lib/story';
import {ARENAS} from '@/lib/arenas';
import {campaignReward} from '@/lib/campaign-shop';
import {ENDINGS,TRUST_NEEDED,endingOf,evidence,trust,type StoryLog} from '@/lib/story-scenes';
import {Portrait} from './ArenaMenu';
import EvidenceBoard from './EvidenceBoard';
import type {Scene} from './StoryPlayer';
import './campaign-panel.css';

export default function CampaignPanel({nextStage,signedIn,onStart,onSignIn,log,watch,busy=false}:{
 nextStage:number;signedIn:boolean;onStart:()=>void;onSignIn?:()=>void;busy?:boolean;log:StoryLog;watch:(scene:Scene)=>void;
}){
 const done=nextStage>=STORY.length,current=Math.min(nextStage,STORY.length-1);
 const [preview,setPreview]=useState<number|null>(null);
 const index=preview??current,act=Math.floor(index/ACT_LENGTH),base=act*ACT_LENGTH;
 const [id,title,copy]=STORY[index],arena=ARENAS[storyArena(index)],reward=campaignReward(index);
 const [own,enemy]=openingPower(index),locked=index>current;
 const [board,setBoard]=useState(false),clues=evidence(nextStage).filter(e=>e.found).length;
 const chosen=endingOf(log.picks),ending=chosen&&ENDINGS[chosen],epilogue=done&&preview===null,bonds=trust(log.picks);
 return <section className="story-book" data-act={act} aria-label="Kampagne">
  <header><h2>{ACTS[act]}</h2><progress max={STORY.length} value={nextStage}/><b>{nextStage} / {STORY.length} Siege</b>
   <span className="story-trust" title="Vertrauen der Crew. Deine Entscheidungen am Ende jedes Aktes bestimmen, welche Enden offenstehen.">{[0,1,2,3].map(i=><i key={i} data-on={i<bonds}/>)} Vertrauen</span>
   <button className="story-clues" onClick={()=>setBoard(true)}><MagnifyingGlass weight="bold"/> Beweise {clues}</button></header>
  <div className="story-acts">{ACTS.map((name,i)=><button key={name} title={name} aria-pressed={i===act} onClick={()=>setPreview(i===Math.floor(current/ACT_LENGTH)?null:i*ACT_LENGTH)}>
   {nextStage>=(i+1)*ACT_LENGTH?<Check/>:current<i*ACT_LENGTH?<LockSimple/>:null} Akt {i+1}
  </button>)}</div>
  <article key={index} style={{backgroundImage:'linear-gradient(90deg,#120e19fa 0%,#150e19ee 43%,#110f1922 83%),url('+arena.asset+')'}}>
   <aside><Portrait id={id}/><b>{FIGHTERS[id].name}</b></aside>
   <div className="story-copy">
    <strong>Kapitel {index+1} {index%ACT_LENGTH===8?' · Finale':''}　/　{arena.name}</strong>
    <h3>{epilogue?ending?.title??'Dein Ende fehlt':title}</h3>
    <p>{epilogue?ending?ending.line+(bonds<TRUST_NEEDED?' Mit mehr Vertrauen der Crew gibt es noch ein drittes Ende.':''):'Der rote Knopf wartet noch auf deine Entscheidung.':locked?'Schließe Kapitel '+index+' ab, um diesen Kampf freizuschalten.':copy}</p>
    <div className="story-loot"><Lightning weight="fill"/>{reward.xp} XP <Coins/>{reward.coins} Münzen <span>Start-PP　{own} : {enemy}</span></div>
    {!done&&<button disabled={busy} onClick={index===current?onStart:()=>setPreview(null)}>{index!==current?'Zu Kapitel '+(current+1):busy?'Lädt …':'Kampf starten'} <ArrowRight/></button>}
    {epilogue&&<button onClick={()=>watch({part:'after',stage:STORY.length-1})}>{ending?'Anders entscheiden':'Entscheiden'} <ArrowRight/></button>}
    {index<nextStage&&preview!==null&&<div className="story-replay"><button onClick={()=>watch({part:'before',stage:index})}><FilmSlate weight="fill"/> Vorspiel</button><button onClick={()=>watch({part:'after',stage:index})}><FilmSlate weight="fill"/> Nachspiel</button></div>}
    {done&&preview!==null&&<button onClick={()=>setPreview(null)}>Zum Abspann</button>}
   </div>
  </article>
  <div className="story-track">{STORY.slice(base,base+ACT_LENGTH).map(([fighter,name],j)=>{
   const n=base+j;
   return <button key={n} aria-label={'Kapitel '+(n+1)+' · '+name} aria-pressed={n===index} onClick={()=>setPreview(n)}>
    <Portrait id={fighter}/><b>{String(n+1).padStart(2,'0')}</b>{n<nextStage?<Check weight="bold"/>:n>current?<LockSimple/>:null}
   </button>
  })}</div>
  {board&&<EvidenceBoard wins={nextStage} close={()=>setBoard(false)}/>}
  {!signedIn&&<button className="story-guest" onClick={onSignIn}>Gastspiel · Für XP, Münzen und dauerhaftes Speichern anmelden</button>}
 </section>
}
