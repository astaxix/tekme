// Campaign dialogue. One block per chapter: "# n" opens it, "--" separates the
// scene before the fight from the scene after a win. Every line is "SPEAKER: text".
// Speakers are fighter names, DU (the chosen fighter), REGIE, JUNA or ERZÄHLER.
// "[glitch]", "[shake]", "[flash]" and "[dark]" set the picture for one line.
// "{act:option}" keeps a line for players who made that choice.
export const CAMPAIGN_SCRIPT=`
# 1
ERZÄHLER: Denos Stream heißt „Live am Hafen“. Er sitzt im Wohnzimmer. Hinter ihm hängt ein Poster vom Hafen.
DENO: Da bist du ja! Zwölftausend Leute warten. Einmal kämpfen, einmal winken, fertig.
DU: Warum läuft auf deinem zweiten Handy schon das Ergebnis?
DENO: Welches zweite Handy?
DENO: [glitch] Oh. Das gehört mir nicht.
REGIE: [glitch] Und bitte. Kamera eins auf die Tür. Gleich fällt der erste Schlag.
--
DENO: Okay, das war knapp. Und jetzt schau dir den anderen Stream an.
ERZÄHLER: Auf dem fremden Handy läuft dein Sieg. Der Zeitstempel ist elf Minuten alt. Der Kampf war vor einer Minute zu Ende.
DENO: Robin kennt sich mit so was aus. Geh zum Bahnhof. Und nimm das Handy mit, mir ist das zu gruselig.
# 2
ROBIN: Stopp. Handy auf den Boden, Hände weg von der Tastatur.
DU: Deno schickt mich. Jemand sendet unsere Kämpfe, bevor sie passieren.
ROBIN: Jemand sendet MEINE Kämpfe, bevor sie passieren. Vielleicht ja du.
ROBIN: Zeig mir eine Bewegung, die der Stream nicht kennt. Dann reden wir.
--
ROBIN: Der Stream hat gezuckt. Eine halbe Sekunde lang wusste er nicht weiter.
DU: Also kann man ihn überraschen.
ROBIN: Das Signal springt durch halb Sprendlingen. Der letzte Knoten liegt in der Eisdiele. Und da sitzt immer Florian.
# 3
FLORIAN: Ich hab den Tresen freigeräumt. Hier stehen dreißig Gläser, und du willst reden?
DU: Unter deinem Bierdeckel liegt ein Wettschein.
FLORIAN: Unter jedem Bierdeckel liegt ein … Moment. Da steht unser Kampf drauf. Mit Uhrzeit.
FLORIAN: Da steht, dass ich verliere. Das wollen wir doch mal sehen!
--
FLORIAN: Mist. Der Zettel hatte recht.
DU: Wer hat dir den Schein gegeben?
FLORIAN: Niemand. Der lag schon da, als ich heute früh aufgeschlossen habe. Frag Backennecker, der kennt jede Quote in der Stadt.
# 4
BACKENNECKER: Setz dich. Erste Stunde: Du eröffnest immer gleich.
DU: Wir haben noch nie gegeneinander gekämpft.
BACKENNECKER: Das dachte ich auch. Und trotzdem weiß ich, dass du gleich den linken Fuß vorziehst.
ERZÄHLER: Du schaust nach unten. Dein linker Fuß steht schon vorn.
--
BACKENNECKER: Gut. Du hast gewartet. Das stand in keinem Plan.
BACKENNECKER: Ich träume seit Wochen von diesem Kampf. Immer derselbe Traum, immer dieselbe Glocke um 03:17 Uhr.
DU: Und wie geht er aus?
BACKENNECKER: Im Traum gewinnst du auch. Danach geht das Licht aus.
# 5
ERZÄHLER: Die Villa ist dunkel. Irgendwo läuft ein Kommentar, leise, wie aus einem Radio im Nebenzimmer.
LAURA: Pssst. Hörst du das? Der sagt meinen nächsten Schritt an.
REGIE: [dark] Laura macht das Licht an. Laura lächelt. Laura greift zuerst an.
LAURA: Ich lächle für niemanden auf Ansage.
LAURA: Aber mit dem Angriff hat er leider recht.
--
LAURA: Weißt du, was mich nervt? Dass sich das alles so vertraut anfühlt.
DU: Wie eine Szene, die man schon mal gespielt hat.
LAURA: Genau. Karin wettet übrigens gegen dich. Sagt sie zumindest laut.
# 6
KARIN: Niemand verlässt den Schulhof. Michael, mach das Tor zu!
DU: Deine ganze Crew hat gegen mich gesetzt.
KARIN: Klar. Schau dir die Quote an, die sind doch nicht blöd.
KARIN: [flash] Und jetzt streng dich an. Ich hab nämlich als Einzige auf dich gesetzt.
--
KARIN: Zahltag! Michael, hör auf zu weinen und hol die Kasse.
KARIN: Einer hat mitgewettet, den hier keiner kennt. Sonnenbrille, kein Wort, zahlt nur in Münzen mit einer Krone drauf.
DU: Wo ist er hin?
KARIN: Richtung Praxis. Bettina hat heute länger offen.
# 7
BETTINA: Die Sprechstunde ist vorbei. Für Notfälle nehme ich einen Aufschlag.
DU: Im Spiegel hinter dir steht ein Mann mit Sonnenbrille.
BETTINA: Hinter mir ist nur die Wand.
ERZÄHLER: Du blinzelst. Der Spiegel ist leer, aber beschlagen. Jemand hat von der anderen Seite „9“ darauf geschrieben.
BETTINA: Erhöhter Puls, Sehstörungen, freches Mundwerk. Das behandeln wir sofort.
--
BETTINA: Diagnose: Du hast recht. In dieser Wand läuft ein Kabel, das nicht zum Haus gehört.
BETTINA: Und noch was. Ich hab deine Akte geholt. Da steht ein Termin vom letzten Jahr drin. Mit deiner Unterschrift.
DU: Ich war noch nie hier.
BETTINA: Das hast du damals auch gesagt.
# 8
ERZÄHLER: Das Fenster quietscht. Ein Bein, noch ein Bein, eine Sonnenbrille.
HARALDO: Bitte nicht erschrecken. Ich beobachte nur.
DU: Der Sender in deiner Hand blinkt im Takt von meinem Herzschlag.
HARALDO: Meiner blinkt auch. Alle blinken. Deshalb bin ich ja im Fenster und nicht auf der Bühne.
HARALDO: Wenn du ihn haben willst, musst du mich erst scharf stellen.
--
HARALDO: Nimm ihn. Ich hab dreiundzwanzig Nächte mitgeschrieben. Wer gewinnt, wer fällt, wer lacht.
HARALDO: Und dann kam Nacht vierundzwanzig, und alles fing von vorn an. Wort für Wort.
DU: Das ist keine Vorhersage.
HARALDO: Psst. Nicht hier drin. Mila weiß, wo es keine Kameras gibt.
# 9
MILA: Hab ihn! Dein Sender ist ganz schön schwer für so ein kleines Ding.
DU: Mila, gib ihn her. Der gehört zu etwas Größerem.
MILA: Alles gehört zu etwas Größerem. Außer mir. Ich bin klein und gehöre niemandem.
MILA: Wenn du mich erwischst, zeige ich dir, woher die Bilder kommen!
--
MILA: Versprochen ist versprochen. Halt den Sender an den Baum. Siehst du die Zahlen?
ERZÄHLER: Auf der Rinde leuchtet eine Liste. Alle Kämpfe, alle Sieger. Ganz unten steht dein Name, dahinter „Staffel 2“.
DU: Es ist keine Vorhersage. Es ist eine Wiederholung.
MILA: Und was machen wir jetzt mit dem Sender?
# 10
CHENGIZ: Einmal alles für dich. Ist schon bezahlt. Kam gestern rein, die Bestellung.
DU: Ich hab nichts bestellt.
CHENGIZ: Steht aber dein Name drauf. „Lieferung morgen, 03 Uhr. Nicht vergessen, sonst fängt alles von vorn an.“
CHENGIZ: Unterschrieben mit einem J. Und jetzt will ich wissen, wer hier meinen Laden als Briefkasten benutzt!
--
CHENGIZ: Schon gut, ich glaub dir. Ich liefere pünktlich, egal wie oft der Tag noch kommt.
DU: Wer ist J?
CHENGIZ: Junge Frau, halbe Fahrkarte in der Hand, hatte es eilig. Sie hat auf die Uhr geschaut, als wäre die ein Raubtier.
# 11
THORSTEN: Das ist mein Fenster. Mein Kabel. Mein Klappstuhl.
DU: Du bewachst ein Kabel und weißt nicht, wohin es führt?
THORSTEN: Ich krieg fünf Euro die Stunde. Da stellt man keine Fragen.
THORSTEN: Drei Runden. Wenn du gewinnst, hab ich offiziell nichts gesehen.
--
THORSTEN: Weißt du, was komisch ist? Ich kann mich an keinen einzigen Zahltag erinnern.
DU: Wie lange sitzt du schon hier?
THORSTEN: Seit heute früh. Glaube ich. Der Stuhl hat allerdings schon eine Delle.
# 12
MIKE: Weg da! Ich zieh jetzt den Stecker, dann ist Ruhe.
ERZÄHLER: Mike zieht. Der Bildschirm bleibt an. Er zieht noch einmal. Der Stecker hängt an gar nichts.
MIKE: [shake] Was soll das? Wer hat hier an der Wirklichkeit rumgepfuscht?
DU: Mike, ganz ruhig.
MIKE: Ich bin ruhig! Das hier ist mein RUHIGES Gesicht!
--
MIKE: Puh. Danke. Das hat gutgetan.
MIKE: Der Fernseher läuft ohne Strom. Da kam kurz ein Senderlogo. Eine Krone mit neun Zacken.
DU: Dieselbe wie auf Karins Münzen.
MIKE: Die Münzen kommen alle aus dem Casino. Seitengang, hinterm Vorhang.
# 13
EPSTEIN: Der Seitengang ist nur für Gäste mit Einladung. Und Einladungen vergebe ich.
DU: Auf jedem Treffer in dieser Stadt liegt eine Wette. Alle Scheine landen in deinem Koffer.
EPSTEIN: Wer die Aufnahmen hat, gewinnt jede Wette. Und wer jede Wette gewinnt, dem widerspricht keiner.
DU: Ich widerspreche.
--
ERZÄHLER: Der Koffer springt auf. Keine Münzen. Nur Listen mit Namen, sauber getippt, und hinter jedem ein Preis.
DU: Du hast uns alle verkauft. Damit ist jetzt Schluss.
EPSTEIN: Ich war nur ein Zwischenhändler. Ruf doch die Nummer ganz oben an. Mal sehen, wer rangeht.
ERZÄHLER: Karins Crew nimmt ihm den Koffer ab. Im Casino hat er ab heute Hausverbot.
# 14
CHRISTOPH: Moment. Ja. Ja, steht vor mir. Es ist für dich.
ERZÄHLER: Du nimmst den Hörer. Am anderen Ende atmet jemand. Dann spricht deine eigene Stimme.
DU: [glitch] „Gib auf. Bitte. Verlier einfach den nächsten Kampf und geh nach Hause.“
CHRISTOPH: Der Anrufer besteht darauf, dass ich nachhelfe. Tut mir leid, ich hab Bereitschaft.
--
CHRISTOPH: Aufgelegt. Seltsam. Die Nummer gehört zu einem Studio, das es gar nicht mehr gibt.
DU: Das war meine Stimme. Aber sie klang so müde.
CHRISTOPH: Im Hintergrund lief Musik. Vier Töne. Oli hat die neulich gesummt.
# 15
YO OLI: Hallo Halle! Wer von euch kennt diese vier Töne?
ERZÄHLER: Die Halle ist leer. Trotzdem brandet Applaus auf. Er kommt aus den Lautsprechern.
YO OLI: Seit Wochen dasselbe Publikum vom Band. Aber ich geb immer hundert Prozent!
DU: Oli, unter der Bühne ist ein Fach aufgesprungen.
YO OLI: Erst die Zugabe. Dann das Fach. So sind die Regeln!
--
YO OLI: Bravo! Endlich jemand, der auf der Bühne improvisiert.
ERZÄHLER: Im Fach liegt ein Metronom. Es tickt genau so schnell wie der Sender in deiner Tasche.
YO OLI: Das gehört Thomas. Der gibt hier den Takt an. Für wirklich alles.
# 16
KÖNIG THOMAS: Eins, zwei, drei, vier. Du kommst auf der Drei. Du kommst immer auf der Drei.
DU: Du weißt, dass sich alles wiederholt.
KÖNIG THOMAS: Ich halte nur den Takt. Fällt einer raus, fällt er aus dem Bild. Und dann kennt ihn keiner mehr.
KÖNIG THOMAS: Willst du das riskieren? Dann tanz!
--
KÖNIG THOMAS: Du bist gestolpert. Und trotzdem stehst du noch im Bild.
DU: Vielleicht stimmt es gar nicht, was man dir erzählt hat.
KÖNIG THOMAS: Oder jemand hält die Kamera auf dich, damit du nicht verschwindest. Frag Lisbeth nach dem Schlüssel.
# 17
LISBETH: Endlich! Ich sitze hier seit einer Ewigkeit fest. Die Tür geht nur von der falschen Seite auf.
DU: Der Schlüssel an deiner Kette passt vielleicht.
LISBETH: Das ist ein Erbstück! Den kriegt nur, wer mich hier rausholt. Und wer das kann, muss erst mal an mir vorbei.
--
LISBETH: Na gut. Du hast Manieren und einen ordentlichen Haken. Nimm ihn.
LISBETH: Mein Mann hat für die gearbeitet. Kulissen gebaut. Wohnzimmer, Bäder, ganze Straßen.
DU: Kulissen? Welche davon sind echt?
LISBETH: Tja. Klopf mal an die Wand, Liebes.
# 18
ERZÄHLER: Der Schlüssel dreht sich im Spiegel. Dahinter glüht es.
DRACHENLORD: [flash] Wer hat die Tür aufgemacht? Hier kommt keiner durch!
DU: Ich will nur wissen, wer hinter dem Glas sitzt.
DRACHENLORD: Das wollte ich auch mal. Dann haben sie mich davorgesetzt.
DRACHENLORD: [shake] Und jetzt brennt hier gleich die Hütte!
--
ERZÄHLER: Das Glas zerspringt. Dahinter liegt ein Regieraum. Neun leere Plätze, neun Monitore. Auf jedem läuft ein anderer Kampf von dir.
DRACHENLORD: Der Stuhl in der Mitte ist noch warm.
REGIE: [glitch] Ihr seid zu früh. Das kommt erst in der letzten Folge.
DU: Dann schreiben wir die Folge eben um. Wer kommt mit?
# 19
KARIN RITTER: Alles meins! Der Schein ist aus der Asche geflogen, direkt in meine Hand.
DU: Darf ich das Wasserzeichen sehen?
KARIN RITTER: Eine Krone. Neun Zacken. Und auf jeder steht ein Name. Deiner ist auch dabei.
KARIN RITTER: Willst du den Schein? Dann komm und hol ihn dir!
--
KARIN RITTER: Hier. Bringt sowieso nur Unglück.
DU: Neun Zacken, neun Plätze im Regieraum. Neun Leute haben die Sendung gestartet.
KARIN RITTER: Backennecker trägt so eine goldene Marke am Schlüsselbund. Wusstest du das?
# 20
BACKENNECKER: Ja, ich hatte einen dieser Plätze. Ich hab es vergessen. Bis du mich im Schulhof getroffen hast.
DU: Du hast das alles mit aufgebaut?
BACKENNECKER: Ich wollte ein ehrliches Turnier. Neun Freunde, neun Marken. Alle neun zusammen öffnen das Studio.
BACKENNECKER: Meine bekommst du nicht geschenkt. Sonst lernst du ja nichts.
--
BACKENNECKER: Marke eins. Verdient.
BACKENNECKER: Ich weiß wieder, wie es kaputtging. Der Sieger von Staffel eins wollte nicht, dass es aufhört.
DU: Wer hat gewonnen?
BACKENNECKER: Das Gesicht fehlt mir noch. Karin hat ein besseres Gedächtnis.
# 21
KARIN: Marke zwei? Die hab ich einer Freundin gegeben. Zur Sicherheit.
DU: Zur Sicherheit vor wem?
KARIN: Vor dir, Schatz. Du wolltest sie letztes Mal auch haben.
KARIN: [flash] Also beweis mir, dass du heute wegen der anderen hier bist und nicht wegen der Krone.
--
KARIN: Okay. Du hast Michael aufgeholfen, nachdem du ihn umgehauen hast. Das hast du letztes Mal nicht gemacht.
DU: Karin, wer hat Staffel eins gewonnen?
KARIN: Sammel erst die Marken. Dann bist du sauer auf dich selbst und nicht auf mich.
# 22
CHRISTIAN WOLF: Achtundneunzig, neunundneunzig, noch eine Wiederholung!
DU: Wie viele hast du schon gemacht?
CHRISTIAN WOLF: Hundert. Jeden Tag hundert. Und jeden Morgen fang ich bei null an, ohne Muskelkater.
CHRISTIAN WOLF: Unter meiner Hand liegt Marke drei. Wenn ich hochspringe, hast du genau eine Chance!
--
CHRISTIAN WOLF: Stark! Aber verstehst du, was das heißt? Kein Muskelkater. Mein Körper vergisst den Tag.
DU: Aber du erinnerst dich.
CHRISTIAN WOLF: Seit du hier rumläufst, ja. Mach weiter. Ich will endlich mal wieder Fortschritt sehen!
# 23
CREEPY PATRICK: Fang!
ERZÄHLER: Du fängst. Es ist sein Kopf. Der Kopf grinst.
CREEPY PATRICK: Aus der Nähe siehst du auch nur aus wie im Fernsehen.
DU: Du stehst auf Marke vier.
CREEPY PATRICK: Dann nimm sie. Aber mein Körper kämpft weiter, der hört grad nichts.
--
CREEPY PATRICK: Wir waren Maskottchen. Pausenfüller zwischen den Kämpfen. Dann hat jemand vergessen, uns auszuschalten.
DU: Wo ist dein Freund mit dem Netz?
CREEPY PATRICK: Der hat zwei Marken. Und keinen Humor mehr.
# 24
CHRISTOPH: Studio, guten Abend, Sie sind Anrufer Nummer eins. Seit neun Stunden.
DU: Du hast deine Marke in den Münzfernsprecher geworfen?
CHRISTOPH: Ich hatte kein Kleingeld. Dafür steht die Leitung noch. Wenn ich auflege, ist sie weg.
REGIE: [glitch] Christoph, beenden Sie das Gespräch. Und den Gast bitte auch.
--
CHRISTOPH: Marke fünf. Und ich habe mitgehört. Die Regie hat Angst.
DU: Wovor?
CHRISTOPH: Vor deinem Namen. Sie sagt nie, wie du heißt. Sie sagt immer nur „ich“.
# 25
HARALDO: Hier. Ein Meter breit, zwei Meter hoch. Der einzige Winkel ohne Kamera.
DU: Und genau da stehst du mit Marke sechs.
HARALDO: Wenn wir hier kämpfen, sieht es keiner. Dann steht es in keiner Aufzeichnung. Verstehst du?
DU: Der erste Kampf, der wirklich nur uns gehört.
--
HARALDO: Das war der schönste Kampf meines Lebens. Und niemand wird je davon erfahren.
HARALDO: Ich hab das Foto vom Sieger der ersten Staffel. Es ist unscharf. Aber die Haltung kenne ich.
ERZÄHLER: Auf dem Bild steht jemand mit dem linken Fuß vorn.
# 26
CREEPY SPONGEBOB: Ich bin bereit. Ich bin bereit. Ich bin bereit.
DU: Er hängt in einer Schleife.
CREEPY SPONGEBOB: Zwei Marken im Netz. Zwei Augen im Dunkeln. Du bist auch bereit. Du warst es letztes Mal schon.
CREEPY SPONGEBOB: [dark] Komm. Hier unten ist noch Platz.
--
ERZÄHLER: Das Netz reißt. Marke sieben und acht rollen über die Fliesen. Der Schwamm blinzelt, als wäre er gerade aufgewacht.
CREEPY SPONGEBOB: Oh. Entschuldige. Hab ich die ganze Zeit geredet?
DU: Alles gut. Geh nach Hause.
# 27
KÖNIG THOMAS: Acht Marken in der Tasche. Du klapperst beim Gehen. Schöner Rhythmus.
DU: Du hast die neunte.
KÖNIG THOMAS: Ich hatte auch die Krone. Einen Tag lang. Dann hat sie jemand aufgesetzt, dem sie besser passte.
KÖNIG THOMAS: Die Krone gehört dem, der entscheidet, wann die Musik verstummt. Zeig mir, dass du das kannst.
--
KÖNIG THOMAS: Hörst du das? Nichts. Zum ersten Mal seit Jahren ist es still.
ERZÄHLER: Er legt die neunte Marke auf den Tisch. Sie dreht sich, fällt um und zeigt ein Gesicht. Es ist deins.
DU: [flash] Ich war das. Ich hab Staffel eins gewonnen.
KÖNIG THOMAS: Ja. Und danach hast du unterschrieben. Was machst du jetzt mit neun Marken?
# 28
ROBIN: Klopf mal an die Wand.
ERZÄHLER: Du klopfst. Es klingt hohl. Das Wohnzimmer ist aus Sperrholz. Hinter dem Vorhang hängen Scheinwerfer.
ROBIN: Hier hat alles angefangen, und alles davon war Kulisse. Jetzt schau auf den Schirm.
DU: Das ist mein erster Kampf gegen Deno. Aber da verliere ich. Ich hab doch gewonnen!
ROBIN: Eine von beiden Aufnahmen ist gefälscht. Und ich muss wissen, ob du echt bist.
--
ROBIN: Du bist echt. Der andere da hat keinen Schweiß auf der Stirn.
DU: Also schneidet die Regie meine Kämpfe um.
ROBIN: Damit du aufgibst. Es gibt noch ein Original. MontanaBlack hat das Band und ist damit auf dem Weg nach Mainz.
# 29
MONTANABLACK: Bruder, steig ein oder geh weg! Ich hab hier ein Band im Kofferraum, da wollen Leute dran.
DU: Ich bin einer von denen.
MONTANABLACK: Das sagen sie alle. Und dann sind sie auf einmal von der Krone.
MONTANABLACK: Weißt du was? Wer mich zu Fuß einholt, hat sich das Band verdient.
--
MONTANABLACK: Respekt. Echt. Ich hab den Wagen auf hundertachtzig gehabt und du stehst einfach da.
MONTANABLACK: Schlechte Nachricht. Das Band ist weg. Lag im Kofferraum, jetzt liegt da eine Wasserflasche.
DU: Jason.
# 30
JASON: Wo ist das Band? Wo ist das Band? Das frag ich DICH!
ERZÄHLER: Ein Zug donnert vorbei. Als du wieder hinsiehst, ist der Bahnsteig leer. Dann steht Jason hinter dir.
JASON: Jede Nacht um 03:17 kommt ein Zug, der auf keinem Plan steht. Ich hab ihn einmal verpasst.
JASON: [shake] Diesmal nicht!
--
JASON: Das Band war eine Fahrkarte. Eine halbe. Hier, nimm.
DU: Für den Zug um 03:17?
JASON: Eine Frau hat die andere Hälfte. Sie ist einfach aus der Sendung ausgestiegen. Zu Gleis null. Keiner sonst hat das geschafft.
DU: Dann gibt es einen Weg hinaus.
# 31
THORSTEN: Spätschicht. Selber Stuhl, selber Schrank. Nur der Gang dahinter ist neu.
DU: Der war schon immer da, Thorsten. Du sitzt davor.
THORSTEN: Ach, DESHALB die fünf Euro.
THORSTEN: Trotzdem. Dienst ist Dienst. Einmal noch, der Form halber.
--
THORSTEN: So. Ich kündige. Fühlt sich gut an, hätte ich früher machen sollen.
ERZÄHLER: Der Gang führt unter der ersten Arena hindurch. An den Wänden hängen Drehbücher. Alle Seiten sind in deiner Handschrift.
# 32
LISBETH: Ich hab beim Aufräumen den Vertrag gefunden. Setz dich lieber hin.
LISBETH: „Wer den Titel gewinnt, wiederholt jeden Kampf für die Kameras. Bis jemand anders gewinnt.“ Und da ist deine Unterschrift.
DU: Warum sollte ich so was unterschreiben?
LISBETH: Weil du nicht aufhören wolltest, Liebes. Der letzte Abend war so schön. Und jetzt will ich sehen, ob du es ernst meinst!
--
LISBETH: Es gibt eine Klausel, ganz klein, unter dem Kaffeefleck.
LISBETH: „Der Vertrag endet mit einem Kampf, dessen Ausgang niemand kennt.“ Nicht mal die Regie.
DU: Dann brauchen wir einen Kampf ohne Drehbuch.
# 33
DIE GIERIGE: Finger weg! Der Hunderter lag auf dem Boden, also gehört er mir.
DU: Du darfst ihn behalten. Ich brauche nur die Nummer auf der Rückseite.
DIE GIERIGE: Eine Nummer? Umsonst? Nichts ist umsonst!
--
DIE GIERIGE: Na schön, schreib sie ab. Aber den Schein behalte ich.
ERZÄHLER: Die Vorwahl gehört zu Sprendlingen. Die Hausnummer auch. Es ist deine eigene Adresse.
DU: Die Regie sitzt nicht irgendwo. Sie sitzt da, wo ich gesessen hätte.
# 34
YO OLI: Mikro an den Lautsprecher. Das pfeift gleich fies. Bereit?
REGIE: [glitch] Oli. Leg das weg. Bitte.
YO OLI: Hast du gehört? Die Regie hat Bitte gesagt! Das ist deine Stimme, nur mit Hall drauf!
REGIE: [glitch] Dann muss ich das eben selbst regeln. Oli, letzter Auftritt. Kämpf.
YO OLI: Ich kann nichts machen, meine Arme gehorchen dem Takt!
--
YO OLI: Danke fürs Umhauen. Der Takt ist raus aus mir.
DU: Regie, hörst du mich? Ich weiß, wer du bist.
REGIE: Dann weißt du auch, dass ich es gut gemeint habe. Solange die Sendung läuft, geht keiner von ihnen weg.
# 35
TRUMP: Tolles Turnier. Das beste. Alle sagen das. Und deshalb kaufe ich es.
DU: Es steht nicht zum Verkauf.
TRUMP: Alles steht zum Verkauf. Nimm den Koffer, lass die Sendung laufen. Du bleibst für immer die Nummer eins. Riesig!
DU: Für immer ist genau das Problem.
--
TRUMP: Okay. Kein Deal. Traurig. Sehr traurig.
ERZÄHLER: Im Koffer liegen nur Kopien der Krone. Aus Plastik. Sie quietschen, wenn man sie drückt.
DU: Damit wollte er mich also kaufen.
# 36
JESUS: Du siehst müde aus. Setz dich. Ich hab noch einen Schluck übrig.
DU: Ich hab das alles angefangen. Alle sitzen wegen mir hier fest.
JESUS: Ja. Und du bist der Einzige, der zurückgekommen ist, um die Tür aufzumachen.
JESUS: Steh auf. Ein letztes Mal gegen einen Freund. Danach gehst du leichter.
--
JESUS: Siehst du? Man kann hinfallen und trotzdem ankommen.
ERZÄHLER: Er hebt den Kelch. Im letzten Licht öffnet sich die Tür zum Sendesaal.
REGIE: [dark] Bleib draußen. Wenn du reinkommst, musst du dich entscheiden. Das konnte ich damals auch nicht.
DU: Was sage ich der Crew?
# 37
KARIN RITTER: Geldregen! Das ist alles nur Papier. Die Wetten, die Quoten, der ganze Zirkus!
DU: Hinter dir leuchtet ein roter Knopf.
KARIN RITTER: Den bewache ich. Hat mir keiner gesagt, ich weiß es einfach. So wie man seinen Text weiß.
{4:crew}KARIN RITTER: Deine Crew hat mir erzählt, was du gemacht hast. Dass du es zugibst, rechne ich dir an. Kämpfen müssen wir trotzdem.
{4:quote}KARIN RITTER: Du guckst so, als würdest du was verschweigen. Das hab ich im Gefühl.
--
KARIN RITTER: Drück ihn. Na los.
ERZÄHLER: Du drückst. Nichts passiert. Auf der Anzeige steht: „Bitte warten. Lieferung um drei.“
# 38
CHENGIZ: Drei Uhr. Auf die Sekunde. Ich hab doch gesagt, ich liefere pünktlich.
DU: Die Bestellung aus dem zweiten Akt!
CHENGIZ: Paket von J. Es tickt. Und das Drehbuch sagt, ich darf es dir nicht geben.
CHENGIZ: Weißt du, was ich auf das Drehbuch gebe? Scharfe Soße. Los, damit es echt aussieht!
--
ERZÄHLER: Im Paket liegt eine Studiouhr. Sie zeigt 03:16 und läuft vorwärts. Alle anderen Uhren in der Stadt stehen still.
JUNA: „Wenn du das liest, hab ich den Ausgang gefunden. Du hast sechzig Sekunden zwischen 03:16 und 03:17. Nutz sie. Deine Juna.“
DU: Juna. Meine Schwester. Wie konnte ich sie vergessen?
# 39
ANNE FRANK: Du bist spät. Komm rein, hier hört uns niemand.
DU: Du hast mitgeschrieben. Die ganze Zeit.
ANNE FRANK: Was man aufschreibt, können sie nicht zurückspulen. Deshalb weiß ich noch jeden Tag.
ANNE FRANK: Die Regie will diese Seiten. Zeig mir, dass sie bei dir sicher sind.
--
ANNE FRANK: Hier. Eine Seite fehlt, die hat die Regie herausgerissen. Aber der Stift hat durchgedrückt.
ERZÄHLER: Du schraffierst mit Bleistift darüber. Eine Uhrzeit erscheint: 03:17. Und ein Satz: „Sie hat Angst, allein zu sein.“
ANNE FRANK: Vergiss das nicht, wenn du vor ihr stehst.
# 40
CAPITAL BRA: Bra, ich steh in der Booth und auf einmal rapp ich Sachen, die hab ich nie geschrieben!
REGIE: [glitch] „Meine Damen und Herren, das große Finale.“
CAPITAL BRA: „Meine Damen und Herren, das große …“ Siehst du? SIEHST du? Das kommt einfach raus!
DU: Dann müssen wir dich aus dem Takt bringen.
--
CAPITAL BRA: Alles klar, mein Kopf ist wieder meiner. Danke, Bra.
CAPITAL BRA: Die Regie probt schon das Finale. Aber beim Ergebnis stockt sie jedes Mal. Da steht nichts!
# 41
AYLA: Die Melodie der Sendung ist traurig, wenn man sie langsam singt. Hast du das gemerkt?
DU: Sing sie noch mal. Bitte.
AYLA: Nur, wenn du mich fair besiegst! Laura hat gesagt, ich soll mich nicht immer schonen lassen.
--
ERZÄHLER: Ayla singt. Laura stimmt ein. Dann Oli, dann die ganze Crew. Irgendwo springt eine Tür auf.
AYLA: Das war gar keine Erkennungsmelodie. Das war ein Schlaflied!
DU: Juna hat es mir früher vorgesungen.
# 42
SSIO: Du willst ans Studiomikrofon? Da hängt meine Kette dran. Echtgold. Fast.
DU: In deinem Anhänger ist was eingraviert.
SSIO: Durchwahl der Regie. Hab ich letztes Jahr als Glücksbringer bekommen. Von dir, du Vogel!
SSIO: Erinnerst dich nicht? Dann helf ich deinem Gedächtnis mal auf die Sprünge.
--
SSIO: Jetzt weißt du es wieder, oder? Der letzte Abend. Alle da. Du auf dem Tisch, Krone auf, und du sagst: „Noch mal!“
DU: Und keiner konnte mehr Nein sagen.
SSIO: War auch ein geiler Abend. Aber man muss auch mal nach Hause, Digga.
# 43
ERZÄHLER: Die Studiouhr bleibt stehen. 03:16 und neunundfünfzig Sekunden. Der Ausgang ist mit einem Schloss verriegelt, das keine Öffnung hat.
DRACHENLORD: Geh zur Seite. Ich schmelz das weg.
REGIE: [glitch] Drachenlord. Zurück auf Position.
DRACHENLORD: [shake] Nein … ich will nicht … geh mir aus dem Weg oder halt mich auf!
--
DRACHENLORD: Hab ich’s geschafft?
ERZÄHLER: Das Schloss tropft auf den Boden. Es gibt keinen Weg zurück mehr. Nur noch nach vorn.
DRACHENLORD: Diesmal hab ich die Tür aufgemacht. Schreib das auf.
# 44
MILA: Schau mal auf den Bildschirm! Da steht nichts! Kein Sieger, keine Quote, gar nichts!
DU: Die Regie weiß nicht weiter.
MILA: Alle neun Marken auf dich. Und wenn du verlierst, ist es auch egal, dann war es wenigstens neu.
MILA: Aber vorher will ich noch eine Revanche. Eine echte!
--
{1:crew}MILA: Weißt du noch, der Baum? Du hast uns allen den Sender gezeigt. Seitdem glaub ich dir alles.
{1:quote}MILA: Weißt du noch, der Baum? Du hast den Sender eingesteckt und nichts gesagt. Ich hab es trotzdem allen erzählt.
MILA: Deno wartet in Mainz. Er hat die letzte Kamera. Los, die Uhr läuft wieder!
# 45
ERZÄHLER: Mainz, 03:17 Uhr. Über dem Eingang flackern die goldenen Bögen. Die ganze Crew steht auf der Terrasse.
DENO: Letztes Jahr bin ich hier gegen dich angetreten. Ich hab dich gewinnen lassen. Es stand im Drehbuch.
DU: Und danach fing alles von vorn an.
DENO: Diesmal hab ich kein Drehbuch dabei. Ich weiß nicht, wie es ausgeht. Und ich hab richtig Bock!
REGIE: [glitch] Ich auch nicht. Ich hab Angst.
DENO: [flash] Kamera läuft. Zum ersten Mal wirklich live.
--
ERZÄHLER: 03:18 Uhr. Es ist eine Minute, die es noch nie gegeben hat.
DENO: Haha! Das hab ich nicht kommen sehen. KEINER hat das kommen sehen!
REGIE: Ihr habt es geschafft. Der Stuhl ist leer. Ich bin nur das, was du damals zurückgelassen hast.
DU: Du wolltest, dass keiner geht.
REGIE: Ja. Aber es ist dein Abend. Der rote Knopf gehört dir.
`;

export type Option={id:'crew'|'quote'|'off'|'crown'|'live';label:string;hint:string;reply:string};
// Decisions after each act finale. "crew" keeps friends in the loop, "quote" plays alone.
export const CHOICES:Record<number,{act:number;question:string;options:Option[]}>={
 8:{act:1,question:'Was machst du mit dem Sender?',options:[
  {id:'crew',label:'Der ganzen Crew zeigen',hint:'Alle sollen es wissen.',reply:'MILA: Gut. Geheimnisse sind schwer zu tragen, vor allem für Mäuse.\nERZÄHLER: Noch in derselben Nacht wissen es alle. Keiner schläft. Aber keiner ist allein damit.'},
  {id:'quote',label:'Einstecken und schweigen',hint:'Erst mal selbst nachsehen.',reply:'MILA: Okay. Aber dein Gesicht verrät dich.\nERZÄHLER: Der Sender verschwindet in deiner Tasche. Er wird warm, als wäre er zufrieden.'}]},
 17:{act:2,question:'Wer kommt mit in den Regieraum?',options:[
  {id:'crew',label:'Alle, die wollen',hint:'Gemeinsam suchen dauert länger.',reply:'DRACHENLORD: Alle? Auch ich?\nDU: Auch du.\nERZÄHLER: Er sagt nichts. Aber er löscht seine Flügel und geht als Erster los.'},
  {id:'quote',label:'Ich gehe allein',hint:'Schneller. Und einsamer.',reply:'DRACHENLORD: Klar. Wie letztes Mal.\nDU: Was heißt hier letztes Mal?\nERZÄHLER: Er antwortet nicht mehr. Du gehst allein durch die Scherben.'}]},
 26:{act:3,question:'Neun Marken liegen vor dir. Was nun?',options:[
  {id:'crew',label:'Marken zurückgeben',hint:'Jeder entscheidet selbst mit.',reply:'KÖNIG THOMAS: Du gibst sie zurück? Einfach so?\nDU: Es waren nie meine. Kommt mit, wenn ihr wollt.\nERZÄHLER: Alle neun kommen mit.'},
  {id:'quote',label:'Marken behalten',hint:'Wer sie hat, hat das Sagen.',reply:'KÖNIG THOMAS: Sie stehen dir gut. Zu gut.\nERZÄHLER: Die Marken sind schwer. Für einen Moment fühlt sich dein Kopf an, als säße da schon die Krone.'}]},
 35:{act:4,question:'Was sagst du der Crew über Staffel eins?',options:[
  {id:'crew',label:'Die ganze Wahrheit',hint:'Du hast unterschrieben.',reply:'KARIN: Wissen wir längst, Schatz. Wir wollten es nur von dir hören.\nLAURA: Und jetzt komm. Wir haben eine Sendung abzusetzen.'},
  {id:'quote',label:'Dass die Regie schuld ist',hint:'Es stimmt ja auch. Irgendwie.',reply:'KARIN: Aha. Die Regie also.\nERZÄHLER: Sie schaut dich eine Sekunde zu lang an. Dann geht sie weiter.'}]},
 44:{act:5,question:'Der rote Knopf gehört dir.',options:[
  {id:'off',label:'Sender abschalten',hint:'Ende. Alle gehen nach Hause.',reply:''},
  {id:'crown',label:'Die Krone aufsetzen',hint:'Noch einmal. Nur noch einmal.',reply:''},
  {id:'live',label:'Live weitersenden, ohne Drehbuch',hint:'Nur mit einer Crew, die dir vertraut.',reply:''}]}
};
export const ENDINGS:Record<'off'|'crown'|'live',{title:string;line:string;script:string}>={
 off:{title:'Sendeschluss',line:'Du hast abgeschaltet. Die Stadt gehört wieder sich selbst.',script:`
ERZÄHLER: Du drückst. Kein Knall, kein Blitz. Nur ein leises Klicken, dann ist das Summen weg, das du nie bemerkt hast.
REGIE: [dark] Danke. Ich bin so müde.
DENO: Und jetzt? Was macht man, wenn keiner zuschaut?
LAURA: Pommes. Man macht Pommes.
ERZÄHLER: Deno lässt die Kamera auf dem Tisch liegen. Als ihr über den Rhein schaut, wird es hell. Es ist morgen. Endlich morgen.`},
 crown:{title:'Neue Regie',line:'Du trägst die Krone. Und gleich ist es wieder 03:17 Uhr.',script:`
ERZÄHLER: Die Krone ist kalt und passt genau. Neun Monitore gehen an.
DENO: Warte. Was machst du da?
DU: Nur noch einmal. Der Abend war doch so schön.
REGIE: [glitch] Und bitte. Kamera eins auf die Tür.
DU: [glitch] Gleich fällt der erste Schlag.
ERZÄHLER: Die Uhr springt von 03:17 auf 03:17. Im Wohnzimmer sagt Deno: „Da bist du ja!“`},
 live:{title:'Wirklich live',line:'Kein Drehbuch, keine Quote, nur ihr. Das wahre Ende.',script:`
DU: Wir schalten nicht ab. Wir werfen nur das Drehbuch weg.
KARIN: Und wer sagt dann, wie es ausgeht?
DU: Keiner. Darum geht es doch.
ERZÄHLER: Neun Leute legen neun Marken auf den Knopf. Er wird grün. Auf allen Bildschirmen der Stadt steht nur ein Wort: LIVE.
REGIE: Darf ich … zuschauen?
DU: Setz dich zu uns. Dafür war der Stuhl immer gedacht.
JUNA: Rutscht mal. Ich hab Pommes mitgebracht. Und ich will auch mitkämpfen!
DENO: [flash] Zwölftausend Zuschauer! Und keiner weiß, was gleich passiert. ICH LIEBE ES!`}
};
export const EVIDENCE:{after:number;title:string;text:string;icon:string}[]=[
 {after:1,title:'Das zweite Handy',text:'Ein Stream mit deinem Sieg. Elf Minuten zu früh.',icon:'phone'},
 {after:3,title:'Wettschein',text:'Lag schon morgens unter Florians Bierdeckel.',icon:'ticket'},
 {after:7,title:'Patientenakte',text:'Ein Termin vom letzten Jahr. Mit deiner Unterschrift.',icon:'file'},
 {after:8,title:'Haraldos Sender',text:'Blinkt im Takt deines Herzschlags.',icon:'signal'},
 {after:10,title:'Bestellung von J',text:'„Sonst fängt alles von vorn an.“',icon:'receipt'},
 {after:13,title:'Die Preisliste',text:'Alle Namen der Crew. Hinter jedem ein Betrag.',icon:'case'},
 {after:14,title:'Der Anruf',text:'Deine eigene Stimme bittet dich aufzugeben.',icon:'call'},
 {after:18,title:'Neun Stühle',text:'Der in der Mitte war noch warm.',icon:'chair'},
 {after:25,title:'Unscharfes Foto',text:'Sieger der ersten Staffel. Linker Fuß vorn.',icon:'photo'},
 {after:27,title:'Die neunte Marke',text:'Sie trägt dein Gesicht.',icon:'coin'},
 {after:30,title:'Halbe Fahrkarte',text:'Für einen Zug, der auf keinem Plan steht.',icon:'train'},
 {after:32,title:'Der Vertrag',text:'Endet mit einem Kampf, dessen Ausgang niemand kennt.',icon:'contract'},
 {after:33,title:'Nummer der Regie',text:'Vorwahl Sprendlingen. Deine Adresse.',icon:'number'},
 {after:38,title:'Junas Studiouhr',text:'Sechzig Sekunden zwischen 03:16 und 03:17.',icon:'clock'},
 {after:39,title:'Durchgedrückte Seite',text:'„Sie hat Angst, allein zu sein.“',icon:'page'}
];
// One scene per stop of the Online World journey, plus the epilogue.
export const WORLD_SCRIPT=`
# 0
ERZÄHLER: Sprendlingen, Bahnhof. 03:17 Uhr. Die Uhr springt eine Minute weiter und steht wieder auf 03:17.
DU: Juna? Du wolltest doch hier warten!
ERZÄHLER: Ein Zug ohne Licht rauscht durch. Auf der Bank bleibt eine halbe Fahrkarte liegen. Sie ist noch warm.
JUNA: [glitch] „Such mich nicht am Bahnhof. Hier spult alles zurück. Geh zum Netto. Und trau der Uhr nicht.“
DU: Das ist ihre Handschrift. Also los.
# 1
DENO: Autsch. Okay, okay! Deine Schwester war hier. Hat einen Kassenzettel mitgenommen und Kreide gekauft.
DU: Kreide? Mitten in der Nacht?
DENO: Sie hat gesagt, sie muss etwas anzeichnen, das keiner wegwischen kann.
ERZÄHLER: Im Gegenlicht zeigt der Zettel die Umrisse einer Glocke. In der Elisabethenstraße schlägt es ein zweites Mal.
AYLA: [dark] Die Glocke läutet nur für Leute, die sich erinnern. Komm, wenn du dich traust!
# 2
AYLA: Du hast sie auch gehört, oder? Die zweite Glocke. Alle anderen sagen, ich spinne.
DU: Was hat Juna dir gesagt?
AYLA: Dass sie Hunger hat. Und dass ein Koch die ehrlichste Uhr der Stadt ist.
ERZÄHLER: Am Schultor steckt ein Abholschein. Zwei Döner, einer ohne Zwiebeln.
DU: Ohne Zwiebeln. Das ist sie.
# 3
CHENGIZ: Du schlägst zu wie jemand mit leerem Magen. Hier, Bon von deiner Schwester.
CHENGIZ: Leg ihn auf den Grill. Na los, der beißt nicht.
ERZÄHLER: Zwischen den Zeilen wird braune Schrift sichtbar. Eine Adresse. In der Villa blinkt ein Licht, dreimal.
DU: Dreimal kurz. Unser Zeichen für „Komm leise“.
CHENGIZ: Leise? Bei der Bettina? Viel Glück.
# 4
BETTINA: Deine Schwester hat mir verboten, dir das zu geben. Aber du hast ja so nett zugeschlagen.
ERZÄHLER: Eine Skizze: Spielplatz, Gärten, ein Pfeil bis zur IGS. Am Rand steht: „Sie filmen die Hauptstraßen.“
DU: Wer filmt?
BETTINA: Die Leute mit der Krone. Nimm die Lettengasse. Und zieh dir was Warmes an.
# 5
TRUMP: Toller Kampf. Meiner war besser. Aber gut, hier ist der Hofplan.
DU: Juna hat einen Baum eingekreist. Den kenne ich!
ERZÄHLER: Genlisstraße, der große Baum im Hof. Als Kinder habt ihr dort eure Nachrichten versteckt.
DU: Sie versteckt sich nicht vor mir. Sie legt eine Spur, die nur ich lesen kann.
# 6
KARIN: Na, wieder zu Hause? Der Baum hat dich vermisst.
ERZÄHLER: Unter der Rinde steckt eine Eintrittskarte. Wißberghalle, Reihe 3, Sitz 17.
KARIN: Sie saß die halbe Nacht hier. Hat mir eine Geschichte erzählt von einer Stadt, die jede Nacht zurückgespult wird.
DU: Hast du ihr geglaubt?
KARIN: Ich hab mitgezählt. Das war die vierte Nacht in Folge, in der sie es mir zum ersten Mal erzählt hat.
# 7
THORSTEN: Reihe 3, Sitz 17. Hab ich freigehalten. Fünf Euro die Stunde.
ERZÄHLER: Unter dem Sitz klebt ein Zündmodul. Es stammt aus einem Triebwagen.
DU: Sie will, dass ich einen Zug starte.
THORSTEN: Der Zug um 03:17? Der hat keinen Fahrer. Florian hat in der Werkstatt noch Ersatzteile. Und schlechte Laune.
# 8
FLORIAN: Du hast meinen Showroom umgeräumt. Mit meinem Gesicht.
DU: Ich brauche eine Zündkerze. Für einen Zug.
FLORIAN: Endlich mal ein vernünftiger Kunde! Nimm die. Die läuft seit vierzig Jahren.
ERZÄHLER: Auf Gleis 1 erwacht der Triebwagen. Im letzten Fenster steht Juna. Sie legt die Hand an die Scheibe.
JUNA: [flash] „Steig ein! Die Türen gehen nur eine Minute auf!“
# 9
ERZÄHLER: Mainz. Alle Sitze sind leer. An der beschlagenen Scheibe steht „Gleis 0“, frisch gemalt.
JASON: Ich hab dir gesagt, der Zug hält nicht. Er spult nur zurück.
DU: Warum hast du mich aufgehalten?
JASON: Weil ich beim letzten Mal ausgestiegen bin und keiner mehr wusste, wer ich bin. Pass auf dich auf.
ERZÄHLER: Hinter der Sperre hebt eine Wache eine Messingkarte ins Licht.
# 10
ERZÄHLER: Die Messingkarte wird warm. Sie zeigt nicht nach vorn, sie zeigt nach oben. Zur Alicenstraße.
REGIE: [glitch] Abweichung auf Gleis null. Bitte alle zurück auf Anfang.
DU: Wer spricht da?
REGIE: [glitch] Niemand. Geh nach Hause. Dort hast du es warm und alles bleibt, wie es ist.
DU: Ohne Juna bleibt gar nichts, wie es ist.
# 11
ERZÄHLER: Die Linie 03:17 fährt an Häusern vorbei, deren Bewohner mitten im Schritt stehen. Wie ein angehaltener Film.
ROBIN: Du hast mir die Uhr aus der Hand geschlagen. Schau, sie läuft! Vier Sekunden lang ist sie gelaufen!
ROBIN: Juna war hier. Sie will die Regie zwingen, einen Fehler zu machen.
ERZÄHLER: Am Fastnachtsbrunnen bewegt sich etwas. Eine bronzene Hand winkt.
# 12
LAURA: Die Maske hat mir Sachen gezeigt, die ich vergessen sollte. Setz sie auf, aber nicht zu lang.
ERZÄHLER: Durch die Augen der Maske siehst du eine leuchtende Kreidespur. Sie führt zum dreizehnten Tor.
DU: Darum die Kreide. Die sieht nur, wer die Maske trägt.
ERZÄHLER: Hinter dem Tor klopft jemand. Zweimal lang, einmal kurz. Euer alter Code.
# 13
BACKENNECKER: Letzte Lektion. Manche Türen gehen erst auf, wenn man aufhört, dagegen zu treten.
ERZÄHLER: Das Tor schwingt auf. Kein Raum dahinter, nur ein Handy. Livestream. Goldene Bögen, eine Frau am Fenster.
JUNA: „Wenn du das siehst, bin ich fast durch. Bestellung 317. Beeil dich, die Pommes werden kalt.“
DENO: [glitch] Oh, hallo Zuschauer! Ratet mal, wer gleich zur Tür reinkommt!
# 14
JUNA: Du hast ganz schön lange gebraucht.
DU: Vierzehn Kämpfe, ein Geisterzug und eine Zündkerze. Du hättest auch anrufen können!
JUNA: Hab ich. Jede Nacht. Du hast jedes Mal vergessen, dass du eine Schwester hast.
JUNA: Aber diesmal hast du die Spur bis zum Ende gelesen. Schau auf die Uhr.
ERZÄHLER: 03:18. Dann 03:19. Draußen fährt die erste Straßenbahn. Die Leute gehen weiter, als wäre nichts gewesen.
JUNA: Die mit der Krone senden noch. Aber das ist eine andere Geschichte. Iss erst mal.
DU: Ohne Zwiebeln?
JUNA: Ohne Zwiebeln.
`;
// Spoken over the fight: opening, when nearly beaten, when the player is nearly beaten.
export const BARKS:Record<number,[string,string,string]>={
 0:['Lächeln, du bist live!','Schneid das raus!','Clip das! CLIP DAS!'],
 1:['Zugriff verweigert.','Moment, ich brauch ein Update …','Deine Deckung hat eine Lücke.'],
 2:['Wer zahlt die Gläser?','Ich seh drei von dir!','Prost Mahlzeit!'],
 3:['Erste Stunde: Haltung.','Gut. Jetzt noch mal mit Gefühl!','Hausaufgabe: aufstehen.'],
 4:['Vorsicht, frisch lackiert!','Mein Nagel! MEIN NAGEL!','Oh, hast du geweint?'],
 5:['Michael, halt mal meine Tasche!','Michael! MICHAEL!','Komm, ich hab auf dich gesetzt!'],
 6:['Der Nächste, bitte!','Ich brauch selbst ein Attest …','Das kann jetzt kurz wehtun.'],
 7:['Ich beobachte nur.','Meine Brille!','Ich hab dich im Fokus.'],
 8:['Fang mich doch!','Hey, nicht auf die Kleinen!','Klein, aber oho!'],
 9:['Mit alles?','Achtung, heiß und fettig!','Mit extra scharf!'],
 10:['Das ist mein Stuhl!','Ich hab gleich Feierabend!','Bleib liegen, ist bequemer.'],
 11:['Ich bin ganz ruhig!','JETZT bin ich nicht mehr ruhig!','Tief durchatmen, Kollege!'],
 12:['Die Wetten sind geschlossen.','Das war so nicht vereinbart.','Alles hat seinen Preis.'],
 13:['Ich hab dich in der Leitung.','Bleiben Sie bitte dran!','Ich verbinde dich mit dem Boden.'],
 14:['Seid ihr gut drauf?','Zugabe? Bitte keine Zugabe!','Und jetzt alle!'],
 15:['Eins, zwei, drei, vier!','Du bringst mich aus dem Takt!','Und Schlussakkord!'],
 16:['Zieh dir die Schuhe aus!','Denk an mein Erbe!','Iss erst mal was, Liebes.'],
 17:['Hier kommt keiner durch!','Mir geht das Feuer aus!','Etzadla!'],
 18:['Alles meins!','Mein schönes Geld!','Pfand gibt’s auch!'],
 19:['Aufwärmen beendet!','Eine geht noch!','Kein Schmerz, kein Fortschritt!'],
 20:['Das wird riesig!','Ich verlange eine Neuzählung!','Niemand gewinnt so wie ich!'],
 21:['Friede sei mit dir. Gleich.','Ich steh wieder auf. Kennst du ja.','Ich vergebe dir.'],
 22:['Vollgas, Bruder!','Digga, was war DAS?','Ab in die Box!'],
 23:['Ich bin bereit.','Ich bin … nicht bereit.','Spielst du noch mit mir?'],
 24:['Fang!','Wo ist mein Kopf?','Hihi. Hihihi.'],
 25:['Hast du Kleingeld?','Nicht die Einkaufstasche!','Das macht dann hundert Euro!'],
 26:['WO IST MEIN ZUG?','Nächster Halt: aua!','Endstation, alles aussteigen!'],
 27:['Bra, bist du bereit?','Beat ist kaputt, Bra!','Nummer eins, Bra!'],
 28:['Lauter geht’s auch.','Meine Kette, Digga!','Setz dich mal hin.'],
 29:['Ich habe keine Angst vor dir.','Ich gebe die Hoffnung nicht auf.','Das schreibe ich auf.'],
 30:['Erste Strophe!','Au, meine Stimme!','Das war mein hohes C!']
};
