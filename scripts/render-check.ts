import {BattleRenderer} from '../src/lib/battle-renderer';
import {createWorld} from '../src/lib/engine';
const keys=['influencer','breath','perfume','hack','maniac','rage','coaching','flex','slash','fakeNails','michael','lovers','pills','scalpel'];
(window as any).renderCheck=async(character:number,skill?:string,progress=.45)=>{
 let canvas=document.getElementById('render-check')as HTMLCanvasElement|null;
 if(!canvas){canvas=document.createElement('canvas');canvas.id='render-check';Object.assign(canvas.style,{position:'fixed',inset:'0',width:'100vw',height:'100dvh',zIndex:'900'});document.body.appendChild(canvas);}
 const r=new BattleRenderer(canvas,[character,(character+1)%7]);await r.ready;const w=createWorld(character,(character+1)%7);w.phase='fight';w.players[0].x=490;w.players[1].x=790;w.players[0].energy=100;
 if(skill){w.players[0].action='special';w.players[0].actionTime=.4;w.skills.push({kind:skill,owner:0,target:1,sourceX:490,targetX:790,duration:1.5,t:1.5*(1-progress),hit:skill==='fakeNails'});if(skill==='flex'||skill==='rage')w.players[0].buff=8;if(skill==='hack'){w.players[1].hacked=2;w.players[1].stun=1.5;}if(skill==='coaching')w.players[1].stun=1.5;}
 for(let t=0;t<45;t++)r.draw(w,1/60);
 return{width:canvas.width,height:canvas.height,skill,character,keys};
};
