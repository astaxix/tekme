export type Member={name:string;fighter:number;ready:boolean};
export type Series={players:(Member|null)[];round:number;rounds:number;rotate:boolean;power:number;score:number[];results:(number|null)[];phase:'lobby'|'fight'|'over';version:number};
export type Session=Series & {accounts?:(string|null)[];invites?:Record<string,number>;slot:number;code:string;room:string;ticket:string;token?:string};
export function pairing(s:Series,slot:number){
 const flip=s.rotate&&s.round%2===0?1:0;
 const lane=slot<2?slot:(slot-2)^flip;
 return [lane,2+(lane^flip)] as const;
}
export function finish(s:Series,lane:number,winner:number){
 if(s.phase!=='fight'||s.results[lane]!==null||![-1,0,1].includes(winner))return;
 s.results[lane]=winner;
 if(winner>=0)s.score[winner]++;
 if(s.results.includes(null))return;
 if(s.round===s.rounds)s.phase='over';
 else{s.round++;s.results=[null,null];}
}
