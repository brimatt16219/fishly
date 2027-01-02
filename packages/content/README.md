# Game data

Everything the game knows about fish, rods, areas and rarities. Adding or changing any of them is an edit here and nothing else.

## Two halves

| Import                   | Holds                                                                         | Who may import it              |
| ------------------------ | ----------------------------------------------------------------------------- | ------------------------------ |
| `@fishly/content`        | Names, looks, rarity, weights, prices, rod stats, areas, how far a cast goes  | Anyone, including the client   |
| `@fishly/content/secret` | Where, when and how often each fish bites, how it fights, and the rarity odds | The server and `tools/balance` |

The book reveals a fish's conditions and odds as a player masters it, so those facts must not be in anything a browser downloads. Two tests guard this: one fails if the client imports the secret half, the other if the public half can reach a secret file.

## Files

| File                                | Holds                                                                                                                                                                                                                                             |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/types.ts`                      | The shape of every entry, with a note on each field                                                                                                                                                                                               |
| `src/areas.ts`                      | The eight areas and the open sea, their level bands, base XP and waters                                                                                                                                                                           |
| `src/rarities.ts`                   | The ten rarities, their XP and the show of the four past Mythic                                                                                                                                                                                   |
| `src/rods.ts`                       | Rods. Each needs a model of the same name as its id                                                                                                                                                                                               |
| `src/reelBars.ts`                   | The reel bar that comes with each rod: colours, ends, ornament, the mark of the fish                                                                                                                                                              |
| `src/gearAuras.ts`                  | What goes about the later rods, the grander boats and earned clothes, and the colours of wakes. Looks only: layers of small pictures, each with a way of moving. `auras.test.ts` of the page holds that they grow with the climb                  |
| `src/lateGear.ts`, `src/rodJobs.ts` | Rods and baits for the late levels, and three small jobs for each rod: a new rod needs three, or a test fails                                                                                                                                     |
| `src/rodAbilities.ts`               | What a few rods can do of their own, one thing each, in `GearGives`. A rod that counts something needs no code: `rodKept.ts` in shared says what is counted                                                                                       |
| `src/rodPaints.ts`                  | Room for other colourings of rods. None yet                                                                                                                                                                                                       |
| `src/deeds.ts`                      | What each main rod asks for beside its coins: a small adventure each                                                                                                                                                                              |
| `src/levelTitles.ts`                | A title every few levels                                                                                                                                                                                                                          |
| `src/shops.ts`                      | Where fish are sold and gear is bought, and whose rods each tackle shop sells                                                                                                                                                                     |
| `src/wares.ts`                      | What of a shop's goods stands at its stall in the world, and where, from the spot where the shop is used. Two to six at each                                                                                                                      |
| `src/bags.ts`                       | Fish bags, smallest first: how many fish, price and level. Never remove or shrink one                                                                                                                                                             |
| `src/baits.ts`                      | Baits: price, level and what each does. Which fish like one is secret                                                                                                                                                                             |
| `src/bobbers.ts`                    | Bobbers, sold or earned. Each needs a model, `bobber-<id>`                                                                                                                                                                                        |
| `src/charms.ts`                     | Charms: what earns each and what it does                                                                                                                                                                                                          |
| `src/gearTypes.ts`                  | What gear can give (`GearGives`), and the shape of parts, relics, recipes, traps and nets                                                                                                                                                         |
| `src/parts.ts`                      | Crafting parts, and how often and beside which fish each comes up                                                                                                                                                                                 |
| `src/altar.ts`                      | The relics, the altar in its grotto, its hours and prices                                                                                                                                                                                         |
| `src/enchants.ts`                   | What the altar puts on a rod, in four pools                                                                                                                                                                                                       |
| `src/week.ts`                       | The Tide Table: the jobs of a week, what they pay and the prizes                                                                                                                                                                                  |
| `src/jobTags.ts`                    | The odd jobs of each large town; beside it `towns.ts`, `favours.ts` and `letters.ts`                                                                                                                                                              |
| `src/recipes.ts`                    | What the workbench makes, out of what, and where one stands                                                                                                                                                                                       |
| `src/traps.ts`                      | Traps and nets                                                                                                                                                                                                                                    |
| `src/fenGear.ts`                    | The Fen's parts, recipes and gear, and what waits for its boss, behind a switch                                                                                                                                                                   |
| `src/fish/<area>.ts`                | The public half of each fish in an area                                                                                                                                                                                                           |
| `src/variants.ts`                   | What can be special about a fish: Shiny, Blessed, and the coats, with looks and prices                                                                                                                                                            |
| `src/weather.ts`                    | What each weather does and is called, how many are forecast, the seasons and their length                                                                                                                                                         |
| `src/secret/weather.ts`             | How often each weather comes, and when the rare ones can                                                                                                                                                                                          |
| `src/secret/<area>.ts`              | The secret half of each fish in an area, by fish id                                                                                                                                                                                               |
| `src/secret/odds.ts`                | The chance of each rarity and its ceiling under luck                                                                                                                                                                                              |
| `src/secret/rules.ts`               | The numbers behind a catch: wait, weight, caps, the time to hook a bite, nibbles, splash sizes                                                                                                                                                    |
| `src/cast.ts`                       | How far a cast goes, how long it charges and flies. Public                                                                                                                                                                                        |
| `src/world.ts`                      | The length of a game day and how fast a player walks. Public                                                                                                                                                                                      |
| `src/levels.ts`                     | The level cap and the scale of the XP curve                                                                                                                                                                                                       |
| `src/reel.ts`                       | How the reel bar moves and scores. Public                                                                                                                                                                                                         |
| `src/secret/fight.ts`               | How each behaviour moves a fish in a fight                                                                                                                                                                                                        |
| `src/sea.ts`                        | The one sea: how far it reaches, and every place in it with its name, note, middle and size                                                                                                                                                       |
| `src/aquarium.ts`                   | Aquarium halls: rooms, tanks, habitats, decorations, what each costs, what fish earn, food and stickers                                                                                                                                           |
| `src/flotsam.ts`                    | What floats at sea and what a buried chest is certain to give, as players are told it                                                                                                                                                             |
| `src/secret/flotsam.ts`             | How often things float by, what they hold, and where chests are buried                                                                                                                                                                            |
| `src/secret/shoals.ts`              | Shoals: how many, how long, how fast they drift and how much sooner fish bite                                                                                                                                                                     |
| `src/secret/lights.ts`              | The drifting light of Mistmere Fen: where it may lie, how long and how much sooner fish bite                                                                                                                                                      |
| `src/townsfolk.ts`                  | The townsfolk: who they are, where they stand, their greeting and lines                                                                                                                                                                           |
| `src/guide.ts`                      | The guided first catch, step by step                                                                                                                                                                                                              |
| `src/bosses.ts`                     | The great bosses: arena, masks, marks, the bar, the meter, news and prizes. Types in `src/bossTypes.ts`                                                                                                                                           |
| `src/secret/clamorneSong.ts`        | The lines that Clamorne sings in place of a bar to reel on, in eighths                                                                                                                                                                            |
| `src/orrowen.ts`                    | The boss under the Rime Lake: its plates, holes and trees. What it leaves is in `src/orrowenGear.ts`                                                                                                                                              |
| `src/secret/bosses.ts`              | How each boss fights and what wakes it. Rerun `pnpm boss` after a change                                                                                                                                                                          |
| `src/hunts.ts`                      | The hunts: when, where, how long, what they say and pay, and the bar. Shapes in `src/huntTypes.ts`                                                                                                                                                |
| `src/farHunts.ts`                   | The hunts of the large places, in the rota `far`. A new kind of rule is a shape in `HuntThing`, a class in `packages/shared/src/hunt/things`, a beast in `apps/client/src/hunts` and its words in `huntRules.ts` there                            |
| `src/nearHunts.ts`                  | Four hunts for the first days: Old Douse, the Odd Guest, the Stairgoer and Nobody's Ship. Their fish are in `src/fish/nearGreatFish.ts`                                                                                                           |
| `src/secret/hunts.ts`               | How each hunt's great fish fights and what XP it gives. Rerun `pnpm hunt` after a change                                                                                                                                                          |
| `src/fish/greatFish.ts`             | The great fish themselves, on a page of their own whose waters are the hunts                                                                                                                                                                      |
| `src/huntGear.ts`                   | What landing them again gives: bobbers, decorations and a title                                                                                                                                                                                   |
| `src/quests.ts`                     | Quests, the pieces of puzzles, and who asks for fish and what they pay                                                                                                                                                                            |
| `src/questWorth.ts`                 | What a quest pays and the level it asks for, worked out from its level and its length. A quest is written as a `QuestDraft`, with no coins and no XP; give it `needs.level` only to go by another level than that of its place or rod             |
| `src/questsClosed.ts`               | What is said to somebody too low for a quest, unless its `soon` names the level                                                                                                                                                                   |
| `src/noticingQuests.ts`             | Three errands with something to show, to wait for, to gather and to keep still for                                                                                                                                                                |
| `src/talkTypes.ts`                  | Lines with a condition, answers and poses: what people notice                                                                                                                                                                                     |
| `src/guilds.ts`                     | Guilds: sizes, points, the bounty, goals, gifts, what the clerk sells, statues, crests and phrases                                                                                                                                                |
| `src/hidden.ts`                     | Hidden places, what lies in them, and titles other than those for mastering a fish                                                                                                                                                                |
| `src/arches.ts`                     | The Whistling Arches: which hums in which weather, the course and its times by boat (`pnpm arches`)                                                                                                                                               |
| `src/raftmarket.ts`                 | Raftmarket: its berths, what players stand on, and what its stalls want for what they give                                                                                                                                                        |
| `src/stopclock.ts`                  | Stopclock: where its hands are set, and what opens that                                                                                                                                                                                           |
| `src/weighhouse.ts`                 | The Weighhouse: how heavy a player's stone is, and how long the basin stays full                                                                                                                                                                  |
| `src/dawdler.ts`                    | The Dawdler: its round, what players stand on, where boats are tied up, its waters and who lives there                                                                                                                                            |
| `src/quarterholm.ts`                | Quarterholm: whose pond is whose, and how long the day left over lasts                                                                                                                                                                            |
| `src/secret/quickWaters.ts`         | Waters in which fish always bite sooner than elsewhere, and by how much                                                                                                                                                                           |
| `src/secret/puzzles.ts`             | How each puzzle is solved. Only the room knows                                                                                                                                                                                                    |
| `src/places/`                       | The small places of the sea, one file each, and the people, quests and gear of the Near Isles                                                                                                                                                     |
| `src/places/large.ts`               | The places too large to be drawn whole, which come in parts                                                                                                                                                                                       |
| `src/planned.ts`                    | Where every place still to be built goes. Only tests read it                                                                                                                                                                                      |
| `src/hazards.ts`                    | Cold, storm and depth: the gear, its prices and grades, and what is said                                                                                                                                                                          |
| `src/places/lashings/`              | Lashings, ship by ship. Its people and quests are in `lashingsFolk.ts` and `lashingsQuests.ts` beside it                                                                                                                                          |
| `src/frost.ts`                      | What Frostspire Reach does: its lake, lantern, slide and blizzards. Odds are in `src/secret/frost.ts`, its people in `frostFolk.ts`, quests in `frostQuests.ts`, gear in `frostGear.ts`                                                           |
| `src/swelter.ts`                    | What Swelter does that a page draws: its leaf, clock, temple, jugs and flowers. Its rain is in `swelterRain.ts`, its people, errand and hidden places in `swelterFolk.ts`                                                                         |
| `src/caldera.ts`                    | Emberjaw Caldera's people, and the lullaby that sends its giant back to sleep                                                                                                                                                                     |
| `src/calderaGear.ts`                | Its rods, bobbers, charms and ornament                                                                                                                                                                                                            |
| `src/calderaQuests.ts`              | Its quests, the chimes, its hidden places and titles                                                                                                                                                                                              |
| `src/isles.ts`                      | What the small places do by the hour of the day: the boil, the closing hand, the beam                                                                                                                                                             |
| `src/shadows.ts`                    | The shadows of Skyglass Flats: the kinds, what each sees and minds. How many is in `secret/shadows.ts`                                                                                                                                            |
| `src/bird.ts`                       | The diving bird: its rules, names and plumages. Its skimmers are `src/fish/offTheTop.ts`                                                                                                                                                          |
| `src/pets.ts`                       | Animals won by kindness: where each waits, what it wants, eats and gives, and their hats                                                                                                                                                          |
| `src/passers.ts`                    | Fish one can see in every other water: the five outlines. How many is in `secret/passers.ts`                                                                                                                                                      |
| `src/insides/`                      | Rooms under the ground and behind doors, with the people, quests and secrets that belong to them                                                                                                                                                  |
| `src/caves.ts`                      | The four caves under the old islands: what each door says to a rod, the pieces of a great boat and what frees them, the lending corals, the maze's hooks and knots, and the springs that take turns. The maze itself is `src/insides/cuttings.ts` |
| `src/undersold.ts`                  | Undersold: its stalls, prices and nights, the walls and words of its password. What it sells is in `undersoldGear.ts`                                                                                                                             |
| `src/cups.ts`                       | The cups that float down Coral Steps: their two ways, how fast, and the water beside them                                                                                                                                                         |
| `src/hold.ts`                       | The Low Hold: its key, its hatch and ladder, and its two waters by a player's lamp                                                                                                                                                                |
| `src/slagwaterCut.ts`               | Slagwater Cut: when each crack of the crust parts and shuts, what lives in it, and where slag drips                                                                                                                                               |
| `src/bellows.ts`                    | The Bellows: the giant's breath, what the lava is while it is low and high, the hatch and the door                                                                                                                                                |
| `src/maps/`                         | Each island: what stands where, the land, walls and waters, and what blocks. Public                                                                                                                                                               |
| `src/validate.ts`                   | The checker: every rule the data must keep                                                                                                                                                                                                        |
| `src/check.ts`                      | Runs the checker for `pnpm build`                                                                                                                                                                                                                 |

## Adding a fish

1. Add its public half to `src/fish/<area>.ts`. Copy a fish of a similar shape and change the numbers. The optional parts of a look, such as `spine`, `profile`, `horn`, `quills`, `sideFins` and `arms`, are explained in `src/types.ts`; `src/fish/coralSteps.ts` uses all of them.
2. Add its secret half to `src/secret/<area>.ts` under the same id.
   From Uncommon up a fish likes two things at least: a bait, and an hour, a weather or a season that suits it and its place. A fish that players already know gets a new one only as `even`, which takes nothing away over the days (`packages/shared/src/likings.ts`). A choice of hours or skies that no other fish makes needs its words in `src/secret/riddles.ts`. A fish made after a real one has a true `fact`.
3. Run `pnpm check`. If a rule is broken the build stops and says which entry and why.
4. Run `pnpm dev` and press `F` until its card comes up, to see it.
5. Run `pnpm pacing` (or `pnpm pacing open-sea` for another area) and compare the area's XP and coins with its targets. Copy changed numbers into section 7 of the design bible.

Price a fish by its rarity, not its area: section 6 of the design bible has the value of an average fish of each tier. Divide it by the usual weight for the price per kilogram.

A fish added to an area that players may have finished gets `later: true`: it bites, sells and stands in the book under the page, and the page does not count it. `src/oldIslands.test.ts` holds that.

A new area also needs its list added to `FISH` in `src/index.ts` and to `FISH_SECRETS` in `src/secret.ts`, and its base XP and waters in `src/areas.ts`.

An animal that is not a fish is a body with `parts` laid on it: legs, claws, a shell, flippers, tentacles and so on (`ExtraPart` in `src/types.ts`). Start from the nearest sample in `apps/client/src/fish/menagerie.ts`, which `await fishly.menagerie()` shows.

A painted band (`marks`) may glow a little (`glows`), and `seeThrough` makes a ghost of the whole fish. `only: 'bell'` in its secret half keeps a fish to the time the Spirit Bell rings: it wishes for a bait at most, nobody asks for one, and it never counts as the Common fish that every water needs.

### Adding a wonder

A fish of one of the four rarities past Mythic (Exotic, Prismatic, Secret, Divine) is written as any other, and the rest follows from its rarity: its odds (`src/secret/odds.ts`, out of all casts in its water and off the Common fish there alone), its aura, sound, banner and how long it is held up (`wonder` in `src/rarities.ts`). It is counted on no page, and the check refuses whatever would ask for one. Give it an outline and a story that no other fish has, a `fact` that is true, a preference or two and a bait it likes; one on an early island must be light enough for the first rod. Look at it with `fishly.special('last-ferry-home', {})`, and bring its bite with `fishly.connection.changeClock({ next: 'last-ferry-home' })`.

### Travellers, hunters, famous fish and calls

- A fish that travels is on the page `wayfarers`, with its round of seven waters and who has heard of it in `src/travellers.ts` and its odds in `src/secret/wayfarers.ts`.
- What lives on what is in `src/secret/hunters.ts`: a fish by its id, and the outlines of the schools it eats.
- A famous fish is a line in `src/famous.ts`: a species, a name of 12 letters that reads well before that of the species, and what the book says of it.
- What is called out over a catch is in `src/calls.ts`. Lines name no fish.

## Tiers of things

Nobody writes the tier of a thing down: it follows from where on the climb a player comes by it (`src/tiers.ts`). So give a new rod its level, a bobber its price or its `earn`, a recipe its level, and look at what comes out: `tierOf('bobber', 'pocket-volcano')`. If it seems wrong, the level or the price is, or a line for a new kind of `Earn` is missing in `earnedAt`. On the page a name goes through `rateName` of `apps/client/src/ui/rarity.ts`, which takes any fish or thing; a row of a list only says what it is of, by its `fishId` or with `ofThing(kind, id, row)`. A part marked `junk` is Trash: it needs one recipe in place of three, and no prize or chest ever holds it.

## Adding a small place

The smaller places of the sea are one file each in `src/places`, listed in `src/places/index.ts`. Everything else that has to know of a place, the chart, the walk map, the scene and the boats' docks, reads that list.

1. Write `src/places/<id>.ts`: a `PlaceData` with its spot in the sea (from the table in section 8 of the build plan), its ground, rows of what stands on it, outlines of land, walls and waters, and its dock. All of it is round the place's own middle, and a boat lands on its +z side. Let a script in `tools/models/place_<id>.py` build the ground from the same outlines: put those in `src/places/<id>.json` and read them in both.
2. Its models go in a group `islet-<id>`, so that the page loads them only near it. The ground is `isle-<id>`. Name its file in `MODULES` in `tools/models/pipeline.py`, build it in the open Blender window, look at it there, then run `node tools/models/footprints.mjs`.
3. Its waters belong to a region (`near-isles`, `midway-isles`, `far-isles`, `ember-isles`), which is an area without levels and a page of the book. Add each water to the region's `habitats` in `src/areas.ts`, and set its `baseXp` with its first fish: 19 for the near ones, 24 midway, 28 far, 32 by the Caldera. Every water needs a Common fish with no preferences.
4. Its fish go in `src/fish/<id>.ts` and `src/secret/<id>.ts`, as for an area.
5. A place may keep a `sky` of its own: a weather, a season, or four seasons by its quarters (`turned` has them meet along x and z). Fish that wish for it bite there at any time, though less often than under the real sky (`borrowed` in `src/secret/odds.ts`), and coats of a weather or a season never come from it.
6. What a place does by the hour, as the kettle boils and the stone hand closes, is data in `src/isles.ts` with its rule in `packages/shared/src/isles.ts`: work it out from the hour alone, so that the room and every page agree with nothing sent. A water may turn into another one meanwhile (`turns`), with fish of its own. What moves is drawn in `apps/client/src/isles`. Water lying on the land that is fished goes in `pools`, and a sky may `reach` past the shore.
   Water that lies quite still over land one walks on is a pool marked `still`: the page draws it apart, as a mirror (`apps/client/src/skyglass`). It has no walls round it, so it is waded in.
7. People, shops, quests and hidden places are added to their own lists. A place that nobody can sail to is in `OFF_CHART` in `src/sea.ts`. It is written like `src/maps/roomBelow.ts` and reached by a `Passage`, or, if those in it should meet nobody outside, like `src/places/lowHold.ts` and `src/places/bellows.ts` with a name of its own in `insideOf`. A new one is an inside instead: see below.
8. A step `{ by: 'sail', within: 'fair' }` of a quest is the course of the Whistling Arches, `{ by: 'visit', afloat: true }` counts only aboard a boat, and `{ by: 'lull' }` is being there as the giant of Emberjaw is sung to sleep. The Dawdler's round and the berths of Raftmarket have to stay clear of a new place: `packages/shared/src/dawdler.test.ts` measures it.
9. Add it to `PLACES` in `tools/balance/places.mjs`, with its levels, its waters and what it does to a cast, and run `pnpm places`: beside the others of its levels it should be best at something, within about a quarter of the middle one in coins and XP. If it brings too little, a line in `src/secret/quickWaters.ts` is the least that helps. Prices of fish go by rarity alone.
10. A line in `src/flights.ts`: what the camera glides over at a player's first landing, ending at what the place is remembered by, and the words under its name. A test fails for a place without one, among them those that move and those on no chart.
11. A row in the Progress table of the build plan, a paragraph in the design bible, and a look at it on desktop and on a portrait phone.

A line may go up on a kite instead of being thrown: `src/kitehook.ts` says from where and through which waters. A pool marked `cloud` is no water, and its model draws all of it. A water that holds one visitor for one player, as a flower of `src/cinderbloom.ts` does, needs no Common fish of its own.

The first small places, in `src/places`, each have a rule of their own in one public file and, where something is secret, one in `src/secret`: the trees and fruit of Windfall Orchard (`src/orchard.ts`), the winches of Long Legs (`src/winches.ts`) and the moths of Mothwick Wood (`src/moths.ts`). A fish that comes up only for fallen fruit has `under` in its secret half. Their people, quests and hidden places are in `src/places/folk.ts`, `quests.ts` and `hidden.ts`, and join the lists of the whole game from there. A place may have `pools`, water on its land, and one with a `flow` is a stream.

## Joining small places into a big island

Read `docs/research/big-islands.md`: the table of districts, the order of work, and what cost time.

## Adding a large place

A place of more than about 150 m is written in **parts**. The page builds each part by itself as a player comes near and takes it down behind them, so a place may be 450 m long and a phone carries only what lies within about 100 m. The room, the walk map, casting, boats and the chart read all of it as one piece.

1. Write `src/places/<id>/` with a file for each part, and an `index.ts` with the `LargePlaceData`: its spot in the sea from `src/planned.ts`, its dock, its shrine (`wakes`), its stall for gear (`gearShop`) and its `parts`. Put it in the list in `src/places/large.ts`. An oblong place gives `half`, half its length along x and z, so that arrows know how near its long side is. It needs a flight in `src/flights.ts`, as every place does.
2. A **part** (`PlacePart`) is written as a small place is: ground, lawn, walkways, lamps, things, land, walls, waters, pools, falls, terraces, `hazards`, and `sounds` that are heard there now and then. All of it is round the middle of the whole place, not of the part, so a thing moves to another part by moving its line. Its `box` says which ground it covers, corner to corner. Boxes do not lie over each other; ground ends at the edge of its box; a crown or a dock may lean out by a few metres. Cut where the picture is quietest: along a cliff, a gate, a narrow way.
3. **How large a part is:** 60 to 80 m a side is right, 110 m the most. What a phone has to hold is the ground of all parts within 95 m of the player. 1,000 square metres as full as Coral Steps are about 1.2 MB of shapes.
4. **Its models:** what only one part uses goes in a group `islet-<place>-<part>`, which is a file of its own. What several parts share goes in `islet-<place>`. A part may use the models of any other place as well: the page looks up which files it needs and fetches them all before it builds. The ground of a part is `isle-<place>-<part>`, with `isle-<place>-<part>-green` for what grass grows on. One script builds them all from the same outlines (`tools/models/place_proving_ground.py` shows how).
5. **Land that two parts share** has to meet exactly: give both the same corners along the border. A slab's side goes down below the ground of its neighbour, so nothing shows between.
6. **People** come and go by themselves, by how near a player is. Those of a late area should have their models in the group of the part they stand in, and are fetched with it.
7. `pnpm check` refuses parts that overlap, things that stand outside their part, and ground past the radius. `packages/shared/src/large.test.ts` walks a large place from end to end over every border: copy it.
8. **Try it at a phone's size at low quality,** walking and then sailing past at 11 m/s, and read `fishly.world.longestStep` (milliseconds, the longest a frame spent building). It should stay under 6 on the development computer.

**The proving ground** (`src/places/provingGround.ts`) is a large place that players never see: 400 by 200 m in five bands and ten parts, with hazards of every grade and a stall that sells all the gear. Put `FISHLY_PROVING=1` in `apps/server/.env` and restart `pnpm dev`; the page reads the same line. It lies at x 590, z 840, where Old Daylight will be; `fishly.connection.changeClock({ at: { x: 590, z: 928 } })` stands you on its beach. A build for players leaves all of it out but its small ground models, which nothing asks for. The same line brings the kit ground, where the kits of plants, old stone, wrecks and clutter are looked at (`tools/models/README.md`, "The kits"): build new places from those before making models of your own.

**What Frostspire Reach added for any place.** A `find` with `sliding` counts only while its snow comes down. A puzzle whose answer in `secret/puzzles.ts` is `drawn` has another order for each player, and `sings` is where they may hear it. `gives.frost` of a rod names the one area whose waters it works in. A place in many parts keeps each part in a file of its own in a folder (`places/frostspireReach`), with the outlines in one JSON that Blender reads too; what stands on turned ground is written in a `frame` that the first camera sees straight.

**What Seven Alone and Toadstools added for any place.** A way of a map may open at a `step` of a quest and not only at its end; set `keepsFrom` so that nobody gives the quest up behind it. A step `{ by: 'post' }` is a cast that comes down at a spot in water. A person with `later` stands somewhere else for whoever has finished a quest, and then blocks nobody. A hidden place with `low` shows only from a cap that has sunk so far. A small place gets a light and a water of its own by a line in `LOOKS` of `apps/client/src/smallPlaces/look.ts`.

**What Swelter added for any place.**

- **`givesWay: true`** on a small place or a part has its leaves brushed aside by whoever walks through them (`apps/client/src/render/brush.ts`). What hides a player turns see-through by itself everywhere (`apps/client/src/behind`), with nothing to say about any model: whatever stands together is one house, and what is mostly leaves is a tree. Land one walks under is named in `isOverhead` (`apps/client/src/scene/places.ts`), and what the page draws itself says `seenThrough(thing)`.
- **Plants of the kits** (`steam-`, `dawn-`, `glim-`, `shore-`) are drawn as copies of one shape wherever they stand (`apps/client/src/models/Thicket.ts`), so a hundred ferns cost about what one does. `sown` in `places/swelter/shape.ts` strews them over an area: each with room of its own, none on a way, the same on every page and in the room.
- **The jugs** (`src/pour.ts`): a jug is a row of `jugs` in `places/swelter.json`, by its shelf. Which two below it pours into are the two that stand nearest, and the lowest six are the six roads. A fish that wants a great pour has `poured: 5` in its secret half, and lives by the roads alone (`basin-amber` to `basin-ink`). What a tale may ask for is in the room's `Jugs.ts`, where `tip` knows who tipped which jug and how much came down.
- **Rain by the clock** (`RainClock`): put `rains` in the `sky` of a place, and `turns` with the same clock in `isles.ts` for water that is another one while it stands high. `rainAt` says what it does at an hour and in a weather.

- **The temple's rooms** (`src/temple.ts`) show how a puzzle is drawn for each player (5.51): the answers come from `templeAnswers` in `packages/shared/src/temple.ts`, by who somebody is, and the room sends only what can be seen now. A door or a room's other look can wait for them with `opens: { rains: [...] }`, and a quest step with `{ by: 'rains', count }`. A room that a page moves things in has its spots in the inside's own file, so that rules, models and page read the same.
- **A pour by one hand** from the highest shelf to the Basin is the step `{ by: 'pour', water: 5 }`. `dry: true` on a `visit` counts only while the rain of Swelter does not fall.
- **`daily`** on a person has them say one of their `lines` a day of the game, and that afterwards.
- **For rods and baits:** `lends` gives the water under a line an hour or a weather, for its player alone and at the chance of a borrowed one; `sprouts` is Lure for each new kind in a row; `hook` is how much longer a bite waits; `twin` names the main rod that a rod stands beside: the same price, the same level, and a deed. `frost` with `of: 'light'` is the same rule in another colour.

**Lashings** (`src/places/lashings`) is written ship by ship and cut into parts at the end (`cut` in `index.ts`), each row going to the part it stands in, so nobody has to think of parts while writing. `at.ts` has its measures and frames: `onShip(angle).at(u, v)` is a spot on a ship of the ring, `v` from -12 at her stern to 12 at her bow, `QUAY` and `KEEL` the same for the quay and the thirteenth ship. `ships.ts` says what is on each deck; `hull` is how a ship is painted. Keep the way across her waist, between her gates, clear: `packages/shared/src/lashings.test.ts` walks all of it. Where the next tasks go on:

- **Hauling (5.67.2)** is all in `src/grab.ts`: the tray and which of its three versions, what lies on it and what each thing is good for, the cranes, the spots for a boat, the table, and the `marks` that maps lead to. Another mark is one line; `packages/shared/src/grab.test.ts` says whether one can stand there. How often each thing is in a load is in `src/secret/grab.ts`. For rods, `hauls` multiplies what the grabs bring, `splice` lets a lost fish be taken up again, and `pieces` gives a rod one gift after another, a fish for each.
- **The crews** are in `src/places/crews`, see below. The third gangway, at the bow of `square` right under the side of the hung ship, is drawn by the page alone: in, or let down for whoever has the last rank with both other crews. The door `third-gangway` at its foot leads up into the tavern. Dot Lately stays below, where whoever has no rank yet can talk to her.
- **What lies within (5.67.4)** is in `src/insides/lashInsides.ts`, with its people, tale, case and hidden places in `lashTale.ts`. The pool of the hold is the habitat `bilge`. The Strongroom gives the Long Splice, and `LOCKS` in `lashTale.ts` says what each lock asks to be shown.

### The crews of Lashings

`src/places/crews`: `crews.ts` has the three crews, their five ranks and what each gives, `bailers.ts`, `searchers.ts` and `overdue.ts` their jobs, `people.ts` who came to the town with them and two quests, `haggle.ts` Jethro's barrow, `ships.ts` a ship each.

- **A job** is one entry in its crew's list: `ranks` it suits, `by` whom it is asked and in what words, `steps(rank)` with the short words of `steps.ts` (`land`, `see`, `tell`, `parts`), and `away`, the minutes on one's feet or at the helm; what the fishing takes is worked out. It becomes a quest of kind `job` for each rank, `bailers-leaks-3`, so all kinds of quest step work, and the goal, the arrow and things to find come by themselves. Unlike a quest it may end with any step, is paid at once where it ends, and may come again. Pay and trust (1 to 3) follow from the minutes. An id is saved with players who have the job in hand.
- **Rules for one:** something anybody of that rank can do without luck that has no end; `needs: { boat: true }` for all that is not on the ring. Every rank wants ten jobs, five of which need nothing. A test walks to every spot. `pnpm crews jobs` prints them.
- **A rank** gives a `gift`: a hat, the flag, a tool (an emote with `holds`, whose model is `prop-<holds>`), a boat. The thing itself has `earn: { by: 'crew', crew, rank }`, and the checker sees that both agree. `when: { rank: { crew, least } }` lets a person notice one.
- **A ware** of Jethro's has what a shop asks as its `worth`, or four times a part's `worth`. His first price goes by the purse; the least he takes and his patience are drawn once for eight hours and saved, and the page is told neither.

**Where a new place goes** is in `src/planned.ts`, and in the table of section 9 of the build plan. `packages/shared/src/planned.test.ts` keeps every planned place clear of the rest and of what moves, and a place that is built has to lie where it was planned. From z = 3000 on lie the rooms of insides, and nothing else.

## Cold, storm and depth

One rule for all, the Huff of Swelter with them (`packages/shared/src/hazard.ts`, decided by the room in `apps/server/src/room/Hazards.ts`). With gear of a zone's grade the zone is not there: no bar, no upkeep, nothing wears out. Without it a player is told at the line what is missing and where it is sold, shows it, holds out for 15 seconds while the edge of the picture closes in three steps, may turn back at any time, and at last wakes at the nearest shrine with everything.

- **A zone** is a line in `hazards` of a small place, of a part or of a room of an inside: `{ kind: 'cold', grade: 1, outline, name: 'the Shin Road' }`. `name` is what the gear's page says it opens. A deck is shelter unless the zone says `afloat: true`. Let the line lie where it can be seen, and leave something worth seeing within 12 seconds of it.
- **Gear** is in `src/hazards.ts`, by grades from 1, each dearer than the last. It is a key thing: owned once, saved for good, never traded. Its look is `gear-<id>-<joint>` in `tools/models/weather_gear.py`.
- **Where it is sold** is `gearShop` of the place. The checker refuses a zone whose gear is sold nowhere.
- **The other way to it** is `way`: a recipe that makes `{ kind: 'key', id }`, or a quest whose prize has `gear`. The checker wants both ends to agree.
- **Gear that is picked** has `picked` in place of a price and a shop: the spots where it grows, the hours it can be picked in, and `where`, said to whoever has none. It is kept by the room and never saved, wilts at the end of its hours, and is worn over one's own clothes, with one model, `gear-<id>-head`. The one there is, sweet-nod, is against the fourth kind of hazard, `huff`.
- **Where people wake** is `wakes` of a place with a shrine: four spots or more, a metre apart.

## Adding an inside

An inside is a group of rooms joined by doors: a cellar, a home, a temple, a library. It is all data, in `src/insides`, and its types with a note on every field are in `src/insideTypes.ts`. Each room is a floor of its own on the sea's one map, far off every chart (`src/insides/index.ts` finds it a spot), so whatever works out of doors works in it with nothing more: walking, heights, fishing, people, quests, puzzles, hidden places, other players. Two players see each other when they are in the same room, and are too far apart to be seen or heard when they are not.

1. **Write the look down first:** the colour that rules a room, the one that breaks it and what wears it (`rules`, `breaks`, `wears`). Two rooms side by side should never be alike; a plain passage between them makes the change felt. The build stops at a room too dark to walk in on a phone by day.
2. **Outlines** go in `src/insides/<name>.json`, which Blender reads too: for each room its `floor`, the `shell` its walls stand on, how high the `wall` is, `raised` floors with `gaps` where a stair or a bridge meets them, `pools`, and `open` where there is no wall but an edge. Walls, water and the edges of raised floors stop players by themselves. A flight of stairs needs `walls` along its sides.
3. **Rooms and doors** go in `src/insides/<name>.ts`, in a list that `src/insides/index.ts` joins to `INSIDES`:
   - `things` stand in the room. `hung` things are on a wall: they go when it does, by the way they face. What one walks up or over is in `walkways`.
   - A pool names its area and habitat. Its water is the lamp of the room: `glow` is its light and `shines` where that falls on the floor. `shapes` swim in it, for looks. Fish go in as anywhere else (Adding a fish); every water needs its Common fish without preferences. An inside with a page of its own gets an area without levels, as the Scullery has. Adding fish to the page of a big island makes that page longer for everybody.
   - `openAir: true` is for a room without a roof, such as the gallery of the lighthouse: the hour, the weather and the season of the real sky fall on it, and what lies round it stands in it as things, however far down. `view` says how such a room is looked at.
   - `noWayOut: 'line'` is for rooms without doors, through which players are carried (`lines.ts`). A leg names its room, and its path is written in the shape of that room.
   - A pool that `moves` rises and sinks, and the page draws it by itself, as the Springs do. `ownLamp` lets a room be as dark as it likes, because everybody in it carries a lamp (`apps/client/src/caves/CuttingLamps.ts`).
   - A water may take one rod and no other (`takes` in `src/areas.ts`), and give an XP of its own (`baseXp`), where one page of the book has waters far apart.
   - `turns` give the room another light once the player has done something. `motes` drift in it, and `sounds` are heard now and then, never all the time.
   - A door has two sides, `a` out and `b` in; a side without a room is out in the world, in the sea's metres. Kinds: door, stairs, ladder, lift, crawl, slide. An open door or stair is gone through by walking into it from inside, all else by a button. `opens` says what a player must have done, a quest up to some step or a hidden place, and `shut` what is said until then. `shows` asks to see a rod of the player's own, one that is sold on an island or one of a few, and it is never taken. From `b` a door is always open, and the checker makes sure that no room can be a trap. `oneWay` is for a chute.
   - **Two times in one room:** `past` gives a room of Mistmere Fen another look while the bell rings, with things that are there `thenOnly` or `nowOnly` and folk of the past. A pool with `drains` is dry floor for as long, and whoever stands on it when the bell stops is put back where the pool says. A quest step with `bell` counts only while it rings, one with `still` only while it does not.
   - `opens` can also wait for a `time` of day, for the word of the night (`word: true`, `src/undersold.ts`), for the few seconds after a seventh wave (`wave: true`, `STORM.dry`), for the song of the Sunken Choir (`song: 'high'`, `'low'` or `'between'`, `src/choir.ts`), for having stood in a fight with a boss, won or lost (`fought: 'weatherback'`), or for a dream (`dreams: true`). A pool that is `dreamt` takes its water, fish and light from what its player has whispered (`src/dreams.ts`).
   - **A cavern** (Glowering) is written by its outlines alone, in `tools/models/shape_glowering_caves.py`: `cavern(...)` takes its floor, mouths, ledges, pools, stairs, bridges and the ways between them, and `src/insides/caves.ts` makes a room of that, with walls, walkways and gaps. `growth.ts` lets things grow off the ways, `gloweringDeep.ts` says what stands there, and a mouth wears the colours of the cave it leads to. Caverns are placed by `CAVERNS` in `src/insides/index.ts`, 180 m apart.
   - **A room that a boat sails into** has a pool with `sails: true` at the height of the sea: it has no floor under it, and boats keep to its outline. Ways for boats between such rooms are `gates` (`src/candlemouth.ts`), not doors; give it a door as well, for whoever has no boat. `packages/shared/src/candle.test.ts` sails every boat that fits through all of them.
4. **People, quests, hidden places** go in their own lists. A hidden place may have `hours`, with what is said at any other time, and `shows` a model that is there only then. All of them stand at `inRoom('<room>', x, z)`. Things that stay as a player left them are what a quest or a hidden place `leaves`, with a `turns` for the light and an `opens` for the way on. Marks and arrows lead through doors by themselves.
5. **Models:** `tools/models/insides.py` builds the floor and the walls of a room from its outline (`Room(...).floor(...)`, `.walls(...)`), in pieces by the way they face, so that the page leaves out those before the camera and only their stubs are seen. What stands in it goes in a script of its own, in the group `inside-<pack>`, which the page sends for near the first door. Mark a door that is in a near wall by a mat or a streak of light on the floor.
6. Run the tests of `packages/shared/src/insides.test.ts`: they walk every room of every inside, from each door to every other and to everybody and everything in it. Look at each room on a computer and on a portrait phone, turned all the way round.

`fishly.connection.changeClock({ at: ... })` with a spot of a room stands you in it.

## Somebody to see home, and dreams

`src/homes.ts` has who can be lost in Mistmere Fen while the bell rings, and the houses with their hints. A hint must fit its house and no other, by what can be seen on the roof; the room sends the words only, never the house. `src/dreams.ts` has the words that can be whispered to the giant of Emberjaw: each is a look, a habitat with its Common fish, things, a colour for his eyelid and what then hangs over his eye. What a player has done is kept in the quests table under `homes` and `dreams`, so those two can never be the name of a quest.

## Lava

A water is lava when its habitat in `src/areas.ts` has `liquid: 'lava'`. Everything goes by that one mark: only a heat-proof rod may be cast into it (`mayCastInto` in `packages/shared/src/liquid.ts`), nobody can stand in it, no trap lies in it, now and then gold comes up with a fish (`slag` in `src/secret/rules.ts`), and the page draws, splashes and cools it as lava. It has to lie in a map's `pools`, over the sea. Two pools of it whose outlines share an edge are drawn as one sheet. Its Common fish must still be light enough for the weakest rod. Whatever sends a player to a fish or a water has to ask first whether they own a heat-proof rod (`hasHeatproof` in the room's `Bag`). Lava that rises and sinks is marked `moves`: its `y` is its highest, and the page draws it apart.

## Adding a coat

1. Add it to `coats` in `src/variants.ts`: a name of at most 12 letters, a price above 1, a look made of the parts in `VariantLook`, and an aura made of the kinds in `AURA_KINDS`. How far the aura reaches comes from the price. From 7 times, set `announce` so the island hears of it.
2. Add its chance, and the parts of the day, weathers or seasons it keeps to if any, to `variants.coats` in `src/secret/rules.ts`. `favours` makes it likelier in a weather without keeping it to one. The build stops if all the coats that one area's fish can wear together pass 33% at any time, in any weather and season, with the best bait and charm.
3. Run `pnpm pacing`: it prints how much variants add to the average fish's price.

A coat may put a thing on the fish or change its shape: `wears` and `shape`, of the kinds in `src/wornTypes.ts`. The coat of a small place goes into `src/smallCoats.ts` under the place's id, and its odds get `place`.

## Giving a fish a second line, a Shiny part, or company

The second line, shown at mastery 2, is a row in `src/masterLines.ts`. What only the Shiny has is a row in `src/shinyOwn.ts`. Company, a picture, a worn thing and a look by the hour are parts of a fish's look, with their kinds in `src/skinTypes.ts`. Look at them with `fishly.menagerie('shiny')` and `('kit')`.

A rod that stands in the world is a row in `src/rodStands.ts`: the rod, the place, and what it leans in.

## Adding something a fish does in the hand

A row in `src/handActs.ts`: the words on the button, the fish, one of the moves of `apps/client/src/fish/handMoves.ts`, sparks, a sound and what is said. `help` is one of five and rests for half an hour.

In the game, `F` shows a fish and `G` steps it through every look.

## Adding a rod

1. Add it to `src/rods.ts`. `soldIn` says whose shop sells it: the one in `src/shops.ts` whose `wares` is that area. `needs` asks for something done first, such as half a page of the book.
2. Build a model named as its id, by the rule for shapes at the top of `tools/models/rods.py`. A test fails without one, and if its outline is too like another rod's.
   Give it a reel bar in `src/reelBars.ts`: rows of letters, each a colour of `REEL_PAINTS`. Looks only; `reelBars.test.ts` says what is too long, too large or too dark to read.
3. `effect` gives it sparks and `coat` a coat of its own; both are optional. A rod's coat may add at most a quarter to what an average fish is worth, which the build checks.
4. `heatproof: true` marks a rod that lava does not burn. Only a rod born so has it, and `mayCastInto` in `packages/shared` asks for it.
5. Give it a `level`: one that whoever fishes has before the coins. The last table of `pnpm economy` shows it for main rods. A side rod lies between the two main rods whose prices it lies between. A rod that a quest gives has the level of that quest, and a made one that of its recipe; the checker compares them. The level is asked where the rod is come by and never of somebody who owns it.
6. Run `pnpm pacing`, `pnpm reel` and `pnpm economy`.

### A deed for a main rod

Every main rod but the first two asks for a deed beside its coins: a quest in `src/deeds.ts` with `kind: 'deed'`, `opens` for the rod and `stands` for where the rod is to be seen until the player has it, beside the giver. The shop, the quest book, the banner, the marker and the room all go by `opens`, so there is no code to write. The checker wants one for every main rod, at the rod's own level.

- **Begin with the rod's description,** and ask what somebody would have to do for that line to become true. The deed is the answer. It should fit no other rod.
- **Another thing each time.** Look down the list first. There is one of lamps hung by hand, one of people asked, one of something planted and left alone, one sailed, one worked out by night, one sat through and shown, one voyage, and one of something held on to. Find a ninth. A test fails for two deeds of the same steps.
- **Five to twenty-five minutes,** the early ones the shortest, in places and with people that are there already. `pnpm economy quests` shows the minutes that are worked out for it.
- **Always a sure way.** No list of fish, no coat, nothing that luck alone decides, no wait of more than two of the game's days. A Rare fish of the rod's own waters is as much as one may ask for.
- **Two or three lines at each end.** The giver wants something odd and says why. The last step turns it round once more, and says that the rod may now be had, and that it has a price all the same.
- **One line some days later** (`says` with `done` and `days`), by somebody whom it touched.

## Adding a bait, bobber or charm

1. Add it to `src/baits.ts`, `src/bobbers.ts` or `src/charms.ts`.
2. A bait or charm needs a picture of 10 by 10 letters in `apps/client/src/ui/gearIcons.ts`; a bobber needs a model in `tools/models/bobbers.py`. A test fails without them.
3. A bobber has a line about itself (`description`), and a second version of its model is how it looks from a bite on.
4. A bait that draws fish must be liked by some: add its id to `prefers.bait` in `src/secret/<area>.ts`. A coat that only bait gives goes in `src/variants.ts` with no odds in `src/secret/rules.ts`.
5. A bait may also give XP or weight (`gives`), draw plain fish (`plain`), or be `daft`: then it does nothing to the catch, and its scene is in `apps/client/src/calls`. Each bait needs a heart in the kiln (`src/glasswrackKiln.ts`).
6. Run `pnpm pacing`: it prints what each bait costs and brings in.

## Adding something to Undersold

Put the ware on a stall in `src/undersold.ts`, with its price and, unless it lies there always, the `night` it is out: 0 or 1. Each stall has room for as many a night as its `shelf` has places. The thing itself goes in `src/undersoldGear.ts`: clothes and decorations with `earn: { by: 'stall', thing: '<id>' }`, rods and bobbers with `soldIn: 'undersold'` and the same price, bait with `soldIn: null`. The window, the tag over it, the notice board and the room follow, and the checker stops at a ware that is sold elsewhere or costs two prices. The stall that stands shut in the lower row (`STALL_SPOTS.empty`) is kept for somebody who haggles.

## Adding a festival

An entry in `festivals.ts` (the later three have a file each: copy `festivalsWhosThere.ts`) with its dates, fish, stall, what is built together and what comes of helping; its dress and walls beside it, or for June in `festivalDress.ts`, with `LINES` for lamps over the lanes; if it likes, a `deed`, one thing to do that no other has, of a kind that `festivalTypes.ts` knows; `air`, the season whose leaves or snow are seen over the town; its fish in `fish/festivals.ts` (area `high-days`) and `secret/festivals.ts`; what it sells or gives in `festivalGear.ts`, earned by `{ by: 'festival' }`; and its models in `tools/models/festival_*.py`, in a pack `festival-<something>` named in `pack`. Two may not be on at once. The room and the page work out from the dates that it is on, so there is nothing to switch. A wall is a line: use `block()`, or somebody who stands there as it is laid out is left inside. Its days of help are kept as the quest `festival-<id>`, over all years, and its deed as `feast-<id>`.

## Adding a part or a recipe

1. A part goes in `src/parts.ts`: beside any fish of its area, or beside at least two named ones. It needs a picture of 10 by 10 letters in `apps/client/src/ui/partIcons.ts`, and at least three recipes that use it. `worth` is only for trades.
2. A recipe goes in `src/recipes.ts`, on an area's page. What it makes must be there and be marked `earn: { by: 'made' }`, or for a rod `path: 'crafted'` with a `worth`. Every part must come from an area open at the recipe's level. A charm's recipe needs `needs`; what is made once may give `xp`.
3. What a rod or a charm does beyond its stats goes in its `gives`. Everything `GearGives` can hold has words in `apps/client/src/ui/givesWords.ts` and is read in one place, `gearOf` in `packages/shared/src/gear.ts`.
4. Run `pnpm economy`, and `pnpm reel` if it helps at the reel.
5. Every part, and every bait, has a use in the kiln of Glasswrack: put its id under a shape or a heart in `src/glasswrackKiln.ts`. The checker fails without it.

## Adding an enchant or a weekly job

1. An enchant goes in `src/enchants.ts`, in one of the four pools. The owner decided how many each has, so a new one needs a word with them. `words` is all that a player reads: the build checks that every number in it is one of the numbers in `gives`. Players own enchants, so one may be made better but never worse, and an id never goes: a test keeps a picture of all of them.
2. Run `pnpm gear`, which stops if the middle of a pool leaves its band, and the tests of `enchants.test.ts` in `packages/shared`, which play the steadiest rod with no hands.
3. A job goes in `src/week.ts`. What moves it on is `count`; one that asks for something new needs a word in `weekAfter` (`packages/shared/src/week.ts`) and a call of `weekly` in the room. Say with `needs` what a player must have before it is dealt. A look for cards is marked `earn: { by: 'cards', cards }`.

## Adding a trap or a net

Add it to `src/traps.ts` after the one it is better than, a recipe for it, and models `trap-<id>` or `net-<id>` in `tools/models/traps.py`, with two more versions of `trap-buoy` or one of `net-towed`, in the order of the list. Four of a trap may take in at most 36 fish an hour.

## Adding a quest

1. Add it to `QUESTS` in `src/quests.ts`: who gives it, what they say, its steps in order and what it pays. The kinds of step are listed under "Writing for people" below. With `bell` a step counts only while the spirit bell rings, from that many seconds after the stroke. The last step ends beside a person, whose lines thank the player.
2. `needs` says what must come first: a level, another quest, or a place landed on. `soon` is a line the giver says until then, if they should. Mark a step `hidden` when looking is the point of it: it then has a goal line and no marker. Its `waiting` line, said when the player comes back too soon, is the place for a second hint. If somebody says what there is to see where a step sends the player, give that `visit` a `sight`: `lights`, small ones that go round there while its hours last, or `flare`, a burst as the step ends. It has to be within 6 m of the place, or a phone does not show it.
3. For a charm or a bobber as its prize, give that thing `earn: { by: 'quest', quest: '<id>' }`.
4. Things to find need a model in `tools/models/quests.py`, or no `model` for a mark that is part of the land.
5. A puzzle goes in `PUZZLES` with a place for each piece, and its answer in `src/secret/puzzles.ts`. `turn` puzzles are solved when every piece faces the right way, `order` puzzles when the pieces are struck in the right order.
6. Run `pnpm check`. The checker and the tests make sure that everything named exists, that every spot can be walked to, that no line is too long for a phone, and that no quest waits for itself.

Every line a person says must be true of the game as it is, and no step may ask for something that luck alone decides without an end.

### Somebody to take along

A step of a quest may be `by: 'ride'` (`rideTypes.ts`): somebody waits at `from`, gets into the player's own boat, and gets out by themselves once it lies still within `to.reach` of `to`. Look at `passengers.ts` for five of them.

- `from` lies within 32 metres of a mooring, and clear of whatever else has a button (a dock's sign, a mailbox): the nearest thing gets the button. `to` is water in which every boat can lie. `packages/shared/src/rides.test.ts` looks at both.
- `says` are lines for shares of the way, from 0 to 1. `fast` is said once at full speed and costs nothing. With `bell` they get out only while the spirit bell has rung for that long.
- The passenger takes no place in the boat, so that a boat for one will do. If the boat is called, changed, put away or sunk, they wait at the landing again.
- Whoever travels has `travels: true`, or `called: true` if they are about only during their quest. `stands` of a later step says where they are then.
- They need a sitting model `rider-<id>` without a head (`tools/models/passengers.py`), and the height of their neck in `RIDER_NECKS`.

### Something small to walk home

A step may be `by: 'lead'` (`shelterTypes.ts`): a small animal waits at `from`, comes along at the player's heel once asked, and is home within `to.reach` of `to`. It must not get wet, and there is no other rule. `packages/shared/src/leads.test.ts` looks for a dry way that is not the straight one. Look at `not-quite-dry` in `shelter.ts`.

### A new hunt

Every hunt has one tired animal in the Lie-Down: a lodger in `shelter.ts`, a bed in `insides/lieDown.ts` and a model `tired-<hunt>` in `tools/models/inside_lie_down.py`. A test fails while one is missing.

## Writing for people

A person is one entry with everything about them in it: `id`, `name`, `role`, where they stand, `greeting` (over the head, at most 32 letters), `lines` (at most 110 letters each) and `says`. The checker counts letters, and stops at a line nobody could ever hear.

**What makes one memorable.** One odd thing they want or believe, which they never doubt and never explain: a gate that is proud of having no wall, a rain that is about to stop. Pick it first and look at everything through it, the weather too. Short sentences, dry, polite. The joke is said once, by somebody who does not know that it is one. No exclamation marks but for children and the easily excited. Let two people on different islands speak of each other, each sure of being right: both lines are funnier for it, and the sea is smaller. No warnings of doom, no winking at the player, nothing about the page they are playing on. Every line that helps must be true.

**`lines`** are who they are and what is to be done there: said in the first talk, and to whoever presses "Tell me again". From the second talk on they begin with what they notice.

**`says`** are lines with a condition, two to five to a person:

```ts
says: [
  {
    when: { weather: ['storm'] },
    greet: 'Get under!',
    line: 'It rains up here first. We are proud of that.',
  },
  {
    when: { done: 'the-shy-pond', days: 2 },
    line: 'I said good night to them. One said it back.',
  },
  {
    when: { number: { of: 'lost', least: 10 } },
    line: 'You have let {n} get away.',
  },
];
```

- `greet` is for the bubble, `line` for the beginning of a talk. Either will do.
- Everything named in `when` must hold: `time`, `weather`, `season`, `rod`, `bobber`, `holding` (a fish held up beside them), `carrying` (in the bag), `owns`, `page` (a share of an area's page), `done` and `doing` (anybody's quests), `days` (of the game's, since that quest), `been` (an island or a hidden place), `number` (`landed`, `lost`, `kinds`, `places`, `quests`, `level`, `rods`; `{n}` puts it in the line), `hunt` (`here` or `over`, `which` for a certain one), `met` (`first`, or `long` for a week and more) and `friend`. The types say more (`src/talkTypes.ts`).
- The most particular line that holds is said, and none twice before all that hold have been said. How particular each thing is stands in `TELLING` in `packages/shared/src/says.ts`, so nobody writes a priority.
- The page picks, from what it has been told anyway. So a line may never tell a secret: not when or where a fish bites that the player has not worked out, and no fish by name to somebody who has not met it. The checker looks for names; the rest is up to the writer.

**Replies.** A line may have two or three `replies`, each `{ say, answer }`: a kind one, a rude one, a tired one. They are words and nothing else: no answer costs anything or shuts a door. `off` is called after whoever walks away without one. A question waits until there is no quest to talk of. An offer may have `replies` too, with `no` for "Not now" and `off` for walking away, and so may a `talk` step.

**A name, a title, a purse, a boat.** `when` knows `name` (its length from `least` to `most`; `{name}` in the line is the name), `title` (an id, or `'any'`), `boat` (the one a player has out) and `number` of `coins`. Lines for people who are in the game already go into `src/noticed.ts`. Never remark on what somebody's name means or on being poor: tease the harbour book or the purse.

**Topics, and what is given once,** are in `src/topics.ts`. One to four questions a person, at most 34 letters, with one or two lines to an answer; at least one can always be asked. A gift needs a level, a place seen or a quest done, is worth at most 150 coins, and keeps its `id` for good: whoever has had it is known by it.

**Three hints** for a step stand in `src/questHints.ts`, by quest and step: which way, then a landmark, then plainly where. They are for steps the giver is not the end of. Check each against the map, and never put a secret in one that the quest itself keeps.

**Each kind of step** (`task`), all decided by the room:

| `by`                           | What the player does                                                                                                                                                        |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `talk`                         | Talks to `person`; `coins` if they want paying                                                                                                                              |
| `bring`                        | Hands over plain fish of one kind                                                                                                                                           |
| `show`                         | Shows a fish out of the bag and keeps it, a favourite or a special one too. `wants` says which will do, `wrong` is said of any other                                        |
| `catch`                        | Lands fish: of a kind, a water, a rarity, an hour, cleanly, or on one `rod` (one that everybody has)                                                                        |
| `find`, `visit`, `solve`       | Sees to things at spots; goes somewhere; solves a puzzle                                                                                                                    |
| `wait`                         | Lets so many `days` of the game go by, 24 minutes each, here or away. Nothing is lost by coming late. The giver's `waiting` line is said meanwhile, and a `talk` comes next |
| `emote`                        | Uses an emote within `reach` of a spot                                                                                                                                      |
| `still`                        | Stands within `reach` of a spot without a step for so many `seconds`                                                                                                        |
| `gather`                       | Does several `parts` in any order, each ticked off in the quest book. A part is any of `talk`, `bring`, `show`, `catch`, `visit`, `emote`, `still` and `net`                |
| `post`                         | Casts something into a net at a spot in water                                                                                                                               |
| `net`, `sail`, `lull`, `lamps` | What one does in one place only: moths, the arches, the giant's lullaby, the lamplighter's round                                                                            |
| `dive`                         | Has the diving bird bring up so many fish                                                                                                                                   |
| `persuade`                     | Talks somebody round, in rounds of answers. See below                                                                                                                       |
| `trial`                        | Brings in a paper fish at the reel under one `rule`, beside its `person`. With `rod` it is an exam, held with that rod. See `src/trialTypes.ts`                             |

A step already in the game keeps its place in its quest, and a part its `id`: players are in the middle of them.

A `find` may give each spot words of its own (`tells`) and something of its own that stays there (`leaves`).

**Somebody to talk round, and a case.** A step `persuade` has one or more `rounds`, each with what they say (`says`) and up to six `answers`. An answer may have `opens`, as a door has (a quest, a hidden place found, a rank with a crew), and a `hint` that is said until then. Which answers get anywhere is in `src/secret/persuasions.ts` by the id of the quest, a list for each round; a page is only told what came of one. A wrong one costs nothing. One such step to a quest.

A **case** (`src/plates.ts`) is something that happened and a few who might have done it. Each suspect has `marks`, no two alike, that show at spots of a `find`, and an `alibi`, a spot where one hears whether it holds. Who it was is drawn for each player by who they are (`culpritOf` in `packages/shared/src/persuade.ts`); a page is told only what lies in plain sight and what has been looked at. It ends with a `persuade` of two rounds, who and how one knows, judged together at the end, so nobody can feel their way. Write what everybody owns up to when they are accused for nothing (`thanks`): a wrong name should be as good to read as the right one. The checker sees that what one can see leaves one suspect, and a test that what one can hear does as well.

**An errand takes four or five lines, and hardly more:** the ask (what they want, and the odd reason), the reminder (`waiting`), the wrong thing (`wrong`), the thanks, which should turn it round once more rather than say thank you, and one some days later (`says` with `done` and `days`), when it has had consequences. The three in `src/noticingQuests.ts` are there to be copied.

**Poses.** `pose` is how they hold themselves: `sits` and `leans` are in their model, and `neck` says how high it is if not 1.26 m; `works` keeps their eyes on their hands and `away` their back to whoever comes, but for a look when somebody does. `asleep` names the hours they nod off in: they snore, and a talk wakes them. `sitting`, `crate` and the other helpers are in `tools/models/townsfolk.py`. A name, a mark and the button stay where they are.

In development `fishly.connection.changeClock({ quest: '<id>', step: 1 })` puts you at a step, `{ give: { fish: 'dock-sprat', coat: 'mossback' } }` puts a fish in the bag to show, and `{ hour: 19 }`, `{ weather: 'fog' }` and `{ at: { x, z } }` do the rest.

**Two walkers who meet** (`src/coralWalkers.ts`): both have rounds of the same length, one of them waits longer at one end so that they come to the same spot at the same time on the way out and back, and a test holds them to it. A way over stairs or a bridge needs a spot with its height at each bend, and a round of stairs is laid where a player could walk it.

## Adding an emote or a seat

Emotes, seats and the numbers of friends and trading are in `src/social.ts`. An emote also needs its poses in `apps/client/src/character/emotes.ts` and a picture in `apps/client/src/ui/emotePictures.ts`; a test asks for both. Every bench in a layout seats two by itself. A dock's edge is listed with its height and the way it faces: water below, boards behind.

## Fish one can see

Outlines swim about in every water, alone or in schools, two or three about each player (`apps/server/src/room/Passers.ts`). There is nothing to add for a new water or a new fish:

- **Which outline a fish is** follows from its look and weight (`outlineOf` in `packages/shared/src/passers.ts`): small fry, a fair-sized fish, a ribbon, a broad round one. The heaviest of a water's Rare fish and rarer are its **great** ones besides. `kindsOf` sorts a water's fish so that no outline is ever one fish alone. `node packages/content/src/check.ts` checks the numbers and a test every water.
- **A water that should have none** goes into `without` in `src/secret/passers.ts`, with the reason: one that is there for a moment, one that is carried about, one that lies over cloud.
- **How many, when and how long,** what the hour, weather and season do, where each likes to be, and what a cast beside one is worth are in the same file. After changing `draw`, `wait` or `greatGives`, run `pnpm places seen`: to cast beside one always should bring within about 5% of never doing so.
- **The rule that must hold:** a page is told what it draws and no more. No fish is chosen for an outline, so none can be told; how long one stays, and when a bobber will be taken, is never sent.

Whatever hunts or calls them asks the room's `passers`: `near(x, z, now, within)` gives every fish near a spot that no line has, the nearest first, with its outline and its water; `take(id, fish)` takes one out for good, and is false if somebody was quicker; `call(x, z, now, { kind, count, lasts })` brings a school to a spot; `scare(x, z, within, now)` sends off what is there. The page's `Passers.near` has the same fish in the same places, to aim by. What a caught one is has to be rolled by the room, as for a cast, with `seen` set to its outline (`catchTable`).

## An animal

`src/pets.ts` has a row for each, `src/petTypes.ts` what may stand in it, and `src/petJoints.json` where its head and hat sit, which the Blender script reads too.

- **Its models** are five poses `pet-<id>` and two heads `pet-<id>-head` in `tools/models/pets.py`.
- **Where it waits** (`spots`): one spot, one for each time of day, or a way of several for one that leads. Keep it out from behind roofs and trees as the camera first stands, and away from people who would answer in its place. A test fails if nobody can walk up to it.
- **What it gives** stays under the limits in `src/validatePets.ts`, where luck does not stand at all. Run `pnpm pets` after a change.

## The diving bird

`src/bird.ts` has its rules, names and plumages, `src/secret/bird.ts` how long it is under and how often skimmers come by, and `src/places/lookout.ts` Philippa Stint and the errand it is won by.

- **What it brings from a water** needs nothing added: the kinds of the outline it comes down on, if they grow no heavier than `carries`.
- **A skimmer** goes in `src/fish/offTheTop.ts` and `src/secret/offTheTop.ts`. Its waters are the page's own, one for each area that has skimmers (`only.waters` in `bird.ts`): each needs a Common one without preferences, and two kinds or more. It has no fight. No hook takes one, because no real water is one of its waters.
- **A plumage** is a line in `looks` and a version of every `plummet-` model in `tools/models/plummet.py`.
- After changing how often it dives, what it carries or a skimmer's price, run `pnpm places bird`: it stays clearly below a rod of the same level, also if it never tired.

A step `{ by: 'dive', count }` of a quest has it bring up fish.

## Adding a hunt

In a hunt a great fish comes by at a time anybody can know, everybody near may join, and each lands one of their own. A new one is mostly data. In this order:

1. **`src/hunts.ts`:** a `Hunt`, and its name in the list. `begins` says what brings it:
   - `clock` joins the rota, one hunt every 12 minutes, the same on every server. With `n` hunts in the rota each comes every `n * 12` minutes.
   - `meter` counts what is caught in its area, and with `rest` nothing for so many minutes after a visit. `weather` waits for one, and for a moment without news of a rota. With `tells` only those that near are told, which suits a small place.
   - `deed` is ready and tested, but no hunt uses it yet. For one, the room calls `this.hunts.deed('its-name')` where it is done.
   - `call` is ready in the rules and has no button on the page yet.
2. **Its way:** corners in the sea, rounded off by the game. A single corner is a spot where it stays. A test sails every way and fails if a body comes too near the land. With `stops` its corners are the only places it stays at, with `heights` for the water of each. Its `body` is rounds along it, where lines hold and boats are kept off.
3. **Its form:** `each` is the usual reel, one for each player. `together` is one body that all pull at, on the bar of the bosses. For `together`, copy `yawnshell` in `src/secret/hunts.ts` and change its `seconds` until `pnpm hunt` likes it.
4. **Its one thing.** Take one of the three kinds with other numbers, or write a new one: its shape in `HuntThing` (`src/huntTypes.ts`), a class in `packages/shared/src/hunt/things` and a line in `makeThing`. It decides from the room's clock and its own seed, and never from the wall clock.
5. **Its fish** in `src/fish/greatFish.ts` and `src/secret/greatFish.ts`, with the hunt's id as its water. Set `pricePerKg` so that one is worth 10 to 15 minutes of fishing in that area, which `pnpm hunt` prints. Its lightest weight is the Strength a rod needs, and is said to players before they throw.
6. **Keepsakes** in `src/huntGear.ts`, earned by `{ by: 'hunt', hunt, landings }`: one at 3 and one at 7 so far.
7. **Its models** in `tools/models/hunts.py`, built in the open Blender window, and **its picture:** a class of `Beast` in `apps/client/src/hunts` and a line in `BEASTS`. `glow.ts` has the pools of light and the shine. Its sounds are recipes in `apps/client/src/audio/huntRecipes.ts`.
8. **Play it.** `node packages/content/src/check.ts` finds what is missing, and `pnpm hunt <id>` plays it with stand-ins alone and in a crowd. In the running game `fishly.connection.changeClock({ hunt: '<id>' })` brings it at once, `{ hunt: 0.05 }` leaves it that much strength and `{ hunt: 'gone' }` sends all away.

What the system does by itself: the news, the notice board, the chart, the arrows, the wider view, the page in the book, pay for helpers, keeping a part over a lost connection, and paying nobody twice for one visit, on two servers either. Which hunt it is, is told only to pages within 110 m: never put its name in `news`.

## Adding odd jobs, favours and a town

1. **A tag** goes in its town's list in `src/jobTags.ts`: a new `id`, `words` with `{n}` for how many and `{x}` for what the day draws, a note in the voice of somebody of the town, and what it asks. Say with `needs` what one must have; without it, and with `catch`, `bring`, `show` or `meet`, it counts as one that anybody can do, of which every board has five. Run `pnpm jobs <town>` and write its minutes down: it is paid by them.
2. **A favour** goes in `src/favours.ts`: who asks, and what they say once it is done. A minute or two, near where they stand.
3. **A town** joins `TOWN_IDS` in `src/postTypes.ts` at the end, with its spots in `src/maps/postThings.ts` (put `...postThings('<id>')` in the town's list of things), a row in `src/towns.ts` with what an hour of fishing brings there, at least ten tags, and a version of `post-box`, `post-flag` and `job-board` in `tools/models/post.py`.

## Filling a town

A large town has a mailbox and a board (above), and these besides. Everything is data; the checks are in `src/validateTown.ts`.

1. **The inn:** its spots in `src/maps/innThings.ts` (bed, keeper, where one wakes), its words in `src/inns.ts`, its keeper in `src/innFolk.ts`, and a version of `inn-bed` in `tools/models/town.py`. `innThings(town)` goes beside `postThings(town)` in the town's list. A test in the server wakes a player in every one.
2. **The angler:** a line in `REQUESTS` (`src/quests.ts`) with the town's page. Gifts are things with `earn: { by: 'asked', person, count }`: a bobber, a decoration, a charm, a style or a title. Nothing else needs to know of them. Run `pnpm anglers` after adding one.
3. **The postman:** a townsperson by the mailbox. `when: { post: 'waits' }` holds while a letter waits, and `when: { sent: 'bait' }` goes by what came with the last one opened (`coins`, `bait`, `fish`, `thing`, or `words` if nothing did).
4. **The one who knows it all:** a townsperson, and a `Knower` like `QUAY_KNOWER` in `src/quayTown.ts`, joined in `src/townLife.ts`. What is left to do there is worked out by the page.
5. **Whoever goes about their day:** `WALKERS` in `src/walkers.ts`. A look out of what players wear, a speed, and the parts of the day by their hours: the way `there`, a `round` gone over and over, and what they do while they wait. A game hour is a minute. `FOLLOWERS` go where a walker went, so many seconds behind. The tests walk every way and name each spot where nobody could stand. Mark two in a town `spare`: they stay in on low quality.
   Two who go together, as on a raft or under a ladder, are a walker and a follower with `rides`. A walker that is `afloat` keeps to the water, one that `glides` may go on the ice of the lake, and one of the past may go `beside` anybody (`src/past.ts`).
6. **Whoever is not always there:** `comes` of a townsperson, with hours, weathers (either will do) and how far off every other player has to be.

## Adding to guilds

Everything about guilds is in `src/guilds.ts`. A new area adds two or three bounty fish: `pnpm bounty <fish id>` prints what an hour of one brings at one point each, and its points should make that 65 to 75 with the Lamplighter Rod. A crest symbol needs two pictures in `apps/client/src/guild/crestPictures.ts`, 11 by 11 and 7 by 7; no crosses, eagles, skulls, hands, bolts or weapons. Crest colours are kept by their place in the list: add only at the end. A tank added to `aquarium.ts` must be opened by one of the guild sizes.

## Rules worth knowing

- Fish get stranger with rarity: Common fish are plausible fish with invented names, and the rarer a fish, the more it shows the touch of the sleeping gods. Names are Fishly's own.
- Every water needs a Common fish with no preferences, so a cast always has something to catch.
- Names must fit a menu row (24 characters) and use only characters the pixel font draws.
- Main-path rods are listed in order: the first is free, each later one costs 2 to 5 times the last and is no worse at anything.
- Numbers are first-pass targets. The formulas that use them are in `packages/shared`.
- A fish may use a behaviour only once it has an entry in `src/secret/fight.ts`. All are built. Feinter, circler, leaper and thrasher are for Rare fish and up, and so are the fourteen later ways (skater to slipper), which no fish of the first areas has and no boss or hunt can. A Mythic also needs `fight.own`, a move that no other fish has; add one to `OWN_MOVES` in `src/types.ts`, its numbers to `src/secret/fight.ts`, its sign to `packages/shared/src/fightSigns.ts` and its words to `apps/client/src/ui/fightMarks.ts`. `validateWays.ts` checks them.
- Tempo sets how fast a fish moves in a fight and stamina how long the fight is, both from 0 to 1. Run `pnpm reel` to see how a fish plays.
- The splash at a bite has three sizes, split at the two weights in `splashGrams`. It tells the player roughly how heavy the fish is and nothing about how rare.
- A map's `pools` are water above the sea, each with its height and habitat, and its `terraces` are its raised steps, highest first. A cast never reaches water on a higher step than the player's.
- Nibbles are placed inside the wait and never change its length.
- A rod never hooks a species whose lightest fish is heavier than its Strength. Every water needs a Common fish with no preferences that the weakest rod can hook; the checker insists on it.
