'use client';
import {useEffect,useRef,useState} from 'react';
import {sites,keys,type Member} from '@/lib/expedition';
import {Portrait} from './ArenaMenu';

type Point={x:number;y:number};
export default function StoryTown({start,players,focus,visit,move,goal}:{
 start:Point&{fighter:number};players:Member[];focus:number|null;visit:(i:number)=>void;move:(p:Point)=>void;goal:number;
}){
 const ref=useRef<HTMLDivElement>(null),stick=useRef<Point>({x:0,y:0}),target=useRef<(Point&{id?:number})|null>(null);
 const [pos,setPos]=useState<Point>({x:start.x,y:start.y});
 const [size,resize]=useState([innerWidth,innerHeight]),[zoom,setZoom]=useState(false);
 const [moving,walk]=useState(0);
 const current=useRef({visit,move});current.current={visit,move};
 const scale=zoom?Math.min(size[0]/1650,size[1]/1100):Math.max(.63,size[0]/1650,size[1]/1100,Math.min(1.15,size[0]/1120));
 const offset=(width:number,span:number,p:number)=>zoom?(width-span*scale)/2:Math.max(width-span*scale,Math.min(0,width/2-p*scale));
 const left=offset(size[0],1650,pos.x),top=offset(size[1],1100,pos.y);
 function go(i:number){const point=i<8?sites[i]:keys[i-8];target.current={...point,id:i};setZoom(false)}
 useEffect(()=>{if(focus!==null)go(focus)},[focus]);
 useEffect(()=>{
  const held=new Set<string>();
  const onKey=(e:KeyboardEvent)=>{if(e.type==='keydown')held.add(e.key.toLowerCase());else held.delete(e.key.toLowerCase())};
  const reset=()=>{held.clear();stick.current={x:0,y:0}};
  const measure=()=>resize([innerWidth,innerHeight]);
  addEventListener('keydown',onKey);addEventListener('keyup',onKey);addEventListener('blur',reset);addEventListener('resize',measure);
  let frame=0,then=performance.now(),x=pos.x,y=pos.y;
  function tick(now:number){
   const delta=Math.min(.06,(now-then)/1000);then=now;
   const h=(a:string,b:string)=>Number(held.has(a)||held.has(b));
   let dx=stick.current.x+h('d','arrowright')-h('a','arrowleft'),dy=stick.current.y+h('s','arrowdown')-h('w','arrowup');
   if(dx||dy)target.current=null;
   const t=target.current;
   if(t){
    dx=t.x-x;dy=t.y-y;
    if(Math.hypot(dx,dy)<(t.id===undefined?9:44)){
     target.current=null;dx=dy=0;
     if(t.id!==undefined)current.current.visit(t.id);
    }
   }
   const length=Math.hypot(dx,dy);
   if(length){
    const speed=delta*275/length;
    x=Math.max(50,Math.min(1600,x+dx*speed));y=Math.max(55,Math.min(1045,y+dy*speed));
    setPos({x,y});current.current.move({x,y});
   }
   walk(length?(dx<0?-1:1):0);
   frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
  return ()=>{cancelAnimationFrame(frame);removeEventListener('keydown',onKey);removeEventListener('keyup',onKey);removeEventListener('blur',reset);removeEventListener('resize',measure)};
 },[]);
 const nearest=[...sites,...keys].findIndex(t=>Math.hypot(pos.x-t.x,pos.y-t.y)<90);
 function aim(e:React.PointerEvent<HTMLButtonElement>){
  const box=e.currentTarget.getBoundingClientRect();
  const x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2;
  stick.current=Math.hypot(x,y)>6?{x,y}:{x:0,y:0};
 }
 return <>
 <div className="town-field" ref={ref} onPointerDown={e=>{
  if((e.target as HTMLElement).closest('button'))return;
  target.current={x:Math.max(50,Math.min(1600,(e.clientX-left)/scale)),y:Math.max(55,Math.min(1045,(e.clientY-top)/scale))};setZoom(false);
 }}>
 <div className="town-map" style={{transform:'translate('+left+'px,'+top+'px) scale('+scale+')'}}>
  {sites.map((site,i)=><button key={i} style={{left:site.x,top:site.y}} className={'town-pin '+(goal===i?'town-goal':'')} onClick={()=>go(i)}>
    <span>{i===goal?'◆ ':''}{site.name}</span><b>{i+1}</b></button>)}
  {keys.map((p,i)=><button key={i} style={{left:p.x,top:p.y}} className="town-key" aria-label={'Schlüssel · '+p.name} onClick={()=>go(i+8)}>◆</button>)}
  {players.map(m=><div key={m.id} className="town-person" style={{left:m.x,top:m.y}}><em>{m.name}</em><Portrait id={m.fighter}/></div>)}
  <div className={'town-person hero-pin '+(moving?'walking':'')} style={{left:pos.x,top:pos.y}}><Portrait id={start.fighter}/></div>
 </div>
 </div>
 <button className="town-pad" aria-label="Laufen" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);aim(e);setZoom(false)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))aim(e)}} onLostPointerCapture={()=>stick.current={x:0,y:0}}>✥</button>
 <button className="town-zoom" onClick={()=>setZoom(!zoom)}>{zoom?'Nahansicht':'Übersicht'}</button>
 {nearest>=0&&!zoom&&<button className="town-enter" onClick={()=>visit(nearest)}>{nearest<8?sites[nearest].name+' betreten':keys[nearest-8].name+' erkunden'} →</button>}
 </>;
}
