import {soundscape} from './arena-audio';

// The sound of the town is synthesised, so it costs no download.
type Hum={gain:GainNode;filter:BiquadFilterNode};
export type Scene={speed?:number;drift:number;boost:boolean;rain:number;gale:number;train:number;quiet:boolean};
let noise:AudioBuffer|undefined;
export class TownSound{
 private bus?:GainNode;private ctx?:AudioContext;private wind?:Hum;private rain?:Hum;private skid?:Hum;private rail?:Hum;private motor?:{gain:GainNode;filter:BiquadFilterNode;osc:OscillatorNode[]};
 private sources:AudioScheduledSourceNode[]=[];private chime='';private quiet=true;
 private open(){
  if(this.bus)return true;
  const s=soundscape();if(!s||s.ctx.state!=='running')return false;
  const ctx=this.ctx=s.ctx,bus=this.bus=ctx.createGain();bus.gain.value=0;bus.connect(s.master);
  if(!noise){noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const hum=(type:BiquadFilterType,freq:number,q=.7):Hum=>{
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();src.buffer=noise!;src.loop=true;filter.type=type;filter.frequency.value=freq;filter.Q.value=q;gain.gain.value=0;
   src.connect(filter).connect(gain).connect(bus);src.start(0,Math.random());this.sources.push(src);return {gain,filter};
  };
  this.wind=hum('bandpass',340);this.rain=hum('highpass',2300,.3);this.skid=hum('bandpass',1500,3);this.rail=hum('lowpass',190);
  const gain=ctx.createGain(),filter=ctx.createBiquadFilter();gain.gain.value=0;filter.type='lowpass';filter.frequency.value=400;
  const osc=(['sawtooth','square'] as const).map((type,i)=>{const o=ctx.createOscillator();o.type=type;o.frequency.value=60;o.detune.value=i*14;o.connect(filter);o.start();this.sources.push(o);return o});
  filter.connect(gain).connect(bus);this.motor={gain,filter,osc};
  return true;
 }
 private to(p:AudioParam,v:number,lag=.12){p.setTargetAtTime(v,this.ctx!.currentTime,lag)}
 update(s:Scene){
  this.quiet=s.quiet;
  if(!this.open())return;
  this.to(this.bus!.gain,s.quiet?0:1,.06);
  const t=this.ctx!.currentTime,gust=.6+.4*Math.sin(t*.7)*Math.sin(t*.23);
  this.to(this.wind!.gain.gain,(.03+.2*s.gale)*gust,.4);this.to(this.wind!.filter.frequency,300+500*s.gale*gust,.5);
  this.to(this.rain!.gain.gain,.085*s.rain,.4);
  this.to(this.rail!.gain.gain,s.train<130?.55*(1-s.train/130)**2:0,.2);
  this.to(this.skid!.gain.gain,s.speed===undefined?0:.16*s.drift,.05);
  const v=s.speed??0,rev=52+v*3.6+(v*3)%24+(s.boost?26:0);
  this.motor!.osc.forEach((o,i)=>this.to(o.frequency,rev*(i?.5:1),.05));
  this.to(this.motor!.filter.frequency,260+v*26+(s.boost?500:0),.08);this.to(this.motor!.gain.gain,s.speed===undefined?0:.045+v*.0011,.08);
 }
 private get live(){return !this.quiet&&!!this.bus&&this.ctx!.state==='running'&&!document.hidden}
 private burst(freq:number,q:number,level:number,length:number,type:BiquadFilterType='bandpass',delay=0){
  if(!this.live)return;
  const ctx=this.ctx!,t=ctx.currentTime+delay,src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  src.buffer=noise!;f.type=type;f.frequency.value=freq;f.Q.value=q;g.gain.setValueAtTime(level,t);g.gain.exponentialRampToValueAtTime(.0008,t+length);
  src.connect(f).connect(g).connect(this.bus!);src.start(t,Math.random(),length+.05);
 }
 private tone(freq:number,level:number,length:number,type:OscillatorType='sine',delay=0,slide=1){
  if(!this.live)return;
  const ctx=this.ctx!,t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;o.frequency.setValueAtTime(freq,t);if(slide!==1)o.frequency.exponentialRampToValueAtTime(freq*slide,t+length);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+.008);g.gain.exponentialRampToValueAtTime(.0006,t+length);
  o.connect(g).connect(this.bus!);o.start(t);o.stop(t+length+.03);
 }
 step(snow:boolean,wet:boolean){
  if(snow){this.burst(1900,1.2,.1,.09);this.burst(900,2,.07,.12,'bandpass',.03)}
  else{this.burst(wet?1300:420,1,wet?.09:.12,.07);this.tone(82,.06,.07,'sine',0,.6)}
 }
 bottle(){[1568,2093,2637].forEach((f,i)=>this.tone(f,.1,.4,'sine',i*.07))}
 horn(){this.tone(415,.07,.32,'square');this.tone(523,.07,.32,'square')}
 alert(){this.tone(520,.12,.16,'square',0,1.7);this.tone(880,.1,.2,'square',.1,1.3)}
 slam(){this.burst(180,.6,.9,.4,'lowpass');this.tone(140,.4,.4,'sine',0,.3);this.burst(3200,.8,.2,.18)}
 crash(k:number){this.burst(900,.7,.2+.3*k,.2);this.tone(110,.25,.16,'triangle',0,.5)}
 boost(){this.burst(1200,.8,.3,.5);this.tone(180,.09,.45,'sawtooth',0,2.6)}
 mount(on:boolean){if(on){this.tone(70,.16,.35,'sawtooth',0,1.9);this.tone(95,.12,.3,'sawtooth',.18,1.6)}else this.tone(120,.12,.3,'sawtooth',0,.45)}
 count(){this.tone(440,.18,.28,'square')}
 go(){this.tone(880,.2,.7,'square');this.tone(1320,.1,.7,'square')}
 gate(n:number){this.tone(660*2**((n%8)/12),.13,.2,'triangle');this.tone(990*2**((n%8)/12),.1,.3,'triangle',.07)}
 fanfare(won:boolean){(won?[523,659,784,1047,1319]:[392,370,349]).forEach((f,i)=>{this.tone(f,.15,won&&i===4?.9:.26,'triangle',i*.13);this.tone(f*1.005,.05,.26,'sawtooth',i*.13)})}
 thunder(){for(let i=0;i<4;i++)this.burst(120-i*15,.5,.75-.14*i,1.1+i*.5,'lowpass',.35+i*.33)}
 firework(size:number){this.burst(150,.6,.35*size,.6,'lowpass');for(let i=0;i<7;i++)this.burst(4200,1,.045*size,.05,'highpass',.3+Math.random()*.7)}
 bell(delay=0,level=.2){for(const [k,a,l] of [[1,1,3],[2.02,.6,2],[2.98,.4,1.5],[.5,.5,3.4]])this.tone(294*k,level*a,l,'sine',delay)}
 train(){this.tone(370,.12,.9,'sawtooth');this.tone(466,.1,.9,'sawtooth')}
 // The church counts the quarters, like the real one.
 clock(d:Date,distance:number){
  const m=d.getMinutes(),stamp=d.getHours()+':'+m;if(m%15||stamp===this.chime||!this.live)return;
  this.chime=stamp;const level=.24*Math.max(.12,1-distance/900),n=m?m/15:(d.getHours()%12||12);
  for(let i=0;i<n;i++)this.bell(i*(m?1.1:1.7),level);
 }
 close(){for(const s of this.sources)try{s.stop()}catch{/* Already stopped. */}this.bus?.disconnect();this.sources=[];this.bus=undefined}
}
