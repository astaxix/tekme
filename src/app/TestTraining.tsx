'use client';
import {useEffect,useRef,useState} from 'react';
import {mountTraining} from './test-training';
import './test-training.css';

const roster=['DENO','ROBIN'];
const asset=(name:string)=>'/animation/'+name.toLowerCase()+'3d.png';

export default function TestTraining({exit}:{exit:()=>void}){
 const ring=useRef<HTMLDivElement>(null);
 const [selected,select]=useState<number|null>(null);
 const [message,setMessage]=useState('');
 useEffect(()=>{
  if(selected===null)return;
  let disposed=false;
  let stop:(()=>void)|undefined;
  const sheets=roster.map(name=>{
   const image=new Image();
   image.src=asset(name);
   return image;
  });
  setMessage('Training lädt …');
  Promise.all(sheets.map(image=>image.decode())).then(()=>{
   if(disposed||!ring.current)return;
   stop=mountTraining(ring.current,selected,sheets);
   setMessage('');
  }).catch(()=>{if(!disposed)setMessage('Laden fehlgeschlagen. Bitte erneut auswählen.');});
  return ()=>{disposed=true;stop?.();};
 },[selected]);

 if(selected===null)return <main className="test-screen">
  <button className="leave-test" aria-pressed onClick={exit}>3D aus</button>
  <section><h1>3D · Training gegen KI</h1>
   {roster.map((name,i)=><button className="pick" key={name} onClick={()=>select(i)}>
    <span style={{backgroundImage:'url('+asset(name)+')'}}/>{name}
   </button>)}
  </section>
 </main>;
 return <main className="test-screen playing">
  <div className="test-ring" ref={ring}>
   <canvas width="1280" height="720"/>
   <button data-pause aria-label="Pause">Ⅱ</button>
   <nav><button data-key="left">←</button><button data-key="right">→</button><button data-key="up">↑</button></nav>
   <aside><button data-key="block">BLOCK<small>L</small></button><button data-key="punch">SCHLAG<small>J</small></button><button data-key="kick">KICK<small>K</small></button></aside>
   <button className="return-test" onClick={()=>select(null)}>Zurück</button>
  </div>
  {message&&<strong style={{position:'absolute'}}>{message}</strong>}
 </main>;
}
