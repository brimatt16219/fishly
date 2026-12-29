# Fishly architecture

Version 0.3, 2026-12-20. The client's visual demo and the first game data are built; the server is not. This is the technical plan behind `docs/design-bible.md`; tasks are in `docs/build-plan.md`.

## 1. Stack

Versions are the latest on npm on 2026-12-17. Pin exact versions when installing; the Three.js WebGPU renderer and Colyseus both change between releases.

| Part            | Choice                   | Version              | Why                                                                                            |
| --------------- | ------------------------ | -------------------- | ---------------------------------------------------------------------------------------------- |
| Language        | TypeScript, strict       | 7.1.2                | One language for client, server and shared rules                                               |
| Package manager | pnpm workspaces          | 12.25.1 installed    | Several packages in one repository                                                             |
| Runtime         | Node                     | 26.13.1 installed    |                                                                                                |
| Build           | Vite                     | 8.4.4                | Fast reloads while tuning visuals                                                              |
| 3D              | Three.js                 | 0.187.0              | Largest browser 3D library. WebGPU renderer with WebGL 2 fallback                              |
| Interface       | HTML and CSS with Preact | 11.3.0               | Sharp text at any scale, small download, easy layouts for portrait and desktop                 |
| Multiplayer     | Colyseus                 | 0.18.x, schema 5.0.x | Server-authoritative rooms with state sync. 0.18 adds client prediction and lag compensation   |
| Database        | PostgreSQL with Drizzle  | drizzle-orm 0.45.4   | Transactions for trades and inventory                                                          |
| Sign-in         | Better Auth              | 1.7.31               | Emailed codes, Google and Discord. Its tables live in our database through its Drizzle adapter |
| Tests           | Vitest, Playwright       | 5.1.2, 1.66.0        | Unit tests for rules; browser tests for the client                                             |
| Audio           | Web Audio API directly   |                      | Needed for layered music and reverb                                                            |

Not used:

- **Phaser and PixiJS.** Both are 2D engines. The world is 3D and the interface is HTML.
- **A physics engine.** Walking, boats and bobbers need only simple custom movement. Revisit if floating props are added.

## 2. Repository layout

Every folder exists. `apps/server` holds the game server, the island room, fishing, the database and sign-in.

```
apps/client      Browser game: rendering, input, interface, audio
apps/server      The game server: the island room, fishing, the database, sign-in. Later: moderation
packages/shared  Rules used by both sides: reel simulation, formulas, message types
packages/content Game data: fish, rods, areas, bait, enchants, prices
tools/balance    Pacing and economy scripts
tools/models     Blender scripts that build every scenery model
docs             Design bible, rendering plan, this file, research
```

Rules:

- Game content is data in `packages/content`. Its checker, `src/validate.ts`, runs when the project builds and in the tests; a broken rule stops the build and says which entry and why. Adding a fish should not need new code.
- The data has two halves with two doors. `@fishly/content` is the public half, which the client may import: names, looks, rarity, weights, prices, rod stats. `@fishly/content/secret` says where, when and how often each fish bites and how it fights; only the server and the balance tools import it. A test fails if anything in the client imports the secret door, or if the public half can reach a secret file.
- Anything that decides an outcome lives in `packages/shared` and runs on the server. The client may run the same code to predict, never to decide.
- `packages/shared` is handed the game data as an argument and imports only types from the secret half, so the client can use its other rules without carrying the secrets. A test checks that, and that nothing in it uses `Math.random` or the clock.
- A catch is decided by one whole-number seed. Each decision in it (which fish, its size class, its weight, the wait) draws from its own named stream under that seed, so adding a new kind of roll later does not change what the old ones give. The server makes the seed from real randomness for each cast.
- Weights are whole grams and waits whole milliseconds, so records and sums are exact.
- Rendering code never imports server code, and the server never imports Three.js. A test fails if anything under `apps/client/src` names `@fishly/server`. The browser reaches the server only over the network, with Colyseus's client, `@colyseus/sdk`.

## 3. Who decides what

The server decides everything of value. The client draws and sends inputs.

| Thing                                    | Decided by                | Notes                                                                              |
| ---------------------------------------- | ------------------------- | ---------------------------------------------------------------------------------- |
| Which fish bites, its weight and variant | Server                    | The client is not told until the reveal                                            |
| What the book shows about a fish         | Server                    | Sent as the player's mastery of that fish allows                                   |
| Quick-reel, the mastery price and titles | Server                    | Worked out from the player's saved catches of the species                          |
| The reel fight                           | Server                    | See section 4                                                                      |
| Coins, XP, inventory, trades             | Server                    | Every change inside a database transaction                                         |
| Weather, time, shoals, boss meter        | Server                    | Synced to all clients in the room                                                  |
| Player and boat position                 | Client, checked by server | The server rejects impossible speed and entry to locked areas. See below for boats |
| Camera, effects, sound                   | Client                    |                                                                                    |

**Boats (task 2.8).** A boat's place on the sea is in the room's shared state under its owner's id. A player aboard has their own place given on the boat, in metres from its middle with the bow at +z, so walking on a moving deck is the same check as walking on land. The owner's page runs the sailing rules (`packages/shared/src/sail.ts`) and reports about ten times a second; the room allows a little more than the boat's speed, looks along the whole way for docks and land, and sends the boat's place back when it disagrees. Calling, boarding, taking the helm and stepping ashore are decided by the room and answered with where the player now is. Every other page draws the boat on a spring that follows the reports, because a passenger sees any unevenness as the whole sea stuttering.

**Raised ground (task 2.10).** The walk map is flat: it knows nothing of height. An island with several levels is made of outlines, and `packages/content/src/maps/edges.ts` turns each edge into walls with openings where stairs and bridges are, so a step is climbed only by its stairs. The page finds how high a player stands by looking down at the models (`Footing.ts`). For another player whose height it does not yet know, it takes the highest ground there.

**One sea (task 2.9).** Every island stands in one sea with one set of coordinates, in metres from the middle of Lanternquay, and one joined walk map (`SEA_MAP` in `packages/content`) serves the page and the room. Joining the maps rather than changing room keeps a boat, its crew and the chat together all the way across. The map answers quickly however large it grows: each outline and walkway is tried only if its box holds the spot, and open water is passed over in 32 m squares. The room knows all of the sea all of the time. Only the page loads and unloads, because only drawing costs anything (see `docs/rendering.md`).

A player's **sea chart** is a list of place ids on their row in `players`. The room adds a place when it has the player standing on it, saves it, and sends the whole list with the new one named. The page never says where it has been.

**Fish one can see (task 5.44).** The room keeps the outlines that swim about (`apps/server/src/room/Passers.ts`), only where somebody is, and rolls where each comes. Where a fish of a school is at any moment follows from the school's seed and its age (`packages/shared/src/passers.ts`), so a page is sent some 100 bytes when one comes near and nothing while it swims, and page and room agree on every fish. On the channel `passers` a page hears of those within 62 m: which came, which went, and which fish turned to a bobber, went back or was taken. No species is ever chosen for an outline, so none can leak; how long one stays and when a bobber will be taken are not sent. A cast is told only which outline it came down beside (`seen`), and the catch is rolled from that as from any other condition.

**Shoals and finds (task 2.9).** The room keeps the shoals of the open sea (`apps/server/src/room/Shoals.ts`): each follows a course worked out from a seed by `packages/shared/src/shoals.ts`, and its place is in the shared state, written once a second. A bobber's water is asked of the room, which adds the shorter wait if a shoal covers it. What floats is each player's own and is sent to them alone (`Finds.ts`). The room floats something ahead of a boat that is under way, takes it up when the boat's side comes within 3 m, and rolls what was in it; the page only shows it. The page asks to dig, and the room checks that the player stands at their map's spot. Coins go through the ledger like any others. The hour's count, the map and the chests dug are on the player's row, saved before the page is told.

## 4. The reel over the network

Goals: feel instant, never reveal the answer early, and be checkable by the server.

1. The client sends a cast: where the player stands, which way they face, and the power.
2. The server works out where the bobber lands and which water that is, rolls the fish and a random seed, and keeps both private. It answers with the water only.
3. During the wait the server may send a nibble or two. They carry nothing.
4. At the bite, the server sends the tell, which is the size of the splash and how the bobber moves, and from Rare up how rare the fish is (task 5.93). That goes to its player alone and not a moment sooner; which fish it is stays with the server. The client has a short time to answer with a hook. A fish let go, however it is let go, makes the next bite come later by what its fight would have taken (`waryFor` in `packages/shared/src/bite.ts`), so nobody earns by leaving the plain ones: `pnpm choosy` plays both.
5. During the fight, the server streams the fish marker's path slightly ahead of time.
6. The client moves the player's bar immediately on input, and sends each press and release with its step number.
7. When its own fight ends, the client says so. The server replays the inputs through the shared simulation and decides the result.
8. The server sends the reveal and writes the catch to the database.

The simulation in `packages/shared` must be deterministic: fixed step, seeded randomness, no use of wall-clock time.

How `packages/shared` meets this:

- `startFight` takes the catch's seed and gives the fight's numbers (bar width, fill rate and so on, already worked out per step) and the fish's path. The server sends the numbers to the browser at the bite, so both sides step with the very same values. They give away how long the fish fights and nothing else.
- The fish's path depends only on the seed, the fish and the rod's Calm, never on the player's input. That is what lets the server work it out ahead of time for step 4 without sending the seed.
- The browser's record of input is the list of step numbers at which the input changed. `replayReel` plays it and gives the result; it refuses anything that is not whole step numbers in rising order. Calling `startFight` again with the same arguments gives the same path from its start.
- The fight uses only adding, multiplying, dividing, comparing and rounding. Powers, sines and logarithms may differ in the last digit between JavaScript engines, and one digit is enough to disagree about whether the fish was inside the bar. A test refuses them in the reel code.
- A test plays every fish live, as a browser would, then replays the record as the server would, and expects the same result.

The messages, all in `packages/shared/src/messages.ts`:

| From   | Message                         | Says                                                                   |
| ------ | ------------------------------- | ---------------------------------------------------------------------- |
| Client | `cast` x, z, facing, power      | A cast from here. Power is 0 to 1                                      |
| Client | `hook`                          | The press at the bite                                                  |
| Client | `input` step                    | The reel input changed on this step                                    |
| Client | `done`                          | The client's own fight is over                                         |
| Client | `cancel`                        | The line is pulled in before a bite                                    |
| Client | `equip` rodId                   | Change rod, between casts                                              |
| Server | `welcome` rodId, standing       | On joining: the rod in hand, level, XP and species count               |
| Server | `refused` reason                | The cast came to nothing, with a sentence for the player               |
| Server | `fishing` habitat               | The bobber landed in this water                                        |
| Server | `nibble`                        | Twitch the bobber                                                      |
| Server | `bite` tell, rarity             | Splash size 1 to 3 and the bobber's motion; the rarity from Rare up    |
| Server | `missed`                        | The hook came too late                                                 |
| Server | `fight` setup, path             | The fight's numbers and the first second and a half of the fish's path |
| Server | `path` from, path               | More of the path, starting at this step                                |
| Server | `result` landed, fish, standing | The reveal: species, weight, size class, worth, XP, clean, new or not  |
| Server | `result` escaped, late          | The fish is gone. It is not named. `late`: the presses came too late   |
| Server | `equipped` rodId                | The rod now in hand                                                    |

`FishingHost` in `apps/server` is one player's fishing as the server runs it. Its connection, timers, clock, seed and map of the water are handed to it, so the tests drive it with a hand-wound clock and the island room uses it unchanged. What it checks:

- A message that is not exactly one of the shapes above is dropped.
- A hook counts only between the bite and the end of its window. The player has the cast rules' `hookSeconds` (1.5) on their own screen, which the browser keeps to, so the window is the same on every connection; the server waits that long and 1 second more (`bite.lateSeconds`, secret) for the bite to travel out and the press to come back. Task 1.17 raised that from a quarter of a second, which lost every bite on a round trip over about 1.4 seconds.
- Reel inputs must be whole step numbers that rise, and none may name a step whose path has not been sent. Anything else loses the fish.
- The result comes from the server's own replay, never from the client's word. A fight that claims to have finished sooner than its steps take in real time, less half a second for delay, loses the fish.
- A client that goes quiet loses the fish 10 seconds after the fight's longest possible length.

- A press, or the end of the fight, that arrives more than 2 seconds after its step was due loses the fish, with `late` in the result. A step is due at the fight's start on the server plus the step's time, so the allowance covers the round trip and any stall in the browser; a cheat that slows its clock to react better runs out of it within seconds. The owner chose 2 seconds (task 1.6). The slow-connection test of task 1.17 checks it on a real poor connection.
- If the connection drops, the room calls `drop()`: whatever is on the line is gone at once, without a message, since the browser cannot hear one. The browser works it out for itself.

The cast's landing point uses a sine and a cosine, which may differ in the last digit between engines. Only the server's answer decides the water, and the client's is used for drawing, so the two never need to agree exactly.

It also tells the room what bystanders may see (a `Sight`): the line going out with the bobber's spot, the bite's tell, the fight starting, the line coming in, and a landed fish. The landed fish is told only after the catcher has been sent the reveal.

Task 1.17 tried the reel at round trips up to 2.4 seconds with `pnpm load slow` (section 6 of `docs/results.md`). The 2 seconds held: no fight was lost as late up to a 1-second round trip, one in twenty at 1.6 seconds. Real phones on poor connections are still the owner's to try once the game is online.

## 5. Rooms and servers

- One Colyseus room is one game server of about 20 players and covers the whole sea.

**Quests (task 3.1).** What a quest is lives in the game data and what moves it on in `packages/shared/src/quests.ts`: `questAfter` takes a player's record and something the room saw them do (landed a fish, stood somewhere, saw to a spot, solved a puzzle, told somebody) and gives the record after it. The room alone feeds it, from its own knowledge of where the player stands, what they landed in which water, and what is in their bag; the page asks to take a quest, tell somebody, use a spot or touch a puzzle's piece, and is told the whole list again whenever something changed. Prizes and progress are saved in one transaction. The state of a puzzle is each player's own. It is saved with the quest each time a piece comes right or goes wrong, so a break or a dropped connection does not undo it, and that it was solved is part of the quest. Its answer stays with the server, which says only which pieces are right now. A fish asked for by a townsperson is picked by the room from the giver's own waters and kept until it is brought or turned down. The page draws what a step says there is to see (`sight` in the game data) from the list alone: lights that go round while the hour holds, or a burst as the step ends.

### The island room (task 1.5)

`pnpm dev` starts two programs: the game server (`apps/server/src/main.ts`, on port 2567, restarted by Node when a server file changes) and the page's development server. The page reaches the game server through its own address at `/game`, which Vite passes on, WebSocket included; so a phone on `pnpm dev:phone`'s `https` address needs nothing more. The game server's port can be changed with `FISHLY_GAME_PORT`, not `PORT`, which tools set for the page.

`IslandRoom` (room name `island`) holds 20 players; `joinOrCreate` fills an existing room first, and the 21st player opens another. It lives in memory: when the last player leaves, it and everything in it are gone.

| State, synced to every browser | Holds                                                                                                                                                                     |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `players`, by session id       | Name, look (as JSON), place and facing, the line (`stowed`, `out`, `bite`, `fight`), the bobber in use, a count of casts, the bobber's spot, the bite's splash and motion |
| `hour`, `paused`, `speed`      | The room's clock. The hour is written once a second; browsers run it between                                                                                              |

| Message (`ROOM` in `messages.ts`)                                                             | From   | Says                                                                                                                                                                                                                                                                                         |
| --------------------------------------------------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fishing`                                                                                     | Both   | The fishing messages of section 4, for this player's `FishingHost`                                                                                                                                                                                                                           |
| `move` x, z, facing                                                                           | Client | Where the player is. Sent up to 10 times a second while it changes                                                                                                                                                                                                                           |
| `move` x, z, facing                                                                           | Server | A correction: the move was farther than walking allows, and this is where it stopped                                                                                                                                                                                                         |
| `look`                                                                                        | Client | A new look, checked part by part by `readLook` against the look catalogue                                                                                                                                                                                                                    |
| `look` ok or problem                                                                          | Server | The answer: `not-a-look`, `body` (a body part changed), `away` (not at a wardrobe) or `unearned`                                                                                                                                                                                             |
| `bag` sell, sellAll, release, favourite, buy, buyBait, buyBobber, buyBag, bait, bobber, charm | Client | A `BagRequest`, checked by `readBagRequest`: item ids are UUIDs, rod ids are content ids                                                                                                                                                                                                     |
| `bag` bag, sold, bought, earned, refused                                                      | Server | A `BagMessage`: what the player carries (coins, capacity, fish, rods, bait, bobbers, charms, and which are in use), what they have just earned, or the answer to a request. The problems are `away`, `favourite`, `coins`, `level`, `owned`, `unknown`, `empty`, `full`, `slots` and `order` |
| `chat` say, report, block, unblock                                                            | Client | A `ChatRequest`, checked by `readChatRequest`, which also cleans what is said (`cleanChat`): no unseen characters, one space at a time, at most 120 characters                                                                                                                               |
| `chat` line, refused, reported, blocked                                                       | Server | A `ChatMessage`: a line to show, why a request was turned down, a report received, or the player's blocked list                                                                                                                                                                              |
| `shown` playerId, fishId, grams, size                                                         | Server | Another player landed this fish. Sent to everyone but the catcher                                                                                                                                                                                                                            |
| `quest` take, tell, use, touch, request, deliver, pass                                        | Client | A `QuestRequest`, checked by `readQuestRequest` and by where the player stands                                                                                                                                                                                                               |
| `quest` quests, puzzle, step, done, paid, refused                                             | Server | A `QuestMessage`: every quest taken and every fish asked for, how one puzzle stands, a step or a quest finished, a delivery paid, or why a request was turned down                                                                                                                           |
| `bench` make, follow; made, refused                                                           | Both   | A `BenchRequest` up, a `BenchMessage` down. The page greys a button by the same rule, `whyNot`                                                                                                                                                                                               |
| `trap` set, empty, bait, lift; traps, emptied, refused                                        | Both   | A `TrapRequest` up, a `TrapMessage` down: how many fish are in each and when the next comes, never which. Buoys are in the shared state, for all                                                                                                                                             |
| `net` wear, drop, pull; down, holding, haul, refused                                          | Both   | A `NetRequest` up, a `NetMessage` down                                                                                                                                                                                                                                                       |
| `altar` enter, leave, draw, buy, lantern; altar, left, drew, bought, refused                  | Both   | An `AltarRequest` up, an `AltarMessage` down. A draw says what the page shows the rod wearing, and is refused if that has changed. The seed is made for the one draw and never sent                                                                                                          |
| `week` look, swap; week, done, refused                                                        | Both   | A `WeekRequest` up, a `WeekMessage` down                                                                                                                                                                                                                                                     |
| `clock` hour, paused, fast                                                                    | Client | Development only: set the room's clock. Ignored unless the server was started with development tools                                                                                                                                                                                         |

- Movement is decided by the browser and checked by the room (`room/movement.ts`): a move may be as long as walking allows since the last one, with 25% to spare and 0.3 seconds for lateness, counting at most one second of standing still. Nobody goes more than 120 metres from the island's middle. A move must also fit the island's walk map (`WalkMap` in `packages/shared/src/walk.ts`, from `packages/content/src/maps`): on land, wading near it or on a dock, clear of anything that blocks, and not through a wall. The room allows 15 cm more than the browser, which stops its own player with the same map, sliding it along what it walks into.
- Others are drawn 0.2 seconds in the past, between the two reports either side of that moment (`online/Glide.ts`), and never ahead of the last report.
- Each player's `FishingHost` is made on joining and closed on leaving. The water at a spot comes from the walk map: nothing on land or a dock, so the cast is refused, and otherwise the habitat whose outline the bobber is in; the stream is still water, which is never fished. A cast must start within 1.5 m of where the room has the player (`CAST_REACH`). The hour, the weather and the season come from the room's state.
- Names are two words from `room/names.ts`, never repeated in one room, until accounts.
- **Looks (task 1.9).** The look catalogue is game data (`packages/content/src/looks.ts`): every style and swatch, which parts are body and which are worn, the wardrobes and how near a player must stand. A signed-in player joins with the look saved in the database, whatever the page asks for, and is refused (403) until they have made one. A change from a signed-in player is accepted only if it keeps every body part and the room's last known place for them is within reach of a wardrobe (`onlyWornChanged` and `wardrobeDistance` in `packages/shared/src/look.ts`); it is then saved. Development stand-ins may change anything anywhere. A look saved before a part existed is filled out from the starting look when it is read (`savedLook`), so adding a part needs no migration. A style with `earn` is refused until the player has earned it (`unearnedParts`), which the page works out by the same rule to show progress. `players.can_remake` lets those who made a character before the full creator (migration 0014) choose their body once more; the room clears it when they do.
- **Dressing a character (task 2.16).** `apps/client/src/character/dress.ts` joins everything a look is made of into one shape for each limb, stretched to the build and with the chosen colours painted into its corners, so a character is about a dozen things to draw however much they wear. The two arms and the two legs share shapes.
- **Gear (task 2.5).** The `Bag` also holds bait, bobbers and charms. A `FishingHost` asks it for the loadout once, at the cast, and uses that for the whole cast, so nothing put on while the bobber is out changes a fish already chosen. The bite takes a piece of bait (`baitTaken`) unless a charm keeps it. Whether something is earned is worked out from the book (`isEarned` in `packages/shared/src/loadout.ts`), on joining and after each catch's reveal; what is earned is saved as an item and never checked again. Bait is counted in a table of its own, `bait`; bobbers, charms and larger bags (task 2.6) are rows in `items`, and the largest bag owned is the one in use. The bobber in use is in the room's shared state, so others draw it.
- **The bag (task 1.10).** Each seat holds a `Bag` (`room/Bag.ts`) loaded with the player's coins, fish and bought rods. It works out each fish's worth from the game data and decides every sale, release, favourite and purchase; the page only asks. Selling needs the room's last known place to be within reach of a merchant, buying within reach of a rod shop (`withinReach` in `packages/shared/src/bag.ts`, places in `packages/content/src/shops.ts`). A full bag makes the `FishingHost` refuse a cast (`BAG_FULL`), and it equips only rods the bag owns. A new fish goes into the bag when the catch is saved, but the bag is sent to the page only after the catch is revealed, so the species is never sent early.
- **Chat (task 1.11).** Every line goes through the room. `ChatLog` (`apps/server/src/chat/ChatLog.ts`) limits each player to 4 lines in 10 seconds and refuses the same line within 30, runs the filter (`filter.ts`: links and contact details stop a line, rude words become #, from the same word list as display names), numbers the line and keeps it in memory for 5 minutes (at most 200 lines). The room sends it to everyone except where either player has blocked the other. A report needs a saved player and a line still in memory; it saves the line as typed and as shown with up to 15 lines before and 5 after. Blocks are loaded with the player, kept on the seat and saved; the browser sees only a block's id and the blocked player's name. Muting is the browser's alone.
- Settings that must not come from a browser are module settings (`islandSettings`), not join options, because Colyseus passes a browser's join options to the room as well.
- A dropped connection is not a leave. The room holds the player's place, name and look for 20 seconds (`RECONNECT_SECONDS`), and Colyseus's client tries to get back in about as long; back in time, it is the same player, greeted again for fishing. Whatever was on the line was lost at the drop, as the owner chose. While cut off, the page sends nothing, since Colyseus would keep it and send it late.
- The page joins on load, and joins afresh after 1, 2, 4, 8 and then every 15 seconds if the server cannot be reached or the held place has run out.
- **The way back (task 5.85).** Where a player is goes into `players.whereabouts` with the page's last write (`giveUp`), which costs nothing, and besides at most once a minute while they go about and once in five while they do not, for a server that falls over. Whoever joins within 15 minutes is put back there by `room/Returning.ts`: on ground that still holds, or at the helm of their boat as it lay. From a room, a hall or the grotto they come out before its door; from a carrier, somebody else's boat, a fight or a trade to the nearest landing they know. It wins nobody anything: the mist lets no boat by without a light, ground with a hazard wakes them at the shrine as if they had stayed, and nobody comes back into the lair. Until the page shows that it has heard, its moves are let go by (`Seat.putBack`).
- **What a sea has filled (task 5.85)** goes on into the next one: Ithmere's meter up to 98%, the oil and the light of Frostspire's lantern and the lamps of Lanternquay. A room writes one row in `seas` every half minute, if there is anything in it, and as it closes; a room that opens takes the latest that is closed, or silent for a minute and a half, and deletes it in the same statement, so no two get the same (`db/seas.ts`, `room/SeaKeeping.ts`).
- A built copy of the client needs a game server at `/game` on the same address. In production Vercel passes those requests on (see section 8).
- Room state holds players, boats, weather, time, shoals and the boss meter. Chat and one-off events are messages, not state.
- **An aquarium hall is not a room of its own.** It is a floor 2 km from the island on the same map (`HALL_AT` in `packages/shared/src/hall.ts`), as a boat's deck is, so nobody leaves the room, chat goes on, and coming out is instant. `PlayerState.inside` holds the key of the hall a player is in; pages draw only those in the same hall and the same part of it. What a hall holds is sent only to those inside it, as messages (`ROOM.hall`: a `HallRequest` up, a `HallMessage` down). `apps/server/src/room/Hall.ts` decides every change, and moves are checked against the floor that the owner's tanks make (`hallWalkMap`). The page fetches the hall's models once the player is near its doors and draws one room of it at a time (`apps/client/src/hall`).
- The season clock is derived from real time (`seasonAt` in `packages/shared/src/weather.ts`), so every room agrees without talking to the others. The weather is each room's own: `turnWeather` picks it from a seed whenever the clock passes dawn or dusk, and keeps the next three ordinary ones ready. State carries `weather`, `forecast`, `season` and `seasonMinutes`. A coming rare weather is not in the forecast, and nothing sent says that one is due. In development `changeClock` can also set the weather and season; the public server refuses it.
- Matchmaking fills rooms that already have players, and puts friends together when asked.

### Several game servers (task 5.37)

Off by default: one process holds every room, as before. With `FISHLY_SERVERS=many`, any number of game servers share the database and work as one game. There is no new service: PostgreSQL carries the words between them, on one `LISTEN`/`NOTIFY` channel and in three small tables (migration 0040). Everything is in `apps/server/src/many`:

- **`Wire.ts`**: words from each server to all the others, gathered and in order. A server's own words do not come back to it.
- **`SharedPresence.ts`** and **`RoomList.ts`**: Colyseus's presence and room list over it (`server_notes`, `server_rooms`), so matchmaking, calls between rooms, friends and guild chat reach every server without knowing of it.
- **`Roster.ts`**: which servers there are (`servers`). Each says every 2 seconds that it is there; one silent for 8 seconds is passed over, and forgotten after a minute. One that was only stuck puts itself and its rooms back.
- **`doorway.ts`**: a live connection that reaches a server without its room is passed on, byte for byte, to the one that has it, over the host's private network. A request to book a seat may be answered by any of them.
- **`together.ts`** puts these together; **`health.ts`** answers `/health/servers`.

**Where a player goes.** Into the oldest room with a free place, so that seas fill up; a new room opens on the server where fewest play. A server that is stopping gets nobody. Once one server of a version has begun to stop, neither do the others of that version if a newer one is up, so nobody is moved twice in one release.

**One page per player.** A page that sits down asks the older one to let go, wherever it is (`Social`, the word `taken`), and waits until that one has written its last. Taken over between two processes in about a third of a second on one computer. A server that has died does not answer: its players are taken after 5 seconds, from their last save. Should two servers both believe they have a player, the key on the row decides, as before. The same holds for two characters of one account (task 5.130): the page that sits down asks the pages of the others to let go and takes their keys in the same transaction.

**What is held in memory,** and what becomes of it with several servers:

| What                                                                                                                                                                                        | Verdict                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Which rooms there are and how full; who is in which room; places held for a page that moves or reloads                                                                                      | Shared: `server_rooms`, `server_notes`                                                                                                                         |
| Words to a friend, to a player's other page and to a guild                                                                                                                                  | Shared: the wire                                                                                                                                               |
| The open page of each player (`openPages`)                                                                                                                                                  | Each its own; between servers the word `taken`, and the key on the player's row                                                                                |
| Limits: sign-in codes, seats booked, files of one's data, asks to be friends, moves to a friend, asks of a guild, notes to the owner, the owner's deeds, rests after a hand-over or a trade | Shared: each counts its own and tells the others (`social/everywhere.ts`), addresses only as a hash. Two asks in the same instant on two servers may both pass |
| The limit on requests of any kind, and one error report of a kind an hour; Better Auth's own limit                                                                                          | Each its own: they guard one process, and the limits that matter are above                                                                                     |
| Searches for a guild and looks at a board in a second; what a page may send a room; emotes and strokes                                                                                      | Each its own: they guard one room or one process                                                                                                               |
| The boards by the fish stall                                                                                                                                                                | Each its own copy for a minute, read from the database                                                                                                         |
| The last minutes of a guild's chat                                                                                                                                                          | Each its own copy, of the same lines, while somebody of the guild is on it                                                                                     |
| The goal of all seas, the day's counts                                                                                                                                                      | Counted for some seconds, or a minute, and added in the database                                                                                               |
| Festivals, the time of day, seasons, the jobs of the day and week                                                                                                                           | Each its own: worked out from the clock, so all agree                                                                                                          |
| Weather, hunts, bosses, blessings of a sea, the Dawdler, puzzles in the open                                                                                                                | Each room its own, as always. A sea's meters go to the database when its room closes, and one new room takes each                                              |
| Switches, sanctions                                                                                                                                                                         | In the database: read again within half a minute; a ban also goes over the wire                                                                                |
| What is done hourly and daily (old rows, deleted accounts, months of guilds)                                                                                                                | Each does it; written so that it is done once                                                                                                                  |
| Trades, gifts, giving by hand                                                                                                                                                               | In one room only, so both sides are always on one server                                                                                                       |

**Why no Redis.** It would carry more, but it is one more thing to pay, to watch and to lose. Without it a lost database stops the game, as it does today, and nothing else can. If the words between servers ever weigh on the database (`docs/results.md`, section 6, has what they are), Colyseus's own Redis presence and driver fit in the same two places in `together.ts`.

## 6. Data

### Built so far (task 1.7)

- **Tables** are written in TypeScript with Drizzle in `apps/server/src/db/schema.ts`: `accounts`, `players`, `items`, `species_progress`, `ledger`, `blocks` and `reports` (task 1.11), `friends`, `trades`, `watch` and `switches` (tasks 3.13, 3.14 and 3.19), the guilds' and `book_standings` (tasks 3.15 to 3.18), and Better Auth's four (`auth_user`, `auth_session`, `auth_account`, `auth_verification`, task 1.8). The rest of the sketch below comes with the tasks that need it.
- **Migrations.** A change to the tables needs a migration: `pnpm --filter @fishly/server db:generate` compares the tables with the last migration and writes the SQL to `apps/server/drizzle`, which is committed. The server applies any new ones when it starts. A migration is never edited once merged.
- **Where it runs.** In development the database is PGlite, PostgreSQL built into the game server, with its files in `apps/server/.data/dev` (ignored by git; delete the folder to start everyone afresh). Tests use a fresh one in memory. The public game uses a PostgreSQL server (Supabase) with the same migrations, through `openPostgres`, with prepared statements off so a connection pooler's address works. The player tests run on both: PGlite built in, and PGlite served over a real connection to the same driver.
- **Reading and writing** go through `PlayerStore`. A landed fish is one transaction: the fish into `items`, the count, the heaviest and whether a Giant or a Tiny has come into `species_progress` (the book; Giant and Tiny since migration 0006), and its XP onto the player. The room keeps each player's book while they are in it and sends it (`ROOM.book`, a `BookMessage`) on joining, when the book is opened, when the rod changes, and after each reveal, never before: `bookEntry` in `packages/shared` adds what each species' mastery tier has earned from the secret half of the game data (time and weather at tier 1, season at tier 2, the exact chance in each water at tier 3, for the room's hour and the rod in hand). A browser is sent only species the player has caught. Coins change only through a ledger line written with the balance in the same transaction (`changeCoins`, and inside `sellFish` and `buyRod`, which also remove the sold fish or add the rod); a change that would go below nothing is refused, and the table refuses negative coins too. Sold or released fish are deleted from `items`; a fish marked as a favourite (`items.favourite`, migration 0002) cannot be sold or released. A bought rod is an item of kind `rod`; the starter rod, which costs nothing, is owned without one.
- **Friends and presence** (task 3.13). `apps/server/src/social/Social.ts` carries notes between rooms: who is in which room, and a word to a player or a guild wherever they are. It goes through Colyseus's own presence, which reaches every game server when there are several (section 5). `room/People.ts` answers what a page asks of friends, `room/Acts.ts` emotes, seats and showing a fish, and `db/friends.ts` keeps one row for each pair of players. Pages know people by the room's session id or by a reference made up for the room, never by a player's id. A page moves to a friend's sea on a pass the room gives it, good for one place in one room for a few seconds (`room/moving.test.ts`).
- **Trades** (task 3.14). `room/Trades.ts` holds the offers and `db/trade.ts` makes the trade: one transaction that locks both players in the order of their ids, then the items, looks at everything again as the database has it, moves it, and writes the log. A write that fails in any way moves nothing. The order of locks everywhere is players by id, then the guild, then items, then bait and parts. While a trade is open, whatever else a page asks that would change what the player has is refused; `WAITS_FOR_TRADE` in `Trades.ts` makes every new channel say which it is. `db/audit.ts` looks once a day for what cannot be.
- **Guilds** (tasks 3.15 to 3.17). `room/Guilds.ts` answers the page and keeps one entry for each guild with a member in the room; `db/guilds.ts`, `db/guildMonth.ts` and `db/guildHall.ts` look at every rule again under the guild's lock, since other rooms have members too. After a change the room publishes one word on the guild's topic (`Social.tellGuild`) and every room with a member reads the guild again: what a room holds is never the truth. One row of `guild_scores` stands for a guild, a month and a member, so the rating is a sum over the members of now. A landed fish writes its points in the transaction of the catch, and the page is told after the reveal. `tendGuilds` closes months, hands guilds on and forgets old news, once an hour, and is safe to run from two servers at once. A fish lent to the guild's hall is still its owner's row in `items`, with `guild_id` beside `tank_id`.
- **Boards** (task 3.18). `db/boards.ts` reads the first fifty and a player's own place; `room/Boards.ts` keeps the first fifty for a minute and makes each reader's rows from them, without names that are blocked or switched off. How rare a fish is (`fishing/rareness.ts`) is written down for the guilds' board and never sent.
- **The watch** (task 3.19). `apps/server/src/watching` measures how a player fishes while they play and saves sums, never each press; `db/watch.ts` keeps the last ten fights of a flagged player. `db/switches.ts` holds what the owner can turn off without a new version, read by every room twice a minute.
- **Mastery** (task 2.3) is worked out from `species_progress` each time and never stored. When a hooked fish is one the player quick-reels, `FishingHost` answers the `hook` message with the `result` at once and never sends a `fight`. The title worn is kept as an id in `players.title`, checked against the player's catches when it is chosen (`ROOM.book`, type `title`) and again on joining, and shown to the room in `PlayerState.title`.
- **The room** loads a player when they join and hands the fishing host their XP, species and rod. Each catch or rod change is saved in the order it happened, one after another per player. A failed write is logged and play goes on. The room waits for pending writes before it closes.
- **Development stand-ins.** On a development server only, a page that chooses "Play without signing in", or has `?player=name` in its address, sends a random key it keeps in the browser (`fishly.devKey`, or another per name) and plays as that saved stand-in.
- **Deeds: write first, then tell.** A catch or a sale changes the room's memory, tells the page and queues its write. Making something is the other way about, since the player must never see a thing that was not kept: `deed` in `IslandRoom.ts` checks when its turn comes, takes the price out of memory so that nothing else can spend it, asks the database, and only then tells the page. A `Refused` puts the price back and says why; any other error closes the page like that of any write. One deed at a time for each seat. Enchanting goes the same way.
- **The pouch (migration 0019)** is `stock`, how many of each part and relic with how many fish since the last, and `stock_log`, every change that is not a find beside a fish. For every row `count = fished + the sum of its log`. Parts and relics are always taken in the order of their ids, after players, items and bait. `traps` holds at most four rows for a player; `traps.taken` numbers the fish, and a trap is emptied only if it is still what the room thought, so no fish comes out twice. A trap's seed never leaves the server. `items.by` says whether a fish came off the line, out of a trap or a net.
- **The altar and the week (migration 0021).** `rod_enchants` is what each rod wears, one row a slot; `altar_drawn` what a player has drawn since each pool was full. A draw is one transaction: the relic goes, the pool moves on and the rod wears the new one in place of the very one the player was told would go, or nothing happens. `weeks` and `week_tasks` are a player's Tide Table: a job's row says it is done exactly when its count is its goal, and its pay goes with that write, so nothing is paid twice. Progress is a write of its own after the deed that moved it, as for quests. Which halls were visited is kept as a number made from the owner and the week, not as whose they are.
- **One page per player.** When a player joins while a page of theirs is open in any room of the same server process, the older page is closed with code 4100 (`CLOSE_REPLACED`) and told why, its pending writes finish, and only then does the new page load the saved player; so one player never has two writers. A page told so while it is still joining stops too, and does not try again. The list of open pages (`openPages` in `IslandRoom.ts`) is in memory and covers one process. Between two servers, as while a new version goes up, the database decides: a page puts a key of its own on the player's row as it sits down (`claim` in `src/db/moving.ts`) and empties it as its last write. The transaction locks all characters of the account in the order of their ids, looks at `accounts.playing` only then, gives up if another has been chosen meanwhile (`LostSeat`), and empties the keys of the others. A page that finds another key waits for that one to finish, up to 5 seconds, and then takes the player. Every change to what a player has goes through `moving`, which locks their row and refuses a key that is no longer theirs; that page is then closed with 4100. A write that fails for any other reason closes the page with 4101 (`CLOSE_RELOAD`), on which it joins again and starts from the save, so a page never plays on with something that was not kept. With several servers the other page is asked to let go at once (section 5). A page may ask the matchmaker only to join or create a room and to come back to one (`gameServer.ts`), so it cannot open rooms at will. A reloaded page looks like a dropped connection, whose place is held for 20 seconds; the room gives up that held place at once.

### The whole plan

First sketch of tables:

| Table            | Holds                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------- |
| accounts         | Sign-in identity, age, which character plays, privacy, when it goes                               |
| players          | The characters, up to three to an account: name, look, level, XP, coins, position, gates          |
| items            | Every owned rod, fish, part, charm and cosmetic, each with a unique id                            |
| bait             | How many of each bait a player has                                                                |
| species_progress | Per player and species: catches, heaviest, variants and coats found, catches since last Shiny     |
| tanks            | Each aquarium tank owned, its habitat and decorations. Its fish are `items` with a `tank_id`      |
| halls            | Per player: whether the aquarium's doors are open, and the earnings waiting in it with their time |
| guest_stickers   | One sticker for each visitor, hall and day in the aquariums' guest books                          |
| trades           | Permanent log of every trade: who, what, when                                                     |
| ledger           | Permanent log of every coin change with a reason                                                  |
| traps            | Placed crab traps: owner, place, time set                                                         |
| quests           | Per player and quest: the step they are on, what of it is counted or found, and when it was done  |
| requests         | Per player and townsperson: the fish asked for, how many were brought, and until when they rest   |
| friends          | Friend links and requests                                                                         |
| guilds           | Guild name, tag, members and roles, weekly goal progress, shared hall contents                    |
| reports          | What players reported, with the chat round it                                                     |
| sanctions        | Every warning, mute, suspension, ban, name or gains taken, and when it was undone                 |
| owner_log        | Everything done on the owner's page. Never changed                                                |
| notes            | Notes from the button in Settings, with no word of who sent them                                  |
| tallies          | How often what happened on a day, over everybody (section 11)                                     |

Rules:

- Every fish and item has its own id, so duplication bugs can be found by searching for an id that appears twice.
- A trade is one transaction: both inventories change or neither does.
- The ledger makes it possible to measure total coins in the economy and to trace exploits.
- Aquarium income is worked out from the time gone by (`packages/shared/src/income.ts`) whenever something that changes it happens or the keeper is asked: a fish moved, a habitat changed, food given. What was earned up to then is stored with its time in `halls`. Nothing runs while a player is away, and it earns the same.
- The hall of a player who is not in the room can be visited: `apps/server/src/room/Halls.ts` loads it from the database, to look at only, and lets it go when the last visitor leaves. Pages know halls by a reference made up for the room, never by a player's id.
- Daily automatic database backups from the first public build.
- Leaderboards are computed from the server's own catch records, never from anything a client reports. Accounts flagged for cheating are left out.

## 7. Sign-in, chat and moderation

### Sign-in as built (task 1.8)

- **Better Auth runs inside the game server**, at `/game/auth`, beside the room. The page reaches both through its own address (the Vite proxy in development), so the sign-in cookie belongs to the page's own site and needs no cross-site rules. `apps/server/src/auth/auth.ts` sets it up; `apps/server/src/main.ts` starts it.
- **Methods.** Emailed six-digit codes (the Email OTP plugin): codes last 10 minutes, allow 5 tries and are stored hashed. Email and password sign-in is off. Google and Discord switch on when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, or the Discord pair, are set, in the environment or in `apps/server/.env` (see `.env.example`). More OAuth providers are a few lines in `socialProviders`, or Better Auth's generic OAuth plugin. Accounts with the same verified email are linked.
- **Sending the code.** The development server prints the code in its terminal. The public game sends it by Resend (task 1.16). Until the game has a domain of its own verified with Resend, Resend delivers only to the owner's own address.
- **Keeping little.** Hooks blank the name and picture a provider gives, and the access, refresh and ID tokens; sessions keep no IP address or browser details; Better Auth's telemetry is off. Its own rate limits apply.
- **Our routes** (`apps/server/src/auth/accountRoutes.ts`, at `/game/account`): `GET /me` says whether the page is signed in, which methods are on, and the player's name; `POST /setup` takes the birth date and name once; `POST /look` takes the character once, after the name, and refuses a second; `POST /name` changes the name. For the characters (task 5.130): `/me` lists them and says who plays, `POST /choose` chooses one, `POST /character` makes another, `POST /character/leave` asks for one to be deleted with its name typed and `POST /character/stay` takes that back. A request that names a character is refused unless it is one of the account's own. `/me` includes the saved look, or nothing before it is made. Changes are refused unless they come from the page's own address. Names are checked in `apps/server/src/auth/names.ts` with the `obscenity` word list, and unique in the database by `lower(name)`.
- **Under 13.** `/setup` works out the age from the date and today's date, without keeping the date. Under 13, the sign-in is deleted (`auth_user` and everything hanging from it) and the page says so.
- **What stands before all of it (task 5.38).** `apps/server/src/edge/guard.ts` looks at every request before Colyseus, Better Auth or our routes do: 32 kB at the most, an address that makes sense, and no other site may read an answer. `auth/authRoutes.ts` lets through only the sign-in routes the game uses and counts codes. `edge/Allowance.ts` counts in memory. `docs/security.md` has the whole of it.
- **Leaving (task 5.39).** `GET /data` gives everything held about the player, `POST /leave` with their name asks for the account to be deleted and signs them out, `POST /stay` takes it back. `db/leaving.ts` deletes, once an hour, whoever is due; `db/keeping.ts` says for every table what becomes of it and how it is told in the file; `db/bars.ts` remembers a ban by a keyed hash.
- **The room** reads the session cookie in `onAuth`, which Colyseus runs on the join request. Not signed in is refused with 401; signed in but not set up with 403; a development server lets stand-ins in without a session. The player's id comes from the session, never from the page.
- **The secret** that signs sessions is `FISHLY_AUTH_SECRET`; in development it is made once and kept in `apps/server/.data/auth-secret`. `FISHLY_PUBLIC_URL` is the page's address (default `http://localhost:5173`), which OAuth providers send players back to.

### Rules

- Sign-in is required before play: Google, Discord or email.
- Players must be 13 or over. Sign-up asks for a birth date in a neutral way, refuses under-13s, and stores only that the check passed. The wording needs a lawyer's review before the open beta.
- Do not store more personal data than sign-in requires.
- Display names pass the same filter as chat.
- Chat messages pass through the server: word filter, link and contact-detail blocking, rate limit, then delivery to the room.
- Reports store the message, its recent context, and both account ids.
- The owner's page (below) lists reports and can warn, mute, suspend or ban, and undo each. Appeals come by email.
- Players can delete their account and export their data before the open beta.

### The owner's page (task 4.14)

- **Where.** `apps/server/src/owner`: `ownerRoutes.ts` answers at `/owner` on the game server, which is `/game/owner` on the page's address, and `pageFiles.ts` hands out the page's code from `apps/client/src/owner` with its types taken out. The game's own build never sees that folder, and a test holds it to that.
- **Who.** Each request asks Better Auth who is signed in, and compares the proved email address with `FISHLY_OWNERS`. Anybody else is passed on and gets the answer of an address that does not exist, byte for byte. A sign-in older than 12 hours shows nothing, and one older than 15 minutes cannot suspend, ban, take gains back or undo those. A ban and taking gains also ask for the player's name to be typed.
- **Other sites.** Everything it asks and does is a POST with the page's own origin. The answers may not be framed or stored, and the page runs no code but its own (a content security policy).
- **What holds.** `sanctions` is the only truth. `apps/server/src/room/Words.ts` reads it for the players in a room every three seconds, and at once when the owner's page tells it to, so that it holds on every server. A held player is refused in `onAuth` and again when their seat is taken, with the word itself in the refusal (`packages/shared/src/word.ts`).
- **Gains.** The player's page is made to go, and the server takes their seat as another page would (`claim` in `moving.ts`), so that no room holds what is gone. Taken are the coins got for fish since a day, as far as they are still there, and fish the player caught since and that never changed hands. What was taken is kept with the word, so that undoing it gives back the very same.
- **Providers' word.** A sign-in provider's email address counts only if the provider says that it was proved. Better Auth's `trustedProviders` is empty for that reason: with Discord in it, anybody could have taken over a player, or the owner, by typing their address into a new Discord account.

## 8. Hosting

Budget: 25 to 100 US dollars a month. Chosen in task 1.16; `docs/hosting.md` has the setup steps, every setting, and how a release works.

| Part          | Where                                                                                                      |
| ------------- | ---------------------------------------------------------------------------------------------------------- |
| Client files  | Vercel, which also passes requests under `/game` on to the game server (`apps/client/vercel.json`)         |
| Game server   | Railway, North America: `node apps/server/src/serve.ts`, set up by `railway.json`                          |
| Database      | Supabase's managed PostgreSQL, which keeps the backups, through `postgres` (postgres.js)                   |
| Test copy     | A second Railway environment following `main`, with Railway's own PostgreSQL; players' copy follows `live` |
| Email         | Resend, over its web API (`apps/server/src/auth/email.ts`)                                                 |
| Error reports | The game's own `error_reports` table (`ErrorLog`), read with `pnpm errors`                                 |

The live game connection goes straight to the game server's own address, which it gives the page when a seat is booked (Colyseus's `publicAddress`): Vercel passes ordinary requests on but not live connections.

One region means players far from North America will feel delay in the reel. More regions are a later cost.

The game is published only on its own website, so there are no portal or app-store rules to meet.

The download should be small. Target: under 10 MB before the first cast, with other islands loaded as the player sails.

## 9. Testing

- Unit tests for everything in `packages/shared`: odds, formulas, the reel simulation, guarantees.
- A test that plays the same reel inputs on client and server code and expects the same result.
- A test that joins the browser's fishing loop to the server's fishing code, with every message crossing as text, and plays whole catches.
- Balance scripts in `tools/balance` rerun whenever content prices or XP values change.
- Browser tests for sign-in, a full catch, selling and a trade.
- Visual checks by screenshot at the real internal resolution, in desktop and phone portrait sizes.
- Frame-time measurement on at least one real mid-range phone for every rendering change.

### Windows

Every panel over the game is a `GameWindow` (`apps/client/src/ui/GameWindow.ts`), and one that lists things is a `ListPanel`. The owner asked for it (task 5.87): a window keeps its size and its parts keep their places, whatever tab is open and whatever the room answers.

- **Four sizes,** and no others: `half` for what is watched while it is open (talk, a tank, the wardrobe), `tall` for lists, which is all of a phone's screen, and `wide` for what is looked at closely (the book, a trade), and `whole` for the map, which is nearly all of the screen and has its buttons on itself. They are in `ui/windows.css`, in letters' heights, so they hold at every text size.
- **A panel hands over a page and never touches the window.** Its `draw()` returns the title, the tabs, one line under them, what is pinned over the list, the list, a hint and the buttons of the foot. `kept` says which of those places the window has. A place is there also while it is empty, and `kept` must not change while the window is open.
- **A row** is data as well: a picture, a name, a count, details, and buttons at the right end. All rows of a list have one height, three lines of words, and the same columns. What does not fit is cut, and pressing the words shows the whole of it in place of the list, with its buttons in the foot. So put first what matters most. `sides` and `packed` keep room for buttons that only some rows have, or only at times.
- **Cells,** for things one knows by their look (task 5.88). A page of a `ListPanel` with a `grid` shows its rows as cells, four to a row on a phone and more on a computer (`ui/ThingGrid.ts`, `ui/grid.css`), and the one chosen beside them, or under them on a phone, with all its words and buttons in a place that is always there. A row says how it looks as a cell in `cell`: a picture, one short number or a price, its `tier`, how many one has, and `quick`, the one thing done most, in its corner at one press. **`tierOf` in `ThingGrid.ts` is the only place that decides which colour and mark a cell and its name have.** `tell` makes the words and buttons only for the one that is chosen. A picture is drawn when its cell comes near the part in sight and a cell that has not changed is kept, so a bag of 150 fish opens as fast as one of ten; a mark that stands on many cells is painted once (`cellMark` in `ui/cellPictures.ts`). Arrows lead from cell to cell and Enter goes on to its buttons. The book and the guest book still have simple `div`s of class `cells` of their own.
- **A face** (`face` of a page, `kept.face`) stands before the title of a talk, and in the rows of the quest book. It is drawn from the model of whoever speaks (`character/FacePortraits.ts`). `tail` of a row is a line that is never cut, for what a quest pays, in pictures (`ui/payStrip.ts`).
- **Tabs** are pictures from `ui/tabPictures.ts`, and the name of the chosen one is the title of the page. A new tab needs a drawing whose outline is unlike the others of its window.
- **An X at the top right** shuts every window (task 5.134), and no window has a button that says Close. `cross` of a page names it where it does more than shut, such as calling a trade off, and `false` takes it away where a button must be pressed. What means something else, such as Back, Not now or Goodbye, stays a button of the foot, and a foot with no button takes no room.
- **A question** (`ask`) and **news** (`say`) have their places too: a question takes the list's, its answers the foot, and news the line of the hint.

`pnpm windows` opens every window on every tab in Chrome, at a phone's size and a computer's, with a poor and a rich made-up player, and fails when a window changes its size, a part of it moves, also when another cell is chosen, a row or a cell is unlike its neighbours, a button leaves its column or words run out of their box. `--large` tries the largest text as well, `--shots <folder>` keeps a picture of each page, and names (`pnpm windows bag book`) look at those alone. It needs no game server. It is no part of `pnpm check`, which has no browser: run it after changing a panel or its style, and add a new panel to `apps/client/src/tour/windows.ts`.

## 10. Code hosting and checks

- A public GitHub repository (the owner decided so, 2026-12-28). Anybody can read the server's anti-cheat rules and the secret half of the game data, so neither may lean on being unknown: the server decides, and no key or password is ever committed.
- Every change goes through a pull request. Automatic checks run types, lint, unit tests and a build, and a failure blocks the merge.
- The test copy of the game updates from the main branch. The public game updates only on a deliberate release.

## 11. Analytics

Anonymous gameplay events only, stored in the game's own database. No third-party tracking and no advertising identifiers.

An event is not a row: it adds one to a count (`apps/server/src/db/tallies.ts`). A count is a day, one kind of thing and what it was about, over everybody together. No player, no number standing for one, no hour, and never two facts in one row, so that nothing can lead back to somebody, also with ten players. Each server writes its counts once a minute.

| Count                                      | Used for                       |
| ------------------------------------------ | ------------------------------ |
| `landed`, `lost`, by fish                  | How hard each fish is to reel  |
| `struck`, `missed`                         | How often a bite is missed     |
| `level`, by level; `minute`, by range      | Pacing: hours each level takes |
| `at`, by place                             | Where players spend their time |
| `visit`, by how long it lasted             | Session length                 |
| `guide`, by step, and `skipped` and `done` | Where new players stop         |

The Numbers tab of the owner's page shows them, with sums the save gives without storing anything more: coins by reason from the ledger, players by level, who has landed where. Frame rate and quality level are not counted.

## 12. MCP servers for development

Set up for this project in `.mcp.json`:

| Server          | Use                                                                                                                                           |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Context7        | Current documentation for Three.js, Colyseus, Drizzle and the rest, which change faster than any model's training data                        |
| Chrome DevTools | Performance traces, frame timing, phone emulation and console output while tuning rendering                                                   |
| Blender         | Blender's own MCP server (Blender Lab). Lets Claude build and inspect models in an open Blender window. Set-up is in `tools/models/README.md` |

Already connected in the Claude desktop app:

| Server           | Use                                                                                                                                                                                           |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dotquill         | Pixel art: palettes, interface icons, particle sprite sheets, fish pattern textures. Its default workspace belongs to another project, so always pass an output folder inside this repository |
| Built-in browser | Running the game, checking the interface, taking screenshots                                                                                                                                  |
| Figma            | Interface mockups for desktop and portrait                                                                                                                                                    |

To add when their part of the project starts:

| Server                        | When                                                                                                                                                     |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GitHub                        | At setup, when the repository is created. Needs authorising first                                                                                        |
| A PostgreSQL server           | Once the hosted database exists (task 1.16). The old official package is archived; choose a maintained one then. Not needed for the development database |
| Sentry or similar             | Not planned: error reports stay in the game's own database (task 1.16)                                                                                   |
| The hosting provider's server | Once a host is chosen                                                                                                                                    |
