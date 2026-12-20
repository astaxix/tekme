import {STRIKE_TIMING,type Action} from './engine';

type Kick='kick'|'airKick'|'spinKick';
const isKick=(a:Action):a is Kick=>a==='kick'||a==='airKick'||a==='spinKick';
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const smooth=(x:number)=>{const a=clamp(x);return a*a*(3-2*a);};
export function kickFrame(action:Kick,t:number){
 const timing=STRIKE_TIMING[action];
 if(t<timing.active*.20)return 0;
 if(t<timing.active*.55)return 1;
 if(t<timing.active)return 2;
 if(t<=timing.activeEnd)return 3;
 return t<timing.activeEnd+(timing.duration-timing.activeEnd)*.53?4:5;
}
export function kickWeight(action:Action,time:number,reduced=false){
 if(!isKick(action)||reduced)return{x:0,y:0,lean:0};
 const timing=STRIKE_TIMING[action],t=clamp(time/timing.duration);
 const strike=smooth((time-timing.active*.53)/(timing.active*.47))*(1-smooth((time-timing.activeEnd)/(timing.duration-timing.activeEnd)));
 const wind=Math.sin(Math.PI*clamp(time/timing.active));
 if(action==='airKick')return{x:13*strike-6*wind,y:-6*strike,lean:-.115*wind+.125*strike};
 if(action==='spinKick')return{x:9*strike-5*wind,y:0,lean:-.08*wind+.105*strike};
 return{x:7*strike-4*wind,y:0,lean:-.05*wind+.068*strike*Math.sin(t*Math.PI)};
}

// Fake Nails anticipates, reaches at the shared special contact (0.30s),
// then retracts to guard without ever drawing the removed special pose.
export function fakeNailsPose(t:number){
 if(t<.09)return 12;
 if(t<.19)return 13;
 if(t<.28)return 14;
 if(t<.42)return 15;
 if(t<.55)return 16;
 return 17;
}
