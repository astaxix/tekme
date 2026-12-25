import {FIGHTERS} from './fighters';
import {BARKS,CAMPAIGN_SCRIPT,CHOICES,ENDINGS,EVIDENCE,WORLD_SCRIPT,type Option} from './story-script';
import type {Mood} from './atmosphere';
import type {ArenaId} from './arenas';

export {BARKS,CHOICES,ENDINGS,EVIDENCE,type Option};
export type Voice=number|'me'|'regie'|'juna'|'narrator';
export type Line={who:Voice;text:string;fx?:'glitch'|'shake'|'flash'|'dark';when?:string};
const voices:Record<string,Voice>={DU:'me',REGIE:'regie',JUNA:'juna',ERZÄHLER:'narrator',...Object.fromEntries(FIGHTERS.map(f=>[f.name,f.id]))};
export function parseLines(script:string):Line[]{
 return script.trim().split('\n').filter(Boolean).map(row=>{
  const m=/^(?:\{(\d:\w+)\})?([^:]+): (?:\[(\w+)\] )?(.+)$/.exec(row);
  if(!m||!(m[2] in voices))throw Error('Unlesbare Zeile: '+row);
  return {who:voices[m[2]],text:m[4],...(m[3]?{fx:m[3] as Line['fx']}:{}),...(m[1]?{when:m[1]}:{})};
 });
}
const blocks=(script:string)=>script.split(/^# \d+$/m).slice(1).map(block=>block.split(/^--$/m).map(parseLines));
export const CAMPAIGN=blocks(CAMPAIGN_SCRIPT).map(([before,after])=>({before,after}));
export const WORLD=blocks(WORLD_SCRIPT).map(([lines])=>lines);

// Decisions and watched scenes stay on this device. They never change fights or rewards.
export type StoryLog={seen:string[];picks:Record<number,Option['id']>};
export const emptyLog=():StoryLog=>({seen:[],picks:{}});
const key=(account?:string)=>'tekme-story-v1-'+(account||'guest');
// Guest progress lasts for one session, so its scenes follow the same rule.
const store=(account?:string)=>account?localStorage:sessionStorage;
export function readLog(account?:string):StoryLog{
 try{
  const raw=JSON.parse(store(account).getItem(key(account))||'null');
  return raw&&Array.isArray(raw.seen)&&raw.picks&&typeof raw.picks==='object'?raw:emptyLog();
 }catch{return emptyLog()}
}
export function writeLog(log:StoryLog,account?:string){try{store(account).setItem(key(account),JSON.stringify(log))}catch{/* Scenes simply replay without storage. */}}
export const watched=(log:StoryLog,id:string):StoryLog=>log.seen.includes(id)?log:{...log,seen:[...log.seen,id]};

/** An act without a decision counts as a silent one, so older saves still get a line. */
export function visible(lines:Line[],picks:StoryLog['picks']){
 return lines.filter(line=>{
  if(!line.when)return true;
  const [act,id]=line.when.split(':');
  return (picks[+act]??'quote')===id;
 });
}
export const trust=(picks:StoryLog['picks'])=>[1,2,3,4].filter(act=>picks[act]==='crew').length;
export const TRUST_NEEDED=3;
export const endingOf=(picks:StoryLog['picks'])=>picks[5] as keyof typeof ENDINGS|undefined;
export function chapterScene(stage:number,part:'before'|'after',picks:StoryLog['picks'],me:number,rival:number):Line[]{
 const lines=visible(CAMPAIGN[stage][part],picks);
 return part==='before'&&me===rival?[{who:'regie',fx:'glitch',text:'Zwei Signale, ein Gesicht. Eins von beiden ist die Wiederholung.'},...lines]:lines;
}
export const evidence=(wins:number)=>EVIDENCE.map(e=>({...e,found:wins>=e.after}));

// Weather and light follow the plot, so the same arena never looks the same twice.
const moods:Mood[]=[
 'clear','rain','dusk','clear','night','clear','glitch','night','fog',
 'dusk','night','storm','neon','dusk','night','fog','night','ember',
 'ember','dusk','night','clear','dusk','glitch','fog','night','night',
 'glitch','storm','night','fog','snow','night','rain','neon','holy',
 'ember','night','night','rain','holy','neon','ember','glitch','snow'
];
export const chapterMood=(stage:number)=>moods[stage];
// Free duels get a fixed look per place.
const arenaMoods:Partial<Record<ArenaId,Mood>>={bahnhof:'rain',casino:'neon',express:'dusk',villa:'fog',hood:'dusk',halle:'dusk',bathroom:'night',mcmainz:'neon',hbf2:'dusk',schiller:'snow',kupfer:'dusk',mainz:'storm',elisabeth:'rain'};
export const arenaMood=(arena:ArenaId):Mood=>arenaMoods[arena]??'clear';
const worldMoods:Mood[]=['night','dusk','fog','rain','night','clear','dusk','night','storm','night','glitch','snow','fog','dusk','holy'];
export const worldMood=(step:number)=>worldMoods[step]??'clear';
