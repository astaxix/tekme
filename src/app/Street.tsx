import {streetItems} from '@/lib/street';
export function Street({value=0,owned=0,change,compact=false}:{owned?:number;value?:number;change:(n:number)=>void;compact?:boolean}){
 return <div style={{display:'flex',gap:4,gridColumn:'1/-1'}}>
 {streetItems.map(({name,image,price},i)=>{
 const active=!!(value&(1<<i)),locked=!(owned&(1<<i));
 return <button key={name} disabled={locked} title={locked?name+' · World-Händler · '+price:name} aria-label={name} aria-pressed={active} onClick={()=>change(value^(1<<i))} style={{flex:1,minWidth:0,padding:3,display:'grid',justifyItems:'center',fontSize:'clamp(10px,1vw,15px)',border:active?'1px solid #ffd490':'1px solid #ffffff38',background:active?'#634331':'#151526'}}>
 <img alt="" height={compact?25:38} style={{width:'100%',objectFit:'contain'}} src={image}/>{compact?(locked?'🔒':active?'✓':'＋'):name+(locked?' · '+price:'')}</button>
 })}
 </div>
}
