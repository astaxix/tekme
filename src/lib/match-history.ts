/** Completed online rounds only. The existing room protocol limits payouts to one per match. */
export function settledRounds(world:unknown):[number,number]|null{
 if(!world||typeof world!=='object')return null;
 const w=world as {phase?:unknown;players?:unknown};
 if(w.phase!=='over'||!Array.isArray(w.players)||w.players.length!==2)return null;
 const values=w.players.map(p=>p&&typeof p==='object'?p.wins:undefined);
 if(!values.every(v=>Number.isInteger(v)&&v>=0&&v<=3)||Math.max(...values)!==3)return null;
 return [values[0],values[1]];
}

export const matchHistoryDDL=`CREATE TABLE IF NOT EXISTS tekme_match_history (
 match_id text NOT NULL,
 user_id text NOT NULL REFERENCES tekme_users(id) ON DELETE CASCADE,
 opponent_id text REFERENCES tekme_users(id) ON DELETE SET NULL,
 own_rounds smallint NOT NULL CHECK(own_rounds BETWEEN 0 AND 3),
 opponent_rounds smallint NOT NULL CHECK(opponent_rounds BETWEEN 0 AND 3),
 played_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(match_id,user_id),
 CHECK(GREATEST(own_rounds,opponent_rounds)=3),
 CHECK(opponent_id IS NULL OR opponent_id<>user_id)
)`;
export const matchHistoryIndex='CREATE INDEX IF NOT EXISTS tekme_match_history_recent ON tekme_match_history(user_id, played_at DESC)';

export const saveMatchHistory=`
 INSERT INTO tekme_match_history(match_id,user_id,opponent_id,own_rounds,opponent_rounds)
 SELECT r.match_id,p.user_id,p.opponent_id,p.own_rounds,p.opponent_rounds
 FROM tekme_rooms r
 CROSS JOIN LATERAL (VALUES
   (r.host_user_id,r.guest_user_id,$3::smallint,$4::smallint),
   (r.guest_user_id,r.host_user_id,$4::smallint,$3::smallint)
 ) p(user_id,opponent_id,own_rounds,opponent_rounds)
 WHERE r.code=$1 AND r.match_id=$2 AND r.status='fight'
   AND r.host_socket=$5 AND p.user_id IS NOT NULL AND p.user_id IS DISTINCT FROM p.opponent_id
 ON CONFLICT(match_id,user_id) DO NOTHING`;

export const readMatchHistory=`
 SELECT h.match_id AS id,h.played_at AS "playedAt",u.username AS opponent,
        h.own_rounds AS "ownRounds",h.opponent_rounds AS "opponentRounds",
        CASE WHEN h.own_rounds=h.opponent_rounds THEN 'draw'
             WHEN h.own_rounds>h.opponent_rounds THEN 'win' ELSE 'loss' END AS result
 FROM tekme_match_history h LEFT JOIN tekme_users u ON u.id=h.opponent_id
 WHERE h.user_id=$1
 UNION ALL
 SELECT r.match_id,r.created_at,NULL,NULL,NULL,'win'
 FROM tekme_rewards r WHERE r.user_id=$1 AND NOT EXISTS
  (SELECT 1 FROM tekme_match_history h WHERE h.match_id=r.match_id AND h.user_id=r.user_id)
 ORDER BY "playedAt" DESC,id LIMIT 50`;

export type MatchEntry={id:string;playedAt:string;opponent:string|null;ownRounds:number|null;opponentRounds:number|null;result:'win'|'loss'|'draw'};
