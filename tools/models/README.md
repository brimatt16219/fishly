# Fishly models

Every scenery model in Fishly is built by a script in Blender. Nothing is drawn by hand and nothing comes from an asset pack, so the whole set can be rebuilt from this folder at any time.

## What is here

| File                                                | What it holds                                                                                                                                         |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `kit.py`                                            | The shape tools: box, cylinder, cone, lathe, loft, prism, pyramid, ball, rock                                                                         |
| `props.py`, `nature.py`, `buildings.py`, `boats.py` | The models, each a short function                                                                                                                     |
| `terrain.py`                                        | Land: the island the dock stands on                                                                                                                   |
| `pets.py`                                           | The animals won by kindness: five poses, two heads each, their hats and the heart                                                                     |
| `islets.py`                                         | The four islets of the open sea and what stands only there                                                                                            |
| `coral_steps.py`                                    | The ground of Coral Steps: its shore, steps, slabs, pools and lawns                                                                                   |
| `mistmere_fen.py`, `fen_*.py`                       | Mistmere Fen: its banks and drowned bed, village, growth, lair and past                                                                               |
| `place_<id>.py`, `near_*.py`, `*_folk.py`           | A small place each: its ground, what stands only there, and its rods and bobbers; `near_*` the people and gear of the Near Isles                      |
| `emberjaw.py`, `emberjaw_*.py`                      | Emberjaw Caldera: the giant, his teeth, the town in his mouth, its people                                                                             |
| `kit_steam.py`, `kit_dawn.py`, `kit_glim.py`        | The kit of plants, a climate each; `kit_growth.py` has the shapes they share                                                                          |
| `kit_shore.py`                                      | Its fourth climate                                                                                                                                    |
| `kit_ruins.py`, `kit_wrecks.py`, `kit_clutter.py`   | The kits of old stone, of ships in thirds and what ties them together, and of small things and stalls                                                 |
| `insides.py`                                        | The kit for insides: a room's floor and walls from its outline, and what they can be made of                                                          |
| `inside_coral.py`, `coral_folk.py`                  | What lies inside Coral Steps, the cups that float down it, and the two people who have to do with them                                                |
| `undersold.py`, `undersold_folk.py`                 | The night market: its rows, stalls and signs, the old boat and the chalk; its keepers and all it sells                                                |
| `place_crookgable*.py`, `inside_crookgable.py`      | Crookgable: its ground and stairs, houses, people and wares, and its three rooms. Outlines: `shape_crookgable.py`                                     |
| `place_owlight*.py`                                 | Owlight: its ground, the Perch and the wood, houses and lamps, people, rod and wares. Outlines: `shape_owlight.py`                                    |
| `place_rosewater*.py`                               | Rosewater: its quays, canals and bridges, the Evenglass, houses and boats, people, rods and wares. Outlines: `shape_rosewater.py`                     |
| `rose_terrace.py`                                   | Quays, beds, stairs of Ebb Street and The Lowering; balustrade and arches as pieces (`places/rosewater/terrace.ts` lays them)                         |
| `place_burnishaw*.py`, `inside_glass_engine.py`     | Burnishaw: its quays, brick and glass, all that moves there, people, rods and wares, and the hall of the Glass Engine. Outlines: `shape_burnishaw.py` |
| `place_highlorn*.py`, `inside_the_hush.py`          | Highlorn: its mountain, arch, falls and clouds, houses, shrines, people and wares, and the cave of the Hush. Outlines: `shape_highlorn.py`            |
| `corals.py`, `stair_village.py`                     | What grows on Coral Steps, and its homes, stairs, stalls and giant's things                                                                           |
| `aquarium.py`                                       | The aquarium halls: floors, walls, tanks, habitats, decorations and furniture                                                                         |
| `furniture.py`                                      | What players set out in their halls: `piece-<id>`, with the slot `tint` for its paint                                                                 |
| `joke_boats.py`                                     | The joke boats                                                                                                                                        |
| `more_boats.py`                                     | Twenty boats more, silly and grand, at most 1,000 triangles each                                                                                      |
| `pod.py`                                            | The travelling whales: two backs, their flukes and their breath                                                                                       |
| `wear_more.py`                                      | Masks, costumes by limb, belt lamps and things over the head                                                                                          |
| `weather_gear.py`                                   | What players wear against cold, storm and depth, over everything else                                                                                 |
| `guilds.py`                                         | The guild clerk's square, statues and trophies, and what guilds sell and give                                                                         |
| `grotto.py`                                         | The altar's grotto: floor, walls, the stone, its pool, candles and relics                                                                             |
| `flotsam.py`                                        | Gulls, crates, bottles and buried chests                                                                                                              |
| `character.py`, `clothes.py`, `townsfolk.py`        | Parts a player wears, and the islanders who greet players                                                                                             |
| `ithmere.py`                                        | The first great boss, in pieces the page swims it with                                                                                                |
| `hunts.py`                                          | The great fish of the hunts, in pieces the page moves, and their keepsakes                                                                            |
| `near_hunts.py`                                     | The great fish of the four hunts for the first days, the lamps of Old Douse, and their keepsakes                                                      |
| `fleet.py`                                          | The boats players own and sail                                                                                                                        |
| `plummet.py`                                        | The diving bird in each of its poses and plumages, its perch, and Philippa Stint                                                                      |
| `bobbers.py`                                        | What floats at the end of a player's line                                                                                                             |
| `rods.py`                                           | What a player holds                                                                                                                                   |
| `pipeline.py`                                       | Builds every model and writes the files the game loads                                                                                                |
| `build.py`, `run.mjs`                               | What `pnpm models` runs                                                                                                                               |
| `out/`                                              | The last build's Blender scene and log. Not kept in git                                                                                               |
| `.venv/`                                            | The Blender MCP server. Not kept in git                                                                                                               |

The colours are in `apps/client/src/models/palette.json`, which the game reads too. The built models go to `apps/client/public/models`: one `.glb` file per group and `catalog.json`, which lists every model with its size and triangle count. Those files are kept in git, so the game runs on a computer without Blender.

The catalogue also gives, for each model, the ground covered by its parts below head height (`feet`), and `footprints.mjs`, which `pnpm models` runs last, copies that into `packages/content/src/maps/footprints.json` for the walk map. It then runs `roofs.mjs`, which reads the colour of every tall model from above into `apps/client/src/map/roofs.json`: the maps in the game draw a house in it. With them it reads the colours of every ground, level by level, into `grounds.json` beside it, in which a big island is drawn. The ground itself is built from the outlines in `packages/content/src/maps/lanternquay.json`, so change the shape of the land there, not in `terrain.py`.

## Building

```
pnpm models
```

This starts Blender without a window, builds everything and prints a summary. Then look at the result in the game at `http://localhost:5173/?gallery`, which stands every model in rows under the game's own camera and lighting. `pnpm test` checks the built files: every model is present, has at most 600 triangles (1,000 for a player's boat, 6,000 for land), stands on the ground and is painted only in palette colours.

To look at the models in Blender itself, open `tools/models/out/models.blend`.

**The owner's hard rule: every model that is made or changed is built in the open Blender window through its MCP server, and looked at there.** `pnpm models` without a window is for a full rebuild or a check, never instead of that. With Blender open and its MCP server connected, this builds every model in the window in a few seconds while the owner watches, and writes the same files. It forgets the model scripts first, so that a change to any of them is picked up:

```python
import sys, io, contextlib
path = r"D:\Projects\fishly\tools\models"
if path not in sys.path:
    sys.path.insert(0, path)
for name in [n for n in list(sys.modules) if n in ("pipeline", "grotto", "traps", "weather_gear", "kit", "props", "buildings", "nature", "terrain", "islets", "coral_steps", "corals", "stair_village", "mistmere_fen", "fen_village", "fen_growth", "fen_lair", "fen_past", "fen_small", "ithmere", "boats", "fleet", "character", "clothes", "townsfolk", "bobbers", "rods", "flotsam", "quests", "aquarium", "guilds", "build") or n.startswith(("place_", "near_", "emberjaw", "inside", "coral_"))]:
    del sys.modules[name]
import pipeline
lines = []
with contextlib.redirect_stdout(io.StringIO()):
    summary = pipeline.build_all(log=lines.append)
result = {"summary": summary, "log": lines[-4:]}
```

Then run `node tools/models/footprints.mjs`, which copies what each model covers, and the colour of its roof, into the game; the build in the window does not do that.

## Placing models in the game

A scene is a list of which model stands where, in the game data: `packages/content/src/maps/lanternquayLayout.ts` and `lanternquayIsland.ts` for Lanternquay. Each row gives the model, its place in metres, the way it faces in degrees, and optionally a version, a size and a lean. Trees, bushes and rocks over large areas are scattered from a seed instead (`scatter` in `rows.ts`). The open sea's islets are in `islets.ts`, with their outlines in `islets.json`, which the Blender script reads as well; a model named in the script's `islet-<id>` group goes into a file of its own that the page fetches only near that islet. Things with a lantern go in `LAMPS`; the page has only a few lights and moves them to the lanterns nearest the player. Everything is joined into a few big shapes per 40 m cell when the game starts, so it cannot move afterwards.

## Adding a model

Add a function to one of the model files:

```python
@model("barrel", "props")
def barrel(m, v):
    m.lathe([(0.34, 0), (0.43, 0.32), (0.43, 0.68), (0.34, 1.0)], 8).paint("barrel")
    m.cylinder(0.44, 0.08, 8).at(0, 0.24, 0).paint("iron")
```

- Sizes are metres. The game shows 16 pixels a metre, so a detail under about 0.07 m will not show.
- Directions are the game's: x right, y up, z towards the viewer. Doors face +z.
- Every shape starts standing on the ground at the model's middle. `.at()`, `.turn()`, `.tilt()` and `.scale()` place it, always in the order scale, tilt, turn, move.
- `.paint()` takes a palette name. A colour that is not in the palette is an error.
- `.use("leaves")` makes a shape sway in the wind, `.use("lamp")` makes it glow at dusk, `.use("flame")` makes it glow by day as well, and `.use("window")` makes it a lit window. `m.light(x, y, z)` marks where a lamp shines from.
- `variants=3` gives a model three versions; the function gets the version number as `v`. `m.between()` and `m.pick()` give random choices that are the same on every build.
- `sits="water"` is for things whose origin is at the sea's surface, such as boats and dock sections.
- `sits="wall"` is for things fixed to a wall, such as the homes of Coral Steps: their backs are at z = 0 and their fronts face +z.
- `sits="free"` is for what is set at a height of its own by whoever places it: the light in a lamp that stands there already, a thing held in a hand, or the town as it is seen from the lighthouse.
- Pool beds are painted in bands of depth by the model, in palette colours. The page draws only the moving foam and glints over them (`apps/client/src/water/Pools.ts`).
- Land is made from an outline, a list of (x, z) corners going round. `m.land(outline, top, foot, spread)` makes a flat top at height `top` with sides sloping down to height `foot`, where the outline is `spread` metres wider. `m.uneven(outline)` adds corners and nudges them so a coast does not look ruled, the same way on every build, and `grow(outline, by)` widens an outline. Land goes in the `terrain` group, which the gallery leaves out.
- Shapes also have Blender's tools behind them: `.bevel(width)`, `.roughen(amount)` and `.cut_below(height)`. More can be added to `kit.py` as models need them.

## The kits

The landings (`landings.py`, group `kit-landings`) are no kit in this sense: `packages/content/src/maps/landings.ts` says which place has which make. A new make is as wide, long and high as `dock-straight`, `dock-end` and `landing-bell`, since the walk map goes by those.

What the places of tasks 5.66 to 5.73 share (5.65.1 and 5.65.2), so that nobody builds a fern or a barrel twice. The great thing of a place is never in them. Each is a file of its own (`kit-<name>.glb`), fetched with the first place that stands anything of it up: put its rows in the lists of any place, small, large or inside, and nothing else is needed.

| Kit           | Names              | What is in it                                                                                                                                                                                                    |
| ------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `kit-steam`   | `steam-*`          | Jungle: wet greens, broad leaves. `tree`, `leaf` (the great one is a roof), `paddle`, `fern`, `fan`, `roots` (a curtain 3 m wide), `vine` (over a way), `hedge` (4 m of thicket), `jug`, `bloom`, `pad` (afloat) |
| `kit-dawn`    | `dawn-*`           | The world before ours: rust and olive, ferns and spirals, no flower. `treefern`, `curl`, `fern`, `rush`, `cycad`, `scale`, `cushion`, `log`                                                                      |
| `kit-glim`    | `glim-*`           | No sun: violet caps, blue moss, lights that breathe. `cap` (the great one is a roof), `bells`, `shelves`, `puffs`, `wands`, `comb`                                                                               |
| `kit-shore`   | `shore-*`          | Sun and wind: straw, grey-blue, bleached wood, all leaning to +x. `palm`, `stilts`, `agave`, `grape`, `grass`, `snag`                                                                                            |
| `kit-ruins`   | `ruin-*`           | 25 pieces of old stone                                                                                                                                                                                           |
| `kit-wrecks`  | `hull-*`, `rig-*`  | Hulls in thirds, ribs, scraps; masts, yards, figureheads, cranes, gangways, ramps, planks, ropes, flags and lights by length                                                                                     |
| `kit-clutter` | `bit-*`, `stall-*` | 63 small things, ten of them lamps (`bit-lamp-*`), and eight stalls whose boards are 0.92 m up and bare                                                                                                          |

Hulls have seven paints of their own besides the colourings (`HULL_PAINTS` in `packages/content/src/maps/dyes.ts`): red, scrubbed or dark decks, and hulls in oxblood, limewash, pine and midnight, for `dye` in `kitShip`. Paper on the wall of a room is painted in a pale colour with `.use("window")`: it lights up in its own colour after dark, where glass turns yellow.

- **Plants** have three versions: 0 small, 1 middling, 2 great. Vary them by turn and by a size from 0.8 to 1.2, and stand them close: a crowd of small ones round a few great ones reads best. One climate to a place. Those of the shore lean before one wind: keep their turns within 25 degrees of each other.
- **Colourings.** A ninth value in a row is a dye: `['bit-teapot', x, y, z, 0, 0, 1, 0, 'brine']`. The page exchanges palette colours as it joins the copies, so a dye costs no download and no draw. Clutter, stalls, flowers, sails and the band round a hull have six: their own red, `brine`, `mustard`, `navy`, `plum`, `chalk`. Old stone is grey, `rust`, `chalk` or `drowned`; a ship can be `drowned` too; dawn plants turn to `stone`, steam plants to `night` or `lime`, glim caps to `ember`. Names are in `packages/content/src/maps/dyes.ts`, colours in `apps/client/src/models/dyes.json`; paint in `dyeMain`, `dyeShade` and `dyeTrim` to make a model take the six.
- **What is in the way** each model says itself: `m.stands(width, depth, x, z)` is the box a person bumps into, a trunk and not its leaves, and `m.stands()` is nothing at all. `KIT_BLOCKING` (`maps/kits.ts`) follows from that, and no place lists a kit model in its `blocking`.
- **Old stone keeps one measure:** a course is 0.7 m high, a wall 0.8 m thick and 4 m long, three courses high. Pillars and jambs are 3.5 m; a lintel (4 m) or an arch lies on two of them 3 m apart. Steps rise 1.05 m, a course and a half. `kitDoor` makes a door. `ruin-moss` lies on top of anything: put it at the height of the top.
- **Ships:** thirds are 8 m long and join wherever they are 8 m apart, the bow to +z, the deck 2.4 m over the sea and 6.6 m wide. Write one with `kitShip({ x, z, turn, thirds, dye })`: its `walkways` and `walls` go into the place's own, and `aboard(rows)` puts masts and stalls on it, written as if the ship lay with its middle at (0, 0). `hull-mid` version 1 has gates in both rails, for a `rig-gangway` from ship to ship: with ships 9 m apart the 3 m one fits. Between ends of a street use the 5 and 7 m ones. `hull-cutaway` takes the place of a stern, its rooms open to that end and each floor set back from the one under it, so turn the ship by 180 for them to face the camera. A hull for looks alone goes in `things` or `afloat`, where it may lean and sink. The numbers are in `maps/hulls.json`.
- **What one walks on** goes in `walkways`: hulls, `rig-gangway`, `rig-ramp`, `rig-planks`, `ruin-steps`, `ruin-paving`, `ruin-slab`, `ruin-sign`. Raised stone needs `walls` along its edge (`edgeWalls`), as everywhere.
- **What stands before a player** gives way by itself where the place says `givesWay` (`packages/content/README.md`), so a great leaf may lean over a way. Do not hide the way with something low: what is under a player's knees stays.
- **What hangs** (`rig-rope`, `rig-flags`, `rig-lights`, `rig-yard`, `bit-washing`, `bit-lamp-hung`) has its origin where it is tied.

**To see them all in use** put `FISHLY_PROVING=1` in `apps/server/.env` and go to the kit ground, one isle for each climate and a street of four wrecks (`packages/content/src/places/kitGround.ts`): `fishly.connection.changeClock({ at: { x: -889, z: 690 } })`. The gallery shows every piece by itself.

## Setting up on a new computer

1. Install Blender 5.1 or newer. `pnpm models` finds it in the usual places, including the Microsoft Store version; otherwise set `BLENDER_PATH`.
2. For the Blender MCP server, which lets Claude work in an open Blender window:

   ```
   python -m venv tools/models/.venv
   tools/models/.venv/Scripts/python -m pip install "git+https://projects.blender.org/lab/blender_mcp.git@v1.0.3#subdirectory=mcp"
   ```

   Then install the MCP add-on in Blender from the same repository (`addon/blender_mcp_addon`), and in Blender turn on Preferences, System, Network, Allow Online Access. The add-on only opens a connection on this computer, but Blender requires that setting before any add-on may use the network. Then press Start MCP Bridge Server in the add-on's own preferences; until that is pressed nothing can connect. `.mcp.json` already points at the server.

The MCP server is Blender's own, from Blender Lab: <https://www.blender.org/lab/mcp-server/>. It is only needed for working in Blender's window. `pnpm models` does not use it.

## Bobbers

`bobbers.py` builds the bobbers a player can fish with (tasks 2.5, 2.9, 2.10, 3.1 and 3.3), each named `bobber-<id>` with the id from `packages/content/src/bobbers.ts`; a test fails if one there has no model. Their origin is the water's surface and the line is tied to the top of the model. The gallery shows them with the things that sit on water. A second version of a bobber is how it looks from a bite until the line is in, as the Dreaming God's open eyes are.

`ember_blown.py` builds those that players blow at the kiln (task 4.12): `bobber-blown-<shape>` for each shape, in the page's colours on its `tint` and `trim` surfaces, and `blown-heart` with a version for each thing in the bubble, in the order of `packages/content/src/glasswrackKiln.ts`.

## Rods

**A rod is known by its outline** (task 5.89). The rule is at the top of `rods.py`: one rod is one thing, large enough to be named from a black shape at 16 pixels a metre, drawn from the side, across y and z. Its helpers `stick`, `bent`, `plate`, `star` and `crescent` take (z, y). `apps/client/src/models/rodShapes.test.ts` fails if two rods are too alike.

`rods.py` builds the rods (tasks 2.10, 3.3, 3.7 and 5.89), and the scripts of later places build theirs with its helpers, each named as its id in `packages/content/src/rods.ts`; a test fails if one there has no model. The origin is the hand, and the tip is exactly 1.9 m in front of it along z, where the line leaves. The game bends whatever is in front of the hand, so long pieces there are cut into short lengths. A shaft must never be thinner than a game pixel, 1/16 m, or it breaks into dots as it turns.

## Things of the sea

`aquarium.py` builds the aquarium halls (task 2.13), from the rooms and tank sizes in `packages/content/src/maps/aquariumHall.json`, which the page and the room read too. Each room is a floor and four walls, `hall-<room>-back` and so on, so the page can leave out the walls in front of the camera. A tank is its frame alone: the page draws its water and its fish. A habitat's pieces are three variants of `habitat-<id>` about a metre high, and a decoration is `decor-<id>`, both scaled to the tank.

`flotsam.py` builds what is met at sea (task 2.9). A gull is three models, a body and two wings whose origins are its shoulders, so the page can beat them. The crate and bottle sit on the water like bobbers. The chest stands on the ground and its lid is apart, with its origin at the hinge; `apps/client/src/scene/SeaFinds.ts` knows where that is.

## Things of quests

`quests.py` builds what quests put in the world (task 3.1), in the group `quests`: things to pick up, places to plant or tie something, and the pieces of puzzles. A place to see to is named for how it looks before (`coral-bed`) and what stays there afterwards is a model of its own (`coral-cutting`). A puzzle's piece is two models: `<model>-base`, which never moves and blocks the way, and `<model>`, whose origin is its foot so the page can turn it, with two versions, the second of them lit. The page places both (`apps/client/src/scene/QuestThings.ts`), because which way a piece faces is each player's own.

## Ithmere

`ithmere.py` builds the first great boss (task 3.7) in the group `ithmere`, which the page fetches near the Fen. Every piece is made about its own joint with a body's radius as one metre, and `apps/client/src/boss/Serpent.ts` draws it 1.36 times as large. A length of the body runs along z with the head's end at +z and its back at +y; its four versions carry the moon from new to full. A mask faces +z with its back at z = 0, and its second version is cracked. The page gives all of it materials of its own.

## Raftmarket

`place_raftmarket.py` builds the rafts as one model, and their stalls, bell and cat each by themselves, for the page to stand on them. Where players stand, the well and the spots are in `packages/content/src/places/raftmarket.json`, which the page and the room read too.

## The Dawdler

`place_dawdler.py` builds the crab in pieces, each about its own joint: the shell with the garden (`isle-dawdler`), the head, an eye with three lids, two claws and four legs. Where players stand, the pond and the joints are in `packages/content/src/places/dawdler.json`, which the page and the room read too: change a stair or a ledge there.

## Insides

`insides.py` reads the outlines of a room from `packages/content/src/insides/*.json`. `Room(file, room, group)` then registers its floor (`.floor(tiles(...))` or `boards(...)`, with holes where its pools are) and its walls (`.walls(plain(...))`, `studs(...)` or `tiled(...)`), one model for each of the eight ways a wall can face: `inside-<room>-wall-<way>`, where 0 looks to +z. They are built at the height they lie at, round the room's own middle. A wall of another make is a function that builds one with its inner face at z = 0 and its foot at y = 0. A room may be drawn from any of the eight sides, so nothing tall stands free in its middle.

## Traps and nets

`traps.py`, all in one file the game loads, `traps.glb`. A trap is `trap-<id>` and a net over a stern `net-<id>`, its origin on the rail, hanging out behind. `trap-buoy` has two versions for each kind of trap in the order of `packages/content/src/traps.ts`, plain and with its flag up; `net-towed` has one for each net, its origin at the middle of the stern on the water. The game scales a hung net to the boat's beam.

## Mailboxes and boards of jobs

`post.py` builds what every large town has (tasks 5.107 and 5.118.1), one version for each town in the order of `TOWN_IDS`: `post-box`, `job-board`, and `post-flag`, which the page stands on a box for whoever has post.

## Players' boats

`fleet.py` builds the twelve boats players own (task 2.8), each named `boat-<id>` with the id from `packages/content/src/boats.ts`. The bow points to +z and the origin is at the sea's surface, in the middle of the boat, which is what it turns about. A boat with sails has two more models laid over it, `-set` and `-furled`, and the page shows one of them. The scenery boats in `boats.py` are separate.

The decks in the game data say where players walk and at what height. After changing a hull or a deck, look down on it in Blender with the deck's rectangles in mind: the planks must be flat there, at that height, and clear up to head height.

## Character parts

`character.py` builds the faces, hair, beards, hats, glasses, earrings, scarves, gloves and back items a character can wear, and `clothes.py` the tops, trousers, skirts and shoes, one model for each joint they cover (tasks 1.9 and 2.16). Only the bare head is a box made in code. Clothes are cut for the sturdy build and stretched by the game for the others, and bring the skin they leave bare.

`weather_gear.py` builds the seven outfits against cold, storm and depth (task 5.4), named `gear-<id>-<joint>` with the id from `packages/content/src/hazards.ts`. They are cut like clothes and cover all of a body but the face, and `character/dress.ts` leaves out whatever they cover. The group `weather-gear` is a file of its own, fetched when somebody first has one on.

`guilds.py` builds the guild clerk's square and desk, the four statues, the trophies made after them, and what guilds sell and give (tasks 3.15 to 3.17). The page paints a guild's crest on a blank square that a statue's plinth, a flag, the cape and the hall's banner each have; where those are is written in `apps/client/src/guild` and `character/dress.ts`, so change both together.

`townsfolk.py` builds the islanders who stand about and greet players (task 1.12). Each is two models: `townsfolk-<id>`, a body standing on the ground and facing +z, with their clothes and whatever they hold, and `townsfolk-<id>-head`, whose origin is the neck (`sits="joint"`) so the page can turn it towards a player. They share the players' proportions, neck at 1.26 m (the child Pip's at 0.84 m, which `apps/client/src/scene/Townsfolk.ts` also knows). A tool in a hand is made inside `with hand, m.group() as tool:`, so it moves with the forearm; tilt it back by the arm's swing and bend to hang it upright.

- Each part is named `<part>-<style>`, such as `face-calm`, `hairStyle-short`, `hat-straw` or `back-pack`, with the style id from `packages/content/src/looks.ts`. A test fails if a style in the look catalogue has no model, so add both together.
- Parts use `sits="joint"`. Faces, hair and hats are built around the head joint: the head box is 0.46 m wide and deep and its top is at 0.48 m, its front at +0.21 m. Back items hang from the middle of the back.
- Surfaces a player colours use the slots `tint` (the part's own chosen colour), `trim` (its second colour), `skin` and `hair`. `crown` is hair that is hidden under a hat, unless the hat's row says `showsHair`. One pixel in the world is about 6 cm, so a detail thinner than that shows only in the creator. Every other surface takes a palette colour as usual.
- The gallery (`?gallery`) shows them in a row with the land models.
