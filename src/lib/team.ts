export type Member={name:string;fighter:number;ready:boolean};
export type Series={players:(Member|null)[];round:number;rounds:number;power:number;score:number[];phase:'lobby'|'fight'|'over';version:number};
export type Session=Series & {accounts?:(string|null)[];invites?:Record<string,number>;slot:number;code:string;room:string;ticket:string;token?:string};
export const TEAM_GOAL=10;
export function pairing(s:Pick<Series,'round'>){
 const lane=(s.round-1)&1;
 return [lane,lane+2] as const;
}
export function finish(s:Series,slot:number,winner:number){
 if(s.phase!=='fight'||slot!==pairing(s)[0]||![-1,0,1].includes(winner))return;
 if(winner>=0)s.score[winner]++;
 if(s.score.includes(TEAM_GOAL))s.phase='over';
 else s.round++;
}
