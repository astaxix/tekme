import {useState} from 'react';
import {journey,sites,trainSite} from '@/lib/expedition';
import {ARENAS} from '@/lib/arenas';
import {WORLD,worldMood} from '@/lib/story-scenes';
import Cutscene from './Cutscene';

const stops=[
 ['Bahnhof → Netto','Die Bahnhofsuhr springt von 03:17 auf 03:17. Ein Zug ohne Licht rauscht durch den Bahnhof. Auf der Bank liegt die halbe Fahrkarte deiner Schwester. Die Spur führt zum Netto am Ende der Bahnhofstraße.','Fahrkarte aufheben'],
 ['Netto → Elisabethenstraße','Auf dem Kassenzettel steht 03:17. Als du ihn gegen das Licht hältst, erkennst du die Umrisse einer Schulglocke. Aus der Elisabethenstraße antwortet ein zweiter Schlag.','Dem Echo folgen'],
 ['Grundschule → Express Döner','Am Schultor steckt ein Abholschein im Zaun. Zwei Döner, einer ohne Zwiebeln. Genau so hat deine Schwester immer bestellt.','Zum Express'],
 ['Express Döner → Villa','Chengiz legt den Bon auf den heißen Grill. Zwischen den Zeilen erscheint eine Adresse. Das Licht in der Villa blinkt dreimal.','Zur Villa'],
 ['Villa → IGS','Im Briefkasten liegt eine Skizze. Vom Spielplatz in der Kronau führt ein Pfeil durch die Gärten bis zur IGS.','Der Skizze folgen'],
 ['IGS → Alte Hood','Auf dem Hofplan hat deine Schwester einen Baum eingekreist. Du kennst die Stelle an der Genlisstraße. Dort habt ihr früher eure Nachrichten versteckt.','Zum alten Hof'],
 ['Alte Hood → Wißberghalle','Unter der Rinde steckt eine Karte für die Wißberghalle. Auf der Rückseite steht „Reihe 3, Sitz 17“. Die letzte Runde läuft schon.','Zur Tribüne'],
 ['Die Werkstatt','Unter Sitz 17 liegt ein defektes Zündmodul der Bahn. Nur die Werkstatt an der Kreuznacher Straße hat noch Ersatz.','Modul einpacken'],
 ['Sprendlingen · Gleis 1','Mit der Zündkerze erwacht der Triebwagen. Im letzten Fenster siehst du deine Schwester. Die Türen öffnen sich nur für einen Moment.','In den Zug steigen'],
 ['Mainz · Ankunft','Die Sitze sind leer. An der Scheibe steht in beschlagenem Glas „Gleis 0“. Auf der anderen Seite der Sperre hebt die Wache eine Messingkarte.','Aussteigen'],
 ['Bahnhofsunterführung','Die Messingkarte wird warm, als du an der Treppe zur Alicenstraße vorbeikommst. Über dir klingelt eine Straßenbahn.','Treppe hinauf'],
 ['Linie 03:17','Die Straßenbahn fährt an Häusern vorbei, deren Fenster wie Standbilder wirken. Erst am Brunnen bewegt sich etwas. Eine bronzene Hand winkt dir zu.','Am Brunnen aussteigen'],
 ['Unter den Platanen','Durch die Augen der Maske siehst du eine leuchtende Spur. Sie endet am dreizehnten Tor. Dahinter klopft jemand euren alten Geheimcode.','Zur Terrasse'],
 ['Die letzte Bestellung','Hinter dem Tor liegt ein Handy. Im Livestream siehst du die goldenen Bögen und deine Schwester am Fenster. Deno hält einen Bon in die Kamera.','Zum Restaurant'],
 ['Mainz · 03:19','Auf dem Bon steht „Tisch am Fenster“. Dort wartet deine Schwester. Gemeinsam tretet ihr ins Morgenlicht. Am Bahnhof fahren die Züge wieder nach Plan.','Zurück zur Lobby']
];
export function Journey({step,next,follow,reset,fighter,muted}:{fighter:number;muted:boolean;reset:()=>void;follow?:boolean;step:number;next:()=>void}){
 const [ride,setRide]=useState(false);
 const train=journey[step]===trainSite;
 const [name,story,action]=stops[step];
 const [scene,setScene]=useState<'watch'|'go'|null>(null);
 const site=sites[train?0:journey[step]??14];
 return <>
  <div className={'quest-cover rail-scene'+(ride?' riding':'')} style={{backgroundImage:'linear-gradient(transparent,#100d21dd),url('+ARENAS[site.id].asset+')'}}>
   {!follow&&step>0&&<button type="button" className="story-reset" onClick={()=>{
    if(window.confirm('Deine Story am Bahnhof Sprendlingen neu starten? Dein Kapitelstand wird zurückgesetzt. Level, Münzen, Ausrüstung, Skills und Schlüssel bleiben erhalten. Die Spielstände deiner Mitspieler bleiben unverändert.'))reset();
   }}>Story zurücksetzen</button>}
   {train&&<img src="/animation/train.webp" alt="Regionalzug"/>}
   <small>{step<journey.indexOf(trainSite)+1?'01 · SPRENDLINGEN':'02 · MAINZ'}　 /　 {Math.min(step+1,journey.length)} von {journey.length}</small>
   <h2>{ride?'Unterwegs nach Mainz':name}</h2>
  </div>
  <p>{ride?'Die Weinberge ziehen vorbei. Im Tunnel erlischt das Licht. Als es wieder angeht, steht Jason vor der Tür zum letzten Wagen. Der Zug bremst.':story}</p>
  {scene&&<Cutscene lines={WORLD[step]} arena={site.id} mood={worldMood(step)} me={fighter} title={name} kicker={(train||step>journey.indexOf(trainSite)?'Mainz':'Sprendlingen')+' · 03:17 Uhr'} muted={muted}
   onDone={()=>{setScene(null);if(scene==='go'){if(train)setRide(true);else next()}}}/>}
  {(follow||ride)&&<button type="button" className="scene-again" onClick={()=>setScene('watch')}>Szene ansehen</button>}
  <button disabled={follow} onClick={()=>ride?next():setScene('go')}>{follow?'Die Leitung wählt …':ride?'Jason stellen':action} →</button>
 </>
}
