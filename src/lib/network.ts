export type LobbyPlayer={look?:number;name:string;character:number;ready:boolean;airpods?:boolean;bottle?:boolean};
export type Message={type:string;[key:string]:unknown};
/** Vercel WebSocket connection. Room coordination lives in Postgres, not instance memory. */
export class ArenaNetwork{
 teamCode='';socket:WebSocket|null=null;host=false;code='';closed=false;connected=false;token='';opened=false;attempt=0;
 retry:ReturnType<typeof setTimeout>|null=null;
 onMessage:(m:Message)=>void=()=>{};onStatus:(s:string)=>void=()=>{};onError:(s:string)=>void=()=>{};onOpen:()=>void=()=>{};
 async open(code?:string,invitation?:{inviteTo:string}|{inviteId:string}){
  const r=await fetch('/api/rooms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(invitation??(code?{code}:{}))});const data=await r.json();if(!r.ok)throw new Error(data.error||'Raum nicht verfügbar.');if(this.closed)return;
  this.code=data.code;this.token=data.token;this.host=data.host;this.connect();
 }
 connect(){
  if(this.closed)return;
  this.retry=null;
  const socket=new WebSocket(`${location.protocol==='https:'?'wss:':'ws:'}//${location.host}/api/live?room=${this.code}${this.teamCode?"&team="+this.teamCode:""}`,['tekme.v1',this.token]);this.socket=socket;
  const timeout=setTimeout(()=>{if(this.socket===socket&&!this.closed){socket.close();this.onError('Der Online-Dienst antwortet nicht. Bitte versuche es erneut.');}},15000);
  socket.onmessage=event=>{let m:Message;try{m=JSON.parse(event.data);}catch{return;}
   if(m.type==='welcome'){clearTimeout(timeout);this.attempt=0;this.onStatus(this.host?'Raum offen. Lade deinen Freund ein.':'Mit der Lobby verbunden.');if(!this.opened){this.opened=true;this.onOpen();}if(m.peerConnected){this.connected=true;this.onMessage({type:'connected'});}return;}
   if(m.type==='connected'){this.connected=true;this.onStatus('Freund verbunden');}
   if(m.type==='peer-left'){this.connected=false;this.onError('Dein Freund hat den Raum verlassen. Der Kampf wurde angehalten.');return;}
   if(m.type==='server-error'){this.onError(String(m.error||'Online-Dienst nicht erreichbar.'));return;}
   this.onMessage(m);
  };
  socket.onclose=()=>{clearTimeout(timeout);this.connected=false;if(this.closed)return;if(this.attempt>=5){this.onError('Die Verbindung wurde unterbrochen. Bitte erstellt einen neuen Raum.');return;}this.onStatus('Verbindung wird wiederhergestellt …');this.retry=setTimeout(()=>this.connect(),Math.min(4000,400*2**this.attempt++));};
  socket.onerror=()=>{};
 }
 send(m:Message){if(this.socket?.readyState===WebSocket.OPEN&&this.socket.bufferedAmount<16384)this.socket.send(JSON.stringify(m));}
 close(){this.closed=true;if(this.retry)clearTimeout(this.retry);this.socket?.close(1000,'leave');}
}
