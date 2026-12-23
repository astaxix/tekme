import type {ArenaId} from './arenas';

export const ACTS=['Die Einladung','Das zweite Signal','Die falsche Krone','Der Rückkanal','Die letzte Sendung'];
export const ACT_LENGTH=9;
type Chapter=[number,string,string,ArenaId?];
export const STORY:Chapter[]=[
 [0,'Live am Hafen','Deno hat den ersten Kampf schon angekündigt. Auf seinem Display läuft ein zweiter Stream, der dir einen Schlag voraus ist.'],
 [1,'Zugriff verweigert','Robin verriegelt die Tür. „Zeig mir eine Bewegung, die der Stream nicht kennt. Dann reden wir.“','bahnhof'],
 [2,'Keine letzte Runde','Florian räumt den Tresen frei. Unter einem Bierdeckel steckt ein Wettschein mit dem Ergebnis eures Kampfes.','venezia'],
 [3,'Die letzte Lektion','Backennecker tippt auf den Schein. „Du eröffnest immer gleich.“ Zeit, den ersten Schlag jemand anderem zu überlassen.','schule'],
 [4,'Hinter der Bühne','Laura hat das Licht gelöscht. Zwischen zwei Schritten hörst du den Kommentator schon deinen nächsten Treffer ansagen.','villa'],
 [5,'Die ganze Crew','Karin blockiert den Ausgang. Ihre Leute wetten auf deine Niederlage. Nur sie hat ihr Geld auf dich gesetzt.','igs'],
 [6,'Nach der Sprechstunde','Bettina schließt die Praxis. Im Spiegel hinter ihr siehst du kurz einen Mann mit Sonnenbrille.','bathroom'],
 [7,'Unter Beobachtung','Haraldo steigt durchs Fenster. In seiner Hand blinkt ein Sender im Takt deines Herzschlags.','bathroom'],
 [8,'Klein heißt nicht harmlos','Mila fängt den Sender auf. „Wenn du mich erwischst, zeige ich dir, woher die Bilder kommen.“','hood'],

 [9,'Bestellung für morgen','Mila schickt dich zu Chengiz. Auf der Rückseite seiner letzten Bestellung steht dein Name. Lieferzeit morgen, 03 Uhr.','express'],
 [10,'Nachtwache','Thorsten bewacht das Fenster, aus dem das Kabel hängt. Er gibt seinen Platz erst nach drei verlorenen Runden frei.','bathroom'],
 [11,'Der falsche Stecker','Mike zieht den Stecker. Der Bildschirm bleibt an. Er dreht sich zu dir um und ballt die Fäuste.','asia'],
 [12,'Einsatz verdoppelt','Epstein zählt die Wettscheine. Für jeden vorhergesagten Treffer landet eine Münze in seinem Koffer.','casino'],
 [13,'Bitte dranbleiben','Christoph reicht dir den Hörer. Am anderen Ende spricht deine eigene Stimme und bittet dich aufzugeben.','bingen'],
 [14,'Zugabe','Yo Oli singt die Tonfolge aus dem Hörer. Ein Fach unter der Bühne springt auf, doch er steht davor.','halle'],
 [15,'Der Taktgeber','König Thomas kennt den Rhythmus der Vorhersagen. Wer aus seinem Takt kommt, fällt aus dem Bild.','morchel'],
 [16,'Das Erbstück','Lisbeth trägt einen alten Schlüssel an der Halskette. „Den kriegt nur, wer mich hier rausholt.“','bathroom'],
 [17,'Feuer hinter Glas','Der Schlüssel dreht sich. Hinter dem Spiegel entfaltet Drachenlord seine Flügel. Die Hitze lässt das Glas springen.','bathroom'],

 [18,'Asche und Scheine','Karin Ritter fängt einen Geldschein aus der Asche. Das Wasserzeichen zeigt eine Krone mit neun Zacken.'],
 [3,'Die erste Zacke','Backennecker legt eine goldene Marke auf den Tisch. „Neun Marken öffnen das Studio. Die erste musst du dir verdienen.“'],
 [5,'Zwei gegen den Rest','Karin hat ihre Marke einer Freundin gegeben. Jetzt fordert die ganze Crew einen Beweis, dass du es ernst meinst.'],
 [19,'Noch eine Wiederholung','Die dritte Marke liegt unter Christians Hand. Als er sich aus dem Liegestütz abdrückt, fliegt sie im hohen Bogen auf dich zu.'],
 [24,'Kopflos','Patrick wirft dir seinen Kopf entgegen. Unter seinem Fuß liegt die vierte Marke.','sprendlingen'],
 [13,'Warteschleife','Christoph hat die fünfte Marke als Münze benutzt. Seine Verbindung zum Studio steht noch.','bingen'],
 [7,'Blinder Fleck','Haraldo verrät dir den einzigen Winkel ohne Kamera. Genau dort wartet er mit Marke sechs.','bathroom'],
 [23,'Im Netz','Zwei Marken schimmern in einem Quallennetz. Der Schwamm hat dich schon im Blick.','bathroom'],
 [15,'König ohne Krone','Thomas legt die neunte Marke ab. „Die Krone gehört dem, der entscheidet, wann die Musik verstummt.“'],

 [1,'Sendepause','Robin setzt die Marken ins Schaltpult. Der Bildschirm zeigt deine erste Niederlage. Dabei hast du diesen Kampf gewonnen.'],
 [22,'Vollgas','MontanaBlack rast mit der letzten Aufnahme über den Bahnhofsvorplatz.','mainz'],
 [26,'Letzter Anschluss','Jason hebt den Sixer. „Wo ist das Band?“ Ein Zug donnert vorbei. Als du wieder hinsiehst, steht Jason hinter dir.','hbf2'],
 [10,'Spätschicht','Thorsten schiebt den Schrank zur Seite. Ein schmaler Gang führt direkt unter die erste Arena.','bathroom'],
 [16,'Kleingedrucktes','Lisbeth klappt den Vertrag auf. Wer den Titel gewinnt, muss jeden Kampf für die Kameras wiederholen.','schiller'],
 [25,'Fundgeld','Ein Hunderter rutscht unter den Schreibtisch. Die Gierige greift zu. Auf der Rückseite steht die Nummer der Regie.','bingen'],
 [14,'Rückkopplung','Yo Oli richtet das Mikrofon auf den Lautsprecher. Im Pfeifen hörst du zum ersten Mal die Stimme der Regie.','kupfer'],
 [20,'Geschlossene Gesellschaft','Trump schiebt den Koffer zu dir. „Nimm das Geld und lass die Sendung laufen.“ Du schiebst ihn zurück.'],
 [21,'Ein Licht im Dunkeln','Jesus hebt den Kelch. Im letzten Licht siehst du, wie die Tür zum Sendesaal aufgeht.'],

 [18,'Die Abrechnung','Karin Ritter wirft die Wettscheine in die Luft. Hinter dem Papierregen leuchtet ein roter Knopf.'],
 [9,'Lieferung um drei','Die Uhr schlägt drei. Chengiz liefert die Bestellung aus dem zweiten Akt. Im Paket tickt eine Studiouhr.'],
 [29,'Eine Seite fehlt','Anne findet im Tagebuch eine Notiz über die Regie. Zwischen den Zeilen steht die Uhrzeit der nächsten Sendung.','bathroom'],
 [27,'Mikrofonprobe','Capital Bra rappt die nächste Ansage der Regie, bevor sie überhaupt auf dem Bildschirm steht. Woher kennt er den Text?','mainz'],
 [30,'Gegenstimme','Ayla singt die Melodie der Sendung. Als Laura mit einstimmt, springt die Tür zur Regie auf.'],
 [28,'Goldrausch','SSIO legt die Kette um das Studiomikrofon. Als er ausholt, siehst du die Nummer der Regie im Anhänger.'],
 [17,'Schmelzpunkt','Die Studiouhr bleibt stehen. Drachenlord schmilzt das Schloss am Ausgang. Du hast nur noch den Weg nach vorn.','bathroom'],
 [8,'Die letzte Wette','Mila setzt alle neun Marken auf dich. Auf dem Bildschirm steht zum ersten Mal kein Ergebnis.'],
 [0,'Abspann auf Sendung','Deno stellt die Kamera ab. „Noch ein Kampf. Diesmal weiß keiner, wie er endet.“ Der Sieger darf den Sender abschalten.','mcmainz']
];
export const storyArena=(stage:number):ArenaId=>STORY[stage][3]??'salon';
export function openingPower(stage:number):[number,number]{
 if(stage<9)return [0,0];
 if(stage%9===8)return [50,100];
 return ([[0,0],[50,50],[100,100],[0,50],[50,100]] as [number,number][])[Math.floor(stage/9)];
}
