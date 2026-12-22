import type {Buddy} from '@/lib/social-types';

const localTime=new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
export function FriendPresence({friend}:{friend:Buddy}){
 if(!friend.accepted)return null;
 const last=friend.lastSeen?new Date(friend.lastSeen):null;
 return <small className="friend-presence" data-online={!!friend.online}>
  {friend.online?'Online':<>Offline · {last?<time dateTime={last.toISOString()}>Zuletzt online am {localTime.format(last)} Uhr</time>:'Noch keine Aktivität erfasst'}</>}
 </small>;
}
