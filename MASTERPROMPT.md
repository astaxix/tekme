# TekMe — Masterprompt

Baue ein eigenständiges, von klassischen Tekken-Duellen inspiriertes Pixel-Art-Fighting-Game namens **TekMe**. Nutze die vom Nutzer gelieferten Figuren als visuelle Referenz. Optimiert für Handys im **Querformat**, mit Drehhinweis im Hochformat, sicherem Displayrand, optionalem Vollbild und zusätzlicher Tastatursteuerung. Deutsche Menüs. Keine Tekken-Marken oder Originalassets übernehmen.

## Spiel

- 1 gegen 1 online gegen Freunde: private Lobby, zufälliger achtstelliger Code, Einladungslink, Fighterwahl, Bereitschaft und gemeinsamer Start.
- Training gegen KI ohne Anmeldung.
- Alle sieben Charaktere können laufen, springen, ducken, schlagen, treten und blocken. Eigene Geschwindigkeit, Reichweite und Schadenswerte.
- Drei Rundensiege gewinnen das Match. Runden haben kein Zeitlimit und enden erst mit K. o. K.O., Unentschieden, Revanche und Verbindungsabbruch unterstützen.
- Lebensleiste und Power-Point-Leiste (0–100 PP) für beide Spieler. Gelandete Schläge geben 12 PP, Kicks 16 PP, geblockte Treffer 6 PP. Kein passives Aufladen. Special 1 kostet 50 PP, Special 2 kostet 50 PP. Specials laden sich nicht selbst auf.
- Mobil: links Steuerkreuz, rechts Schlag/Kick/Block und zwei beschriftete Spezialtasten. Gleichzeitige Berührungen unterstützen. Tastatur: WASD/Pfeile, J Schlag, K Kick, L/Leertaste Block, I Special 1, O Special 2.

## Charaktere und verbindliche Fähigkeiten

| Figur | Aussehen | Special 1 (50 PP) | Special 2 (50 PP) |
|---|---|---|---|
| Dennis | links im Zweierbild; orange Locken, schwarze Brille, schwarzer Hoodie, weiße Hosenstreifen | **Influencer**: Handy herausnehmen, Gegner fotografieren, Kamerablitz, Fangirls stürmen heran und rennen den Gegner um | **Atem des Paradons**: Mundgeruch als Giftwolke mit Schaden über Zeit |
| Robin | rechts im Zweierbild; dunkle Locken, Brille, schwarze Jacke, Cargohose | **Parfüm**: Sprühwolke verursacht Schaden und benebelt/verlangsamt | **Hacken**: rein fiktiver Spieleffekt; Gegner steht kurz still und erhält Schaden über Zeit |
| Florian | links im Dreierbild; kräftig, braunes Shirt, dunkle Cargohose | **Maniac**: dreht durch, lacht Gegner aus; Fremdscham-Schaden und kurzer Kontrollverlust | **Berauscht**: trinkt aus einer Flasche; sechs Sekunden zusätzliche Stärke und 25 temporäre Lebenspunkte |
| Backennecker | mittig im Dreierbild; schwarzer Anzug, weißes Hemd | **Coaching**: friert Gegner kurz ein und verursacht Schaden | **Flexen**: gibt mit Skills an; acht Sekunden zusätzliche Stärke und 25 temporäre Lebenspunkte |
| Laura | rechts im Dreierbild; Brille, helles Oberteil, gestreifte Hose | **Emo Power**: unblutige Arcade-Messerkombo gegen den Gegner | **Anfurzen**: Wolke benebelt und vergiftet den Gegner |
| Karin | erstes der beiden neuen Bilder; rotbraune Haare, schwarzes Oberteil, Cargohose | **Käsiger Michael**: ruft Michael, der heranrennt und den Gegner umrennt. Exakte Schreibweise beachten. | **Die Lover-Attacke**: Florian, Marc und Marco rennen heran und den Gegner um |
| Bettina | zweites neues Bild; braune Haare, Brille auf dem Kopf, weiße Bluse | **Attestpflicht**: verschriebene Tabletten als Spieleffekt vergiften den Gegner | **10er Skalpell**: schnelle unblutige Schnittkombo gegen den Gegner |

Buffs laufen ab; temporäre Lebenspunkte verschwinden anschließend. Statuseffekte sichtbar beschriften und beim Rundenwechsel zurücksetzen. Gift und Hacks wirken nur im Spiel. Keine grafischen Verletzungen.

## Gestaltung

Dichte, hochwertige Pixel-Art mit eigenen Sprites und Angriffsposen. Prager Terrasse mit Burg, Fluss, gotischen Türmen, roter Laterne, Kirschblüten und reflektierendem Boden im Sonnenuntergang. Dunkles Arcade-Menü, korallrote Akzente, kräftige schräge Display-Schrift. Charakterauswahl mit allen sieben Figuren, eindeutigen Namen und zwei Specials. Keine Platzhaltergrafiken oder vorgetäuschten Funktionen.

## Architektur und Veröffentlichung

Next.js + TypeScript auf Vercel, Canvas-Kampf mit requestAnimationFrame und Ref-Eingaben. Konten mit Spielername/Passwort, Registrierung, Anmeldung, Abmeldung, gespeicherter Fighterwahl und Accountlöschung über eine eigene Postgres-Datenbank. Passwortschutz über etablierte Node-scrypt-Implementierung, zufällige serverseitige Sitzungen, HttpOnly-Cookies, Ablaufdatum und Anfragelimit. Keine Zugangsdaten im Browserbundle. Keine E-Mail erforderlich; ohne E-Mail keine Passwortwiederherstellung behaupten.

Online-Duelle über native Vercel-WebSockets mit @vercel/functions und ws. Räume, Zugangscapabilities und Lobbyzustand liegen in Postgres. Jede WebSocket-Instanz nutzt eine direkte, nicht gepoolte Postgres-Verbindung mit LISTEN/NOTIFY zur instanzübergreifenden Nachrichtenverteilung. Der Gastgeber berechnet den Kampf und sendet Zustände; der Gast sendet nur validierte Eingaben. Private Freundesduelle ohne Rangliste. Keine Annahme gemeinsamer Instanzspeicher. Verbindungen vor dem 300-Sekunden-Limit erneuern. Token im WebSocket-Subprotokoll, nicht in der URL. Kein PeerJS-, STUN- oder TURN-Dienst erforderlich. Verbindungsabbrüche anzeigen und Kampf anhalten.

Build, alle 14 Fähigkeiten, PP-Kosten, Statusablauf, Rundensiege, Mobilansicht, Multitouch und ein echtes Duell mit zwei Browser-Sitzungen testen. Auf Vercel live veröffentlichen und die erreichte URL prüfen. Fehlende Datenbank-/Relay-Konfiguration klar benennen; keine bloßen lokalen Konten als echte Registrierung ausgeben.


## Mobile-Überarbeitung

- Einstieg mit Als Gast spielen, Account erstellen und Anmelden; keine Registrierungspflicht.
- Dynamische Vollbild-Arena mit sicherem Abstand zu Notch und Home-Leiste.
- Analoger Touch-Stick mit Diagonalen, runde Tasten mit Faust-, Schuh- und Schildsymbolen. Tastengröße und Deckkraft sind im Kampfmenü anpassbar.
- Lobby-Inhalt separat scrollbar; Bereit und Start bleiben immer außerhalb des Scrollbereichs sichtbar.
- Pro Fighter sechs Frames für Atmung, Gehen, Schlag und Kick; eigene Block-, Duck-, Sprung- und Trefferposen. Authentische Spezialposen mit Handy, Parfüm, Laptop, Flasche, Messer und Skalpell.
- Backennecker wächst während Flexen sichtbar um 24 Prozent.
- Angemeldete Gewinner eines Online-Matches erhalten 100 XP und 40 virtuelle Münzen, höchstens einmal pro Match-ID. Level = 1 + floor(XP/250). Training und Gastspiel geben keine dauerhaften Belohnungen.
- Skin-Shop ist für später vorgesehen und wird nicht als bestehende Funktion dargestellt.
