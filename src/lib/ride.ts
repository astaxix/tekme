import type {Point,Town} from './town';

// The scooter. The stick gives a direction, the rear wheel follows late, and that gap is the drift.
export const TOP=35;
export type Ride=Point&{a:number;vx:number;vy:number;drift:number;charge:number;boost:number;bump:number};
export const mount=(p:Point,a=0):Ride=>({x:p.x,y:p.y,a,vx:0,vy:0,drift:0,charge:0,boost:0,bump:0});
const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
export function drive(r:Ride,dx:number,dy:number,dt:number,town:Pick<Town,'move'>):Ride{
 const push=Math.min(1,Math.hypot(dx,dy)),speed=Math.hypot(r.vx,r.vy),gas=push>.12;
 let a=r.a,diff=0;
 if(gas){
  diff=wrap(Math.atan2(dy,dx)-a);
  const rate=(speed<4?9:6.4-Math.min(2.4,speed*.07))*dt;
  a=wrap(a+Math.max(-rate,Math.min(rate,diff)));
 }
 const cos=Math.cos(a),sin=Math.sin(a);
 let along=r.vx*cos+r.vy*sin,side=-r.vx*sin+r.vy*cos;
 const boost=Math.max(0,r.boost-dt),goal=gas?TOP*push*(boost>0?1.28:1)*Math.max(.3,Math.cos(diff)):0;
 along+=(goal-along)*Math.min(1,dt*(goal>along?boost>0?3.4:1.5:gas?2.6:1.9));
 side*=Math.exp(-dt*5.2);
 const vx=along*cos-side*sin,vy=along*sin+side*cos;
 const drift=Math.min(1,Math.max(0,Math.abs(side)-2.2)/8);
 // A long slide pays back as a push out of the corner.
 let charge=drift>.12?Math.min(1,r.charge+dt*(.7+drift)):r.charge,next=boost;
 if(drift<=.12&&charge>0){if(charge>.35)next=.5+charge*.8;charge=0}
 const p=town.move(r,vx*dt,vy*dt),rx=(p.x-r.x)/dt,ry=(p.y-r.y)/dt,lost=Math.hypot(vx,vy)-Math.hypot(rx,ry);
 const hit=lost>1.5;
 return {x:p.x,y:p.y,a,vx:hit?vx*.2+rx*.72:vx,vy:hit?vy*.2+ry*.72:vy,drift,charge:hit&&lost>9?0:charge,boost:next,bump:lost>9?lost:0};
}
