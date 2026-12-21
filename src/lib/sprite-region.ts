type Frame={x:number;y:number;w:number;h:number;anchor:number;baseline:number};
// In the shared pose atlas, the previous cell bleeds into these crops.
// Preserve the original baseline and scale; only cut the neighboring pixels.
const poseTop=[0,0,0,0,0,0,0,18,16,20,21,20,21,20,28,29,28,29,32,32,29,0,0,19,18,26,21,19] as const;
const specialRight:Readonly<Record<number,number>>={2:281,3:297,4:299,5:301,9:288,10:299,11:290,12:283};
const buzzRight:Readonly<Record<number,number>>={2:284,9:288};
export function spriteRegion(sheet:string,index:number,f:Frame){
 // The Oli atlas contains divider lines in the gaps. Keep sampling inside
 // the transparent margin even with linear filtering on mobile GPUs.
 if(sheet==='crew14')return {x:f.x+3,y:f.y+3,w:f.w-6,h:f.h-6,left:3,top:3};
 const top=sheet==='poses'||sheet==='florian-buzzed-poses'?poseTop[index]??0:0;
 const left=sheet==='robin'&&index===16?4:0;
 const right=(sheet==='specials'?specialRight[index]:sheet==='florian-buzzed-specials'?buzzRight[index]:undefined)??f.w;
 return{x:f.x+left,y:f.y+top,w:right-left,h:f.h-top,left,top};
}
