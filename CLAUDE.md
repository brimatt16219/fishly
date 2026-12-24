# Fishly

An online fishing game for the browser, on desktop and phones. Real 3D drawn as crisp pixel art. Inspired by the Roblox game Fisch. One developer, aiming at a public launch.

## Current state

Milestones 0 to 4 are built: the island Lanternquay, fishing from cast to catch, accounts, coins, rods, boats, an open sea with several big islands and many small places, quests, crafting, enchants, trades, guilds, aquariums, hunts and two great bosses. Milestone 5 is under way: late areas, insides, caves, more people, animals, pets and hunts. Nothing has been released to players.

- What stands, with its files: `docs/state.md`. What is done and what is next: the Progress table at the top of `docs/build-plan.md`. **Search both with `grep -n`; never read them whole.**
- Where things are: game data in `packages/content` (its secret half in `src/secret`), rules that page and room share in `packages/shared`, the room in `apps/server/src/room` (one file for each feature beside `IslandRoom.ts`), the page in `apps/client/src` (one folder for each feature, put together in `main.ts`), models in `tools/models`, balance tools in `tools/balance`.
- A new thing gets a line in `docs/state.md` and none here.

## Read before working

Every one of these is long. Search for what the task touches and read that part.

| File                   | What it holds                                                                                                        |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `docs/state.md`        | What stands today, with its files. Search it                                                                         |
| `docs/dev-tools.md`    | Every command, address, key and test helper. Search it                                                               |
| `docs/design-bible.md` | What the game is. Decisions, proposals, open questions, roadmap                                                      |
| `docs/build-plan.md`   | Every milestone broken into tasks, with what "done" means and what only the owner can do                             |
| `docs/rendering.md`    | How a frame is drawn, and a verdict on every graphics technique                                                      |
| `docs/architecture.md` | Stack, repository layout, server authority, data, MCP servers                                                        |
| `docs/hosting.md`      | How the game runs online: Vercel, Railway, Supabase, Resend, the two copies, every setting                           |
| `docs/security.md`     | What stands between the game and whoever means it harm, and six rules for anything a page can send, a table or a log |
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
4. **What money may buy is a closed list** (changed by the owner, 2026-12-23): looks, each of them to be had for coins too; luck for a whole sea, for everybody in it; double XP for oneself by the hour; one starter pack for each player. Never coins, never travel, storage or a rod better than a day of play brings, and never a random box. Nothing goes on sale before a lawyer has seen it.
5. **Never reset or devalue progress.** No second currency, no new area that weakens old gear.
6. **Luck stays small.** Temporary luck bonuses are capped at 2 times in total, whatever they come from: weather, blessings, potions or a paid hour. Sale value multipliers are capped at 25 times.
7. **Long odds have a visible guarantee** when the reward is needed for progression.
8. **Fishly is original.** Use its own names, fish, art and text. Do not copy names or wording from Fisch or any other game. General words, such as Frozen for a variant, are fine: the owner decided so.
9. **Pixels stay stable.** The world is drawn at low resolution with no perspective and scaled by whole numbers. Do not add effects that blur over time, such as temporal anti-aliasing or motion blur. **Everything in the interface is pixel art too:** draw icons, arrows and marks as sprites (`apps/client/src/ui/pixelArt.ts`), with a drawing for each way an arrow points, and never use rounded corners, turned or fractionally scaled shapes, blurred shadows, or the browser's own bullets, focus rings and scrollbars. The one exception is the tilted stamp of the book and the catch card, which the owner prefers as it is. Panels, buttons and fields get their edges from `ui/frames.ts` through the first rules of the style sheet in `index.html`: give a new one a `background-color`, never a `border` or a `background`, which would take its frame away.
10. **Phones are held in portrait** and must stay playable at every quality level. Check every interface and rendering change at a portrait phone size as well as desktop.
11. **Players must be 13 or over, and privacy comes first.** A new table says in `apps/server/src/db/keeping.ts` what becomes of it when a player deletes their account, or a test fails. Store only what sign-in needs. Analytics are anonymous gameplay events in the game's own database, with no third-party tracking. Do not add data collection or loosen chat limits without the owner; the legal review happens before the open beta.
12. **Coins change hands only at a stall,** with 10% of the price gone from the game (changed by the owner, 2026-12-23). A trade between two players stays things for things. Coins are never sold for money, since crates are bought with them. Nothing can be rerolled, and there is no appraisal.

## Stack

TypeScript, pnpm workspaces, Vite, Three.js (WebGPU renderer with WebGL 2 fallback), HTML and CSS interface with Preact, Colyseus on Node, PostgreSQL with Drizzle. Biome for lint and format, Vitest for tests. Pin exact versions. Phaser and PixiJS are not used.

Three.js shaders are written in TSL, its node-based shader language, so one source runs on both WebGPU and WebGL 2. Its API changes between releases: check the installed source under `node_modules/three` or current docs before using a node you have not used here before.

A shader value that a light's colour reads must be created with `.setGroup(renderGroup)`. In the default group only some surfaces see it change, with no error.

Layout: `apps/client`, `apps/server`, `packages/content`, `packages/shared`, `tools/balance` and `tools/models` exist. `apps/server` holds the game server, the island room and fishing. Code under `apps/client/src` must never import `@fishly/server`: the page talks to the game server only over the network, with `@colyseus/sdk`.

Scenery models are built in Blender by the Python scripts in `tools/models`, never by hand and never from asset packs. Read `tools/models/README.md` before adding one. New places are built first from the kits of plants, old stone, wrecks and clutter described there. **Hard rule from the owner: every model that is made or changed is built through the Blender MCP server in the open Blender window, and looked at there, not only by `pnpm models` without a window.** If Blender or its bridge is not running, ask the owner to start it. Colours come only from `apps/client/src/models/palette.json`.

## Process

One task is one branch and one pull request on a private GitHub repository. A task is done when checks pass, Claude has looked at it running at desktop and portrait phone sizes, outcome-deciding code has tests, the docs still match, and the owner has accepted it.

## Commands

```
pnpm dev        The game server and the page at http://localhost:5173 (pnpm dev:phone: also from a phone)
pnpm check      Lint, typecheck, test and build. GitHub runs it on every pull request
pnpm test       Unit tests only
pnpm format     Apply lint and format fixes
pnpm models     Build every model without a window. Models are made in the open Blender window: see Tools
pnpm windows    Every window on every tab, at 0 faults (`pnpm windows bag --shots <folder>`)
pnpm release    Push main to live, to the players. Only when the owner says
```

All others, addresses such as `?light` and `?quality=low`, keys, and `window.fishly` with `connection.changeClock({ ... })` for setting up a scene: `docs/dev-tools.md`. Search it.

Run after a change, and copy what changed into the design bible:

| Changed                     | Run                                                                   |
| --------------------------- | --------------------------------------------------------------------- |
| XP, prices, catch rates     | `pnpm pacing` and `pnpm economy`                                      |
| An enchant, a rod, a charm  | `pnpm gear`, `pnpm choosy`. An enchant may get better, never worse    |
| The reel, a fish's fight    | `pnpm reel`, `pnpm choosy`                                            |
| A place, its waters or fish | `pnpm places`                                                         |
| A boss, a hunt              | `pnpm boss` and `pnpm boss orrowen`, `pnpm hunt`                      |
| A board of jobs             | `pnpm jobs`                                                           |
| A boat, the arches          | `pnpm arches`                                                         |
| What the room sends         | `pnpm load` and `pnpm load slow`                                      |
| A panel or its style        | `pnpm windows`; a new one goes into `apps/client/src/tour/windows.ts` |

- After changing `apps/server/src/db/schema.ts`: `pnpm --filter @fishly/server db:generate`, and commit the migration. Never edit one that is merged.
- `?light` in the address draws 12 frames a second: use it for looking at things. Never judge motion, the reel or frame times with it.
- In development, `?player=<any word>` plays as a saved stand-in without signing in.
- A second copy of the repository runs beside this one with its folder written into `.claude/worktrees/slot-1` and `fishly-slot-1` started (page 5181, game server 2581; slots 1 to 9).

## Tools

- **Context7** (`.mcp.json`): look up current documentation before writing Three.js, Colyseus, Drizzle or Better Auth code. These libraries change often.
- **Chrome DevTools** (`.mcp.json`): measure frame time and emulate phones when changing rendering.
- **Dotquill**: pixel sprites, icons and palettes. Its default workspace is another project, so always give an output folder inside this repository.
- **Blender** and the **Blender MCP server** (`.mcp.json`): models are always built through the MCP server in the open Blender window (the hard rule above); `pnpm models` runs the same scripts without a window, for a full rebuild or a check. The MCP server is Blender's own (Blender Lab) and lets Claude work in an open Blender window, where the owner can watch; it needs Blender open with Allow Online Access switched on in its preferences and Start MCP Bridge Server pressed in the add-on's preferences. With that, `tools/models/README.md` shows how to rebuild every model in the open window; afterwards run `node tools/models/footprints.mjs`, which that build does not do. Whatever is made there must end up as a script in `tools/models`, so it can be rebuilt.
- **Built-in browser**: run and screenshot the game.

## Environment

Windows 10, PowerShell. Node 26 and pnpm 12 are installed. Blender 5.3.1 is installed from the Microsoft Store, which can only be started through `blender-launcher.exe` and prints nothing to the terminal; scripts report through a log file.
