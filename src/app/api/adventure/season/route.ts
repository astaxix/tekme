import {configured,initDB,sql} from '@/lib/db';
export async function GET(){
 if(!configured())return Response.json({leaders:[],count:0});
 await initDB();
 const db=sql();
 const day=String(Math.floor(Date.now()/86400000));
 const [leaders,[stats]]=await db.transaction([
  db`SELECT u.username,(a.data->>'best')::integer AS score FROM tekme_adventure a JOIN tekme_users u ON u.id=a.owner WHERE a.data->>'ranked'='true' AND a.data->>'best' ~ '^[0-9]{1,6}$' ORDER BY score DESC,username LIMIT 10`,
  db`SELECT count(*)::integer AS count FROM tekme_adventure WHERE data->>'worldDay'=${day}`
 ]);
 return Response.json({leaders,count:stats.count},{headers:{'Cache-Control':'no-store'}});
}
