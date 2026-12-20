# Fishly build plan

Version 0.1, 2026-12-17. This turns the roadmap in `docs/design-bible.md` into tasks. The Progress table below says what has been started.

Sizes are relative guesses: **S** is about a session, **M** is several sessions, **L** is a large piece that will be split further when it starts. There are no dates, because nothing has been measured yet. After milestone 0, compare actual effort with these sizes and adjust.

## Progress

Last updated 2026-12-20.

| Task     | State         | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1 to S5 | Done          | Private GitHub repository, workspace, lint, tests, pinned versions. Checks run on every push and pull request. Blocking a merge on a failed check needs branch protection, which GitHub offers on private repositories only with a paid plan                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 0.1      | Done          | Low-resolution picture scaled up by a whole number                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 0.2      | Partly        | WebGPU and WebGL 2 both draw the test scene correctly. Frame cost is measured for both on the development desktop (`docs/results.md`): the two came out within the spread between runs, so nothing favours either. A real laptop and phone are not measured yet                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 0.3      | Done          | Measured: moving the camera a quarter of a game pixel moves the picture exactly one screen pixel, in both directions, at three camera angles                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 0.4      | Done          | Stepped lighting and a snapped shadow map. Shadow stability while moving is checked by eye only                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 0.5      | First version | Outlines and edge highlights work on the test dock. Tuning comes with real art                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 0.6      | Done          | Changed by the owner: scenery is built in code in Blender, with no asset packs. A kit of shape tools and one short function per model; `pnpm models` builds them, the game loads them and `?gallery` shows them all. Tests check every built model for size, palette colours and standing on the ground. Accepted by the owner on 2026-12-20. Blender's own MCP server now works too: with Blender open, models are rebuilt in its window where the owner can watch                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 0.7      | Done          | A small island made only of Blender-built models: 144 placed models of 39 kinds. A beach and rocky headland, a lawn and a terrace, a stone quay and a dock; a tackle shop, hut, two shacks, a stall, a well and a lighthouse; a fishing boat, rowboats, lamps and strings of lanterns, paths, trees, flowers and rocks. The island itself is two models. Scenery that stays put is joined into one shape per kind of surface, which is what keeps a frame cheap. The character follows the ground up steps and slopes, by sight only: nothing stops it walking through a wall or off the dock yet. Looked at by day, dusk and night, on WebGPU and WebGL 2, at desktop size and an emulated phone. Accepted by the owner on 2026-12-20 and merged                                                                                                                                                                                                                                                                                                                                                                                             |
| 0.8      | First version | Waves, depth colour bands, clear shallows that bend the view, shoreline foam, sparkles and ripple rings. Checked at midday only; night comes with task 0.10. Caustics on the seabed are not built yet                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 0.9      | First version | On high quality the sea mirrors what stands above it: the dock and its posts, rocks, reeds, the character, and lit lanterns with their glow. A second camera, mirrored in the surface, draws the world again and the water blends that picture in; `X` switches it. Wind breaks the reflection up, from nearly whole in calm air to streaks in a strong wind. Looked at by day, dusk and night, on WebGPU and WebGL 2, at desktop size and an emulated phone. It adds about a third to a high-quality frame on the development desktop. Stillness while the camera moves rests on the tested camera maths and was not judged by eye.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 0.10     | First version | A 24-minute day with sun and moon, drifting cloud shadows, low mist, a colour wash per time of day, and lanterns that light up at dusk. Looked at every few hours on desktop and at dawn and dusk in portrait. Shadow movement over a full day at real speed has not been watched end to end                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 0.11     | First version | A person built from boxes on joints, about 29 game pixels tall, with idle, walk and cast animations, a rod, a line and a bobber that rides the waves. Looks are data: build, skin, hair, hat, top, bottom, shoes and back item. Face choices are not built. There is no collision, so the character can walk off the dock                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 0.12     | Done          | The owner compared smooth and stepped animation live and chose smooth. The stepped mode and its keys were then removed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 0.13     | First version | Three test species built from data: a slim one with a stripe, a tall one with bars and a long one with spots. Any of them can be Shiny. A fish comes up on the line and then shows on a catch card as a pixel portrait. Looked at on WebGPU, WebGL 2 and portrait phone size. Only fork, fan and point tails and three fin shapes exist; the full set is task 2.12                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 0.14     | First version | A shoal of eleven small fish and one big fish drift under the surface as dark shapes that bend as they swim. Where each fish is depends only on the game clock, ready for the server to own later. Looked at on WebGPU by day, WebGL 2 at night and portrait phone size. At night the shadows are faint. The water can draw 16 at once and the cost of that on a phone is not measured                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 0.15     | First version | One shared wind with travelling gusts. About 650 grass tufts and nine clumps of reeds bend with it, tree tops rock, and a lighter band crosses the grass with each gust. Droplets fly up when the bobber lands and when a fish comes out. V steps the wind through breeze, strong and calm. Looked at on WebGPU, WebGL 2 at night and portrait phone size. Motion was judged from pairs of still frames, not watched. Grass bending near the player, drifting leaves and wind on the waves are not built                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 0.16     | Done          | Glow round lantern glass, the lit hut window, water glints and the Shiny band; soft and pixel styles (B); the owner likes the glow. Light shafts (L) were rebuilt after the owner found the first version confusing and skipping: a second version, beams standing on pools of light, looked like pillars. They are now rays laid over the picture that slant in from the light's side of the screen, widen and fade out, with specks of dust twinkling in them. Lantern glass is now dull by day and the window lights at dusk. Looked at on WebGPU by day, dusk and night, WebGL 2 at dusk and portrait phone size. Cost on the development desktop was below what could be measured for the first version (under about 0.01 ms of a 0.12 ms frame); the second version measured the same on and off within the noise (0.12 to 0.18 ms either way), and the rays now in place do less work than it did but have not been measured. Nothing is measured on a laptop or phone. The glow on a hooked Shiny fish was not caught in a frame. Motion was judged from still frames. Accepted by the owner and merged; soft glow stays the default. |
| 0.17     | Done          | Low, medium and high (keys 1, 2, 3; 0 for automatic; `?quality=`). A level sets light shafts, glow reach, shadow picture size or a round patch under the character, refraction, the share of grass and droplets, and whether the lanterns light the ground. A phone starts on medium, or low with little memory; a computer on high. Slow frames drop one level automatically; a chosen level is kept on the device and stops that. Seen on WebGPU, WebGL 2 and at phone size, day and night. Reflections and ambient occlusion are not built, so not switched. The saving is not measured: the development desktop draws every level in about 0.2 ms. Needs a real phone. Accepted by the owner and merged.                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 0.18     | Done          | On a phone held upright: a thumb stick in the lower left that jumps under the thumb and walks slower on a light push, a large cast and reel button in the lower right, and two camera buttons above it. All drawn as pixel art in code. The catch card moves up out of the thumbs' way, the readout shrinks, and a Demo button stands in for the keyboard. `pnpm dev:phone` lets a phone on the same Wi-Fi open the demo. Tested in an emulated phone with a mouse and with made-up touches, including two at once, on WebGPU and WebGL 2. Not tried on a real phone: real fingers, notches, the address bar, and screens with uneven pixel ratios are all unchecked. The owner needs to try it on a phone. Accepted by the owner and merged.                                                                                                                                                                                                                                                                                                                                                                                                 |
| 0.19     | First version | Two candidate fonts of Fishly's own, Regular and Narrow, drawn in code with every keyboard character. One sample menu (M, or Menu under Demo on a phone): a bag with a list to pick from, wrapped details, a line of digits and marks, and buttons, all pixel art. Buttons in the menu switch the font and step the text size through 1.5, 2 and 3 points per text pixel. Looked at on desktop and an emulated phone, where the smallest size could not be judged by eye because the screenshots are halved; the canvas was checked by numbers to map one to one onto screen pixels. The owner chooses the font and the smallest size, on a real phone. Accepted by the owner and merged; the font and smallest size are still to be chosen.                                                                                                                                                                                                                                                                                                                                                                                                  |
| 0.20     | First version | The readout shows frames a second, the average frame and the slowest 1 in 100. A measurement (K, or Measure under Demo, or `?bench`) runs low, medium and high in turn, times ordinary frames, and finds what one frame costs by drawing it several times over; a button repeats it on the other renderer. From a dev server the numbers are added to `docs/results-runs.txt`. `pnpm dev:phone` now serves over https so a phone can use WebGPU. `docs/results.md` has the method, the development desktop's numbers and the steps for the owner. Building this showed the earlier cost figure (0.2 ms on every level) was wrong and why. Not done: the task asks for one laptop and one phone, and only the development desktop is measured. The https address could not be opened from the built-in browser, which refuses the home-made certificate.                                                                                                                                                                                                                                                                                       |
| 1.1      | Done          | The game data has a home, `packages/content`: the 8 areas, 6 rarities, the first 12 Lanternquay fish and a three-step ladder of 3 rods. The owner chose that fish get stranger with rarity, that how and when a fish bites stays on the server, and the plain rod ladder. A checker runs on every build and in the tests; a broken rule stops the build and names the entry (tried with two bad values). The public half is all the client can import, tests guard that, and the built client was searched and holds none of the secret half. The demo now takes its fish from the data: `F` steps through all 12 and the card says the rarity. `pnpm pacing` compares the written fish with the targets. Looked at on desktop and an emulated phone. Nothing uses the secret half, the rods or the prices yet; that starts with task 1.2. Accepted by the owner on 2026-12-20 and merged                                                                                                                                                                                                                                                     |
| 1.2      | Done          | `packages/shared` holds the rules that decide a catch, all from one seed: which fish bites (rarity by tier, shifted by luck under a ceiling, then shares and preferences), how heavy it is (Tiny, ordinary or Giant, in whole grams), what it sells for, its XP, and the wait for the bite. The owner decided that a rod never hooks a species whose lightest fish is heavier than its Strength, the same rule as Fisch, and that variants wait for milestone 2. The level curve and the catch numbers are game data, checked like the rest. 47 tests: the same seed gives the same catch, 60,000 seeds match the odds table, luck never passes a ceiling. A test found that a fish alone in its rarity ignored its preferred time; fixed. `pnpm pacing` now plays 20,000 casts per rod, water and time of day through these rules, and prices and base XP were raised to meet the targets. Nothing calls the rules yet except tests and the pacing script; the reel is task 1.3. Accepted by the owner on 2026-12-20 and merged                                                                                                              |
| 1.3      | First version | `packages/shared` holds the reel fight: a bar with momentum that bounces off the ends, progress that fills with the fish inside the bar and falls with it outside, and a fish path for each of four behaviours (drifter, darter, diver, sulker), scaled by the fish's tempo and the rod's Calm. The owner decided that any fish can be lost, that a clean catch forgives a moment outside the bar, and that a fish fights the same from start to finish. The server's replay of a record of presses gives the same result as playing it live, and the reel code is held to arithmetic that every browser does identically. The numbers are game data: the bar's in the public half, the fish movement in the secret half. `pnpm reel` plays every fish with stand-in players, and `pnpm pacing` now takes fight length, landing and clean rates from them. 46 new tests. Nothing draws or plays the reel yet, so its feel is untested by a person; that is task 1.4                                                                                                                                                                           |

Every task of milestone 0 is built. What is left needs the owner: frame rates from a real laptop and phone (0.2 and 0.20), and the choice of font and smallest text size (0.19). Milestone 1 tasks from 1.4 on are not started.

## 1. How the work runs

- Claude writes and verifies the code. The owner directs, plays each build and accepts or rejects it.
- One task is one branch and one pull request on the private GitHub repository.
- A task is done when all of these hold:
  1. Automatic checks pass: types, lint, unit tests, build.
  2. Claude has run it in a browser at a desktop size and a portrait phone size and looked at the result.
  3. Anything that decides an outcome has a unit test.
  4. The docs still match. A changed decision is recorded in the design bible.
  5. The owner has tried it and said yes.
- Tasks in different folders can run in separate Claude sessions at once. Two sessions never edit the same files.
- Before starting a feature, check section 16 of the design bible and ask the owner about anything open that the feature touches.

## 2. Things only the owner can do

| When               | Task                                                                              |
| ------------------ | --------------------------------------------------------------------------------- |
| Setup              | Create the private GitHub repository, or authorise the GitHub tools so Claude can |
| Milestone 0        | Test on at least one real mid-range phone, and judge the look                     |
| Milestone 0        | Choose animation style, font and tone from the demo                               |
| Milestone 1        | Open accounts with a host and a database provider, and buy a web address          |
| Milestone 1        | Register sign-in apps with Google and Discord                                     |
| Milestone 1        | Approve each sound pack and its licence                                           |
| Milestone 4        | Invite testers and collect their feedback                                         |
| Before milestone 5 | Get a lawyer's review of the age gate, privacy policy, terms and chat rules       |
| Before milestone 5 | Check that the name "Fishly" is free to use                                       |
| Milestone 6        | Open a payment account and choose or commission signature music                   |

## 3. Setup

| #   | Task                                                       | Size | Done when                             |
| --- | ---------------------------------------------------------- | ---- | ------------------------------------- |
| S1  | Git repository, private GitHub remote, ignore file         | S    | First commit is on GitHub             |
| S2  | pnpm workspace, strict TypeScript, lint, formatter, Vitest | S    | An empty test passes in every package |
| S3  | Automatic checks on every pull request                     | S    | A failing test blocks a merge         |
| S4  | Empty client: Vite, Three.js, one spinning shape           | S    | Opens in the built-in browser         |
| S5  | Pin every dependency to an exact version                   | S    | Lock file committed                   |

## 4. Milestone 0: visual demo

Goal: prove the look and the frame rate on desktop and phones before any gameplay. Section 4 of `docs/rendering.md` lists the questions this must answer.

| #    | Task                                                                             | Size | Done when                                                  |
| ---- | -------------------------------------------------------------------------------- | ---- | ---------------------------------------------------------- |
| 0.1  | Low-resolution render target scaled up by a whole number                         | S    | A test scene shows crisp square pixels at any window size  |
| 0.2  | Renderer comparison: WebGPU against WebGL 2                                      | S    | Frame times recorded for both on desktop and a phone       |
| 0.3  | Camera: no perspective, angled, 45-degree turns, pixel snap with sub-pixel shift | M    | No shimmer while the camera glides over a static scene     |
| 0.4  | Toon material, palette, snapped shadow map                                       | M    | Stepped lighting and stable shadow edges                   |
| 0.5  | Outline and edge-highlight pass                                                  | M    | Clean outlines on the dock scene from all eight angles     |
| 0.6  | Model kit: scenery built by script in Blender, painted from one palette          | M    | Three props from the kit match the palette                 |
| 0.7  | Dock scene: terrain, dock, a few buildings and props                             | M    | A composed scene worth a screenshot                        |
| 0.8  | Water: waves, depth colour, foam, ripples, refraction                            | L    | Water reads well at midday and at night                    |
| 0.9  | Water reflections for high quality                                               | M    | Mirrored scene visible in calm water                       |
| 0.10 | Day and night, colour grades, cloud shadows, height fog                          | M    | A full day cycle with no ugly moment                       |
| 0.11 | Character from parts: idle, walk, cast                                           | L    | A character walks the dock and casts                       |
| 0.12 | Smooth and stepped animation, switchable                                         | S    | Owner can compare both live                                |
| 0.13 | Fish generator, first version: three species from parameters                     | M    | Three clearly different fish, one of them Shiny            |
| 0.14 | Fish shadows in water                                                            | S    | A shoal drifts under the surface                           |
| 0.15 | Grass, wind, splash particles                                                    | M    | The scene moves in the wind                                |
| 0.16 | Light shafts and glow for high quality                                           | M    | Both can be toggled; cost measured                         |
| 0.17 | Quality levels and device detection                                              | M    | Three levels selectable; a phone picks a sensible one      |
| 0.18 | Portrait layout and touch controls                                               | M    | Walking and casting work with thumbs                       |
| 0.19 | Pixel font and one sample menu                                                   | S    | Readable on a phone at the smallest size                   |
| 0.20 | Frame-time overlay and a written results page                                    | S    | Numbers for one laptop and one phone are in the repository |

**Exit:** stable pixels while moving; 60 frames a second on a mid-range laptop; 30 or more on a mid-range phone in portrait.

**Owner decisions at exit:** animation style, font, tone curve, internal resolution, and which renderer phones use.

Tasks 0.8 to 0.10, 0.11 to 0.14, and 0.19 touch different files and can run in parallel once 0.1 to 0.5 are in.

## 5. Milestone 1: one island, online

Goal: Lanternquay, 12 fish, the full cast-reel-sell-upgrade loop, with other players, on a public address.

| #    | Task                                                                                             | Size | Done when                                                       |
| ---- | ------------------------------------------------------------------------------------------------ | ---- | --------------------------------------------------------------- |
| 1.1  | Content schema and first data: 12 fish, 3 rods                                                   | M    | Bad data fails the build with a clear message                   |
| 1.2  | Seeded randomness and catch formulas in the shared package                                       | S    | Tests show the same seed gives the same catch                   |
| 1.3  | Reel simulation with four behaviours                                                             | L    | Tests cover escapes, clean catches and replay                   |
| 1.4  | Fishing loop in the client against a local simulation                                            | L    | Cast, wait, tell, reel, reveal all feel right offline           |
| 1.5  | Game room: join, leave, movement sync, smoothing of other players                                | L    | Two browsers see each other walk                                |
| 1.6  | Server-decided fishing using the protocol in the architecture doc                                | L    | The client never receives the species early; replay test passes |
| 1.7  | Database, tables and migrations                                                                  | M    | Accounts, players, items and coin ledger exist                  |
| 1.8  | Sign-in, age gate, display name filter                                                           | L    | A new player can sign in with Google, Discord or email          |
| 1.9  | Minimal character creator                                                                        | M    | Look is saved and shown to others                               |
| 1.10 | Selling, rod shop, fish bag                                                                      | M    | Coins change only through the ledger                            |
| 1.11 | Chat: filter, rate limit, mute, block, report                                                    | L    | Reports are stored with context                                 |
| 1.12 | Lanternquay: town, merchant, docks, fishing spots                                                | L    | The island is complete enough to explore                        |
| 1.13 | Guided first catch                                                                               | M    | A new tester reaches a second rod without help                  |
| 1.14 | Interface: fishing display, bag, shop, chat, for desktop and portrait                            | L    | Every screen usable with thumbs                                 |
| 1.15 | First sounds: water, cast, bite, reel, catch                                                     | M    | Licensed, recorded and playing                                  |
| 1.16 | Hosting: client, game server in North America, database, test copy, error reports, daily backups | L    | The game is reachable at its web address                        |
| 1.17 | Load test with 20 simulated players, and a reel test on a slow connection                        | M    | Results written down; reel still fair with delay                |

**Exit:** two people on different networks fish together, and their progress is still there the next day.

Client tasks (1.4, 1.12, 1.14, 1.15) and server tasks (1.5 to 1.8, 1.11) can run in parallel after 1.1 to 1.3.

## 6. Milestone 2: progression core

Goal: a new player has clear goals for 20 hours.

| #    | Task                                                             | Size |
| ---- | ---------------------------------------------------------------- | ---- |
| 2.1  | XP, levels and level-up rewards                                  | M    |
| 2.2  | Collection book with reveal-by-mastery                           | L    |
| 2.3  | Species mastery and quick-reel                                   | M    |
| 2.4  | Weight, Giant, Tiny, Shiny with guarantee, Blessed               | M    |
| 2.5  | Loadout: bait, bobbers, charms                                   | L    |
| 2.6  | Bag upgrades                                                     | S    |
| 2.7  | Clocks: day and night, weather, seasons, and fish preferences    | L    |
| 2.8  | Boats: buying, summoning at docks, sailing, floating on waves    | L    |
| 2.9  | Open sea: loading and unloading islands while sailing            | L    |
| 2.10 | Coral Steps with 19 species and its gate                         | L    |
| 2.11 | Remaining four reel behaviours                                   | M    |
| 2.12 | Fish generator, full version: all body shapes, fins and patterns | L    |
| 2.13 | Aquarium hall: tanks, placing fish, swimming behaviours          | L    |
| 2.14 | Aquarium income, collecting in person, visiting, guest book      | L    |
| 2.15 | Rods up to eight, including the first-shop sidegrades            | M    |
| 2.16 | Full character creator with parts and colours                    | L    |
| 2.17 | Economy script: coins in and out per hour across the whole climb | M    |

**Exit:** a fresh account has something new to aim for in every hour of its first 20.

## 7. Milestone 3: social and economy

Goal: a full server can summon and beat a boss.

| #    | Task                                                                  | Size |
| ---- | --------------------------------------------------------------------- | ---- |
| 3.1  | Friends and join-a-friend                                             | M    |
| 3.2  | Trading: items only, level 20, two-step confirm, permanent log        | L    |
| 3.3  | Duplication tests for trading and inventory                           | M    |
| 3.4  | Guilds: creation, members, chat, tag                                  | L    |
| 3.5  | Guild weekly goals, ranking and shared aquarium hall                  | L    |
| 3.6  | Leaderboards: heaviest per species, collection completion             | M    |
| 3.7  | Shrines and offerings with server-wide cooldowns                      | L    |
| 3.8  | Mistmere Fen with 19 species and its collection gate                  | L    |
| 3.9  | Boss system: Stir meter, shared stamina, rewards for all              | L    |
| 3.10 | First boss with phases                                                | L    |
| 3.11 | Enchanting: relics, altar, non-repeating pool, one slot               | M    |
| 3.12 | Crafting: parts, recipes, visible guarantees                          | L    |
| 3.13 | Crab traps                                                            | M    |
| 3.14 | Boat nets                                                             | M    |
| 3.15 | Quest framework, the first three area questlines, repeatable requests | L    |
| 3.16 | Weekly task pool with rerolls                                         | M    |
| 3.17 | Emotes, sitting, showing off a catch, titles                          | M    |
| 3.18 | Hazards and waking at a shrine                                        | M    |
| 3.19 | Input scoring for automation, limiting trades and leaderboards        | L    |

**Exit:** twenty testers on one server fill the Stir meter, beat the boss, and each receives a reward.

## 8. Milestone 4: closed test

Goal: invited players reach area 4 without getting stuck.

| #   | Task                                                             | Size |
| --- | ---------------------------------------------------------------- | ---- |
| 4.1 | Emberjaw Caldera with 19 species, lava fishing and its gear gate | L    |
| 4.2 | Moderation screen: reports, mute, suspend, ban, appeals record   | L    |
| 4.3 | Anonymous gameplay events and a simple results page              | M    |
| 4.4 | Balance pass using real catch and coin data                      | L    |
| 4.5 | Phone performance pass across all four areas                     | M    |
| 4.6 | Restore the database from a backup, as a drill                   | S    |
| 4.7 | Tester rules and a feedback channel                              | S    |
| 4.8 | Invite system for the closed test                                | S    |

**Exit:** testers reach Emberjaw Caldera, and the data shows where the pacing differs from the targets.

**Scope check:** compare effort so far with the sizes above. Decide with the owner whether to build all four remaining areas before the open beta or to open with fewer.

## 9. Milestone 5: open beta

Goal: the complete game, open to everyone, with progress that carries into launch.

| #    | Task                                                              | Size |
| ---- | ----------------------------------------------------------------- | ---- |
| 5.1  | Frostspire Reach                                                  | L    |
| 5.2  | Stormcrown Isles and the second boss                              | L    |
| 5.3  | The Sunken Choir, diving as travel, underwater look               | L    |
| 5.4  | The Godsdeep and the final boss                                   | L    |
| 5.5  | Rods up to 25, second enchant slot, all charms                    | L    |
| 5.6  | Remaining area questlines                                         | L    |
| 5.7  | Accessibility options                                             | M    |
| 5.8  | Photo mode                                                        | M    |
| 5.9  | Running many servers at once, and placing players on them         | L    |
| 5.10 | Security review: trades, inventory, sign-in, chat                 | L    |
| 5.11 | Account deletion and data export                                  | M    |
| 5.12 | Legal review applied: age gate, privacy policy, terms, chat rules | M    |
| 5.13 | Full balance pass against the 430 and 645 hour targets            | L    |
| 5.14 | Cosmetics system: owning, equipping, previewing                   | L    |

**Exit:** anyone can sign up; nothing in the game needs resetting before launch.

## 10. Milestone 6: launch

| #   | Task                                                           | Size |
| --- | -------------------------------------------------------------- | ---- |
| 6.1 | Cosmetics shop with direct prices and a payment provider       | L    |
| 6.2 | First set of cosmetics for sale                                | L    |
| 6.3 | Signature music tracks                                         | M    |
| 6.4 | Website front page, rules, support contact                     | M    |
| 6.5 | Final phone and desktop polish                                 | L    |
| 6.6 | Launch checklist: backups, monitoring, capacity, rollback plan | M    |

After launch: a new area every 2 to 3 months, the festival system and the first festival, then the items in section 16 of the design bible.

## 11. Checklist for building an area

Every area repeats the same steps, so the eighth should go much faster than the first.

1. One-page theme sheet: mood, palette, landmark, patron god.
2. Terrain and water type.
3. Props and buildings, imported through the asset pipeline.
4. Seventeen rod species and two trap species: data, generator settings, behaviours, preferences.
5. Blessed variant look for the area.
6. Rods, bait and charms that belong here.
7. The gate that opens it, and the gate it sets for the next area.
8. Characters, questline and repeatable requests.
9. Merchant, dock and shrine with its offerings.
10. Aquarium habitat and decor themed on the area.
11. Music, ambience and colour grades for day, night and weather.
12. Row in the pacing script, then a balance check.
13. Play-through on desktop and on a phone.

## 12. Risks

| Risk                                       | Why it matters                                                   | Response                                                                       |
| ------------------------------------------ | ---------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Eight areas is too much for one developer  | Largest piece of work in the plan                                | Scope check after milestone 4; the area checklist; fish built in code          |
| Phones cannot hold the frame rate          | Half the audience                                                | Milestone 0 measures it before anything else is built                          |
| Outlines need heavy hand-tuning            | The reference article says a perfect outline may not be possible | Find out in task 0.5; adjust model style to suit                               |
| The reel feels unfair with network delay   | Core of the game                                                 | Tested in 1.17 on a slow connection                                            |
| Duplication bugs once trading exists       | Ruins an economy quickly                                         | Unique item ids, single-transaction trades, tests in 3.3, review in 5.10       |
| Macros, with no idle mode and no idle kick | Inflates coins and leaderboards                                  | Server-decided catches, drifting shoals, quiet scoring in 3.19                 |
| Open chat with young players               | Legal and safety exposure                                        | Age gate, filter, reports, moderation screen, lawyer's review before open beta |
| Coin inflation with no trade tax           | Prices lose meaning                                              | Coins untradeable, ledger, economy script in 2.17, balance passes              |
| Libraries change under the project         | WebGPU renderer and Colyseus move fast                           | Exact pinned versions; look up current docs before writing against them        |
| A 600-hour grind is balanced by guesswork  | Players quit or finish too fast                                  | Pacing script now, real data from milestone 4                                  |
