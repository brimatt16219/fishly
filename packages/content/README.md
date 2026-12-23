# Game data

Everything the game knows about fish, rods, areas and rarities. Adding or changing any of them is an edit here and nothing else.

## Two halves

| Import                   | Holds                                                                         | Who may import it              |
| ------------------------ | ----------------------------------------------------------------------------- | ------------------------------ |
| `@fishly/content`        | Names, looks, rarity, weights, prices, rod stats, areas, how far a cast goes  | Anyone, including the client   |
| `@fishly/content/secret` | Where, when and how often each fish bites, how it fights, and the rarity odds | The server and `tools/balance` |

The book reveals a fish's conditions and odds as a player masters it, so those facts must not be in anything a browser downloads. Two tests guard this: one fails if the client imports the secret half, the other if the public half can reach a secret file.

## Files

| File                    | Holds                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------- |
| `src/types.ts`          | The shape of every entry, with a note on each field                                                     |
| `src/areas.ts`          | The eight areas and the open sea, their level bands, base XP and waters                                 |
| `src/rarities.ts`       | The six rarities and their XP multipliers                                                               |
| `src/rods.ts`           | Rods. Each needs a model of the same name as its id                                                     |
| `src/shops.ts`          | Where fish are sold and gear is bought, and whose rods each tackle shop sells                           |
| `src/bags.ts`           | Fish bags, smallest first: how many fish, price and level. Never remove or shrink one                   |
| `src/baits.ts`          | Baits: price, level and what each does. Which fish like one is secret                                   |
| `src/bobbers.ts`        | Bobbers, sold or earned. Each needs a model, `bobber-<id>`                                              |
| `src/charms.ts`         | Charms: what earns each and what it does                                                                |
| `src/fish/<area>.ts`    | The public half of each fish in an area                                                                 |
| `src/variants.ts`       | What can be special about a fish: Shiny, Blessed, and the coats, with looks and prices                  |
| `src/weather.ts`        | What each weather does and is called, how many are forecast, the seasons and their length               |
| `src/secret/weather.ts` | How often each weather comes, and when the rare ones can                                                |
| `src/secret/<area>.ts`  | The secret half of each fish in an area, by fish id                                                     |
| `src/secret/odds.ts`    | The chance of each rarity and its ceiling under luck                                                    |
| `src/secret/rules.ts`   | The numbers behind a catch: wait, weight, caps, the time to hook a bite, nibbles, splash sizes          |
| `src/cast.ts`           | How far a cast goes, how long it charges and flies. Public                                              |
| `src/world.ts`          | The length of a game day and how fast a player walks. Public                                            |
| `src/levels.ts`         | The level cap and the scale of the XP curve                                                             |
| `src/reel.ts`           | How the reel bar moves and scores. Public                                                               |
| `src/secret/fight.ts`   | How each behaviour moves a fish in a fight                                                              |
| `src/sea.ts`            | The one sea: how far it reaches, and every place in it with its name, note, middle and size             |
| `src/aquarium.ts`       | Aquarium halls: rooms, tanks, habitats, decorations, what each costs, what fish earn, food and stickers |
| `src/flotsam.ts`        | What floats at sea and what a buried chest is certain to give, as players are told it                   |
| `src/secret/flotsam.ts` | How often things float by, what they hold, and where chests are buried                                  |
| `src/secret/shoals.ts`  | Shoals: how many, how long, how fast they drift and how much sooner fish bite                           |
| `src/secret/lights.ts`  | The drifting light of Mistmere Fen: where it may lie, how long and how much sooner fish bite            |
| `src/townsfolk.ts`      | The townsfolk: who they are, where they stand, their greeting and lines                                 |
| `src/guide.ts`          | The guided first catch, step by step                                                                    |
| `src/quests.ts`         | Quests, the pieces of puzzles, and who asks for fish and what they pay                                  |
| `src/hidden.ts`         | Hidden places, what lies in them, and titles other than those for mastering a fish                      |
| `src/secret/puzzles.ts` | How each puzzle is solved. Only the room knows                                                          |
| `src/maps/`             | Each island: what stands where, the land, walls and waters, and what blocks. Public                     |
| `src/validate.ts`       | The checker: every rule the data must keep                                                              |
| `src/check.ts`          | Runs the checker for `pnpm build`                                                                       |

## Adding a fish

1. Add its public half to `src/fish/<area>.ts`. Copy a fish of a similar shape and change the numbers. The optional parts of a look, such as `spine`, `profile`, `horn`, `quills`, `sideFins` and `arms`, are explained in `src/types.ts`; `src/fish/coralSteps.ts` uses all of them.
2. Add its secret half to `src/secret/<area>.ts` under the same id.
3. Run `pnpm check`. If a rule is broken the build stops and says which entry and why.
4. Run `pnpm dev` and press `F` until its card comes up, to see it.
5. Run `pnpm pacing` (or `pnpm pacing open-sea` for another area) and compare the area's XP and coins with its targets. Copy changed numbers into section 7 of the design bible.

Price a fish by its rarity, not its area: section 6 of the design bible has the value of an average fish of each tier. Divide it by the usual weight for the price per kilogram.

A new area also needs its list added to `FISH` in `src/index.ts` and to `FISH_SECRETS` in `src/secret.ts`, and its base XP and waters in `src/areas.ts`.

An animal that is not a fish is a body with `parts` laid on it: legs, claws, a shell, flippers, tentacles and so on (`ExtraPart` in `src/types.ts`). Start from the nearest sample in `apps/client/src/fish/menagerie.ts`, which `await fishly.menagerie()` shows.

A painted band (`marks`) may glow a little (`glows`), and `seeThrough` makes a ghost of the whole fish. `only: 'bell'` in its secret half keeps a fish to the time the Spirit Bell rings: it wishes for a bait at most, nobody asks for one, and it never counts as the Common fish that every water needs.

## Adding a small place

The smaller places of the sea are one file each in `src/places`, listed in `src/places/index.ts`. Everything else that has to know of a place, the chart, the walk map, the scene and the boats' docks, reads that list.

1. Write `src/places/<id>.ts`: a `PlaceData` with its spot in the sea (from the table in section 8 of the build plan), its ground, rows of what stands on it, outlines of land, walls and waters, and its dock. All of it is round the place's own middle, and a boat lands on its +z side. Let a script in `tools/models/place_<id>.py` build the ground from the same outlines: put those in `src/places/<id>.json` and read them in both.
2. Its models go in a group `islet-<id>`, so that the page loads them only near it. The ground is `isle-<id>`. Name its file in `MODULES` in `tools/models/pipeline.py`, build it in the open Blender window, look at it there, then run `node tools/models/footprints.mjs`.
3. Its waters belong to a region (`near-isles`, `midway-isles`, `far-isles`, `ember-isles`), which is an area without levels and a page of the book. Add each water to the region's `habitats` in `src/areas.ts`, and set its `baseXp` with its first fish: 19 for the near ones, 24 midway, 28 far, 32 by the Caldera. Every water needs a Common fish with no preferences.
4. Its fish go in `src/fish/<id>.ts` and `src/secret/<id>.ts`, as for an area.
5. A place may keep a `sky` of its own: a weather, a season, or four seasons by its quarters. Fish that wish for it bite there at any time, though less often than under the real sky (`borrowed` in `src/secret/odds.ts`), and coats of a weather or a season never come from it.
6. People, shops, quests and hidden places are added to their own lists. A place that nobody can sail to is written like `src/maps/roomBelow.ts` and reached by a `Passage`.
7. A row in the Progress table of the build plan, a paragraph in the design bible, and a look at it on desktop and on a portrait phone.

## Adding a coat

1. Add it to `coats` in `src/variants.ts`: a name of at most 12 letters, a price above 1, a look made of the parts in `VariantLook`, and an aura made of the kinds in `AURA_KINDS`. How far the aura reaches comes from the price. From 7 times, set `announce` so the island hears of it.
2. Add its chance, and the parts of the day, weathers or seasons it keeps to if any, to `variants.coats` in `src/secret/rules.ts`. `favours` makes it likelier in a weather without keeping it to one. The build stops if all the coats that one area's fish can wear together pass 33% at any time, in any weather and season, with the best bait and charm.
3. Run `pnpm pacing`: it prints how much variants add to the average fish's price.

In the game, `F` shows a fish and `G` steps it through every look.

## Adding a rod

1. Add it to `src/rods.ts`. `soldIn` says whose shop sells it: the one in `src/shops.ts` whose `wares` is that area. `needs` asks for something done first, such as half a page of the book.
2. Build a model named as its id in `tools/models/rods.py`. A test fails without one.
3. `effect` gives it sparks and `coat` a coat of its own; both are optional. A rod's coat may add at most a quarter to what an average fish is worth, which the build checks.
4. Run `pnpm pacing` and `pnpm reel`.

## Adding a bait, bobber or charm

1. Add it to `src/baits.ts`, `src/bobbers.ts` or `src/charms.ts`.
2. A bait or charm needs a picture of 10 by 10 letters in `apps/client/src/ui/gearIcons.ts`; a bobber needs a model in `tools/models/bobbers.py`. A test fails without them.
3. A bobber has a line about itself (`description`), and a second version of its model is how it looks from a bite on.
4. A bait that draws fish must be liked by some: add its id to `prefers.bait` in `src/secret/<area>.ts`. A coat that only bait gives goes in `src/variants.ts` with no odds in `src/secret/rules.ts`.
5. Run `pnpm pacing`: it prints what each bait costs and brings in.

## Adding a quest

1. Add it to `QUESTS` in `src/quests.ts`: who gives it, what they say, its steps in order and what it pays. A step is one of six kinds: talk to somebody, bring somebody fish, land fish of some kind, find or see to things at spots, go somewhere (at some hour or in some weather if need be), or solve a puzzle. With `bell` a step counts only while the spirit bell rings, from that many seconds after the stroke. The last step ends beside a person, whose lines thank the player.
2. `needs` says what must come first: a level, another quest, or a place landed on. `soon` is a line the giver says until then, if they should. Mark a step `hidden` when looking is the point of it: it then has a goal line and no marker. Its `waiting` line, said when the player comes back too soon, is the place for a second hint. If somebody says what there is to see where a step sends the player, give that `visit` a `sight`: `lights`, small ones that go round there while its hours last, or `flare`, a burst as the step ends. It has to be within 6 m of the place, or a phone does not show it.
3. For a charm or a bobber as its prize, give that thing `earn: { by: 'quest', quest: '<id>' }`.
4. Things to find need a model in `tools/models/quests.py`, or no `model` for a mark that is part of the land.
5. A puzzle goes in `PUZZLES` with a place for each piece, and its answer in `src/secret/puzzles.ts`. `turn` puzzles are solved when every piece faces the right way, `order` puzzles when the pieces are struck in the right order.
6. Run `pnpm check`. The checker and the tests make sure that everything named exists, that every spot can be walked to, that no line is too long for a phone, and that no quest waits for itself.

Every line a person says must be true of the game as it is, and no step may ask for something that luck alone decides without an end.

## Adding an emote or a seat

Emotes, seats and the numbers of friends and trading are in `src/social.ts`. An emote also needs its poses in `apps/client/src/character/emotes.ts` and a picture in `apps/client/src/ui/emotePictures.ts`; a test asks for both. Every bench in a layout seats two by itself. A dock's edge is listed with its height and the way it faces: water below, boards behind.

## Rules worth knowing

- Fish get stranger with rarity: Common fish are plausible fish with invented names, and the rarer a fish, the more it shows the touch of the sleeping gods. Names are Fishly's own.
- Every water needs a Common fish with no preferences, so a cast always has something to catch.
- Names must fit a menu row (24 characters) and use only characters the pixel font draws.
- Main-path rods are listed in order: the first is free, each later one costs 2 to 5 times the last and is no worse at anything.
- Numbers are first-pass targets. The formulas that use them are in `packages/shared`.
- A fish may use a behaviour only once it has an entry in `src/secret/fight.ts`. All eight are built. The last four, feinter, circler, leaper and thrasher, are for Rare fish and up.
- Tempo sets how fast a fish moves in a fight and stamina how long the fight is, both from 0 to 1. Run `pnpm reel` to see how a fish plays.
- The splash at a bite has three sizes, split at the two weights in `splashGrams`. It tells the player roughly how heavy the fish is and nothing about how rare.
- A map's `pools` are water above the sea, each with its height and habitat, and its `terraces` are its raised steps, highest first. A cast never reaches water on a higher step than the player's.
- Nibbles are placed inside the wait and never change its length.
- A rod never hooks a species whose lightest fish is heavier than its Strength. Every water needs a Common fish with no preferences that the weakest rod can hook; the checker insists on it.
