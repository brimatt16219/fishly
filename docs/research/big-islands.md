# Making a big island out of small places

How the 46 small places become 13 big islands (task 5.133), one island at a time. Written with the first one, Hollowkeel (the shipwreck coast), for whoever builds the next twelve. What is decided about each is in the design bible under "Fewer and bigger islands".

## What is there already, and need not be made again

- **`packages/content/src/districts.ts`** is the one table of what became of what. `OLD_PLACES` says where each small place lay (never change a line: old saves mean those spots). `DISTRICTS` says which of them are now part of a big island, where, how large, with which sky of their own, and where a trap goes that was left there. New districts, which never were a place, stand there too.
- **Ids never change.** `placeNamed(SEA, 'drizzle-end')` finds a district as it found a place. A chart, a quest, a coat of a place, a map of treasure go on as they are.
- **Saves are never rewritten.** `packages/shared/src/districts.ts` carries over whatever is read from one: traps, the spot where a player left the game, the sky over a place. `districts.test.ts` asks of every one of the 46 that it either lies in the sea or has a district, that it can be stood on and found, and that a trap still lies in water that has its fish. It covers the next island as soon as its lines are in the table.
- **`pnpm island <id>`** says what cannot be walked to, how far each district and person is from the landing in seconds, and how near all that moves by sea comes. `pnpm island <id> old` lists what still lies where the old places were. Run the second first: it is the list of what has to come along.
- **`tools/models/big_shape.py` and `big_ground.py`** cut one outline into parts, roughen the coast, and lay sand, turf, hill and paths. An island is one file of numbers (`shape_hollowkeel.py`) and one of colours (`place_hollowkeel.py`).

## In this order

1. **List it.** `pnpm island <id> old` needs the island in `SEA.places`, so put in its line of `large.ts` first, with an outline as rough as you like.
2. **Outline.** `shape_<island>.py` writes `packages/content/src/places/<island>.json`: coast, turf, hill, ways, waters, spots, and `BOXES`, the parts the island is cut into. Each part is a model of its own in a group `islet-<island>-<part>`, so that what is out of sight is not drawn. A part may have at most 6,000 triangles of ground.
3. **One file for each part** in `packages/content/src/places/<island>/`, with rows of models measured from the middle of the island. `at.ts` holds the middle, a helper from the island to the sea (`onHollowkeel`), the middles of the districts and the jetties. Nothing else is written in sea coordinates, so the island can be moved by one line. It was, twice.
4. **Move what the old places had**: everything on the list from step 1. Write it with the helper, never as a number of the sea.
5. **Landings.** The first is `dock`; others go in `more`. Each old place should keep one, or a quest of one minute becomes one of three.
6. **The way of the sea.** What moves goes round big places by data: `dawdler.ts`, `raftmarket.ts`, `planned.ts` (the Lantern Drift), `strays.ts`, `nearHunts.ts`, `travellers.ts`. `pnpm island <id>` prints how near they come.
7. **Light.** One entry in `apps/client/src/smallPlaces/look.ts`, with `lamps` for the colour its lamps throw. This does more for the mood than twenty models.
8. **Insides, people, quests, hidden things, a rod, wares.** `insides/hollowkeelInsides.ts` and `insides/hollowkeelTale.ts` hold all of it for Hollowkeel, and each list is joined in one line of `townsfolk.ts`, `quests.ts`, `rods.ts`, `hidden.ts`. The tale lies with the insides and not with the place, or the files import each other in a ring.
9. **Words.** Search for the old names beside north, south, east and west. Then the notice board, the hints, the flights, Raftmarket's berths, the travellers.
10. **Pictures, then the docs.**

## Room to walk (decided by the owner, 2026-12-30)

- **A main way is 3 m wide and free, a side lane 2 m,** between whatever stops a player. No tub, crate, lamp, bench or person stands in the line of one.
- **2.5 m of free level ground** before each door and at both ends of each stair and bridge, as wide as itself.
- **No paving leads into a wall or a house.** What is closed looks closed. A lane behind a row of houses that ends nowhere is better filled: put the houses back to the water.
- **`pnpm island <id>`** prints how wide the best way to each district and person is, where it is narrowest, and every bridge, flight and door without its free ground. A stair that is part of the ground is known to it only where the data says so (`BROAD_STAIRS`): walk the others, with the camera turned to all four sides.
- **`packages/shared/src/ways.test.ts`** fails for a finished island with a main way under 2 m. Add a new island to its list when it is done.
- In Rosewater the bridges were laid out before the houses, and six of them ended at a wall. Draw both on one plan, with the 2.5 m before each end, before the ground is built.
- **Compare each house with the ground under it:** a front that is moved to a slanting quay leaves a corner in the air, and from the south-east one does not see it.

## Shops of its own

A wardrobe may be somebody's (`of` and `name` in `LOOKS.wardrobes`), and a look sold `at` them is sold nowhere else, which the server checks. Everything else is sold there too. A stall that buys fish is one line in `SHOPS.merchants`.

## Filling it

The first Hollowkeel was too empty: districts with nothing between them. What helped, with models that were there (`places/hollowkeel/scenes.ts`):

- **Small scenes and not single things.** Three to nine models each, with a joke in them (the figureheads of seven ships at an inquiry, an empty chair at a grave), then open ground of ten metres or so.
- **Big things to walk between** first: hulls, masts, a ruined church. They are what one sees from afar.
- **A row of lanterns** wherever there is a way. The eye follows them at night.
- Masts and hulls with a lantern of their own throw warm light. Take the unlit variant where the island's light has another colour.
- Things of one kind are drawn together, so a hundred more of ten kinds cost little and one more of ten new kinds costs more.

## What cost time

- **The camera looks from the south-east at first,** and not from the south: the south and the east side of a house are both seen, so both need windows and lamps. Turned round, one sees the north sides.
- **A room that borrows a model from another room** needs that room's pack: `packAround` in `scene/places.ts`.
- **What is in a place's `lamps` must have a light** in the variant used, or `dockLayout.test.ts` fails: the rest goes into `things`.
- **Rooms under an island that is cut into parts** have no pack of the island's name. `packAround` in `scene/places.ts` knows.
- **A room open to the sky** has the light of the open sea, and not the island's, unless it says `lightOf`.
- **The large map** paints an island in the colours of its own ground, and its ways, as soon as the place has `roads` (`places/<island>/index.ts`). The colours are read out of the ground models by `node tools/models/roofs.mjs`, which writes `apps/client/src/map/grounds.json`: run it after the ground is built. Lanternquay and Coral Steps have no `roads` and keep the green of the maps.
- **The large map** leaves out what covers more than 160 square metres. Halves of a ship are let through by name (`map/things.ts`); another landmark will need its own word there.
- **Building only some packs in Blender changes the order of `catalog.json`**, 200,000 lines of difference with nothing in it. Put the models back into the order of `main` before a commit.
- **After `node tools/models/footprints.mjs`** run Biome over `packages/content/src/maps`, or the footprints differ in every line.
- **Changing a source file while pictures are being taken** reloads the page under them.
- **A person beside a hatch**: whichever is nearer gets the button. Keep two metres between things that are pressed.
- Tests that walk the whole sea (`strays`, `crews`) take up to a minute on a busy computer, and say so with their own limit.
