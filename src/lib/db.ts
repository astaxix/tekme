import {neon} from '@neondatabase/serverless';
import {createHash,randomBytes,scrypt,timingSafeEqual} from 'node:crypto';
import {cookies} from 'next/headers';
import {matchHistoryDDL,matchHistoryIndex} from './match-history';
export const configured=()=>Boolean(process.env.DATABASE_URL);
export const sql=()=>neon(process.env.DATABASE_URL!);
let initializing:Promise<void>|undefined;
export async function initDB(){
 if(!configured())throw new Error('Datenbank noch nicht verbunden. Du kannst als Gast trainieren und Freunde einladen.');
 if(!initializing)initializing=(async()=>{
  const db=sql();
  await db.transaction([
   db`SELECT pg_advisory_xact_lock(1740099321)`,
   db`CREATE TABLE IF NOT EXISTS tekme_users (id text PRIMARY KEY, username text UNIQUE NOT NULL, password_hash text NOT NULL, fighter integer DEFAULT 0, created_at timestamptz DEFAULT now())`,
   db`CREATE TABLE IF NOT EXISTS tekme_sessions (token_hash text PRIMARY KEY, user_id text NOT NULL REFERENCES tekme_users(id) ON DELETE CASCADE, expires_at timestamptz NOT NULL)`,
   db`CREATE TABLE IF NOT EXISTS tekme_adventure (owner text PRIMARY KEY REFERENCES tekme_users(id) ON DELETE CASCADE, data jsonb NOT NULL, rev integer NOT NULL DEFAULT 1)`,
   db`CREATE TABLE IF NOT EXISTS tekme_expeditions(code text PRIMARY KEY, rev integer NOT NULL DEFAULT 0, data jsonb NOT NULL, expires timestamptz NOT NULL)`,
   db`CREATE TABLE IF NOT EXISTS tekme_teams(code text PRIMARY KEY, data jsonb NOT NULL, expires timestamptz NOT NULL DEFAULT now()+interval '6 hours')`,
   db`CREATE TABLE IF NOT EXISTS tekme_limits (id text PRIMARY KEY, attempts integer NOT NULL DEFAULT 1, expires_at timestamptz NOT NULL)`,
   db`CREATE TABLE IF NOT EXISTS tekme_rooms (code text PRIMARY KEY, host_hash text NOT NULL, guest_hash text, host_socket text, guest_socket text, players jsonb NOT NULL DEFAULT '[null,null]', world jsonb, status text NOT NULL DEFAULT 'lobby', expires_at timestamptz NOT NULL DEFAULT now()+interval '1 hour')`,
   db`ALTER TABLE tekme_rooms ADD COLUMN IF NOT EXISTS watch_hash text`,
   db`ALTER TABLE tekme_users ADD COLUMN IF NOT EXISTS last_seen_at timestamptz`,
   db`ALTER TABLE tekme_users ADD COLUMN IF NOT EXISTS xp integer NOT NULL DEFAULT 0`,
   db`ALTER TABLE tekme_users ADD COLUMN IF NOT EXISTS coins integer NOT NULL DEFAULT 0`,
   db`ALTER TABLE tekme_rooms ADD COLUMN IF NOT EXISTS host_user_id text REFERENCES tekme_users(id) ON DELETE SET NULL`,
   db`ALTER TABLE tekme_rooms ADD COLUMN IF NOT EXISTS guest_user_id text REFERENCES tekme_users(id) ON DELETE SET NULL`,
   db`ALTER TABLE tekme_rooms ADD COLUMN IF NOT EXISTS match_id text`,
   db`CREATE TABLE IF NOT EXISTS tekme_rewards (match_id text PRIMARY KEY, user_id text REFERENCES tekme_users(id) ON DELETE SET NULL, xp integer NOT NULL, coins integer NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`,
   db.query(matchHistoryDDL),
   db.query(matchHistoryIndex),
   db`ALTER TABLE tekme_rooms ADD COLUMN IF NOT EXISTS invited_user_id text REFERENCES tekme_users(id) ON DELETE CASCADE`,
   db`CREATE TABLE IF NOT EXISTS tekme_friendships (
      user_a text NOT NULL REFERENCES tekme_users(id) ON DELETE CASCADE,
      user_b text NOT NULL REFERENCES tekme_users(id) ON DELETE CASCADE,
      requested_by text NOT NULL REFERENCES tekme_users(id) ON DELETE CASCADE,
      accepted boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (user_a,user_b), CHECK(user_a < user_b), CHECK(requested_by IN (user_a,user_b)))`,
   db`CREATE INDEX IF NOT EXISTS tekme_friendships_by_b ON tekme_friendships(user_b)`,
   db`CREATE INDEX IF NOT EXISTS tekme_users_friend_code ON tekme_users ((left(replace(id,'-',''),16)))`,
   db`CREATE TABLE IF NOT EXISTS tekme_duel_invites (
      id uuid PRIMARY KEY, room_code text NOT NULL UNIQUE REFERENCES tekme_rooms(code) ON DELETE CASCADE,
      sender_id text NOT NULL REFERENCES tekme_users(id) ON DELETE CASCADE,
      recipient_id text NOT NULL REFERENCES tekme_users(id) ON DELETE CASCADE,
      status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','declined')),
      created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL DEFAULT now()+interval '2 minutes',
      CHECK(sender_id <> recipient_id))`,
   db`CREATE INDEX IF NOT EXISTS tekme_duel_invites_inbox ON tekme_duel_invites(recipient_id,status,expires_at)`,
   db`CREATE INDEX IF NOT EXISTS tekme_duel_invites_outbox ON tekme_duel_invites(sender_id,expires_at)`,
  ]);
 })().catch(e=>{initializing=undefined;throw e;});
 await initializing;
}
export const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
function derive(password:string,salt:string):Promise<Buffer>{return new Promise((resolve,reject)=>scrypt(password,salt,64,{N:16384,r:8,p:1},(e,key)=>e?reject(e):resolve(key)));}
export async function passwordHash(password:string){const salt=randomBytes(16).toString('hex');return `${salt}:${(await derive(password,salt)).toString('hex')}`;}
export async function verifyPassword(password:string,encoded:string){const [salt,key]=encoded.split(':');const actual=await derive(password,salt);const expected=Buffer.from(key,'hex');return expected.length===actual.length&&timingSafeEqual(expected,actual);}
export async function currentUser(){
 if(!configured())return null;
 const token=(await cookies()).get('tekme_session')?.value;if(!token||!/^[a-f0-9]{64}$/.test(token))return null;
 await initDB();const rows=await sql()`SELECT u.id,u.username,u.fighter,u.xp,u.coins FROM tekme_users u JOIN tekme_sessions s ON s.user_id=u.id WHERE s.token_hash=${hash(token)} AND s.expires_at>now()`;
 return rows[0]??null;
}
export async function sessionFor(id:string){const token=randomBytes(32).toString('hex');await sql()`INSERT INTO tekme_sessions(token_hash,user_id,expires_at) VALUES(${hash(token)},${id},now()+interval '30 days')`;
 (await cookies()).set('tekme_session',token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:2592000});
}
