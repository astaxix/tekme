import type {Save} from './expedition';
export const streetItems=[
 {name:'GG Cap',image:'/gg.webp',price:250},
 {name:'LV Knit',image:'/navy.webp',price:450},
 {name:'Air Force 1',image:'/sneaker.webp',price:350}
];
export function buyStreet(save:Save,index:number){
 const item=streetItems[index],bit=1<<index;
 if(!item||save.coins<item.price||((save.streetOwned??0)&bit))return save;
 return {...save,coins:save.coins-item.price,streetOwned:(save.streetOwned??0)|bit};
}
export function cleanStreet(save:Save|null){
 if(save)for(const b of Object.values(save.loadouts??{}))if(b.street)b.street&=save.streetOwned??0;
 return save;
}
// PvP only receives visual indices. Never attach a World build to an arena player.
export function appearance(save:Save|null,id:number){
 const b=save?.loadouts?.[id];
 const street=(save?.streetOwned??0)&(b?.street??0)&7;
 const color=save?.colors?.[id]??0;
 let bits=street|((color>=0&&color<=4?color:0)<<3);
 for(let i=0;i<6;i++)bits|=((b?.gear[i]??0)&3)<<(6+2*i);
 return bits|((b?.style??0)<<18);
}
export function unpack(value:unknown){
 const n=typeof value==='number'&&Number.isInteger(value)&&value>=0&&value<5505024?value:0;
 const color=(n>>3)&7;
 return {...(n>>18?{style:n>>18}:{}),street:n&7,color:color<=4?color:0,gear:Array.from({length:6},(_,i)=>(n>>(6+2*i))&3)};
}
export function localWorld(account?:string):Save|null{
 try{return JSON.parse(localStorage.getItem('tekme-town-v1-'+(account||'guest'))||'null')}catch{return null}
}
