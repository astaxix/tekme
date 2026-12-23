export function Street({value=0,change,compact=false}:{value?:number;change:(n:number)=>void;compact?:boolean}){
 return <div style={{display:'flex',gap:4,gridColumn:'1/-1'}}>
 {['GG Cap','LV Knit','Air Force 1'].map((name,i)=>{
 const active=!!(value&(1<<i));
 return <button key={name} title={name} aria-label={name} aria-pressed={active} onClick={()=>change(value^(1<<i))} style={{flex:1,minWidth:0,padding:3,display:'grid',justifyItems:'center',fontSize:'clamp(10px,1vw,15px)',border:active?'1px solid #ffd490':'1px solid #ffffff38',background:active?'#634331':'#151526'}}>
 <img alt="" height={compact?25:38} style={{width:'100%',objectFit:'contain'}} src={'/'+['gg','navy','sneaker'][i]+'.webp'}/>{compact?(active?'✓':'＋'):name}</button>
 })}
 </div>
}
