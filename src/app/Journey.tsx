import {useState} from 'react';
import {journey,sites,trainSite} from '@/lib/expedition';
import {ARENAS} from '@/lib/arenas';

const stops=[
 ['Gleis 1 · Sprendlingen','Die Bahnhofsuhr springt von 03:17 auf 03:17. Ein Zug ohne Licht rauscht durch den Bahnhof. Auf der Bank liegt die halbe Fahrkarte deiner Schwester. Die Spur führt zum Netto am Ende der Bahnhofstraße.','Fahrkarte aufheben'],
 ['Der Schulweg','Auf der Rückseite steht „Wenn die Glocke zweimal schlägt“. Du hörst einen einzelnen Schlag vom Schulhof.','Dem Echo folgen'],
 ['Die Pausenhalle','Im Glockenturm hängt eine warme Tüte. Auf dem Bon steht eine Lieferzeit von morgen. Der Fahrer wartet noch am Imbiss.','Bon mitnehmen'],
 ['Am Küchentisch','Du legst die drei Papierstücke zusammen. Heißer Dampf lässt goldene Schrift erscheinen. Ein Drache windet sich um die Adresse des Bistros.','Spur aufnehmen'],
 ['Die Durchsage','03:18. Endlich. Aus dem Lautsprecher knistert die Stimme deiner Schwester. „In der Halle … unter der Tribüne …“ Dann bricht die Verbindung ab.','Zur Halle laufen'],
 ['Unter der Tribüne','Zwischen den Sitzreihen findest du euer altes Mannschaftsfoto. Auf dem Bild steht Karins Nummer. Sie bestellt dich zum Parkplatz in der Elisabethenstraße.','Karin treffen'],
 ['Der rote Kreis','Karin dreht das Foto um. Ein roter Kreis markiert euren alten Innenhof. „Ich nehme die Abkürzung. Wer zuerst da ist, bekommt die Revanche!“','Zum Innenhof'],
 ['Die alte Garage','Der Schlüssel passt. Im Staub liegt ein defektes Zündmodul der Bahn. Nur die Werkstatt an der Kreuznacher Straße hat noch Ersatz.','Modul einpacken'],
 ['Sprendlingen · Gleis 1','Mit der Zündkerze erwacht der Triebwagen. Im letzten Fenster siehst du deine Schwester. Die Türen öffnen sich nur für einen Moment.','In den Zug steigen'],
 ['Mainz · Ankunft','Die Sitze sind leer. An der Scheibe steht in beschlagenem Glas „Gleis 0“. Auf der anderen Seite der Sperre hebt die Wache eine Messingkarte.','Aussteigen'],
 ['Bahnhofsunterführung','Die Messingkarte wird warm, als du an der Treppe zur Alicenstraße vorbeikommst. Über dir klingelt eine Straßenbahn.','Treppe hinauf'],
 ['Linie 03:17','Die Straßenbahn fährt an Häusern vorbei, deren Fenster wie Standbilder wirken. Erst am Brunnen bewegt sich etwas. Eine bronzene Hand winkt dir zu.','Am Brunnen aussteigen'],
 ['Unter den Platanen','Durch die Augen der Maske siehst du eine leuchtende Spur. Sie endet am dreizehnten Tor. Dahinter klopft jemand euren alten Geheimcode.','Zur Terrasse'],
 ['Die letzte Bestellung','Hinter dem Tor liegt ein Handy. Im Livestream siehst du die goldenen Bögen und deine Schwester am Fenster. Deno hält einen Bon in die Kamera.','Zum Restaurant'],
 ['Mainz · 03:19','Auf dem Bon steht „Tisch am Fenster“. Dort wartet deine Schwester. Gemeinsam tretet ihr ins Morgenlicht. Am Bahnhof fahren die Züge wieder nach Plan.','Zurück zur Lobby']
];
export function Journey({step,next,follow,reset}:{reset:()=>void;follow?:boolean;step:number;next:()=>void}){
 const [ride,setRide]=useState(false);
 const train=journey[step]===trainSite;
 const [name,story,action]=stops[step];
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
  <button disabled={follow} onClick={()=>train&&!ride?setRide(true):next()}>{follow?'Die Leitung wählt …':ride?'Jason stellen':action} →</button>
 </>
}
