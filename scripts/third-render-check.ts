import {BattleRenderer} from '../src/lib/battle-renderer';
import {blankInput,createWorld,step} from '../src/lib/engine';
import {THIRD} from '../src/lib/special-three';

const host=window as Window&{verifyThird?:(id:number)=>Promise<unknown>};
host.verifyThird=async(id)=>{
 document.getElementById('third-render')?.remove();
 const canvas=document.createElement('canvas');canvas.id='third-render';
 Object.assign(canvas.style,{position:'fixed',inset:'0',width:'100vw',height:'100dvh',zIndex:'900'});
 document.body.appendChild(canvas);
 const r=new BattleRenderer(canvas,[id,1]);await r.ready;
 const w=createWorld(id,1);w.phase='fight';w.players[0].x=438;w.players[1].x=761;w.players[0].energy=100;
 const draw=()=>{r.draw(w,1/60);return canvas.toDataURL();};
 const baseline=draw();w.players[0].input.special3=true;step(w,1/120);w.players[0].input=blankInput();
 const t=THIRD[id].active;
 for(let i=0;i<Math.floor(t*120*.87);i++)step(w,1/120);
 const windup=draw();
 for(let i=0;i<Math.ceil((t*.13+.11)*120);i++)step(w,1/120);
 const impact=draw();for(let i=0;i<12;i++)r.draw(w,1/60);
 return {baseline,windup,impact,triggered:w.skills.some(s=>s.kind===THIRD[id].kind)};
};
