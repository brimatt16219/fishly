# Fishly

An online fishing game for the browser, on desktop and phones. Real 3D drawn as crisp pixel art. Inspired by the Roblox game Fisch. One developer, aiming at a public launch.

## Current state

Milestone 0, the visual demo, is in progress. The client draws an island with a dock through the pixel-art pipeline: low-resolution picture, whole-number scaling, snapped camera, stepped lighting, shadows, outlines. It has three quality levels and picks one for the device, thumb controls for a phone held upright, a sample menu in two candidate pixel fonts, and a built-in measurement of what a frame costs. Scenery models and the parts a character wears are built by scripts in Blender, and a gallery shows them. The island, Lanternquay, is about 80 m across and packed as close as the first corner was: the old quay in the middle of the north coast; a market lane of stalls, with the notice board of tips and the wardrobe, running south to the aquarium hall, shut until the aquarium comes; a harbourmaster's hut, a boat dock with two berths and a warehouse to the east, below a cliff with the lighthouse; a few houses; a wood, and a stream with a footbridge that rises in a pond in the middle of the island, to the west; and a long beach on the south coast. Eight townsfolk stand about it, each in one spot, among them a shipwright by the boat dock: each greets a player who comes near and turns to look at them, and Talk shows a few lines; who they are, where they stand and what they say is game data (`packages/content/src/townsfolk.ts`), and each has a body and a head of their own built in Blender. It is made only of those models, placed by the lists in `packages/content/src/maps` (`lanternquayLayout.ts` for the old quay and the scattered plants, `lanternquayIsland.ts` for the rest and the paths), and drawn in 40 m cells so that only what is on screen costs anything. One walk map in the game data, read by the page, the room and the Blender ground script, stops players at walls, deep water and the edges of docks, and says which water a bobber is in. Milestone 1 has begun with the game data: `packages/content` holds the areas, rarities, the first 12 fish and 3 rods, and a checker that stops the build on bad data. The demo's fish come from it. `packages/shared` holds the rules that decide a catch from a seed: which fish, its weight, value, XP and the wait. It also holds the reel fight: the bar, how each of four behaviours moves a fish, and a replay that gives the server the same result as the browser. Fishing can be played from cast to catch: hold to charge a cast, wait through nibbles, press at the bite, work the reel bar, see the fish. Players share an island room on a game server in `apps/server` (Colyseus), which `pnpm dev` starts beside the page: they see each other walk, cast, fight and hold up what they land, with made-up names, and the room decides every catch and keeps the clock. Players sign in with an emailed code, Google or Discord (Better Auth, inside the game server), pass an age check, choose a name and make their character, and the room lets in only signed-in players with a character. The body is made once; clothes change at a wardrobe among the market stalls, which the room checks. Catches go into a bag of 30 fish; they are sold at the fish stall and rods are bought at the tackle shop, all decided by the room, with every coin change in a ledger. A new player is guided by Old Bascombe on the pier through a first cast, catch and sale, then towards the Quayside Rod, with a goal line and a marker; the room keeps the step and Skip ends it for good (`packages/content/src/guide.ts`). Players chat: the room filters each line, and players can mute, block and report; chat itself is never saved, only reports. Every screen uses the game's own pixel font, turned into a font file as the page loads. Along the top a player panel shows name, level, XP, coins, the bag, the rod and the time, beside pixel buttons for the bag, chat and a Settings screen (text size, quality, hold or tap reeling, a bite mark that blinks or stays lit, three volumes, and the account). Every sound is made in code in `apps/client/src/audio`, with no sound files: fishing, footsteps, the interface, other players nearby, and gulls and crickets. There is no constant sea or wind: the owner had them taken out. The development server saves each player's look, XP, coins, rods and catches in a database built into it (PGlite, in `apps/server/.data`). A load test plays 20 stand-in players in one room and tries the reel on slow connections (`pnpm load`, results in `docs/results.md`). Hosting is built and waits on the owner's accounts: the page on Vercel, the game server on Railway, the database on Supabase, sign-in emails by Resend, and error reports in the game's own database (`docs/hosting.md`). Milestone 2 has begun with levels: a new level shows a banner with what it opened and a burst of light over the player that others see, and what a level opens is game data. The collection book follows: a page per area of portraits, dark silhouettes for fish not yet caught, and what each species' mastery has earned, sent by the room; a species new to the book lands a stamp on the catch card. Mastery pays: from 200 catches a Common or Uncommon fish is landed at once as a clean catch, with no reel fight, and any species sells for 5% more; at 2,500 its entry turns gold and gives a title worn under the name. A new tier is a stamp on the card. With levels came an effects module (`apps/client/src/effects`: sparks on whole pixels, in palette steps, thinning by a dot pattern) and a feel layer (`apps/client/src/feel`: a short freeze, shake by whole pixels and a flash), following the research in `docs/research/effects.md`. The Progress table at the top of `docs/build-plan.md` says which tasks are done.

## Read before working

| File                   | What it holds                                                                                                        |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `docs/design-bible.md` | What the game is. Decisions, proposals, open questions, roadmap                                                      |
| `docs/build-plan.md`   | Every milestone broken into tasks, with what "done" means and what only the owner can do                             |
| `docs/rendering.md`    | How a frame is drawn, and a verdict on every graphics technique                                                      |
| `docs/architecture.md` | Stack, repository layout, server authority, data, MCP servers                                                        |
| `docs/hosting.md`      | How the game runs online: Vercel, Railway, Supabase, Resend, the two copies, every setting                           |
| `docs/results.md`      | Measured frame rates per device, quality level and renderer, and how to take them                                    |
| `docs/research/`       | Notes on Fisch and other games. Numbers there were read through a summarising tool; recheck one before relying on it |

## How to work with the owner

- Claude writes and verifies the code. The owner directs, plays each build, and accepts or rejects it. Explain choices in plain language.
- The owner wants to be asked about features so the scope keeps getting firmer. When a feature touches an open question in section 16 of the design bible, ask before building.
- The design bible marks each item Decided, Proposed or Open. Never change a Decided item without asking. Proposed items can change with a reason; update the bible when they do.
- The owner tends to choose the larger option. Say plainly what it costs one developer, then follow the choice.
- Keep the docs current. A decision made in conversation goes into the design bible in the same session.

## Rules that must hold

1. **The server decides everything of value.** Catches, coins, XP, inventory and trades are decided and stored by the server. The client never learns the species before the reveal.
2. **Shared rules are deterministic.** Code in `packages/shared` uses a fixed step and seeded randomness, with no wall-clock time, so client and server agree. It takes the game data as an argument and imports only types from the secret half. The reel code uses only adding, multiplying, dividing, comparing and rounding: no powers, sines or logarithms, which can differ between browsers.
3. **Content is data.** Fish, rods, areas and prices live in `packages/content`. Adding a fish should not need new code. Read `packages/content/README.md` before adding any. Its secret half, `@fishly/content/secret` (where, when and how often a fish bites, and how it fights), is for the server and the balance tools: the client must never import it.
4. **Money buys cosmetics only.** Never add anything paid that affects stats, luck, XP, coins, storage, travel or waiting.
5. **Never reset or devalue progress.** No second currency, no new area that weakens old gear.
6. **Luck stays small.** Temporary luck bonuses are capped at 2 times in total. Sale value multipliers are capped at 25 times.
7. **Long odds have a visible guarantee** when the reward is needed for progression.
8. **Fishly is original.** Use its own names, fish, art and text. Do not copy names or wording from Fisch or any other game.
9. **Pixels stay stable.** The world is drawn at low resolution with no perspective and scaled by whole numbers. Do not add effects that blur over time, such as temporal anti-aliasing or motion blur.
10. **Phones are held in portrait** and must stay playable at every quality level. Check every interface and rendering change at a portrait phone size as well as desktop.
11. **Players must be 13 or over, and privacy comes first.** Store only what sign-in needs. Analytics are anonymous gameplay events in the game's own database, with no third-party tracking. Do not add data collection or loosen chat limits without the owner; the legal review happens before the open beta.
12. **Coins cannot be traded, and nothing can be rerolled.** Trades are items only. There is no appraisal.

## Stack

TypeScript, pnpm workspaces, Vite, Three.js (WebGPU renderer with WebGL 2 fallback), HTML and CSS interface with Preact, Colyseus on Node, PostgreSQL with Drizzle. Biome for lint and format, Vitest for tests. Pin exact versions. Phaser and PixiJS are not used.

Three.js shaders are written in TSL, its node-based shader language, so one source runs on both WebGPU and WebGL 2. Its API changes between releases: check the installed source under `node_modules/three` or current docs before using a node you have not used here before.

A shader value that a light's colour reads must be created with `.setGroup(renderGroup)`. In the default group only some surfaces see it change, with no error.

Layout: `apps/client`, `apps/server`, `packages/content`, `packages/shared`, `tools/balance` and `tools/models` exist. `apps/server` holds the game server, the island room and fishing. Code under `apps/client/src` must never import `@fishly/server`: the page talks to the game server only over the network, with `@colyseus/sdk`.

Scenery models are built in Blender by the Python scripts in `tools/models`, never by hand and never from asset packs. Read `tools/models/README.md` before adding one. **Hard rule from the owner: every model that is made or changed is built through the Blender MCP server in the open Blender window, and looked at there, not only by `pnpm models` without a window.** If Blender or its bridge is not running, ask the owner to start it. Colours come only from `apps/client/src/models/palette.json`.

## Process

One task is one branch and one pull request on a private GitHub repository. A task is done when checks pass, Claude has looked at it running at desktop and portrait phone sizes, outcome-deciding code has tests, the docs still match, and the owner has accepted it.

## Commands

```
pnpm dev        Run the game server and the client at http://localhost:5173
pnpm dev:phone  The same, and also reachable from a phone on the same Wi-Fi
pnpm check      Lint, typecheck, test and build. Run before every commit
pnpm test       Unit tests only
pnpm format     Apply lint and format fixes
pnpm pacing     Print hours, XP and coins per area, and how the written fish compare
pnpm reel       Play every fish with stand-in players and print how each fight goes
pnpm models     Build every scenery model in Blender and write the files the game loads
pnpm load       20 stand-in players fish in one room for 5 minutes; `pnpm load slow` tries the reel at six connection delays
pnpm errors     Print the error reports kept by the hosted game (needs DATABASE_URL)
pnpm release    Push main to live: the test copy's version goes to players. Only when the owner says
```

- Rerun `pnpm pacing` after changing XP, prices or catch rates, and copy the new table into section 7 of the design bible.
- Rerun `pnpm load` and `pnpm load slow` after changing what the room sends or how often, or the reel's late allowance, and write the numbers in section 6 of `docs/results.md`.
- Rerun `pnpm reel` after changing the reel or fight numbers or a fish's tempo or stamina. Its players are stand-ins: they show which fish are harder than which, not how the reel feels.
- Add `?gl` to the address to force WebGL 2 instead of WebGPU.
- Add `?quality=low`, `medium` or `high` to start at a quality level for that visit. A level chosen with the keys or on the Settings screen is kept in the browser and beats the automatic choice until `0` is pressed or Auto chosen. The other settings are kept in the browser under `fishly.settings`.
- Thumb controls show on a phone or tablet. Add `?touch` to the address to show them on a computer, where the mouse works them. With them comes a Demo button that stands in for the keyboard.
- `pnpm dev:phone` prints a Network address to open on a phone. It uses port 5174, so it runs beside `pnpm dev`. The address is `https` with a certificate made on this computer, so that a phone will allow WebGPU; the phone warns once that the connection is not private, and the owner has to choose to continue.
- `K` measures every quality level in turn (Demo, then Measure, on a phone; `?bench` starts it as the page loads) and shows what a frame costs on each. From a dev server the numbers are also added to `docs/results-runs.txt`. Write them up in `docs/results.md`.
- The developer readout (frame rate, quality, keys) shows only in development: on a computer at first, under the player panel; `` ` `` shows or hides it, as does Readout under Demo on a phone, where it starts hidden. Players never see it or the Demo button.
- Add `?hour=19.5` to start at a time of day. In the demo, `[` and `]` change the hour, `P` pauses time and holding `T` runs it fast; while connected these change the room's clock, for everyone in it. `Space` or the mouse button fishes: hold to charge a cast and let go to throw, press once when the bobber goes under, then hold and release to keep the bar over the fish. Pressing before the bite, or walking, pulls the line in. `R` takes the next rod the player owns. `J` or the book button opens the book. `I` or the bag button opens the bag: mark favourites, let fish go, take up a rod. Standing at the fish stall shows "Sell fish", at the tackle shop "Rod shop", at the notice board on the market lane "Notice board" and at the aquarium's doors why they are shut, and beside a townsperson "Talk to" them (`Enter` on a keyboard); where two reach over each other, the nearer is used. Elsewhere `Enter` or `/` opens chat (the Chat button on a phone); choosing another player's line mutes, blocks or reports them. `C` gives a stand-in a new look; signed-in players change clothes at the wardrobe, where a button shows (`Enter` on a keyboard). `F` shows the next fish's card, stepping through every fish in the game data, and `G` switches it between plain and Shiny. `V` steps the wind through breeze, strong and calm. `B` steps glow through soft, pixel and off, `L` switches light shafts and `X` switches water reflections. `1`, `2` and `3` choose low, medium and high quality, and `0` goes back to automatic. `M` opens the sample menu; `N` switches its font, `-` steps its text size and the arrow keys pick a row.
- The page asks to sign in. Sign-in codes are not emailed in development: the game server prints `Sign-in code for ...` in its terminal. Use made-up addresses such as `tester1@example.test`. Google and Discord buttons appear when their keys are in `apps/server/.env` (copy `.env.example`), which git ignores.
- In development, "Play without signing in" or `?player=` and any word in the address skips sign-in and plays as a saved stand-in, such as a second player in another tab. The same signed-in player opened in a second window moves there, and the first window stops. Delete `apps/server/.data` while the server is stopped to start everyone afresh.
- Online, the page is on Vercel, the game server on Railway and the database on Supabase; `docs/hosting.md` has the setup. Merges to `main` go to the test copy; `pnpm release` sends that version to players and is run only when the owner says. `apps/server/src/serve.ts` is the public server's start, with no development tools; `main.ts` is the development one.
- After changing `apps/server/src/db/schema.ts`, run `pnpm --filter @fishly/server db:generate` and commit the migration it writes to `apps/server/drizzle`. Never edit a migration that is already merged.
- Add `?gallery` to the address to see every model stood in rows instead of the dock, with its name and triangle count. Rerun `pnpm models` after changing a model or the palette, then reload.
- Sound starts at the first key or press, as browsers require. In development `await fishly.measureEffect('bite', { size: 3 })` draws one sound offline and gives its length and loudness; `fishly.effects` lists them.
- In development the page exposes `window.fishly` with `player`, `character`, `line`, `rig`, `pipeline`, `water`, `sky`, `card`, `portraits`, `shoals`, `wind`, `splashes`, `sparks`, `feel`, `banner`, `book`, `shelf`, `touch`, `menu`, `bench`, `results`, `models`, `fishing`, `hud`, `aim`, `others`, `townsfolk`, `guide`, `connection` and `sound`, for driving the scene from tests. `fishly.newToBook()` plays the moment a fish is new to the book. `fishly.levelUp(6)` marks a new level as a catch would, with the banner and burst, without changing anything saved. `fishly.fishing.stage` says where a cast has got to, from `idle` through `waiting`, `bite` and `fighting` and back. `fishly.quality()` gives the quality level in use and `fishly.chooseQuality('low')` sets one (no argument for automatic). `await fishly.measure()` gives the rough cost of drawing one frame in milliseconds, at the level in use; it draws thousands of frames and can take a minute, so use `fishly.measure(24, 10)` for a quick, noisier reading.
- Fishing and other players need the game server, which `pnpm dev` and `pnpm dev:phone` start on port 2567 and the page reaches at `/game`. It restarts itself when a file it uses changes, which drops every page from the room; pages join again within a few seconds. Without it the page still draws the island and says it is not connected.
- To see two players, open the game in two tabs or browsers: each joins the same room with its own name and look. `fishly.others.list` names the others a page can see.
- The built-in browser pane throttles pages while hidden. Show the pane before trusting any frame-rate number, and treat numbers from it as rough.

## Tools

- **Context7** (`.mcp.json`): look up current documentation before writing Three.js, Colyseus, Drizzle or Better Auth code. These libraries change often.
- **Chrome DevTools** (`.mcp.json`): measure frame time and emulate phones when changing rendering.
- **Dotquill**: pixel sprites, icons and palettes. Its default workspace is another project, so always give an output folder inside this repository.
- **Blender** and the **Blender MCP server** (`.mcp.json`): models are always built through the MCP server in the open Blender window (the hard rule above); `pnpm models` runs the same scripts without a window, for a full rebuild or a check. The MCP server is Blender's own (Blender Lab) and lets Claude work in an open Blender window, where the owner can watch; it needs Blender open with Allow Online Access switched on in its preferences and Start MCP Bridge Server pressed in the add-on's preferences. With that, `tools/models/README.md` shows how to rebuild every model in the open window; afterwards run `node tools/models/footprints.mjs`, which that build does not do. Whatever is made there must end up as a script in `tools/models`, so it can be rebuilt.
- **Built-in browser**: run and screenshot the game.

## Environment

Windows 10, PowerShell. Node 26 and pnpm 12 are installed. Blender 5.3.1 is installed from the Microsoft Store, which can only be started through `blender-launcher.exe` and prints nothing to the terminal; scripts report through a log file.
