'use client';
import {useMemo,useState} from 'react';
import {ARENAS} from '@/lib/arenas';
import {ACTS,ACT_LENGTH,STORY,storyArena} from '@/lib/story';
import {CHOICES,ENDINGS,TRUST_NEEDED,chapterMood,chapterScene,parseLines,trust,watched,type Option,type StoryLog} from '@/lib/story-scenes';
import Cutscene from './Cutscene';

export type Scene={part:'before'|'after';stage:number};
export const sceneId=({part,stage}:Scene)=>part+stage;
/** One campaign scene including its decision, the crew's reply and, at the very end, the chosen ending. */
export default function StoryPlayer({scene,fighter,log,save,muted,done}:{scene:Scene;fighter:number;log:StoryLog;save:(log:StoryLog)=>void;muted:boolean;done:()=>void}){
 const {part,stage}=scene,choice=part==='after'?CHOICES[stage]:undefined;
 const [picked,setPicked]=useState<Option|null>(null);
 // Fixed at the start, so a decision never rewrites lines that are already on screen.
 const lines=useMemo(()=>chapterScene(stage,part,log.picks,fighter,STORY[stage][0]),[stage,part,fighter]);// eslint-disable-line react-hooks/exhaustive-deps
 const final=choice?.act===5,ending=picked&&final?ENDINGS[picked.id as keyof typeof ENDINGS]:null;
 const shared={arena:storyArena(stage),mood:chapterMood(stage),me:fighter,muted};
 const close=()=>{save(watched(log,sceneId(scene)));done()};
 if(picked)return <Cutscene key="reply" {...shared} mood={ending?picked.id==='crown'?'glitch':picked.id==='live'?'holy':'dusk':shared.mood}
  lines={parseLines(ending?ending.script:picked.reply)} title={ending?.title} kicker={ending?'Ende':undefined} onDone={close}/>;
 return <Cutscene key="scene" {...shared} lines={lines}
  title={part==='before'?STORY[stage][1]:undefined} kicker={'Akt '+(Math.floor(stage/ACT_LENGTH)+1)+' · '+ACTS[Math.floor(stage/ACT_LENGTH)]+' · '+ARENAS[storyArena(stage)].name}
  question={choice?.question} options={choice?.options} locked={o=>o.id==='live'&&trust(log.picks)<TRUST_NEEDED}
  onPick={o=>{save({...log,picks:{...log.picks,[choice!.act]:o.id}});setPicked(o)}} onDone={close}/>;
}
