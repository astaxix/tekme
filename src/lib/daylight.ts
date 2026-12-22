// Device-local time. Blend adjacent lighting presets, including across midnight.
const night=['#12265391','#323d8259','#11255342'];
const day=['#00000000','#00000000','#00000000'];
const stops:[number,string[]][]=[
 [0,night],[5,night],[6.5,['#875aa355','#ffad7759','#fa93732b']],
 [8,day],[17,day],[19,['#ac4b7955','#ff823573','#c14c3030']],
 [20.5,['#412c7870','#ae506752','#392e6c36']],[22,night],[24,night]
];
export function daylight(date=new Date()){
 const hour=date.getHours()+date.getMinutes()/60;
 const i=stops.findIndex(([end])=>hour<end);
 const [start,a]=stops[i-1],[end,b]=stops[i];
 const t=(hour-start)/(end-start);
 return a.map((color,j)=>{
  const channels=[1,3,5,7].map(k=>{
   const from=parseInt(color.slice(k,k+2),16),to=parseInt(b[j].slice(k,k+2),16);
   return Math.round(from+(to-from)*t);
  });
  return 'rgba('+channels.slice(0,3).join(',')+','+channels[3]/255+')';
 });
}
