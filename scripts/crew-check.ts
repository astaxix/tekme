import {BattleRenderer} from '../src/lib/battle-renderer';
import {createWorld,step,blankInput} from '../src/lib/engine';
(window as any).check=async()=>{
 const canvas=document.createElement('canvas');canvas.style='position:fixed;inset:0;width:100vw;height:100vh;z-index:999';document.body.appendChild(canvas);
 for(const id of [9,10,11]){
 const r=new BattleRenderer(canvas,[id,2]);await r.ready;
 for(const key of ['special','special2','special3'] as const){
 const w=createWorld(id,2);w.phase='fight';const [p,q]=w.players;p.x=550;q.x=730;p.energy=100;p.input[key]=true;
 for(let i=0;i<55;i++){step(w,1/60);p.input=blankInput();r.draw(w,1/60);}
 if(!(p.buff||q.hp<100||q.frozenUntil))throw Error(id+key);
 console.log(id,key,q.hp,p.buff,q.frozenUntil)
 }
 }
};
