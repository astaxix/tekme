import type {ArenaId,Ballot} from './arenas';
export type Member={look?:number;owned?:number;name:string;fighter:number;ready:boolean};
type TeamPair=readonly [number,number];
export type Series={simultaneous?:boolean;players:(Member|null)[];round:number;activePair?:TeamPair;rounds:number;power:number;score:number[];interval?:1|5|10;arena?:ArenaId;poll?:Ballot;phase:'vote'|'lobby'|'fight'|'over';version:number};
export type Session=Series & {accounts?:(string|null)[];invites?:Record<string,number>;slot:number;code:string;room:string;ticket:string;token?:string};
export const TEAM_GOAL=10;
const rotation=[[0,2],[1,3],[0,3],[1,2]] as const;
export function scheduledPair(round:number):TeamPair{
 return rotation[Math.max(0,round-1)%rotation.length];
}
export function pairing(s:Pick<Series,'round'|'activePair'>):TeamPair{
 // Rooms created before the rotation update already have tickets for the old pairing.
 const lane=(s.round-1)&1;
 return s.activePair??[lane,lane+2];
}
export function finish(s:Series,slot:number,winner:number){
 if(s.phase!=='fight'||slot!==pairing(s)[0]||![-1,0,1].includes(winner))return;
 if(winner>=0)s.score[winner]++;
 if(s.score.includes(s.rounds))s.phase='over';
 else s.round++;
}
