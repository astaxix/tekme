# TekMe 3D – Arbeitsplan für Claude Code und Codex

Ziel: TekMe zu einem eigenständigen, glaubwürdigen 3D-Kampfspiel entwickeln. Die Referenz ist die moderne, cineastische Präsentation eines hochwertigen Kampfspiels wie Tekken 8; keine übernommenen Figuren, Logos, Musik, Modelle oder Animationen. Das aktuelle 2D-Spiel bleibt auf main unverändert.

## Rollen und Zusammenarbeit
- Claude Code: kreative/visuelle Leitung, Charakterdesign, PBR-Materialien, Licht, Kameras, Arena-Design, Animationen, HUD und Menüs. Entwürfe mit Screenshots und Asset-/Lizenznachweisen überprüfen.
- Codex: Render-Integration, Spielzustand, Eingaben, Performance, Konsistenz zwischen Rendering und Trefferlogik, Multiplayer, Tests und Build. Neue Spielmechanik nicht mit visuellen Änderungen vermischen.
- Ein gemeinsamer Aufgabenstand in diesem Dokument. Verschiedene Dateien/Worktrees für parallele Änderungen, niemals gleichzeitig dieselbe Datei bearbeiten. Vor jeder Übergabe git status und relevante Tests prüfen, Commits klein halten. Keine Produktionsbereitstellung oder main-Merges ohne Freigabe.
- Offizielles OpenAI-Plugin in Claude Code: /codex:review für unabhängige Codeprüfung; /codex:rescue für abgegrenzte technische Aufgaben. Kein unüberwachter Review-Loop.

## Stufe 1 – spielbarer vertical slice
1. Ein experimenteller 3D-Modus als separate Route (z. B. /lab/3d), ohne die bestehende Spielfläche zu ersetzen.
2. Zwei eigenständige, proportionierte Fighter, zunächst mit rechtmäßig nutzbaren rigged GLB-Modellen, Skeletal-Animationen für Idle, Bewegung, Schlag, Kick, Block, Trefferreaktion und Knockout. Platzhalter sichtbar als Prototyp kennzeichnen; keine ungeklärten Assets oder nachgebildeten Markenfiguren verwenden.
3. Eine fotorealistisch wirkende Arena mit physikalisch plausiblen Materialien, Licht, Schatten, Tiefenstaffelung, atmosphärischen Effekten und kontrollierter Kamera. Eigene TekMe-Identität beibehalten.
4. Adaption des bestehenden simulierten Spielzustands aus src/lib/engine.ts an eine isolierte WebGL-Ansicht (Three.js als Ausgangspunkt). Animationen folgen dem autoritativen Zustand, nicht umgekehrt. Bestehende Eingaben, Schadenswerte, Trefferfenster und Rundenregeln behalten. Tests automatisieren.
5. Mobile Querformat-Steuerung aus dem bestehenden Spiel weiterverwenden. Ziel: gleichmäßige Render-Framerate auf einem modernen iPhone; 30 FPS als Mindestziel bei getesteten Geräten, Qualitätsprofil mit reduzierbaren Schatten, Auflösung und Effekten. Auf Desktop höhere Qualität zulassen. Ladezeiten und Bildwiederholung messen, nicht schätzen.
6. Abnahme: zwei Figuren im Training spielbar, Schläge/Kicks/Block treffen korrekt, keine Änderungen an Produktion oder bestehender 2D-Ansicht, Build und vorhandene Tests bestehen, Screenshots und mobile Testmessungen dokumentiert.

## Stufe 2 – visuelle Qualität
Lizenzierte oder neu erstellte Originalmodelle für TekMe-Figuren, hochwertige Animationen mit Übergängen, Gesichtsdetails und Stoffmaterialien; Charakterauswahl, Kamera-Inszenierung, Trefferfeedback und Spezialeffekte. Audiodesign nur mit eigenem oder autorisiertem Material. Visuelle Abnahme pro Arena und Figur.

## Stufe 3 – Ausbau
Erst nach Abnahme des Testkampfs: bestehende Online-Duelle, Training und World/Co-op schrittweise auf die neue Rendering-Schicht umstellen. Accounts, Inventar, XP, Story und Datenbankverträge beibehalten. Multiplayer mit mindestens zwei unabhängigen Clients prüfen; keine Produktionsmigration nur für ein Rendering-Update.

## Aktueller Stand
- Basis: bestehender Next.js-/React-/TypeScript-Code, 2D-Canvas in src/lib/battle-renderer.ts und Spielzustand in src/lib/engine.ts.
- Branch: tekme-realistic-3d. Der Plan ist angelegt; eine neue 3D-Engine oder neue Charaktermodelle sind noch nicht implementiert.
- Nächster Schritt: Claude Code mit dem persönlichen Pro-Konto im eigenen Client starten, diesen Branch auschecken, erst den visuellen Entwurf und einen technischen Vertical Slice für zwei Fighter festlegen.
