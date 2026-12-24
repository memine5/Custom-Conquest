# Architecture

## Shape of the code
Source lives in `src/` as parts; `scripts/assemble.js` joins them (per `src/manifest.json`) into `build/realm-map.html`: head → d3-delaunay (written into the page from node_modules, manifest `vendor`) → CSS → body markup → small lobby script → CSS → main script = one IIFE. The main script is split into `src/js/NNN-<section>.js` modules (one per former `/* ===== Section ===== */` banner: map generation and units/combat in `110-core.js`, then sandbox, treasure deck, one module per event deck and round of effects, animations, map art, capital art, networking UI…). **`docs/MODULES.md` is the index** (module → what it is → which functions it wraps). Everything shares one scope, so load order = filename order. New code goes in a new module numbered just before `999-boot.js` (which holds the init code and closes the IIFE).

## Wrapper pattern
```js
(function(){var r0=render;render=function(){r0.apply(this,arguments); /* extra drawing */}})();
```
Wrapped so far include: render, commit, snapshot, applyIntent, nextPhase, doMove, moveTo, startBattles, watchBattles, pickBar, drawTokens. Order of definition = order of wrapping, so a later wrapper sees the earlier wrapper's behaviour.

## Turn structure
`PH=["Setup","Draw","Move","Combat","Conquest","Recruit","Income"]`. Simultaneous: each player locks in (`G.ready[seat]`); `checkReady` advances when all (human) seats are ready. Phases nobody can act in are auto-skipped. Sandbox mode (`G.sandbox`) removes costs/limits and shows a phase selector (hidden in normal games).

### Combat = Prep + Strike
`G.cs` is `"prep" | "strike" | null` (`csOn()`), `G.csT` a timer, `G.csn` counter.
- **Prep**: play cards, declare early reinforce/retreat, see pending battles. Players must lock in to continue.
- **Strike**: all battles play out automatically one after another (`strikeRun()`, `roundAuto(b)`). After each round a **retreat window** (`G.rwin={at,need,ok,t,rd}`, intent `rwgo`, UI `#rwbar`, positioned using `#map`'s bounding rect, top-middle of the map) lets a side retreat or fight on (`rwNeed(b)`, `rwSeat(o)`). Extended combat (`xc()`) is unchanged.
- `ct` on a battle = creation turn, part of the animation key (`ANIMSEEN`) so finished battles don't replay on the Draw phase.

### Movement
- Drag/click units; `computeReach` (in `RealmSim()`) gives reachable spaces. Moves **step through every space of the route** (`doMove`/`moveTo`/`GLIDES`/`glideArrive(n)`), triggering each trap on the way; a dashed **path preview** is drawn while choosing. Boats/transporters: moving a unit onto a boat opens a boarding confirmation. `capOf` = transport capacity; `capPos` = capital position.
- **Run Amok** (keyword): the *player chooses* the destination; battle starts immediately. `G.amokQ=[{o,at,ids,opts,d}]`, intent `amok`, unit flag `amkd` = already ran amok this turn; `amokCheck` runs in the commit wrapper only during Combat.

## Networking
PeerJS WebRTC, host-authoritative. `NET.role` = `host|guest|solo`. Guests `send` intents; host runs `perform(it)` = `applyIntent` + `commit` and broadcasts `snapshot(k)` per seat (redacting hidden info: other seats' hands choices, `C.omen`, `C.mso`…). `ctl(o)` = local player controls seat `o`. Test double: `test/net/fakepeer.js`. The online build adds `<script src=unpkg peerjs@1.5.4>` after the d3 script (done by `scripts/ship.sh`).

### Rejoining and resuming online games
- Host keeps `NET.known[k] = {n, tok}` (player name + rejoin ticket) per kingdom for the whole game; it is saved with the game (`save()` → `room`, `known`) and exports carry the room code and names only (never tickets).
- A guest's `hello` goes to `hostSeat(c, hello)`: in a game in progress it tries the ticket (guests keep it in `localStorage` as `cc-room-<code>`), then the player name, then sends `pick` (list of open kingdoms) and waits for `take`. In the lobby it just takes the first free seat. `giveSeat` sends `welcome` with the full map + state.
- A dropped guest's kingdom is held (`NET.away[k] = {tok, until, t}`, 90 s, `NET.awayHold` overrides it in tests) and then opened; `awayMap()` in the snapshot lets everyone show the "waiting for them" popup (`src/js/730-online-popups.js`).
- `hostGame({loaded:true, room})` reopens a room for the loaded game with its old join code (falls back to a new code if the id is taken) and skips the lobby; `hostReseatAll()` re-seats everyone after the host loads a game into an open room.

## Cards
- **Event decks** (library `RealmCards`, saved in localStorage `realm-cards3`): Blood, Greed, Nature, Momentum, Fate, Plague, Stars, Stone, Forge, Illusion (+ Chaos = 1 copy of every card, "No deck" = double treasure). Each has `FX["deck-card-slug"]=function(k,p){…return "" | "error msg"}` and `FXSPEC[...]` (target spec for click-on-map picking). Some cards open private pick bars (Omen: `C.omen[k]`, `omenpick`/`doOmenPick`; Master's Order: `C.mso[k]={es:[…]}`, `msopick`/`doMsoPick`). `NEWTXT[slug]` stores previous texts so saved libraries migrate when card text changes. Counterspell is a 5-second reaction window; Premonition window exists. Each deck has draw/discard animations, codex previews, lasting-effect visuals, hover highlights, and "cut-in" camera close-ups.
- **Treasure deck** (50 passive cards, single global deck): `ensureTr()` → `G.tr={pile,hand[k]}`; helpers `trOn, tName, tText, tmax, tSync`; 1 drawn per Draw phase, hand max 4 (`tmax`), visible to all, sell for 5g.
- Traps (Nature/Shadow): resolved per space while stepping (`watchTraps`).

## Map & art
Procedural map each game (landmass + inland lake + islands; land zones > sea zones; sea zones larger; capitals near edges, equidistant; each faction's heartland is its own biome; every biome unique colour; bonus = capture a whole biome; 5 brown dungeon spaces spread evenly). Drawing: `mapArt(svg,land,lab,defs)` with the `maRect` clip inset by `MAI=12` so spaces end at the map edge; capital city art v2 (shared with `docs/capital-evolutions.html`). Camera: wheel zoom + drag pan; `camBattle` and `BLAY` battle layout; pings by double-click.

## Misc state shapes
Units `{id,def,owner,at,hp,left,…}`; `G.units`, `G.gold[k]`, `G.cards={hand,th,…}`, `G.nid` next unit id, `G.sandbox`, `G.ready`. Dungeons: 1 guardian initially, +1 per clear; guardians have 1–3 dice d6–d20 and lose a die instead of HP; cooldown + hidden guardians until a hero attacks; rewards (gold/artifacts) on clear; cannot be captured. Animation queue: `AQ`/`runAnims`.
