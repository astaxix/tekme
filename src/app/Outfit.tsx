import {useEffect,useRef} from 'react';
import {dress} from '@/lib/outfit';
import {Portrait} from './ArenaMenu';

export function Outfit({id,styleId=0,street=0,gear=[],night=false}:{id:number;styleId?:number;street?:number;night?:boolean;gear?:number[]}){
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
   dress(c,gear,true,night,id,cap,street,true,styleId);
  };
  img.onload=paint;
  cap.onload=paint;cap.src=street&1?'/gg.webp':'/world-helm.webp';
  img.src='/animation/'+(id<8?'menu-fighters-optic':id===8?'mila-card':'card'+id)+'.webp';
  return ()=>{img.onload=cap.onload=null};
 },[id,key,night,street,styleId]);
 if(!styleId&&!night&&!street&&!gear.some(Boolean))return <Portrait id={id}/>;
 return <div className="dossier-sprite" style={{background:'none'}}><canvas ref={ref} style={{width:'100%',height:'100%',objectFit:'contain',objectPosition:'bottom'}}/></div>
}
