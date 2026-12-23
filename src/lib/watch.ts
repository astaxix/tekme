import {attackFor,type Player} from './engine';

// Anchors measured from each fighter's supporting leg.
const rows=[[16,379,135,440,738,1100],[437,806,134,435,735,1100],[849,1239,135,433,735,1090]];
export function watchPose(c:CanvasRenderingContext2D,img:HTMLImageElement,p:Player,id:number,stride:number,reduced:boolean){
 const [top,base]=rows[id];
 const timing=attackFor(p),t=p.actionTime;
 const striking=timing&&t>=timing.active-.065&&t<Math.min(timing.duration,timing.active+.16);
 const guard=['block','crouch','kneel','knockdown'].includes(p.action);
 const pose=guard?3:!striking?0:['kick','airKick','spinKick'].includes(p.action)?2:1;
 const edges=id===0?[0,300,632,982,1254]:[0,290,630,973,1254];
 const left=edges[pose],width=edges[pose+1]-left;
 const scale=[.95,.9,.98][id],anchor=rows[id][pose+2];
 c.save();
 if(!reduced){
  if(p.action==='walk')c.translate(0,-Math.abs(Math.sin(stride/47))*14);
  if(p.action==='hit')c.rotate(-.16*Math.max(0,1-t*3));
  if(timing)c.translate(24*Math.sin(Math.PI*Math.min(1,t/timing.duration)),0);
 }
 if(p.action==='ko'){c.translate(-150,-65);c.rotate(Math.PI/2)}
 c.scale(scale,scale);
 c.drawImage(img,left,top,width,base-top,left-anchor,top-base,width,base-top);
 c.restore();
}
