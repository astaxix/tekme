export type Buddy={online?:boolean;lastSeen?:string|null;id:string;username:string;accepted:boolean;outgoing:boolean};
export type DuelInvite={id:string;username:string;expiresAt:string};
export type SentDuelInvite={roomCode:string;username:string;status:'pending'|'accepted'|'declined'|'expired'};
export type SocialSnapshot={teams?:{code:string;username:string}[];friendCode:string;friends:Buddy[];duels:DuelInvite[];sent:SentDuelInvite[]};

export const validAccountId=(value:unknown):value is string=>typeof value==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
export function formatFriendCode(id:string) {
 const bits=id.replace(/-/g,'').slice(0,16).toUpperCase();
 return 'TM-'+bits.match(/.{4}/g)?.join('-');
}
export function parseFriendLookup(value:unknown){
 if(typeof value!=='string'||value.length>60)return null;
 const clean=value.trim();
 const code=clean.toLowerCase().replace(/^tm[\s-]*/i,'').replace(/[\s-]/g,'');
 if(/^tm[\s-]/i.test(clean)&&/^[0-9a-f]{16}$/.test(code))return {code} as const;
 if(/^[a-z0-9_]{3,20}$/i.test(clean))return {username:clean.toLowerCase()} as const;
 return null;
}
