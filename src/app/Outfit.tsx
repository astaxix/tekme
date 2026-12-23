import {useEffect,useRef} from 'react';
import {dress} from '@/lib/outfit';
import {Portrait} from './ArenaMenu';

export function Outfit({id,gear=[],night=false}:{id:number;night?:boolean;gear?:number[]}){
 const ref=useRef<HTMLCanvasElement>(null),key=gear.join('');
 useEffect(()=>{
  const canvas=ref.current;
  if(!canvas)return;
  const img=new Image(),cap=new Image();
  const paint=()=>{
   if(!img.naturalWidth)return;
   const w=id<8?img.width/8:img.width,h=img.height;
   canvas.width=w;canvas.height=h*1.1;
   const c=canvas.getContext('2d')!;
   c.drawImage(img,id<8?id*w:0,0,w,h,0,canvas.height-h,w,h);
   dress(c,gear,true,night,id,cap);
  };
  img.onload=paint;
  cap.onload=paint;cap.src='/world-helm.webp';
  img.src='/animation/'+(id<8?'menu-fighters-optic':id===8?'mila-card':'card'+id)+'.webp';
  return ()=>{img.onload=cap.onload=null};
 },[id,key,night]);
 if(!night&&!gear[0]&&!gear[1]&&!gear[3])return <Portrait id={id}/>;
 return <div className="dossier-sprite" style={{background:'none'}}><canvas ref={ref} style={{width:'100%',height:'100%',objectFit:'contain',objectPosition:'bottom'}}/></div>
}
