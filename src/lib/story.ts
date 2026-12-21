import type {ArenaId} from './arenas';

export const ACTS=['Die Einladung','Das zweite Signal','Die falsche Krone','Der Rückkanal','Die letzte Sendung'];
export const ACT_LENGTH=9;
type Chapter=[number,string,string,ArenaId?];
export const STORY:Chapter[]=[
 [0,'Live am Hafen','Deno hat den ersten Kampf schon angekündigt. Auf seinem Display läuft ein zweiter Stream, der dir einen Schlag voraus ist.'],
 [1,'Zugriff verweigert','Robin verriegelt die Tür. „Zeig mir eine Bewegung, die der Stream nicht kennt. Dann reden wir.“'],
 [2,'Keine letzte Runde','Florian räumt den Tresen frei. Unter einem Bierdeckel steckt ein Wettschein mit dem Ergebnis eures Kampfes.'],
 [3,'Die letzte Lektion','Backennecker tippt auf den Schein. „Du eröffnest immer gleich.“ Zeit, den ersten Schlag jemand anderem zu überlassen.'],
 [4,'Hinter der Bühne','Laura hat das Licht gelöscht. Zwischen zwei Schritten hörst du den Kommentator schon deinen nächsten Treffer ansagen.'],
 [5,'Die ganze Crew','Karin blockiert den Ausgang. Ihre Leute wetten auf deine Niederlage. Nur sie hat ihr Geld auf dich gesetzt.'],
 [6,'Nach der Sprechstunde','Bettina schließt die Praxis. Im Spiegel hinter ihr siehst du kurz einen Mann mit Sonnenbrille.','bathroom'],
 [7,'Unter Beobachtung','Haraldo steigt durchs Fenster. In seiner Hand blinkt ein Sender im Takt deines Herzschlags.','bathroom'],
 [8,'Klein heißt nicht harmlos','Mila fängt den Sender auf. „Wenn du mich erwischst, zeige ich dir, woher die Bilder kommen.“'],

 [9,'Bestellung für morgen','Mila schickt dich zu Chengiz. Auf der Rückseite seiner letzten Bestellung steht dein Name. Lieferzeit morgen, 03 Uhr.'],
 [10,'Nachtwache','Thorsten bewacht das Fenster, aus dem das Kabel hängt. Er gibt seinen Platz erst nach drei verlorenen Runden frei.','bathroom'],
 [11,'Der falsche Stecker','Mike zieht den Stecker. Der Bildschirm bleibt an. Er dreht sich zu dir um und ballt die Fäuste.'],
 [12,'Einsatz verdoppelt','Epstein zählt die Wettscheine. Für jeden vorhergesagten Treffer landet eine Münze in seinem Koffer.'],
 [13,'Bitte dranbleiben','Christoph reicht dir den Hörer. Am anderen Ende spricht deine eigene Stimme und bittet dich aufzugeben.','bathroom'],
 [14,'Zugabe','Yo Oli singt die Tonfolge aus dem Hörer. Ein Fach unter der Bühne springt auf, doch er steht davor.'],
 [15,'Der Taktgeber','König Thomas kennt den Rhythmus der Vorhersagen. Wer aus seinem Takt kommt, fällt aus dem Bild.'],
 [16,'Das Erbstück','Lisbeth trägt einen alten Schlüssel an der Halskette. „Den kriegt nur, wer mich hier rausholt.“','bathroom'],
 [17,'Feuer hinter Glas','Der Schlüssel dreht sich. Hinter dem Spiegel entfaltet Drachenlord seine Flügel. Die Hitze lässt das Glas springen.','bathroom'],

 [18,'Asche und Scheine','Karin Ritter fängt einen Geldschein aus der Asche. Das Wasserzeichen zeigt eine Krone mit neun Zacken.'],
 [3,'Die erste Zacke','Backennecker legt eine goldene Marke auf den Tisch. „Neun Marken öffnen das Studio. Die erste musst du dir verdienen.“'],
 [5,'Zwei gegen den Rest','Karin hat ihre Marke einer Freundin gegeben. Jetzt fordert die ganze Crew einen Beweis, dass du es ernst meinst.'],
 [19,'Noch eine Wiederholung','Die dritte Marke liegt unter Christians Hand. Als er sich aus dem Liegestütz abdrückt, fliegt sie im hohen Bogen auf dich zu.'],
 [4,'Ein feiner Schnitt','Laura trennt das Siegel der vierten Marke auf. Dahinter steht der Name eines Kämpfers, den du besiegt hast.'],
 [13,'Warteschleife','Christoph hat die fünfte Marke als Münze benutzt. Seine Verbindung zum Studio steht noch.','bathroom'],
 [7,'Blinder Fleck','Haraldo verrät dir den einzigen Winkel ohne Kamera. Genau dort wartet er mit Marke sechs.','bathroom'],
 [8,'Doppelter Boden','Mila versteckt zwei Marken unter den Dielen. Sobald du dich bückst, springt sie aus ihrem Versteck.'],
 [15,'König ohne Krone','Thomas legt die neunte Marke ab. „Die Krone gehört dem, der entscheidet, wann die Musik verstummt.“'],

 [22,'Zugabe','Michael Jackson gleitet rückwärts ins Scheinwerferlicht. Der Bildschirm zeigt deine erste Niederlage. Dabei hast du diesen Kampf gewonnen.'],
 [0,'Die andere Aufnahme','Deno spielt den Kampf Bild für Bild ab. Sein Doppelgänger trägt die Kamera auf der anderen Schulter.'],
 [6,'Pulsprobe','Bettina entdeckt zwei Pulskurven unter deinem Namen. Nur eine reagiert, wenn du getroffen wirst.','bathroom'],
 [10,'Spätschicht','Thorsten schiebt den Schrank zur Seite. Ein schmaler Gang führt direkt unter die erste Arena.','bathroom'],
 [16,'Kleingedrucktes','Lisbeth klappt den Vertrag auf. Wer den Titel gewinnt, muss jeden Kampf für die Kameras wiederholen.'],
 [2,'Hausverbot','Florian kennt den alten Betreiber. Bevor er den Namen nennt, fordert er die Revanche für seinen verlorenen Wettschein.'],
 [14,'Rückkopplung','Yo Oli richtet das Mikrofon auf den Lautsprecher. Im Pfeifen hörst du zum ersten Mal die Stimme der Regie.'],
 [20,'Geschlossene Gesellschaft','Trump schiebt den Koffer zu dir. „Nimm das Geld und lass die Sendung laufen.“ Du schiebst ihn zurück.'],
 [21,'Ein Licht im Dunkeln','Jesus hebt den Kelch. Im letzten Licht siehst du, wie die Tür zum Sendesaal aufgeht.'],

 [18,'Die Abrechnung','Karin Ritter wirft die Wettscheine in die Luft. Hinter dem Papierregen leuchtet ein roter Knopf.'],
 [9,'Lieferung um drei','Die Uhr schlägt drei. Chengiz liefert die Bestellung aus dem zweiten Akt. Im Paket tickt eine Studiouhr.'],
 [7,'Fensterplatz','Haraldo steht wieder hinter dem Fenster. Diesmal zeigt seine Kamera auf die Regie.','bathroom'],
 [4,'Kabelsalat','Laura hat alle Kabel bis auf eines durchtrennt. Das letzte führt geradewegs zu deiner Kamera.'],
 [1,'Letztes Passwort','Robin lässt dich ans Pult. Das Passwort ist eine Folge aus Schlägen, die du im ersten Kampf nie gezeigt hast.'],
 [15,'Aus dem Takt','Thomas nimmt die Kopfhörer ab. Zum ersten Mal hörst du deine Schritte vor dem Kommentar.'],
 [17,'Schmelzpunkt','Die Studiouhr bleibt stehen. Drachenlord schmilzt das Schloss am Ausgang. Du hast nur noch den Weg nach vorn.','bathroom'],
 [8,'Die letzte Wette','Mila setzt alle neun Marken auf dich. Auf dem Bildschirm steht zum ersten Mal kein Ergebnis.'],
 [0,'Abspann auf Sendung','Deno stellt die Kamera ab. „Noch ein Kampf. Diesmal weiß keiner, wie er endet.“ Der Sieger darf den Sender abschalten.']
];
export const storyArena=(stage:number):ArenaId=>STORY[stage][3]??'salon';
export function openingPower(stage:number):[number,number]{
 if(stage<9)return [0,0];
 if(stage%9===8)return [50,100];
 return ([[0,0],[50,50],[100,100],[0,50],[50,100]] as [number,number][])[Math.floor(stage/9)];
}
