# TekMe

**[Jetzt spielen · tekme-two.vercel.app](https://tekme-two.vercel.app)**

Mobiles 1-gegen-1-Fighting-Game im Querformat: acht Fighter, 24 Specials, private Online-Duelle und Training. Einstieg als Gast oder mit Account. Im Startmenü findest du Freundesduell, Training und Profil; über „Weiter“ öffnest du die Fighter mit Bild und allen drei Fähigkeitsbeschreibungen. Online-Siege geben XP und virtuelle Münzen.

Der Quellcode ist hier öffentlich verfügbar. Das vollständige Spiel mit Anmeldung und Online-Duellen läuft auf Vercel; GitHub Pages allein stellt die benötigten Backend-Funktionen nicht bereit.

Mobile-first arcade fighter. Next.js 16 / React 19 / TypeScript. Eight playable characters and twenty-four specials, drawn from the supplied references. Canvas renders the arena; React renders menus and the HUD. Self-hosted Barlow fonts are distributed under their font licenses in `public/fonts`.

## Freunde & Duelle

- Als eingeloggter Spieler unter **Dein Account → Freunde** den exakten Spielernamen oder den Freundescode eingeben. Die andere Person bestätigt die Anfrage.
- Unter **Freunde herausfordern** einen bestätigten Freund zum Duell einladen. Solange TekMe geöffnet und der Freund angemeldet ist, erscheint nach wenigen Sekunden ein Popup zum Annehmen oder Ablehnen. Die Einladung verfällt nach zwei Minuten.
- Für Gäste bleiben Training und private Runden mit Raumcode verfügbar.

## Run

```sh
npm ci
npm run dev
npm test
npm run build
npm start
```

Open port 3000. Use a phone in landscape. Touch controls support concurrent pointer input. Desktop: WASD/arrows, J punch, K kick, L/space block, I/O/P specials. Account is optional for training and private duels.

## Hosting

The Vercel project is `tekme` in `astaxixs-projects`. Deploy as Next.js on Node 24. No long-running server is required for matches.

### Account database

Connect a **new dedicated Neon Postgres database** to the TekMe project through Vercel Storage. Its server-only `DATABASE_URL` must be available to the Production deployment. Redeploy after connecting. The application creates its own `tekme_users`, `tekme_sessions` and `tekme_limits` tables on the first account request. Never connect an unrelated production database without choosing it deliberately.

With no `DATABASE_URL`, the UI explicitly shows that accounts are unavailable. It never simulates registration with localStorage. Fighter preference only is stored locally for guests. Accounts use established Node scrypt, random tokens with hashes stored in the database, HttpOnly Secure SameSite cookies, 30-day expiration, parameterized SQL, request-size limits, same-origin writes and atomic per-minute rate limits. No email is collected, so password recovery is not available. Accounts can be deleted after password confirmation.

### Online transport

Online mode uses native **Vercel WebSockets** (`@vercel/functions` / `ws`) and Postgres `LISTEN/NOTIFY` across instances. Room state, two random hashed capabilities, participant socket nonces and snapshots are stored in the dedicated TekMe database. Each socket uses an unpooled database connection; a transaction pooler cannot retain LISTEN subscriptions. `DATABASE_URL_UNPOOLED` is provisioned by the Neon integration. Requests and sockets are placed in Frankfurt near the database.

The host runs the common simulation at 60 FPS and publishes states at 30 Hz; the guest sends validated boolean inputs at 30 Hz. Expired remote input is cleared. This is host-authoritative casual multiplayer, not a trusted ranked server. No public PeerJS, STUN, TURN or UDP access is required. Native WebSockets work over the same secure origin as the game. Rooms expire after one hour. WebSocket connections rotate before Vercel's 300-second Hobby limit; capabilities stay in memory and reconnect automatically. Explicit departures notify the other participant and stop the match.

Next.js local `next start` does not provide Vercel's WebSocket upgrade context. Run the native WebSocket integration test against a Vercel preview deployment. The `tests/online.mjs` script opens two separate browser contexts, tests the invitation, readiness, remote hits and disconnect. No browser networking policy is modified.

## Walkable town

"Stadt erkunden" in the Online World opens Sprendlingen (55576) at its true layout. `public/town.json` holds streets, houses, fields and water from OpenStreetMap (ODbL, via Overture Maps); the attribution in the overview must stay. `tools/town/fetch.py` and `tools/town/build.py` regenerate the file. `src/lib/town.ts` has places, collision and routing, `src/lib/town-art.ts` paints the map, `src/app/TownMap.tsx` runs it.

The scooter (`src/lib/ride.ts`) and the street races (`src/lib/race.ts`) are plain functions with tests. Best times live in the save as `races`, the ghost of the best run stays on the device. Weather (`src/lib/town-weather.ts`) follows the clock, so a group shares it. Town sounds are synthesised in `src/lib/town-audio.ts`.

## Validation

- `npm test`: simulation tests cover PP, blocking, costs, all fourteen abilities, status expiry, character resets and round resolution.
- `node tests/browser.mjs`: headless desktop/mobile training smoke test and portrait hint; captures files under `test-results`.
- `node tests/online.mjs`: real two-context Vercel WebSocket invitation, readiness, remote hits, state convergence and disconnect test. Needs a Vercel deployment and the connected TekMe database.
- Production TypeScript and Next.js build must pass before deployment.

## Assets and specification

`MASTERPROMPT.md` records the accepted brief and exact names. Arena, original five sprites, attack sheet and Karin/Bettina's sheet were generated for this game from the references. Assets are retained in `public`; originals remain under `/workspace/generated_images` in this task. Knife/scalpel actions use abstract unbloody slash effects. Robins hacking and all poison effects are entirely in-game mechanics.

## Mobile refresh

The initial screen offers guest play, registration and login. Touch controls use a pointer-captured analog stick with diagonal directions plus independent multitouch attack keys. Control scale and opacity persist locally. The lobby footer is outside the scrolling content. Safe-area insets apply to the entry, menus, HUD and controls.

Matches have no timeout: first to three KO-round wins. Each of the three specials per fighter costs 50 PP. Mobile players use three equal buttons in the top combat row; Special III sits directly above Kick. Seven 24-frame animation atlases, a 28-pose reaction atlas, a 14-pose special atlas and a 24-frame VFX atlas replace single-pose attacks. Runtime lossless WebP assets preserve original PNG pixels. Canvas backing resolution adapts to the display with a bounded DPR; the fixed camera keeps neutral movement visually stable.

Winning authenticated users receive 100 XP and 40 virtual coins per online match. Level is 1 + floor(XP / 250). `tekme_rewards.match_id` and an atomic insert/update enforce one payout per match even after repeated end-state packets. Account identities are bound to room slots server-side. The existing host-authoritative private-match trust model remains; this is not a ranked or cash economy. Training does not award permanent XP. No shop purchases are enabled yet.

Additional checks: `tests/mobile-redesign.mjs` verifies safe areas, independent multitouch and visible lobby actions at four phone sizes; `tests/effects-visual.mjs` renders all 14 effects; `tests/rewards.ts` verifies three legal engine-simulated matches, idempotent rewards, winner-only balances and level progression against a Vercel preview.
