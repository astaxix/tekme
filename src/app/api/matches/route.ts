import {NextResponse} from 'next/server';
import {currentUser,sql} from '@/lib/db';
import {readMatchHistory} from '@/lib/match-history';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const json=(value:unknown,status=200)=>NextResponse.json(value,{status,headers:{'Cache-Control':'private, no-store'}});

export async function GET(){
 try{
  const user=await currentUser();
  if(!user)return json({error:'Bitte anmelden.'},401);
  const fights=await sql().query(readMatchHistory,[user.id]);
  return json({fights});
 }catch(error){console.error('TekMe match history:',error instanceof Error?error.name:'unknown');return json({error:'Deine Kämpfe konnten gerade nicht geladen werden.'},503);}
}
