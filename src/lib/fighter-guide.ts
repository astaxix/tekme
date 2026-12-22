import {FIGHTERS} from './fighters';
import {THIRD} from './special-three';

const originals = {
 starThrow:'Wirft einen Stern nach vorne. 22 Schaden.',
 diary:'Schreibt unter Tränen und heilt bis zu 20 LP. Treffer unterbrechen das Schreiben.',
 aylaSong:'Lauter Gesang hält den Gegner 1,2 Sekunden fest und verursacht 20 Schaden.',
 digga:'Vergiftet den Gegner vier Sekunden lang und bremst ihn um 70 %.',
 rap:'Rappt ins Mikro und hält den Gegner für 1,1 Sekunden fest. 20 Schaden.',
 shem:'Geht zu Boden, heilt 18 LP und läuft vier Sekunden lang 80 % schneller.',
 shout:'Der Schrei wirft Gegner zu Boden und verursacht 23 Schaden.',
 mama:'Ruft seine Mutter, die den Gegner umrennt und 27 Schaden verursacht.',
 waterBottles:'Wirft drei Wasserflaschen im Bogen. Die Salve verursacht zusammen 22 Schaden.',
 train:'Jason schreit und ein Regionalzug fährt das Ziel um. 28 Schaden. Mit einem Sprung kannst du ausweichen.',
 banknote:'Hebt einen 100-Euro-Schein auf und wächst für sechs Sekunden. Schläge und Tritte verursachen 40 % mehr Schaden.',
 shoppingBag:'Wirft die blaue Einkaufstasche nach vorn. Ein Treffer verursacht 22 Schaden und stößt das Ziel zurück.',
 lambo:'Der Lambo rammt das Ziel und schleudert es zurück.',goenergy:'Wirft eine Energydose über die Arena.',embrace:'Hält das Ziel im Nahkampf fest und vergiftet es.',jelly:'Jagt dem Ziel mit dem Quallennetz hinterher.',headshot:'Wirft den eigenen Kopf in einem Bogen.',whirl:'Dreht sich mit drei Faustschlägen im Kreis.',wine:'Trinkt aus dem Kelch, wächst und schwebt sechs Sekunden lang mit mehr Angriffskraft.',disciples:'Drei Jünger greifen im Abstand von einer Sekunde an.',commandBow:'Zwingt den Gegner für 1,4 Sekunden zur Verbeugung und verursacht Schaden.',buyout:'Zeigt Geldscheine und hält den Gegner für 1,2 Sekunden fest. Verursacht Schaden, kostet keine Münzen.',zerup:'Der Strahl verursacht Schaden. Ohne Block verdecken Spritzer zwei Sekunden lang die Sicht.',moreShake:'Wächst für sechs Sekunden und verursacht 40 % mehr Schaden.',dragon:'Verwandelt sich in einen Drachen und speit Feuer nach vorne.',gas:'Dreht sich um und vergiftet den Gegner vier Sekunden lang.',cigarette:'Wächst für sechs Sekunden und verursacht 40 % mehr Schaden.',beerThrow:'Wirft eine Bierflasche, die beim Aufprall zerspringt.',tandem:'Wer in die Tanz-Aura gerät, muss mittanzen und verliert 10 LP pro Sekunde für bis zu 2 Sekunden.',chorus:'Eine tiefe Gesangswelle trifft und stößt den Gegner zurück.',egg:'Klatscht dem Gegner aus der Nähe ein Spiegelei ins Gesicht.',inherit:'Geld fliegt vom Gegner zu Lisbeth. Der Gegner verliert Leben, seine Coins bleiben erhalten.',sing:'Eine Schallwelle verursacht Schaden und wirft den Gegner um.',chick:'Ein kleiner Helfer greift 5 Sekunden lang mit an.',kids:'Drei Kinder stürmen heran und werfen den Gegner um.',sniff:'Dreht den Gegner im Nahkampf um und hält ihn beim Schnüffeln kurz fest.',
 busy:'2,4 Sekunden unverwundbar am Telefon. Die Aura schadet Gegnern in der Nähe.',inject:'Ein Stich im Nahkampf vergiftet den Gegner für 4 Sekunden.',
 drink:'6 Sekunden größer und 40 % stärker.',jesus:'Jesus stürmt vor und stößt den Gegner zurück.',
 spew:'Speit einen braunen Schwall nach vorn und vergiftet den Gegner für 4 Sekunden.',chair:'Ein Rentner im Rollstuhl rammt den Gegner.',
 doner:'Ein fliegender Döner trifft auf Distanz.',eat:'6 Sekunden größer und 40 % stärker.',
 influencer:'Drei Fans stürmen heran, treffen den Gegner und stoßen ihn zurück.',
 breath:'Der Atem trifft auf kurze Distanz und verursacht bei einem sauberen Treffer 4 Sekunden Giftschaden.',
 perfume:'Das Parfüm benebelt den Gegner für 3 Sekunden, verlangsamt ihn und unterbricht ihn kurz.',
 hack:'Der Hack hält den Gegner kurz auf und zieht ihm danach 3 Sekunden lang Leben ab.',
 maniac:'Florians Ausbruch verursacht Schaden und betäubt einen ungeschützten Gegner kurz.',
 rage:'Ein Bier macht Florian für 6 Sekunden stärker. Dazu bekommt er bis zu 25 temporäre Lebenspunkte.',
 coaching:'Eine saubere Ansage verursacht Schaden und betäubt den Gegner für 1,8 Sekunden.',
 flex:'Beim Flexen wird Backennecker für 8 Sekunden größer und stärker, mit bis zu 25 Extra-Lebenspunkten.',
 slash:'Laura setzt aus der Nähe eine schnelle Dreierkombo an.',
 fakeNails:'Zwei schnelle Kratzer aus kurzer Distanz. Ein Block fängt den Großteil des Schadens ab.',
 michael:'Michael rennt quer durch die Arena, trifft den Gegner und stößt ihn zurück.',
 lovers:'Michael, Florian und der Typ in Arbeitshose stürmen gemeinsam auf den Gegner zu und stoßen ihn zurück.',
 pills:'Die Tabletten verursachen nach dem Treffer 4 Sekunden Giftschaden.',
 scalpel:'Bettina trifft aus kurzer Distanz mit einer schnellen Dreierkombo.',
 spy:'Fixiert einen ungeschützten Gegner 2 Sekunden lang. Kein Schaden.',
 mausig:'Verwandelt Mila in eine Maus. Sie macht einen weiten Angriffssprung und trifft bei der Landung.',
 fiveMinutes:'Mila wird für 5 Sekunden zur Riesin, erhält 25 temporäre Lebenspunkte und teilt 40 % mehr Schaden aus.',
 footlick:'Trifft aus nächster Nähe, verursacht 18 Schaden und hält einen ungeschützten Gegner kurz fest.',
} satisfies Record<typeof FIGHTERS[number]['skill1'|'skill2'],string>;

export function fighterGuide(id:number){
 const f=FIGHTERS[id],third=THIRD[id];
 return [
  {name:f.special,description:originals[f.skill1],key:'I',roman:'I'},
  {name:f.special2,description:originals[f.skill2],key:'O',roman:'II'},
  {name:third.name,description:third.description,key:'P',roman:'III'},
 ] as const;
}
