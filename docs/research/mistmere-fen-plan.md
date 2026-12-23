# Mistmere Fen: the plan to build

The design for tasks 3.2 to 3.8, written on 2026-12-22. Three plans were made and three judges marked them. This one takes the frame of the winner, the best of the other two, and a repair for every fault the judges found (section 11). The study behind it is `mistmere-fen.md`.

**The place in one paragraph.** A leaning bell tower stands in a round black pool in the middle of a drowned village. One bell hangs in the tower, and the water under it shows two. The water also shows the village that is no longer there: whole houses with lit windows, hanging upside down beneath broken, sunken roofs. The living walk a crooked ring of pale boards between warm paper lamps. Ring the bell and the houses stand up out of the water. For ninety seconds straight pale streets run between the crooked boards, couples dance on the black pool, somebody serves supper under a torn roof, and three folk in white faces walk to a gate and bow. Then five houses put out their windows one after another, and the village lies down again.

**What a player tells a friend:** "There is an island where the water shows a village that isn't there. You ring the bell, it gets up, and you have a minute and a half to walk its streets before it says good night."

## 0. How to read this

- **Places are `(x, z)` in metres from the island's middle, which lies at `(-316, -236)` in the sea.** Add that for sea numbers. x grows right on the sea chart, z grows down it, y is height over still water. Turns are degrees as in the other maps: 0 faces +z, 90 faces +x.
- **The first camera looks towards (-x, -z).** The island's long axis, the line x = z, runs straight up the first screen. "Up", "down", "left" and "right" below mean that screen.
- **No line a player reads says north or south.** The chart draws +z downwards, while the island code calls it north. "West" is right in both.
- **[D]** marks what the owner has decided. Everything else, names and numbers included, is a proposal. **[ask]** marks a proposal that goes past a decision or that the owner should choose; section 14 gathers them.
- The tables and rows of places were written out by the scripts that checked them, not by hand. Section 12 says what was tried: the walking, sailing and casting rules of the game itself, but not the running game, Blender or a phone.

| Decided by the owner [D] | Answered in |
| --- | --- |
| A drowned village in a spirit marsh, eerie and beautiful: teal water, violet mist at dusk, warm paper lamps, leaning shrines, half-sunk roofs, giant roots, glowing reeds. Haunting, never gory | 1, 2 |
| As many models as it needs, all built through the Blender window | 2.17 |
| The spirit bell: a minute or two of the village as it was, with houses, folk, bridges to walk on and fish that bite only then. Puzzles and quests round it. Hidden places with a small tell | 4, 7 |
| The way in is a quest: a tale gives a spirit lantern, and without it the mist gently turns the boat round. The tale says that the place is made for levels 35 to 60 | 2.2, 3.9 |
| Ithmere, the Three-Masked: whirlpools, beams, spirit hands, then the bare face with all three. Reeling and dodging by turns. The lair is open to everyone while it is awake, and for good after the main quest | 5.4, 6 |
| A shrine that takes coins or fish, for the weather, the hour and the visible Stir. Knocked-out players wake there | 5 |
| A main quest shared by several people that ends at the lair, chains, errands and a requester, light in flavour. The gods stay a mystery. A long riddle chain over every island ends in a secret pool | 7 |
| 17 fish, three waters, a rod shop, a fish buyer, a dock, about six townsfolk, an area coat, ghosts | 2.4, 2.15, 2.16, 3, 4.6 |

## 1. The picture comes first

### Five rules every piece obeys

1. **One tower, one black pool.** The tallest dark shape stands alone in the emptiest water. Nothing within 19 m of it is higher than 5 m.
2. **Crooked is now, straight is then.** The living built bent ways of boards, a ring of 134 m. The old streets are straight, and only the bell shows them whole. Old things that still stand, such as the flood wall, are straight too. The houses beside the streets stand 16 to 28 degrees askew, so the village looks grown and not ruled.
3. **One colour, one job.** See the table.
4. **Nine tenths dark teal, one tenth light.** By day the palest thing in any view is the way to walk.
5. **One main sight to a view, then 5 to 8 m of bare boards or still water.**

| Colour | Only for | Shape and movement, so it never rests on colour alone |
| --- | --- | --- |
| Amber `#ffd27a`, `#ffc060` | The living, safety | Square paper lamps, steady |
| Mint `#86f2b4` | Glowing reeds | Thin upright tips, breathing over 4 s |
| Pale blue `#a8d8ff` | Spirits and the past | Round, drifting |
| Violet `#a58fc4` | The air at dusk | Flat ribbons lying on the water |
| Moon white `#cfdcf6` and porcelain | Mound, gate, lair, Ithmere | Low round lamps, faces |
| Coral `#ff6a5a` | Attack marks in the boss fight | Nowhere else in the Fen |

**New palette names:** fenDeck `#b3ada3`, fenWood `#8f8a86`, bogWood `#463a3a`, thatch `#8c7f62`, thatchWet `#5f5748`, fenMoss `#6f8a45`, fenMossSun `#8fa64e`, fenRoot `#5d4a48`, fenRootTop `#8a7468`, reedStem `#7d8a5c`, reedGlow `#86f2b4`, peat `#5a5342`, fenStone `#6d7f80`, fenStoneTop `#98a8a4`, fenStoneWet `#48585e`, moonWhite `#cfdcf6`, ghostPath `#a9c4dc`, ghostWall `#6f86b8`, ghostCloth `#4f5f94`, wisp `#a8d8ff`, kilnBrick `#a3705a`. Used again: dropRock and roofBlue for slates and tiles, paintWhite for porcelain and paper, wall for the one cream house, bronze, bronzeDark, brass, coralLavender for roof flowers, lantern, lanternUnlit, windowLit.

**Never shown:** bones, bodies, nooses, named graves, sick green, rust red. No gate of two posts and two bars, no cross, saint, prayer flag or real script. The lamps are never explained.

### The tower from all eight sides

Worked out from the final map: what stands within 26 m behind the tower, 20 m in front and 13 m to each side. The last column is how much of the second bell (4.3) lies on open water.

| Camera looks | Behind the tower | In front of it | Second bell |
| --- | --- | --- | --- |
| Up-left (first) | The drowned steps and the pale mound; grandmother's roof left, the potters' right | The ringing stage and the jetty; the garden wall; Crook Bridge left, the quay right | 100% |
| Up | The potters' roof, the flood wall, the shrine at the left | The garden wall, the crossing's roof at the right | 100% |
| Up-right | The ringing stage, the Long Roof with its torn side, the eelers' roof | Grandmother's roof | 81% |
| Right | The jetty, the paper umbrella, the Long Roof at the left | The drowned steps, the mound at the left | 100% |
| Down-right | The garden wall, the quay, the crossing | The drowned steps and the shrine's roof, dark on pale stone | 100% |
| Down | The garden wall, the reed-cutters' roof, the crossing | The mound and the shrine | 84% |
| Down-left | Grandmother's roof, the reed-cutters' roof, the Elder's crown | The ringing stage, then the Long Roof | 3%: the stage lies on it |
| Left | The drowned steps, grandmother's roof, the Elder | The stage, the jetty, the quay | 100% |

How much of each old house's picture lies on open water, from the same eight sides:

| House | Up-left | Up | Up-right | Right | Down-right | Down | Down-left | Left |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Reed-cutters' | 66 | 77 | 79 | 95 | 99 | 100 | 100 | 82 |
| Grandmother's | 99 | 93 | 65 | 75 | 73 | 52 | 100 | 99 |
| Potters' | 91 | 78 | 98 | 59 | 85 | 98 | 87 | 60 |
| Eelers' | 92 | 78 | 38 | 68 | 99 | 77 | 54 | 71 |
| Ferrymen's | 80 | 99 | 100 | 91 | 100 | 100 | 100 | 100 |
| Net-makers' | 100 | 100 | 100 | 100 | 80 | 99 | 100 | 100 |
| Coopers' | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| The Water House | 98 to 100 from every side | | | | | | | |

### Ten pictures that prove it

The place is done when each of these, taken at desktop and phone size, is worth sending to a friend. Every spot was checked with the walking code.

| # | Stand at | Camera | When | Must be in it |
| --- | --- | --- | --- | --- |
| 1 | The rope on the stage (16.4, 11.9) | first | dusk | The tower with both bells, the potters' house hanging lit under its broken roof, the shrine on the pale mound |
| 2 | The same | first | night, 25 s after the stroke | Pale streets crossing the lamplit boards, houses standing, dancers, one guest sitting alone |
| 3 | In a boat at (43.8, 41), and on the pier's end (42.9, 36.9) | first | dusk | The two lamp chimneys, the pale street under the keel, the tower at its end |
| 4 | The outer walk's far bend (-1.4, 48.4) | first on a desktop; on a phone turned to look down-left | midnight | A lit house in the water and nothing above it |
| 5 | On the ridge (26.5, 2.6) | looking up-right | bell, 30 s | Supper seen through the torn roof |
| 6 | Before Withy Hall (12.7, 41) | first | dusk | The glowing mouth of the hall, mint reeds behind |
| 7 | On the mound before the gate (-2.1, -2.1) | first | night | Three sleeping white faces, the pale ring beyond |
| 8 | On the far bank (50.1, 0.9) | first | dusk | The cream house, a table laid for six |
| 9 | On Kiln Bank (24.7, -12) | first | rain, dusk | The kiln's mouth, a rack of faces, one turned to the wall |
| 10 | The crossing (19.7, 28.7) | any | fog, noon | Lamps, roofs and nothing else |

## 2. The place (task 3.2)

### 2.1 Where it lies in the sea

```ts
// packages/content/src/sea.ts, a place
{ id: 'mistmere-fen', name: 'Mistmere Fen', note: 'A drowned village behind a mist. Ring the bell. For levels 35 to 60.', x: -316, z: -236, radius: 66 }
// and where no shoal, crate or bottle may drift
keptClear: [{ x: -316, z: -236, radius: 122 }]
```

- It is 394 m from the middle of Lanternquay, past the long beach and to the west: about 1 min 40 s by Rowboat, 37 s by Racing Cutter.
- Distance and radius make 460 m, and the checker allows 580. The mist's outer edge is 516 m out, of 620. **The sea need not grow.** The nearest other place is Brokenback Reef, with 303 m of clear water between.
- **The sea chart** needs 4.4 m a pixel instead of 4.1 (`METRES_PER_PIXEL` in `seaChart.ts`): the drawn sea becomes 716 × 866 m, or 163 × 197 pixels of the 170 × 200 allowed. Until a player has the lantern the chart draws a patch of mist there, with no name, and no arrow points at it, except while Ithmere is awake (2.2).
- No chest is buried in the Fen, because a bottle's map could lead somebody who cannot get in.

### 2.2 The mist and the way through

The mist is a ring from 122 m in to 74 m from the middle, drawn as four flat drifting layers at 0.4, 1.5, 2.9 and 4.6 m over the water. From outside it is a low lilac hill with nothing in it.

**Without a lantern [D].** Inside 116 m the helm is taken. The boat steers itself outward at full speed until it is 122 m out, and the line reads "The mist has turned you round. Ask Morwen Hale at the lighthouse about a light." (after the first time: "The mist turns you round. It wants to see a light it knows."). Nothing jumps and nothing is lost. In trials all twelve boats, from every side and with an awkward hand on the helm, got no nearer than 101 m and were free again in 3.1 to 7 s. While it is being turned, a boat slips past the lane's lamps, posts, mats and the punt, or it could be caught among them.

**With a lantern.** One lantern aboard lets the whole boat in, so friends can bring friends [ask]. It hangs at the bow of whatever boat its owner is aboard. Inside 114 m a boat's middle may only be in the lane below: a step from an allowed spot to a forbidden one is refused, and a step the other way never is. The rule stands once, in the game data, and `SeaMap.allows` on the page and `Fleet.clear` in the room both read it. The mist parts within 14 m of the bow, and the lane's lamps light in pairs as the lantern comes within 25 m.

**Going out is always free.** A boat that came in with a lantern, or that was called at the Fen's own dock, counts as let through until it passes 122 m. A friend without a lantern who steps ashore reads "You came in as a guest. Morwen Hale can find you a light of your own."

**While Ithmere is awake the mist lets every boat in by the lane [ask].** From the call (5.2) until the fight has ended, a boat without a lantern may use the lane as one with a lantern does. All eight of its lamps burn, and the chart marks the lane's mouth for everybody. The lair is open to all then [D], and it would be worth little if the mist still turned them round. A boat that is inside when the fight ends may stay and may leave freely, by the rule above, but once out it needs a lantern again. If the owner says no, the call must tell somebody without one: "A lantern leads you in. Ask Morwen Hale at the lighthouse."

**The lane,** corners going round:

> (26.4, 33) (29, 30.4) (33.4, 31.1) (41.7, 23.3) (53.7, 33.9) (53, 43.1) (60.8, 45.3) (71.1, 47.7) (81.7, 51.2) (91.2, 57.3) (99, 67.9) (91.9, 75) (84.9, 65.1) (76.1, 59.7) (66, 57) (55.6, 54.7) (46.7, 49.5) (37.8, 44.3)

**Its middle line,** 70 m:

> (95.5, 71.4) → (87.7, 60.8) → (78.9, 55.4) → (68.5, 52.4) → (58.2, 50) → (49.9, 46.2) → (42.3, 44.4) → (35.3, 40.2)

A Racing Cutter needs 7 s, a Skiff 12, a Rowboat 17 and a Barrel Raft 20.

**What marks it**

- `lamp-pillar`, in four pairs from the sea inwards: (106.5, 70.3) (94.3, 81) (94.6, 55.3) (81.2, 67.3) (82, 47.5) (66.6, 61.2) (61.8, 41.4) (53.9, 58.7).
- `dock-post`, old mooring posts along both sides, y -0.2: (46.7, 53) (52.8, 56.4) (60.3, 58.8) (73.8, 62) (79.1, 65) (83.7, 68.5) (87.8, 74.2) (56.9, 41.2) (63.6, 43) (70.4, 44.6) (77.4, 46.7) (84.5, 49.6) (90.4, 53.3) (96, 59) (100.2, 64.6).
- `reed-mat`, floating mats of reed with their turns, a hedge where the lane bends: (56.5, 60) 78; (69.8, 63.1) 75; (81, 68.6) 58; (60.9, 40.1) 75; (74.7, 43.6) 72; (88.6, 49.7) 57; (99.8, 60.5) 36.
- Tops of drowned garden walls lie under the water along both edges, as part of the bed.

**The lamp punt** is moored outside the mist at (111.4, 71), beside the lane's mouth: an awning, one amber lamp and a slate that reads "Ask at the lighthouse about the lamp in the mist." It stands where everybody passes, so the tale can be found from here too. It took the place of a small islet with a ferryman in the winning plan, which cost four models, a second dock and a seventh person.

### 2.3 What is seen first

1. From the open sea: the lilac hill, and one amber light outside it.
2. In the lane: lamps waking two by two, black reeds on both sides.
3. Between two chimneys that stand in the water with lamps on them, (42.6, 49.4) and (52.9, 39), the mist opens. A pale paved street runs away under the boat, two sunk roofs on the left and one on the right, with whole lit houses hanging below them, and the tower stands at the street's end.
4. On the first visit only, the camera glides for 3.5 s up that street to the tower, the bell tolls once by itself, the name of the place shows, and the camera comes back.
5. The pier points straight at the tower. Wick stands 2 m from where a player steps ashore, Dorrit 5 m and Emlyn 9 m.

### 2.4 The dock

```ts
// packages/content/src/boats.ts
{ area: 'lanternquay', x: -282.8, z: -209, reach: 2.4, name: 'Mistmere Fen', sells: false, ferry: true, moorings: [
  { x: -283.4, z: -204, turn: 45, length: 6.3, beam: 2.4 },
  { x: -278.7, z: -199.2, turn: 45, length: 6.3, beam: 2.4 },
  { x: -271.9, z: -203.6, turn: 45, length: 15, beam: 4.7 } ] }
```

The dock spot is (33.2, 27), between the landing lamp and the foot of the pier. `area` is `'lanternquay'` because the sea is one map with one name, as for Coral Steps.

| Berth | Middle | In the sea | Turn | Holds |
| --- | --- | --- | --- | --- |
| Inner | (32.6, 32) | (-283.4, -204) | 45 | 6.3 × 2.4 m |
| Outer | (37.3, 36.8) | (-278.7, -199.2) | 45 | 6.3 × 2.4 m |
| Large | (44.1, 32.4) | (-271.9, -203.6) | 45 | 15 × 4.7 m |

- All twelve boats fit the large berth, and the six smallest fit the small ones. Every one lets its crew ashore and gets out again. The tightest fit is the Barrel Raft, with 0.14 m to spare in the inner berth and 0.22 in the large one, where the Paddle Steamer and the Old Galleon have 0.37.
- **Boats are called by raising the paper lamp** ("Raise the lamp"), not by a bell, because the Fen has only one bell above the water. A player without a boat can "Ride home" there.
- A boat left empty for two minutes at this dock is put away, and the lamp brings it back [ask]. Three berths cannot serve twenty players without it.

### 2.5 The map by letters

One letter is 2 m. Rows are z, the first letter of each row is x = -44, and the first screen looks up and to the left.

```
 -44  ...................AA..........TT..............
 -42  ..................AA............................
 -40  .................................................
 -38  .......OOOOOOO...................................
 -36  ......OOOOOOOOO...................................
 -34  .....OOOOOOOOOOO............T......................
 -32  ....OOOO~~~~~OOOO.........A........................
 -30  ...OOOO~~~~~~~OOOO.....AAAA................TT.......
 -28  ...OOO~~~~~~~~~OOO.........................TT.......
 -26  ...OOO~~~~~~~~~OOO...................................
 -24  ...OOO~~~~~~~~~OOO.........YY........................
 -22  ...OOO~~~~~~~~~OOO........YYYY........................
 -20  ...OOO~~~~~~~~~OOO.........YYY........................
 -18  ...OOOO~~~~~~~OOOO..........Y::..kVVk.................
 -16  ....OOOO~~~~~OOOO.............::kkVKKk................
 -14  .....OOOOOOOOOOOO..............:kkkKKK................
 -12  ......OOOOOOOOOOOO.............kkkkkKk................
 -10  .......OOOOOOO..OOO.G.........##kkkkk====.............
  -8  .A...............OOGG........##.kkkkk..==....MM.......
  -6  AA................GGO.......##...k^kk....=..MMMM......
  -4  A................GGOOOmmmm##......^....h.===MMMMf.....
  -2  ....................OOOmmmm.......^R...hhh.=fMMfw.....
   0  ..........A.........mOOmmSSm.hhh..^RR.hhhhhffffff.....
   2  ..........A.........mmmmmmmm.hhhhRL^RR.hhh..fffff.....
   4  .........AA.........mmmmmmm..hhhh.LL^RR.hh..=ff.......
   6  .........A..........mmmmmmm.~h~..::RR^RR...==.........
   8  .....................=mmmm~~~~~=::..RR^R...=..........
  10  .....................=mmm:~~~:===~...RR^..==.........T
  12  .......T.............=..h::~:B====.....^q.=..........T
  14  ....................=.hhhh::BBB:~===.qqUqqq...........
  16  ....................=..hhh~~:B:~~~.==qqUUqq...........
  18  ....................=..hhh~:::~~~~.qqqqqqqq...........
  20  ...................eee.hh.::~~~~~g.qqqDqqqq....hh...T.
  22  .........T........eeeee..::~~~~~..==qqqqqqq.c.hhhh....
  24  ........TT.......eeEeeee::.h....===.qqqqqq.....hhh...
  26  ........T........eEEEeee:.hhhh..==..qqqqq.b....hhh...
  28  .................eeEeee...hhh..==....q==.bbb........
  30  ..................eee=e..hhhh.===.....b==.bbb.......
  32  ...................=e==....h.==.......bb==.bbb.....
  34  ...................=..====...=.........bb==.bbb....
  36  .................n.=......==r=r.........bb==.bbb..
  38  .................n.=......rrrrrr.........bb=..b..  xx
  40  ...................=.....rWWrrrr...hh............  xxx
  42  ...................==....WWWWrrr..hhhhh.........    xP
  44  ....................=....WWWWWrr..hhhh.........
  46  .....................=....WWWrrr....hh........
  48  .....................===...==rr.......hhh....
  50   ...................:...====..........hhh..c
  52    ........TT......::..................hhh..
  54      ......TT.....:::...................hhh
  56       ......T.....::.....................
  58         ...............................           Px
  60           ...........................             xxxx
```

`q r e m k f` the six banks (quay, reed bank, the Elder's Foot, the mound, Kiln Bank, the far bank) · `=` ways of boards · `#` the flood wall · `^` the way over the Long Roof `R` · `L` the supper loft · `Y` the yard · `O` causeway and ring · `~` black water · `:` streets of the past · `B` the tower · `h` sunk roofs · `W` Withy Hall · `E` the Elder · `S` the shrine · `G` the gate · `K` the kiln · `V` the moss vault · `M` the Mannerly House · `U` the paper umbrella · `D` Dorrit's stall · `g` the garden wall · `w` the humming well · `T` trees · `A` root arches · `c` chimneys · `P` lane lamps · `n` punts · `b` berths · `x` reed mats.

### 2.6 Ground

| Id | Piece | Top | Area | Outline, going round |
| --- | --- | --- | --- | --- |
| `quay` | Dryfoot Quay | 0.6 | 207 m² | (25.2, 18.7) (27.6, 14.8) (31, 12.3) (34.9, 11.2) (39.2, 12.6) (41.6, 16.4) (41.2, 20.8) (38.3, 24.7) (35.2, 27.3) (32.2, 28.6) (28.8, 27.7) (26.3, 24.6) (25, 21.6) |
| `reedbank` | The reed bank | 0.6 | 164 m² | (11.6, 34.2) (16, 34.9) (19.4, 38.9) (19.7, 43.7) (17.1, 47.9) (12.6, 49.6) (7.4, 47) (4.5, 42.1) (7.6, 36.8) |
| `elder` | The Elder's Foot | 0.6 | 145 m² | (-6.9, 19.1) (-3.3, 18.5) (0.7, 20.8) (3, 24.7) (1.6, 29) (-2.3, 32.2) (-7.2, 32.1) (-11, 28.6) (-11.2, 23.6) |
| `mound` | The Quiet Mound | 1.2 | 193 m² | (3.8, 10.9) (9.5, 5.5) (10.6, 1) (8.9, -3) (4.7, -5.5) (0.3, -5.1) (-5.1, 0) (-5.5, 4.4) (-3, 8.6) (0.6, 11) |
| `kiln` | Kiln Bank | 0.6 | 155 m² | (16.8, -11.2) (19.1, -6.9) (23.5, -4.8) (27.9, -5.8) (31.1, -9.6) (31.4, -14.4) (28.4, -18.5) (23.6, -19.4) (19.1, -16.5) |
| `farbank` | The far bank | 0.6 | 116 m² | (40.9, -1.8) (42.6, 2.1) (46.4, 4.5) (50.9, 3.7) (53.7, -0.3) (53, -4.9) (49.2, -7.9) (44.3, -7.2) |

- No outline crosses itself, and the two nearest banks are 8.4 m apart, so nobody can wade between them (anything under 2.7 m could be waded).
- A bank meets the water at 0 and lies 0.45 m under it 1.2 m farther out, which is as far as a player can wade. Beyond that it falls steeply to the bed. Without the steep part the shallows would turn into a white plate of foam.
- Dryfoot Quay is paved from the pier past the stall to the jetty, the bridge and the ramp. The rest of the five low banks is bare peat and moss, not lawn.
- Footsteps: stone on the paving, the mound, the wall, the lair and the old streets; soft on peat; wood on boards.
- The outlines go into `packages/content/src/maps/mistmereFen.json`, which the Blender script reads as well.

### 2.7 Ways

"Least room" is how far from side to side the middle of a player can move at the narrowest spot.

| Way | Wide | High | From, bends, to | Long | Least room |
| --- | --- | --- | --- | --- | --- |
| Pier | 2.2 | 0.7 | (32.4, 27.3) (35.6, 31.4) (39.5, 34.3), and a pierhead 5.6 × 3.6 at (41.4, 36.1) | 10 | 1.85 |
| Jetty | 2.2 | 0.7 | (28.1, 16.3) (23.6, 13.4) (19.6, 11.7), and the ringing stage 6 × 4.4 at (18, 10.5) | 10 | 1.85 |
| Crook Bridge | 2.2 | 0.7 | (26.9, 21.8) (21.8, 24) (19.7, 28.7), then (19.7, 28.7) (15.4, 31.5) (14.1, 35.9); where the two meet, a roofed crossing 3.6 × 3.6, floor 0.78 | 20 | 1.85 |
| Reed walk | 2.2 | 0.7 | (9.3, 36.5) (5.4, 33.9) (0.3, 34.2) (-2, 30.6) | 14 | 1.80 |
| Root bridge | 2.2 | 0.7 to 1.2 | (-4.2, 19.8) (-2.1, 7.8), one great root | 12 | 1.80 |
| Flood wall | 2.2 | 0.9 | (8.1, -2.7) (18.4, -10.7) | 13 | 1.75 |
| Over the Long Roof | 2.2, ramps 2.4 | 0.6 to 1.75, ridge, down to 0.7 | (34.4, 12.6) (33.3, 9.3) (24.1, 0.1) (23.3, -3.2) (23.6, -6.4) | 23 | 1.65 |
| Far way | 2.2 | 0.7 | (38.6, 13.7) (41.7, 8.6) (44.7, 2.6) | 13 | 1.65 |
| Stepping chimneys | 2.2 | 0.7 | (42.9, -2.4) (39, -4.2) (36.4, -8.3) (30.4, -10) | 15 | 1.85 |
| Outer reed walk | 2.2 | 0.7 | (12.3, 48.2) (6.1, 50.5) (-1.3, 47.4) (-5.9, 40.7) (-6.6, 31.3) | 32 | 1.80 |
| Lair causeway | 5 | 1.2 | (0.7, 0.7) to (-13.4, -13.4), the gate across it at (-6.4, -6.4) | 20 | wide |
| Lair ring | 6 | 1.2 | Eight straight sides round (-24.04, -24.04), inner edge 9 m and outer edge 15 m from the middle | 99 | wide |
| Bell-wright's yard | 6.4 | 0.55 | Middle (11.2, -21.6). Always there; no way to it in the present | | |
| Supper loft | 3.8 × 2.2 | 0.55 | Middle (24.7, 3.6), inside the torn roof. The same | | |

- Every way is 2.2 m wide or more. Joins between ways and ground differ by at most 0.3 m in height, which a player steps over, so the Fen has no stairs. The boards that ramp up the Long Roof rise 1.15 m in 3.4 m.
- **Where an old way stops short stands a `way-end`:** two leaning posts, a cut rope and a few pale boards that end in the air. There are five. Emlyn says what they mean: "Where the old boards stop short, ring the bell."

### 2.8 Rows for the ways

`way  model y  x z turn; …`

```
pier       fen-walk .7              33.24 28.36 38; 37.38 32.7 53
           fen-walk-half .7         34.64 30.13 38; 39.19 34.04 53
           fen-knee .74             35.64 31.4 46
           fen-pierhead .7          41.44 36.06 135
jetty      fen-walk .7              26.94 15.51 -122; 21.83 12.66 -114
           fen-walk-half .7         25.03 14.32 -122; 19.77 11.75 -114
           fen-knee .74             23.62 13.44 -118
           fen-stage .7             17.96 10.47 45
bridge     fen-walk .7              26.15 22.1 -66; 23.41 23.32 -66; 20.82 26.15 -24; 18.58 29.43 -56; 14.84 33.49 -16
           fen-knee .74             21.78 24.04 -45; 15.41 31.54 -36
           fen-walk-half .7         19.89 28.2 -24; 16.7 30.68 -56; 14.22 35.65 -16
           fen-kiosk-floor .78      19.66 28.71 45
reeds      fen-walk .7              8.4 35.89 -123; 3.57 34.04 -87; -0.72 32.6 -148
           fen-walk-half .7         6.51 34.67 -123; 1.33 34.16 -87; -1.9 30.68 -148
           fen-knee .74             5.37 33.94 -105; 0.28 34.22 -118
root       fen-root-bridge 0        -3.18 13.79 170
wall       fen-wall-path .9         9.08 -3.49 128; 11.45 -5.34 128; 13.81 -7.18 128; 16.18 -9.03 128
           fen-wall-path-half .9    17.95 -10.41 128
roof       fen-ramp .6              33.83 10.93 -162; 23.72 -1.59 13
           fen-ridge-walk 1.75      32.42 8.38 -135; 30.3 6.26 -135; 28.17 4.13 -135; 26.05 2.01 -135
           fen-ridge-walk-half 1.75 24.46 0.42 -135
           fen-knee .74             23.33 -3.25 175
           fen-walk .7              23.52 -5.3 175
far        fen-walk .7              39.12 12.88 149; 40.69 10.32 149; 42.77 6.49 154; 44.08 3.79 154
           fen-knee .74             41.72 8.63 151
chimneys   fen-walk .7              42.07 -2.78 -116; 37.69 -6.29 -147; 34.34 -8.91 -106; 31.46 -9.74 -106
           fen-walk-half .7         40.04 -3.75 -116
           fen-knee .74             39.03 -4.24 -131; 36.35 -8.34 -126
outer      fen-walk .7              11.07 48.67 -70; 8.25 49.7 -70; 3.79 49.52 -113; 1.02 48.35 -113; -2.31 45.9 -145; -4.04 43.44 -145;
                                    -6.11 38.48 -176; -6.33 35.49 -176; -6.56 32.5 -176
           fen-knee .74             6.08 50.49 -91; -1.27 47.38 -129; -5.94 40.73 -160
           fen-walk-half .7         -5.33 41.6 -145
lair       lair-causeway 1.2        -1.06 -1.06 45; -4.6 -4.6 45; -8.13 -8.13 45; -11.67 -11.67 45
           lair-ring 1.2            -24.04 -12.04 0; -15.55 -15.55 45; -12.04 -24.04 90; -15.55 -32.53 135; -24.04 -36.04 -180; -32.53 -32.53 -135;
                                    -36.04 -24.04 -90; -32.53 -15.55 -45
yard-floor fen-yard .55             11.17 -21.64 45
loft-floor fen-loft .55             24.68 3.61 135
```

### 2.9 Walls that stop a player

- Mound: (3.82, 10.89) (4.07, 10.65) | (5.87, 8.94) (9.48, 5.52) (10.61, 0.99) (9.24, -2.2) | (7.67, -3.72) (4.67, -5.52) (0.28, -5.09) (-0.65, -4.2) | (-4.3, -0.75) (-5.09, 0) (-5.52, 4.38) (-3.56, 7.64) | (-1.04, 9.94) (0.57, 11.03) (3.82, 10.89).
- Supper loft, along the ridge's side: (23.72, 1.17) (27.12, 4.56).
- Gate, while shut: (-8.63, -4.1) (-4.1, -8.63).
- The mound's four gaps: the root bridge (-2.3, 8.8), the flood wall (8.6, -3), the drowned steps (5, 9.8), the causeway (-2.5, -2.5).

The gate's wall has a name and is opened player by player (section 5.4). Elsewhere edges and deep water stop people, as in the rest of the game.

### 2.10 The three waters and what lies under them

First match wins, so the Candlereeds are listed last. Every row needs `area: 'mistmere-fen'`. The sea is one map (`SEA_MAP`) with one kind of open water, the open sea's, so every water of the Fen is an outline of its own. The Candlereeds' outline reaches 70 m from the middle, and beyond it the water is the open sea's. Wading is 1.2 m, as elsewhere.

| Water | Outline |
| --- | --- |
| `green`: the Sunken Green | (14.1, 23.1) (18.6, 21.9) (21.9, 18.6) (23.1, 14.1) (21.9, 9.6) (18.6, 6.3) (14.1, 5.1) (9.6, 6.3) (6.3, 9.6) (5.1, 14.1) (6.3, 18.6) (9.6, 21.9) |
| `green`: the Moon Basin and the deep round it | (-14.1, 0) (0, -14.1) (0, -34) (-14.1, -48) (-34, -48) (-48, -34) (-48, -14.1) (-34, 0) |
| `lanes`: the Drowned Lanes | (42, 54.2) (60.8, 35.4) (64.3, 17.7) (64.3, -2.1) (50.9, -19.8) (28.3, -31.1) (9.2, -29) (4.2, -8.5) (12.7, 1.4) (14.1, 14.1) (15.1, 27.3) |
| `candlereeds`: the Candlereeds | (0, 70) (26.8, 64.7) (49.5, 49.5) (64.7, 26.8) (70, 0) (64.7, -26.8) (49.5, -49.5) (26.8, -64.7) (0, -70) (-26.8, -64.7) (-49.5, -49.5) (-64.7, -26.8) (-70, 0) (-64.7, 26.8) (-49.5, 49.5) (-26.8, 64.7) |

**The bed.** The water takes its colour from its depth, so the bed is what draws the village.

| Bed | Depth | Where |
| --- | --- | --- |
| The shelf under the village | 1.6 m | (15.6, 49.5) (-7.1, 49.5) (-15.6, 32.5) (-12.7, 12.7) (12.7, -12.7) (28.3, -22.6) (48.1, -14.1) (59.4, 0) (53.7, 17) (60.8, 32.5) (32.5, 60.8) |
| The High Street, 6 m wide | 1.0 m | (14.9, 19.1) to (44.6, 48.8) |
| Elder, Hall and Shrine Streets, 3.2 m wide | 0.8 m | (11.5, 16.8) to (3, 25.3); (17.4, 10.9) to (42.4, -14.1); (9.2, 14) to (5.1, 9.9) |
| Two side streets, 3.2 m wide | 0.8 m | (18.1, -14.7) to (13.4, -19.4); (-1.7, 47.8) to (-7.1, 53.2), with a court 8 × 7.4 m at (-9.7, 55.8) |
| The Sunken Green, a bowl 9 m round the tower | down to 5 m | round (14.1, 14.1) |
| The Moon Basin and the deep round it, eight sides, 24 m out | down to 5 m | round (-24, -24) |
| Everywhere else | 6.4 m | |

- **Colour by depth.** Limits at 0.5, 1.1 and 2.4 m instead of today's 0.55, 1.5 and 3.2 (`Water.ts`, lines 294 to 296), so the limits become numbers a place can set. Colours from shallow to deep `#6fb5a2`, `#4c9d90`, `#23726f`, `#0f3845`; foam `#a9cfc4`, very thin. The streets are pale and the lanes teal.
- **Black water.** The Green and the basin are darker than depth alone makes them. Inside two circles, 10 m round the tower and 24 m round (-24, -24), the deepest colour is `#0a1c26`, blending in over 1.5 m. Such circles are data of a place too.
- **No travelling shore lines** and hardly any swell: the surface is the Fen's mirror.
- The High Street is seen but never walkable, because boats use it.

### 2.11 What stands where

Rows are `model[version] y: x z turn`, with `x1.2` for a scale. A model with no number in brackets is its first version. A few rows stand for more than one model or for one version of a model:

- `elder-tree` is `elder-roots` and `elder-crown` on the same spot. `lodger-punt` and `lamp-punt` are the second and third version of `punt`.
- `mask-gate` carries `gate-roots` between its posts and three `gate-mask`, 3.8 to 4.4 m up, side by side along its beam.
- Eight `lair-well` lie flush in the ring at (-24, -12) (-15.6, -15.6) (-12, -24) (-15.6, -32.5) (-24, -36) (-32.5, -32.5) (-36, -24) (-32.5, -15.6).
- The lane's posts, mats and lamps are in 2.2, and the ways in 2.8.

```
TOWER       belfry 0: 14.14 14.14 45; belfry-bell 2.9: 14.14 14.14 45
OLD ROOFS   sunk-roof 0: 10.18 28 153 (the reed-cutters'), 35.64 0.28 61 (the eelers'), 34.37 51.34 21 (the net-makers'), 51.34 23.05 23 (the coopers');
            sunk-roof[1] 0: 3.54 16.26 21 (the grandmother's), 27.58 43.13 65 (the ferrymen's); sunk-roof[2] 0: 16.4 2.26 107 (the potters');
            rowboat[1] 1.42: 10.47 27.44 57 (across the reed-cutters' ridge); roof-mark 1.3: 4.17 17.89 21 (a flower pot, always watered, on the grandmother's);
            roof-mark[1] 1.3: 36.7 0.92 61 (two eel baskets on the eelers'); roof-mark[2] 1.4: 27.93 43.35 65 (an oar on the ferrymen's)
MOUTH       lamp-chimney 0: 42.57 49.36 45, 52.89 39.03 135; lamp-chimney[1] 0: 44.69 22.34 65 (with a heron's nest)
QUAY        umbrella-lamp .6: 34.79 15.56 45; fen-stall .6: 32.31 20.15 45; landing-lamp .6: 35 25.24 45; signpost .6: 29.13 25.46 65; net-rack .6: 38.61 19.66 115;
            barrel .6: 39.6 16.69 45; crate .6: 38.25 16.76 65; fish-crate .6: 32.24 17.54 55; bench .6: 31.18 14.5 -135 (faces the tower);
            rope-coil .6: 28.92 18.74 45; washing-line .6: 37.97 13.51 140; rowboat[1] -.1: 41.58 23.33 59 (pulled up); eel-trap .6: 38.47 22.63 85;
            doormat .6: 34.86 20.15 45 (a pale patch where a mat was); garden-wall 0: 22.63 20.08 45 (the guest sits on it while the bell rings);
            fen-lamp .6: 27.79 23.12 45
PIER        fen-lamp .7: 41.58 39.32 45, 36.88 30.16 45
JETTY       fen-lamp .7: 22.06 9.9 45
CROSSING    fen-kiosk .78: 19.66 28.71 45
REED BANK   withy-hall .6: 9.26 43.49 45; reed-bundle .6: 12.16 36.77 45; reed-bundle[1] .6: 18.38 40.16 85; rod-rack .6: 13.22 41.37 45; punt -.1: 16.26 51.05 95;
            cutting-horse .6: 17.68 43.7 75; fen-lamp .6: 15.49 36.7 45
REED WALK   lodger-punt -.1: -9.62 36.77 -176 (a covered punt with a lamp and a shelf); fen-lamp .7: 5.66 32.1 45
OUTER WALK  fen-lamp .7: 6.43 52.54 45, -7.42 41.65 45
ELDER       elder-tree .6: -6.08 26.16 45; pillar-shrine .6: 1.13 25.46 45; pillar-shrine[1] .6: -7.5 21.35 -115; dark-shrine .6: -10.47 25.46 -135;
            fen-lamp .6: -1.91 27.22 45, -2.69 19.52 45
MOUND       offering-shrine 1.2: 7.07 0 -45; pillar-shrine 1.2: 1.77 10.54 45, -4.81 1.98 45; pillar-shrine[1] 1.2: 9.33 3.11 45, -3.96 6.22 45;
            pillar-shrine[2] 1.2: 6.22 -3.96 45; drowned-steps 1.2: 5.16 9.97 45; moon-lamp 1.2: 0.14 7.5 45, 1.13 -4.53 45
WALL        fen-lamp .9: 14.28 -5.8 45
KILN BANK   bottle-kiln .6: 27.44 -14.42 -45; mask-rack .6: 23.05 -13.72 45; mender-bench .6: 25.6 -9.19 45; moss-vault .6: 24.47 -17.11 -135;
            log-pile .6: 28.14 -9.48 65
YARD        bell-mould .55: 11.24 -23.69 45; cracked-bell .55: 10.75 -19.23 75; clapper-block .55: 11.03 -21.5 45
LONG ROOF   long-roof 0: 28.71 4.67 45; fen-lamp .7: 21.99 -2.19 45; fen-lamp 1.75: 29.7 3.68 45
FAR BANK    mannerly-house .6: 47.38 -4.67 45; laid-table .6: 50.35 -1.13 125; lamp-chimney[2] -.2: 49.21 3.11 45 (with a kettle on it);
            humming-well .6: 52.75 -2.69 45; chimney-stack 0: 39.03 -4.24 45, 36.35 -8.34 45; fen-lamp .7: 40.38 -5.16 45; fen-lamp .6: 46.1 -0.57 45
FAR WAY     fen-lamp .7: 43.13 9.48 45
WAY ENDS    way-end .6: 3.11 25.17 135 (Elder Street), 5.66 10.47 45 (Shrine Way), 18.46 -14.35 -135 (Yard way); way-end .55: 23.48 4.81 -45 (Hall Street);
            way-end .7: -2.33 48.44 -45 (Water way)
PUZZLES     sunk-lamp .2: 24.54 20.29 45 (lamp 1: quay), 9.76 35.07 45 (lamp 2: reedbank), -0.85 35.07 45 (lamp 3: reeds), -0.99 10.61 45 (lamp 4: mound), 11.17 -1.56 45 (lamp 5: wall);
            bell-pull .2: 15.49 28.78 45 (reedcutters), -0.49 19.16 45 (grandmothers), 12.73 -3.68 45 (potters), 38.4 -2.47 45 (eelers), 21.21 42.99 45 (ferrymens)
LAIR        mask-gate 1.2: -6.36 -6.36 45;
            lair-lamp 1.2: -17.94 -9.34 45, -9.33 -17.96 45, -9.34 -30.14 45, -17.96 -38.75 45, -30.14 -38.74 45, -38.75 -30.12 45, -38.74 -17.94 45, -30.12 -9.33 45;
            moon-mirror 1.2: -24.04 -9.64 0, -9.64 -24.04 90, -13.86 -34.22 135, -24.04 -38.44 -180, -34.22 -34.22 -135, -38.44 -24.04 -90, -34.22 -13.86 -45
FRAME       bleached-tree -.6: -39.6 -50.91 101 x1.8, 12.02 -33.23 -91, -29.7 12.73 -165 x1.2, 59.11 20.08 -122;
            great-tree 0: -26.87 24.04 -63, 42.43 -28.28 -165, 63.64 11.31 156; great-tree[1] 0: -22.63 53.74 -117, 19.8 -45.25 -177, 16.26 62.93 -54;
            root-arch -.6: -3.54 -44.55 45 x1.2, -44.55 -3.54 -135 x1.2, -26.16 -50.2 90 x1.1, -50.91 -22.63 -180 x1.1, 4.95 -30.41 15, -24.75 3.54 -105
```

The names of the houses are the names of the people who lived in them. Nobody says them out loud: every text calls a house by the mark on its roof (4.5).

### 2.12 Reeds and lily pads

- **Candlereeds,** about 1 stem in 6 lit, middle then radius: (0.9, 41.6) 3.4; (-2.4, 38) 2.6; (3.1, 46.4) 2.2; (-9.6, 36.8) 2.4; (3.3, 37.2) 2.2; (3.1, 31.1) 1.4; (9.8, 51.6) 2.2; (9.1, 33.4) 0.8; (-6.8, 46.4) 3; (-11, 40.2) 2.8; (0.7, 52.2) 3; (-12.4, 31.7) 2.6; (12.7, 52.9) 2.2.
- **Dark reeds,** about 1 in 20 lit: (23.5, 40.5) 0.9; (-7.2, 14.3) 1.4; (29.3, -4.9) 1.6; (38, 5.8) 1.5; (43.6, 13) 1.8; (44, 17.7) 1.6; (29.7, -21.2) 2.4; (59.5, 23.3) 2.6; (10, -10) 1.9; (25.5, 55.2) 3; (20.9, -27.1) 2.4; (46.2, -11.7) 2; (55.7, 2) 1.9; (-7.6, 11.3) 1.9; (17, -3.7) 1.2.
- **Lily pads,** 5 to 8 leaves within 1.9 m of: (25, 10.9) (14.4, -1.7) (16.8, 23.9) (31.4, -5.9) (36.5, 6.2) (43.4, 10.9) (42.6, -9.2) (-5.1, 11.3) (12, -8.6) (25.2, 37.6) (13.3, 20.4) (28, -2.8) (22.1, 34.8) (33.9, 4.8).

- About seven stems to a square metre, 0.4 m high within 1.5 m of a way, up to 1.8 m beyond that, and 2.5 m only from 3.5 m away. A tall reed in front of a player would hide them.
- About forty `root-knee` and `tussock`, only in water 6.4 m deep, and never in the lane, on the Green or within 14 m outside the lair's ring.
- `sedge` and `marsh-iris` grow along the feet of the five low banks, thickest on the side away from the ways.

### 2.13 How far things are

Metres of walking; a player walks 3.2 m a second. "Mended" is after the main quest and the lamp puzzle (4.8).

| To | From the dock | From the bell | From the bell while it rings | From the dock, all mended |
| --- | --- | --- | --- | --- |
| Ringing stage | 24 | 0 | 0 | 24 |
| Dorrit's stall, Emlyn, Wick | 5, 9, 2 | 19, 13, 22 | 19, 13, 22 | 5, 9, 2 |
| Jory's hall, Linnet, Posset | 35, 40, 32 | 44, 42, 38 | 44, 42, 38 | 35, 40, 32 |
| Shrine bowl | 59 | 61 | 21 | 46 |
| Gate, near side | 68 | 70 | 32 | 57 |
| Sunk lamps 1 to 5 | 10, 28, 39, 63, 53 | 14, 36, 47, 71, 55 | 14, 36, 30, 18, 24 | 10, 28, 39, 43, 49 |
| Door-bells: reed-cutters', grandmother's, potters', eelers', ferrymen's | 20, 52, 49, 35, 34 | 28, 61, 50, 41, 43 | 28, 24, 29, 41, 43 | 20, 52, 49, 35, 34 |
| Dark shrine, vault, well, still reeds | 54, 50, 37, 49 | 62, 52, 44, 58 | 34, 48, 44, 37 | 54, 50, 37, 49 |
| Supper loft, yard, Water House | never, never, never | never, never, never | 11, 51, 57 | never, 57, never |

With the gate open, the far side of the lair ring is 113 m from the dock.

### 2.14 Landmarks, rests and the end of every path

**Seen from everywhere:** the belfry, 6.8 m, leaning 4 degrees to the left of the first screen, with an unlit bell above and a lit one below. Every lamp's cord leads to it (2.20), so nobody can be lost.

| Part | Its own sight | Accent | Rest beside it |
| --- | --- | --- | --- |
| Quay | The landing lamp, then Dorrit's stall under the dim paper umbrella | Amber | The pier |
| Reed bank | Withy Hall, five hoops of bundled reed, 4.6 m, with a glowing mouth | Mint | The outer half of Crook Bridge |
| The Elder's Foot | A 9 m tree standing on its own roots, with room to walk under | Gold-green | The root bridge |
| The Quiet Mound | The offering shrine, then the Gate of Three Faces, 5.5 m | Moon white | Paving in rings, one slab gone and full of clear water |
| Kiln Bank | A bottle kiln, 4.8 m, with an ember mouth | Ember | The flood wall |
| The Long Roof | 14 m of thatch to walk along, violet flowers | Violet | Its middle, with one chair |
| The far bank | The Mannerly House, the one dry house, cream walls | Cream | The stepping chimneys |
| The lair | A ring of bare pale stone round black water | None | All of it |

**What is at the end of every path**

| Path | Ends at |
| --- | --- |
| Pier | A pair of wet boots, side by side, facing the water |
| Jetty | The bell rope |
| Crook Bridge | A board game with a move just made, under the crossing's roof; then Withy Hall |
| Reed walk | The great tree |
| Root bridge | The shrine |
| Flood wall | The kiln and its rack of faces |
| Over the Long Roof | The violets, the empty loft below, then the kiln |
| Far way | A table laid for six |
| Stepping chimneys | The kiln again, by a chimney that smokes from under the water |
| Outer reed walk | At its farthest bend, a house that is only in the water; then the tree |
| Causeway | The gate |

**Small sights, one every 10 to 12 m**

- **Quay and pier:** wet boots (44.1, 36.8); a pale patch the shape of a mat (34.9, 20.2); a heron fishing below its nest (46.2, 22.3).
- **Crook Bridge:** paper boats caught on a post (19.5, 24.5); the game (19.8, 30); a cart under water (23.8, 30).
- **Reed walk and root bridge:** wet footprints that begin in the middle of the boards, (5.4, 33.9), and go on to (0.3, 34.2); a swing under the Elder that moves a little (-6.2, 30); three snails crossing the root bridge (-3.3, 14.6).
- **Mound and flood wall:** the missing slab (2.4, 0.1); fresh fruit and a steaming cup at the shrine (6.3, 0.8); height marks cut in the wall, each higher than the last (13.8, -6.9).
- **Kiln and Long Roof:** one mask facing the wall (23.1, -13.7); a cat asleep against the kiln (29.8, -13.7); a chair beside the ridge (29.6, 7.8); roof violets (29.1, 2.6); a garden gate under water that opens and shuts (25.3, 7.8).
- **Far bank and chimneys:** the sixth plate, always clean (50.8, -1.8); a kettle boiling on a drowned chimney (49.2, 3.1); a wet umbrella by the door (48.4, -0.9); the smoking chimney (36.4, -8.3); one candlereed all alone (45.3, 8.5).

### 2.15 The six people

All stand still, turn to whoever comes near, and are bodies and heads of their own. They use the `lanternquay` map name, as the people of Coral Steps do, with a talking reach of 2 to 2.2 m.

| Id | Who | Stands at, turn | In the sea | Body and head | From above | Wants |
| --- | --- | --- | --- | --- | --- | --- |
| `emlyn` | **Emlyn Toll**, bell keeper | (27.1, 19), -135 | (-288.9, -217) | Tall, stooped, sixty. Slate-blue long coat, two bronze ear-cups, a coil of pale rope over one shoulder | Two bronze dots and a ring | To hear the second bell answer |
| `dorrit` | **Dorrit Slake**, fish buyer | (31.7, 19.5), 45 | (-284.3, -216.5) | Broad, fifty. Russet dress, cream apron, flat reed hat 0.7 m wide, yellow boots | A pale disc | A new doormat |
| `jory` | **Jory Withy**, rod maker | (14.1, 45.8), 90 | (-301.9, -190.2) | Thin, thirty. Reed-green jerkin, bare feet, six uncut rods in a frame on the back | A spiky fan | What great-grandmother hid |
| `linnet` | **Linnet Kilner**, mask mender | (24.2, -10.3), -15 | (-291.8, -246.3) | Forty-five. Mustard dress, clay to the elbows, brushes in her bun, a gold-seamed mask pushed up on her head | A white face looking at the sky | The rest of the old pattern |
| `wick` | **Wick**, lamplighter | (34.9, 23.7), 45 | (-281.1, -212.3) | Nine years old, 1.2 m. Red hood, a pole of 2.2 m with a lit tip | A small red point beside a light | The old good-night |
| `posset` | **Aunt Posset**, cook | (48.9, 1.4), -15 | (-267.1, -234.6) | Seventy, round. Plum shawl, white cap, two pairs of glasses, a very long spoon | A white cap on plum | Supper, always |

Greetings fit 32 letters and lines 110. The fourth line is a new one that comes first once the player has finished that person's quest [ask].

- **Emlyn** greets with "Mind the rope. It minds you."
  - "One bell up here. Now look at the water under it and count again."
  - "Where the old boards stop short, ring the bell. What has a pale edge will hold you. Mist will not."
  - "She rests two minutes between rings. So do I. It is the only thing we agree on."
  - After The Second Bell, first: "I hear her at night now, a long way down. I still count two bells. I count them more cheerfully."
- **Dorrit** greets with "Lift your feet, love. Thank you."
  - "I buy by the pier, and I pay what they pay on Lanternquay. Bait is in the barrel past the umbrella."
  - "The square lamps are ours. The round blue ones are not, and you should not follow them. I do."
  - "My doormat got up one morning and swam away. You would be surprised how common that is."
  - After A New Doormat, first: "He is settling in. He moved an inch on Thursday, and we were all very proud."
- **Jory** greets with "Hush. That reed is nearly a rod."
  - "Everything in the hall is for sale, except the hall. My father grew the hall."
  - "The Ferrypole does a bit of everything. The Moonrake waits for somebody who knows half our fish."
  - "Great-grandmother hid something the night the water came. We have looked under everything that floats."
  - After What Grandmother Hid, first: "We have stopped looking under things. The whole family is at a loss for what to do on Sundays."
- **Linnet** greets with "Come closer, the kiln is warm."
  - "I mend with gold, so that nobody can pretend it never broke."
  - "The rare fish here wear white faces. My family made three once, and none of them was for a fish."
  - "The yard across the water was the bell-wright's. There is no way over. There used to be."
  - After The Second Bell, first: "Five lamps, each looking at the next. I have hung the pattern over the kiln, the right way up at last."
- **Wick** greets with "I am allowed up this late."
  - "I light every lamp in Mistmere. When I get to the last one, the first one wants me again."
  - "The old houses used to say good night one at a time. Ring the bell and watch the windows."
  - "Past the reeds there is a house that is only in the water. I waved. It waved."
  - After Good Night, Mistmere, first: "I say good night first now, so that they need not start."
- **Posset** greets with "Sit. You look thin."
  - "My kettle goes on that chimney. Nobody lives under it. It is always warm."
  - "This house never flooded. We gave a stranger a chair once. That is all I was ever told."
  - "I lay six places, and five of us come. The sixth plate is always clean by morning."
  - After One Fish Short, first: "There is a chair with your name on it under the long roof. Ring the bell and go and sit down."

- **Buys fish:** Dorrit, at the price paid everywhere. **Sells bait:** her barrel, 8 m off, past the paper umbrella. **Sells rods and bobbers:** Jory. **Asks for fish again and again:** Aunt Posset. **Keeps the bell and the main quest:** Emlyn.
- Six and not seven: the winning plan's ferryman went with his islet, and his warning about levels is now Morwen's.
- Nobody explains the lamps, the water or the gods. Everybody has a view on doormats.

### 2.16 Rows of game data

```ts
// packages/content/src/shops.ts
merchants: { area: 'lanternquay', x: -282.7, z: -214.9, reach: 1.9 }        // before Dorrit's counter, (33.3, 21.1)
rodShops:  { area: 'lanternquay', x: -300.4, z: -190.2, reach: 1.8,
             name: "Jory's reed hall", wares: 'mistmere-fen', bags: false } // before the hall's mouth, (15.6, 45.8)
baitShops: { area: 'lanternquay', x: -276.6, z: -218.4, reach: 1.6 }        // the barrel, (39.4, 17.6)
// packages/content/src/notices.ts, two tips more
"A light has been seen far out to the west, in the mist. Ask Morwen Hale at the lighthouse."
"In Mistmere Fen, where the old boards stop short, ring the bell."
```

Where a player presses, reach and all, is in the tables of the parts they belong to: the bell in 4.1, hidden places in 4.9, the shrine in 5.1, puzzles in 7.6.

### 2.17 The models

**95 new models in 165 shapes, about 45,000 triangles.** That is twice as many models as Coral Steps (47 in 98 shapes) at about the same weight (42,000). Every one is built through the Blender window [D] by scripts in `tools/models`. Limits: 600 triangles a model, 6,000 for an `isle-*`. The numbers below are aims. Sizes are across × along × high.

**Ground (2)**

| Model | Versions | Size, m | Triangles | Painted with | From above |
| --- | --- | --- | --- | --- | --- |
| `isle-mistmere-fen-ground` | 1 | whole isle | 5600 | peat, fenMoss, fenMossSun; the quay's paving fenStone; the mound fenStoneTop; wet band fenStoneWet to 0.42 m, moss line to 0.62 | Five rounded olive shapes and one pale round one, ringed with paving round (2.4, 2.4), one slab missing |
| `isle-mistmere-fen-bed` | 1 | whole isle, under water | 4200 | fenStoneWet; streets fenStoneTop; bowls dropRock to black | A pale straight cross of streets on teal, garden walls, gateposts, eight house plots, two bowls |

**Ways, stairs and floors (17)**

| Model | Versions | Size, m | Triangles | Painted with | From above |
| --- | --- | --- | --- | --- | --- |
| `fen-walk` | 3 | 2.2 × 3.04 × 0.9 | 200 | tops fenDeck, posts and undersides bogWood; one new board woodPale | Pale boards with a dark gap every 0.3 m; one version has a board missing, one a new yellow one |
| `fen-walk-half` | 2 | 2.2 × 1.54 × 0.9 | 110 | as fen-walk | The same, half as long |
| `fen-knee` | 2 | 2.6 × 2.6 × 0.9 | 190 | as fen-walk | Boards that turn with the bend |
| `fen-pierhead` | 1 | 5.6 × 3.6 × 1.2 | 420 | as fen-walk, rope | A broad pale end with two mooring posts at its corners |
| `fen-stage` | 1 | 6 × 4.4 × 1 | 480 | fenDeck, paler where the rope is pulled; rope | The broadest boards in the Fen, a worn pale ring, a coil |
| `fen-kiosk-floor` | 1 | 3.6 × 3.6 × 0.9 | 180 | fenDeck, fenWood | A square with its boards laid round a middle |
| `fen-ramp` | 1 | 2.4 × 3.4, rises 1.15 | 260 | fenDeck, bogWood | Boards with cross strips, rising |
| `fen-ridge-walk` | 2 | 2.2 × 3.04 | 180 | fenDeck on thatch | A pale strip along dark thatch |
| `fen-ridge-walk-half` | 1 | 2.2 × 1.54 | 100 | as fen-ridge-walk | The same, half as long |
| `fen-wall-path` | 2 | 2.2 × 3.04 × 1.2 | 200 | fenStoneTop, fenStoneWet, fenMoss | A straight stone line, mossy on one side |
| `fen-wall-path-half` | 1 | 2.2 × 1.54 × 1.2 | 110 | as fen-wall-path | The same, half as long |
| `fen-root-bridge` | 1 | 2.2 × 12, rises 0.5 | 560 | fenRootTop, fenRoot, fenDeck | One great twisting root with boards let into it |
| `fen-yard` | 1 | 6.4 × 6.4 | 420 | fenStoneTop, fenMoss | A square of old paving, moss in the joints |
| `fen-loft` | 1 | 3.8 × 2.2 | 360 | fenDeck | A bare floor swept clean inside a torn roof |
| `lair-causeway` | 2 | 5 × 5.04 | 150 | moonWhite, fenStoneTop | Broad pale stone with worn edges |
| `lair-ring` | 2 | 12.43 × 6 | 220 | moonWhite, fenStoneTop | Plain pale stone. No pattern that could pass for an attack mark |
| `way-end` | 1 | 2.7 × 1.4 × 1.9 | 260 | bogWood, fenDeck, rope | Two leaning posts, a cut rope, three pale boards that end in the air |

**The old village (14)**

| Model | Versions | Size, m | Triangles | Painted with | From above |
| --- | --- | --- | --- | --- | --- |
| `belfry` | 1 | 3.9 × 3.9 × 6.8 | 600 | fenStone, bogWood, cap dropRock | A stump of four corners 0.86 m thick with an arch through each side, a floor at 2.4 m, and over it the bell, open to the air between four thin posts under a broken tiled cap. The whole leans 4 degrees to the left |
| `belfry-bell` | 1 | 1.9 × 1.9 × 1.9 | 260 | bronze, bronzeDark, lip brass | A green disc with a bright rim. It swings |
| `old-house` | 3 | 5.4 × 7.2 × 4.2 | 560 | ghostWall, ghostCloth, windows windowLit | Pale posts, see-through walls, six lit windows. Versions: thatch, thatch with a porch, tiles |
| `sunk-roof` | 3 | 5.4 × 7.2 × 1.5 | 420 | thatch, thatchWet, fenMoss; tiles roofBlue | A roof with no house, 3 to 6 degrees askew, holes and moss. The same script as old-house, cut lower |
| `roof-mark` | 3 | 0.8 × 1.2 × 0.8 | 110 | kilnBrick and blossom; rope and reedStem; woodPale | A flower pot; two eel baskets; an oar |
| `long-roof` | 1 | 6.2 × 13.8 × 1.62 | 600 | thatch, thatchWet, coralLavender | 14 m of thatch, one torn hole of 3.8 × 2.2 m on the pool side, violets |
| `lamp-chimney` | 3 | 1 × 1 × 1.6 | 240 | kilnBrick, soot bogWood; lantern | A square stack out of the water. Versions: a lamp, a heron's nest, a kettle |
| `chimney-stack` | 1 | 2.1 × 2.1 × 0.66 | 110 | fenStone, bogWood | A flat square with a black hole at one corner. The second one smokes |
| `drowned-steps` | 1 | 2.5 × 1.6 | 110 | fenStoneTop to fenStoneWet | Five pale steps going down into black |
| `garden-wall` | 1 | 3.2 × 0.5 × 0.8 | 120 | fenStone, fenMoss | A bit of wall with one worn place to sit |
| `sunk-lamp-base` | 1 | 0.64 × 0.64 × 0.5 | 80 | fenStoneWet | A round foot, half under water |
| `sunk-lamp` | 2 | 0.64 × 0.9 × 0.9 | 130 | fenStone, bronze; lit lantern | A stone beak over its one glass side, so its direction reads with the lamp out |
| `bell-pull-base` | 1 | 0.2 × 0.2 × 1 | 50 | bogWood | A thin leaning post |
| `bell-pull` | 2 | 0.4 × 0.2 × 0.4 | 90 | brass, and a plate with the house's own roof mark | A small bright bell on a hook |

**The living village (17)**

| Model | Versions | Size, m | Triangles | Painted with | From above |
| --- | --- | --- | --- | --- | --- |
| `landing-lamp` | 1 | 0.6 × 0.6 × 2.6 | 160 | bogWood, lantern, rope | A tall pole with a large square lamp on a pulley |
| `cutting-horse` | 1 | 0.8 × 1.4 × 0.9 | 110 | fenWood, reedStem | A long stool with cut reed across it |
| `fen-lamp` | 3 | 0.3 × 0.7 × 2.7 | 180 | bogWood, lantern, lanternUnlit | A square paper lamp hanging from a bent pole; three bends |
| `umbrella-lamp` | 1 | 3 × 3 × 3.4 | 300 | paintWhite, lanternUnlit, a low lantern | A paper umbrella 3 m wide, dimly lit from under. Never the brightest thing on the quay |
| `fen-stall` | 1 | 2.1 × 1 × 2.6 | 400 | fenWood, dropRock, fishSilver, reedStem | A dark slate counter with silver fish, a reed awning behind it |
| `fen-kiosk` | 1 | 4.1 × 4.1 × 4.2 | 460 | dropRock, bogWood | A small slate roof on four posts, eaves at 3 m so that heads show under it |
| `withy-hall` | 1 | 5.2 × 7.5 × 4.6 | 600 | reedStem, thatch, a lantern mouth | Five hoops of bundled reed and one glowing mouth |
| `rod-rack` | 1 | 2.2 × 0.6 × 2.9 | 340 | fenWood, reedGlow, woodPale | Six upright rods, one tied up with red thread |
| `reed-bundle` | 2 | 1 × 1.6 × 0.9 | 130 | reedStem, rope | Bundles lying; bundles standing |
| `punt` | 3 | 1.4 × 4.8 × 1.9 | 360 | bogWood, fenDeck; canvas, lantern | Long and flat. Versions: open; the lodger's, covered, with a lamp and a shelf; the lamp punt, with awning, lamp and slate |
| `eel-trap` | 1 | 0.7 × 1.1 × 0.6 | 140 | reedStem | A woven bottle lying down |
| `bottle-kiln` | 1 | 3.8 × 3.8 × 4.8 | 460 | kilnBrick, emberMid | A brick bottle with an ember mouth and a glow at its top |
| `mask-rack` | 1 | 2.2 × 0.4 × 1.7 | 280 | fenWood, paintWhite, paintBlue | A row of white ovals, one facing the wall |
| `mender-bench` | 1 | 1.8 × 0.8 × 1 | 240 | fenWood, paintWhite, sunGold | White bits with gold lines, brushes in a jar |
| `mannerly-house` | 1 | 5.2 × 6.2 × 4.9 | 600 | wall, paintWhite, roof, windowLit | Cream walls and the only whole roof of the living village |
| `laid-table` | 1 | 2.2 × 1 × 0.8 | 320 | paintWhite, fenWood | A white cloth with six plates |
| `humming-well` | 1 | 1.6 × 1.6 × 2.4 | 280 | fenStone, bogWood, rope | A round black mouth and two buckets, one wet, one sooty |

**Shrines, the yard and secrets (8)**

| Model | Versions | Size, m | Triangles | Painted with | From above |
| --- | --- | --- | --- | --- | --- |
| `offering-shrine` | 1 | 2.2 × 2.2 × 2.9 | 540 | fenStoneTop, roof dropRock, moonWhite | A small dark roof on the pale mound, a white bowl before it |
| `pillar-shrine` | 3 | 1 × 1 × 2.1 | 200 | fenStone, dropRock, moonWhite | A leaning pillar under a small tiled roof, a niche with a lamp and a bowl. No writing, statue or cross |
| `dark-shrine` | 2 | 1 × 1 × 2.1 | 230 | fenStoneWet, dropRock; lit lantern | The same shape, out; and lit, with four cut lines in the stone |
| `moon-lamp` | 1 | 0.5 × 0.5 × 1 | 110 | fenStoneTop, moonWhite | A low round lamp |
| `bell-mould` | 1 | 2.2 × 2.2 × 0.9 | 260 | kilnBrick, peat | A brick ring far wider than the bell in the tower |
| `cracked-bell` | 1 | 2.8 × 1.6 × 2.8 | 340 | bronzeDark, bogWood, rope | A bell with a black crack, hung in a timber hoist |
| `clapper-block` | 1 | 0.6 × 0.6 × 0.35 | 40 | fenStone | An empty stone with a dent where something lay |
| `moss-vault` | 2 | 3.2 × 2.6 × 1.9 | 420 | fenMossSun, fenMoss, fenStoneWet; paintWhite | A gold-green hump with a low black door at its back; the second version shows rows of blank faces in it |

**Growth (13)**

| Model | Versions | Size, m | Triangles | Painted with | From above |
| --- | --- | --- | --- | --- | --- |
| `elder-roots` | 1 | 8.8 × 8.8 × 4.5 | 600 | fenRoot, fenRootTop | Nine roots standing like legs, with room to walk between them |
| `elder-crown` | 1 | 8.8 × 8.8, from 5.5 to 9 | 480 | fenMossSun, fenMoss | A sparse gold-green crown with gaps, so that people show under it |
| `great-tree` | 2 | 5.2 × 5.2 × 7 | 380 | fenRoot, pineDark, fenMoss | A dark hump of a tree on knees, for the frame only |
| `root-arch` | 2 | 7.6 × 1.6 × 4.2 | 300 | fenRoot, fenRootTop | A root as thick as a person, going in and out of the water |
| `root-knee` | 3 | 0.8 to 1.6 high | 80 | fenRoot, fenMoss | Small round posts in twos and threes |
| `bleached-tree` | 2 | 3 × 3 × 5 | 260 | ivoryCool, fenWood | A white, bare fork |
| `candlereed` | 4 | 1.2 to 2.5 high | 16 | reedStem, tips reedGlow | Upright lines with thin lit tips |
| `tall-reed` | 3 | 1 to 2.2 high | 14 | reedStem, thatchWet | Upright lines with dark plumes |
| `sedge` | 3 | 0.4 high | 16 | fenMoss, reedStem | Low tufts along the edges of the banks |
| `lily-pads` | 3 | 1.2 × 1.2 | 50 | fenMoss, fenMossSun, blossomLight | Five to eight flat leaves, one flower to a group |
| `marsh-iris` | 2 | 0.6 high | 40 | reedStem, coralLavender | Violet flags |
| `tussock` | 3 | 1.5 × 1.5 × 0.5 | 70 | peat, fenMoss, reedStem | A small round hump in the shallows |
| `reed-mat` | 1 | 3.4 × 7.2 × 2.2 | 420 | peat, reedStem, thatchWet | A long floating mat of reeds, the hedge along the lane |

**The gate and the lair (6)**

| Model | Versions | Size, m | Triangles | Painted with | From above |
| --- | --- | --- | --- | --- | --- |
| `mask-gate` | 1 | 7.6 × 1.6 × 5.5 | 520 | bogWood, fenRoot | Four leaning black timbers, 1.3 m deep, so that it never thins to one pole |
| `gate-roots` | 2 | 6.4 × 1.4 × 3.4 | 380 | fenRoot, fenRootTop | A knot; and the same roots drawn aside |
| `gate-mask` | 3 | 1.3 × 0.4 × 1.6 | 150 | paintWhite, paintBlue, sunGold | A great white face. Eyes shut; one eye open; both open |
| `lair-lamp` | 2 | 0.4 × 0.4 × 2.2 | 140 | fenStoneTop, moonWhite | A thin stone post with a round lamp; out, and lit |
| `lair-well` | 1 | 1.6 × 1.6, flush | 70 | fenStoneWet | A dark round grate, flush with the stone |
| `moon-mirror` | 2 | 0.8 × 0.6 × 1 | 110 | bronzeDark, ice | A broken disc on a foot. It shows a full moon at any hour |

**The way in (2)**

| Model | Versions | Size, m | Triangles | Painted with | From above |
| --- | --- | --- | --- | --- | --- |
| `lamp-pillar` | 2 | 0.8 × 0.8 × 2.5 | 190 | fenStoneWet, lantern | A square stone post in the water with a lamp on top; out, and lit |
| `spirit-lantern` | 2 | 0.5 × 0.5 × 0.7 | 150 | lantern, wisp | An amber paper lamp with a pale blue heart; in the hand, and on the bow |

**Small and alive (4)**

| Model | Versions | Size, m | Triangles | Painted with | From above |
| --- | --- | --- | --- | --- | --- |
| `heron` | 3 | 0.5 × 1.1 × 1.2 | 190 | fishSilver, clothNavy | A grey S on one leg. Standing, fishing, flying |
| `kiln-cat` | 1 | 0.3 × 0.5 × 0.3 | 110 | clothGrey, ivoryLight | A loaf with a tail |
| `fen-oddment` | 9 | up to 1.1 | 90 | each its own | Boots, paper boats, a game, a chair, a swing, an umbrella, a cup and fruit, a garden gate, a cart |
| `doormat` | 2 | 1.1 × 0.7 × 0.1 | 50 | thatchWet, thatch | A pale patch where a mat was; the sole itself, very flat |

**Things of quests (2)**

| Model | Versions | Size, m | Triangles | Painted with | From above |
| --- | --- | --- | --- | --- | --- |
| `supper-card` | 1 | 0.3 × 0.2 × 0.2 | 24 | paintWhite, paintBlue | A folded card on a chair |
| `bell-tongue` | 1 | 0.3 × 0.9 × 0.3 | 110 | brass, rope | A bright bronze drop as long as an arm |

**The past, a pack of its own (10)**

| Model | Versions | Size, m | Triangles | Painted with | From above |
| --- | --- | --- | --- | --- | --- |
| `ghost-bridge` | 1 | 2.5 × 3.04 | 110 | ghostPath, edge moonWhite | Pale slabs with a line of light along both sides: solid, so it holds |
| `ghost-bridge-half` | 1 | 2.5 × 1.54 | 60 | as ghost-bridge | The same, half as long |
| `ghost-apron` | 1 | 2.2 × 7.8 | 180 | as ghost-bridge | A long slab along the foot of the tower |
| `ghost-floor` | 1 | 5.2 × 4.4 | 160 | as ghost-bridge | A room's floor |
| `old-paving` | 3 | as the first three | 180 | fenStoneTop, fenMoss | The apron, the bridge and the half bridge as real old stone, for those who have earned them |
| `ghost-villager` | 5 | 0.7 × 0.7 × 1.8 | 230 | ghostCloth, ghostPath, windowLit | Deep blue clothes, a pale head, a warm hand lamp. Man, woman, child, old one, and one with a white face and a lantern |
| `ghost-dancers` | 2 | 1.4 × 1.4 × 1.9 | 400 | ghostCloth, ghostPath | A couple to a model; two versions |
| `ghost-guest` | 2 | 0.8 × 0.8 × 1.9 | 260 | ghostCloth, paintWhite, wisp | One with a long wet hem and a white face, sitting; and dancing |
| `ghost-supper` | 1 | 3.4 × 1.6 × 1.4 | 420 | ghostPath, windowLit | A long table with lit plates, steam, eight chairs, the eighth pulled out |
| `ghost-garlands` | 1 | 4 strings, 48 m | 480 | wisp, windowLit | Four sagging strings of small lights that meet at the tower |

**Made elsewhere:** six bodies and heads for the townsfolk; five rods, six bobbers and the ornament of the finished page (3.6, 3.7); the Night Light, a hat, and the Blank Face, a mask; Ithmere and its marks, with task 3.7.

**Used again from the first load:** barrel, crate, fish-crate, bucket, net-rack, rope-coil, bench, signpost, washing-line, rowboat, log-pile, dock-post, chest, rock, driftwood. Coral Steps' own models may not be used here unless they move to a shared group, because each big place loads as a file of its own.

**Scripts:** `mistmere_fen.py` (ground and bed, from the outlines), `fen_growth.py`, `fen_village.py`, `fen_past.py`, `fen_lair.py`; groups `islet-mistmere-fen`, `islet-mistmere-fen-past` and `islet-mistmere-fen-lair`. One function makes `old-house` and `sunk-roof`, one makes `ghost-bridge` and `old-paving`. After building in the window run `node tools/models/footprints.mjs`.

**Build these fourteen first,** to see pictures 1, 2 and 3: the ground, the bed, `fen-walk`, `fen-knee`, `fen-stage`, `belfry`, `belfry-bell`, `old-house`, `sunk-roof`, `fen-lamp`, `lamp-chimney`, `candlereed`, `ghost-bridge`, `ghost-dancers`. **Then show the owner the three pictures. If they do not stop them, change the look before anything else is built.**

### 2.18 What stands in a player's way

The walk map counts a share of each model's box. **A model left out of `BLOCKING` is walked through, without any error,** so a test should name every Fen model as blocking or not.

| Share | Models |
| --- | --- |
| 1 | belfry, sunk-roof, lamp-chimney, garden-wall, punt (all three), lamp-pillar, reed-mat, great-tree, root-arch. As in the game today: rowboat, dock-post, net-rack, crate, barrel, fish-crate, bench, log-pile |
| 0.95 | fen-stall, withy-hall, rod-rack, bottle-kiln, mask-rack, mender-bench, humming-well |
| 0.9 | offering-shrine, bell-mould, clapper-block, mannerly-house, laid-table, moon-mirror. The game gives it by itself to sunk-lamp-base and bell-pull-base, as to every puzzle's piece |
| 0.85 | moss-vault |
| 0.8 | eel-trap, reed-bundle, cutting-horse, cracked-bell, fen-lamp, moon-lamp, lair-lamp |
| 0.6 | pillar-shrine, dark-shrine |
| 0.5 | landing-lamp, bleached-tree, and signpost as today |
| 0.34 | elder-roots, so that people can walk between them |
| 0.06 | umbrella-lamp: only its pole |

Not in the way: every deck and floor of 2.8; `long-roof` (its wall is in 2.9); `fen-kiosk`, whose posts stand at the corners outside the way; `mask-gate` with its roots and faces (its wall is in 2.9); `way-end`, `drowned-steps`, `belfry-bell`, `roof-mark`, `doormat`, `lair-well`, `elder-crown`; reeds, pads, sedge, iris, `root-knee` and `tussock`; washing-line and rope-coil, as today; heron, cat, small things and things to find; and everything of the past.

### 2.19 The look, by hour and weather

| When | Light | Lying mist: top, amount, colour | What the water shows | What makes the picture |
| --- | --- | --- | --- | --- |
| Dawn, 5:00 to 7:00 | Sun × 0.8, a soft rose tint | 2.0 m, 0.45, `#d8c9cf` | The houses fading | Only roofs, the tower and lamp heads stand out of white |
| Day | Sun × 0.72, colour × 0.86, tint (0.93, 1, 0.985) | 1.5 m, 0.2, `#c9d6d4` | Houses faint, the second bell clear, the sky half turned to `#d6ebe2` | Silver boards on teal; shapes |
| **Dusk, held 17:30 to 21:00** [ask] | Sun × 0.7, soft light × 1.4, tint (0.96, 0.99, 1.05) | 1.7 m, 0.33, violet `#a58fc4` | Houses clear, the sky 80% turned to `#6fc4c4` | Amber on teal under violet. The place's best hour |
| Night | Soft light × 1.15, colour × 1.1, tint (0.98, 1.04, 1) | 1.6 m, 0.3, `#5d5a92` | Houses at their clearest, the sky 80% turned to `#2f6f7c` | Lit windows with nothing above them; mint reeds |
| Fog | The fog's own haze, lying mist halved | | The second bell only | Lamps and roofs, with a clear circle of 9 m round the player and the bobber |
| Rain | Thatch 15% darker, reeds 20% brighter | 0.2 | Rings break the houses up; the bell at half | The water forgets. Long streaks under the lamps |
| Storm | The storm's own | 0.2 | Nothing | If time allows: with each lightning the old houses stand for a quarter of a second at 30%. Off with less flashing |
| Rare nights | | | Falling stars rise in the black pool; northern lights lie in it | The Green is the sky's mirror |

- Dusk fades into night over its last half hour, and the night look is full at 21:00. The game's night begins then, and with it the houses' good night (7.4), the blue light (5.5) and the fish of the night.
- These looks blend in by distance as a boat passes the mist. They change the light only. The clock, and what bites at which hour, stay the same as everywhere.
- **Lying mist is made of large soft ribbons,** wider than a player is tall, with stepped edges. It never lies on the Green and leaves a clear circle round the player. In the first pictures it was thin and curled, and looked like oil.
- Seasons only drift and tint, as elsewhere.
- In the boss fight the mist goes to 0.1 and fog is held off.

### 2.20 Lamps and cords

Sixteen `fen-lamp`, a square paper lamp on a bent pole. They stand 1.3 to 1.5 m from the middle of a way, so they take no room. Height is the ground's or the way's.

| Lamp | Stands at | Its cord goes to |
| --- | --- | --- |
| pierhead | (41.6, 39.3) on 0.7 | pier |
| pier | (36.9, 30.2) on 0.7 | landing |
| bridge foot | (27.8, 23.1) on 0.6 | stage |
| stage | (22.1, 9.9) on 0.7 | bell |
| bridge end | (15.5, 36.7) on 0.6 | crossing |
| reeds | (5.7, 32.1) on 0.7 | bridge end |
| elder | (-1.9, 27.2) on 0.6 | reeds |
| root | (-2.7, 19.5) on 0.6 | elder |
| wall | (14.3, -5.8) on 0.9 | roof |
| roof | (22, -2.2) on 0.7 | ridge |
| ridge | (29.7, 3.7) on 1.75 | umbrella |
| chimneys | (40.4, -5.2) on 0.7 | far bank |
| far way | (43.1, 9.5) on 0.7 | umbrella |
| far bank | (46.1, -0.6) on 0.6 | far way |
| outer | (6.4, 52.5) on 0.7 | hall |
| inner reeds | (-7.4, 41.7) on 0.7 | elder |

- **Other lights:** the landing lamp, the umbrella, the roofed crossing, Withy Hall, the kiln, the Mannerly House's windows, two mouth chimneys, the lamp punt, eight in the lane. Moon white: the tower's four small ones (4.1), two on the mound, the shrine, eight in the lair. In all 45, the tower's counted as one, with at most 11 within 20 m of any spot, and dark stretches between them on purpose.
- They paint light on the ground through a small **lamp map**, one picture of 128 × 128 for the whole place, because the game lets eight lamps shine on the ground on high, four on medium and on WebGL 2, and none on low (`quality.ts`). It looks the same on every quality level.
- **The cords.** From every lamp a thin cord runs to the next one nearer the tower, tied 2.6 m above the lamp's foot, and the last is tied to the bell. They are the old bell cords. A lost player follows them, and at the stroke they swing outward one after another. They are drawn in code, like a fishing line. Other ties, as (x, z) and height: the bell (16.6, 14.1) 3.4 and at its left (14.2, 16.5) 3.4; the crossing (19.7, 28.7) 3.5; Withy Hall (13.9, 44.4) 3; the umbrella (34.8, 15.6) 3.6; the landing lamp (35, 25.2) 3.1.
- Four more cords join them up: landing lamp to bridge foot, umbrella to stage, Withy Hall to bridge end, crossing to the bell's left side. Twenty cords, 202 m, sagging 2% of their length. The lowest over a way hangs at 1.97 m, on the ridge, and the rest at 2.2 m or more.

### 2.21 What moves, and what is heard

- **Moves:** mist ribbons at 0.1 to 0.3 m a second, torn in wind; reed tips breathing; lamps nodding 2 degrees; the umbrella turning once a minute; the bell swaying half a degree; washing; steam at the kettle, the smoking chimney and the shrine's cup; the heron, which steps, stabs and flies off when somebody runs at it; the cat's tail; lily pads rocking as a fish passes; the drowned garden gate; the six eyes on the gate.
- **Sound:** no constant hum of a marsh. Lamps tick, reeds rustle only in wind, the well hums within 6 m, the kiln crackles within 5 m. The Spirit Bell is far larger, lower and longer than any other sound in the game, 8 s. Each door-bell has a note of its own, and every clue in sound is also a line of text.
- **Teach the masks early and harmlessly.** By the potters' roof a whirlpool as wide as a plate turns slowly, at (19.5, -2.5). A patch of light wanders over the lanes at night. Pale hands of mist wave from the reeds by the outer walk and sink when looked at from another side. They do nothing. They are there so that a player on the ring thinks: I know this.

## 3. The fishing (task 3.3)

Seventeen fish, three waters, a coat, five rods, four bobbers to buy, a charm, a bobber and an ornament for the finished page, and the tale that leads in. **Every fish is a part, a person or a habit of a drowned village.** Reading down the page is a walk through it: the eaves, the doormat, the thatch, the key, the pot lid, the rafters, the chimney, the sill, the door knocker, the pet, the noise on the stairs, the bell pull, those who stayed, the pilgrim, the wedding guest, the ferryman, the bell.

**From Rare up each wears a porcelain face** like Ithmere's masks: ivory `0xf6eedf` with one cobalt stroke `0x3a62b4`, and from Epic up a mended gold seam `0xf2c04c`. It is only paint. The book never explains it. The main quest asks for one, and they are the natural offering for the Stir.

### 3.1 Three waters

| Water | Colour | Fish it from | A cast can reach, m² (while the bell rings) | Coins a cast: Reefheart, Ferrypole, Moonrake |
| --- | --- | --- | --- | --- |
| **Drowned Lanes** `lanes` | Clear teal over pale paving, doorsteps and garden walls | Pier, quay, Long Roof, flood wall, far way | 2,100 (2,158) | 49, 50, 67 |
| **Candlereeds** `candlereeds` | Dark teal, lit reeds, the thickest mist | Crook Bridge outwards, both reed walks, the Elder's Foot | 1,655 (2,004) | 46, 46, 62 |
| **Sunken Green** `green` | Black | Ringing stage, Crook Bridge inwards, the mound's front, the lair's ring | 342 (311), and the basin once the gate is open | 60, 67, 93 |

- Each water has a Common fish with no wish but a bait that the first rod can hook, as the checker asks.
- The Green holds no Uncommon fish on purpose, so it pays best, and it is small, so it is where players meet. With the Moonrake it makes about 110 coins a cast at night and about 130 on a windy or stormy night.
- The basin in the lair counts as the Green. It has no fish of its own, so nobody needs the lair for the page.
- A cast flies 2.5 to 9 m. The Green is a pool about 18 m across with the tower in its middle, so any bank reaches the black water.

### 3.2 Nine places to stand, and the drifting light

About every 8 minutes a pale blue light settles on the water by one of these nine places for 5 minutes. Fish bite sooner within 2.5 m of it, by the same amount as in a shoal at sea (`SHOAL_RULES`, 0.6 of the wait), and the next one is always in another of the three waters. It moves players about the village, and off the one spot that pays best. It does not add to what the bell does (4.10): the shorter wait counts.

| Place | Stand at, turn | Water | The light lies at |
| --- | --- | --- | --- |
| The pier's end | (42.9, 36.9) 45 | lanes | (46.4, 40.4) |
| The Long Roof's ridge | (29.7, 5.7) 120 | lanes | (34.5, 4.4) |
| The flood wall | (13.2, -6.6) -165 | lanes | (11.9, -11.4) |
| The crossing, outer side | (20.5, 29.8) -30 | reeds | (18, 34.1) |
| The reed walk | (3.8, 33.5) 135 | reeds | (4.7, 28.6) |
| The outer walk's far bend | (-1.3, 47.4) -75 | reeds | (-6.1, 48.7) |
| The ringing stage | (16.6, 10.3) -60 | green | (11.7, 11.2) |
| The mound's front | (6.4, 7.8) 45 | green | (9.9, 11.3) |
| Crook Bridge, inner side | (21.8, 22.9) -135 | green | (18.3, 19.4) |

From seven of the nine, every cast in a quarter circle at any strength lands in the water meant. From the crossing 25 of 35 do, and from Crook Bridge 29 of 35. Three quieter spots: the smoking chimney (36.4, -8.1), the far way (41.6, 8.5), the Elder's bank (2.1, 24.8).

### 3.3 The seventeen fish

| # | Fish | Rarity | Water, share | Weight, kg | Coins a kg, each about | Bites best | Fights as; tempo, stamina |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **Eavesdropper** | Common | lanes, green; 1.2 | 0.01 to 0.08 | 236, 9 | Glow Grub | darter, drifter; 0.6, 0.3 |
| 2 | **Doormat Sole** | Common | lanes; 1 | 0.1 to 0.9 | 21, 9 | Lugworm | diver, sulker; 0.4, 0.35 |
| 3 | **Thatchdrift** | Common | reeds; 1.2 | 0.02 to 0.16 | 118, 9 | Shore Shrimp | drifter, diver; 0.35, 0.3 |
| 4 | **Latchkey Tadpole** | Common | lanes, reeds; 1 | 0.05 to 0.4 | 47, 9 | day; Lugworm | drifter, darter; 0.45, 0.3 |
| 5 | **Potlid** | Common | reeds, green; 1 | 0.3 to 1.6 | 11, 9 | Peeler Crab | sulker, diver; 0.4, 0.4 |
| 6 | **Rafter Catfish** | Uncommon | lanes; 1 | 0.3 to 2.2 | 20, 21 | dusk, night; Glow Grub | drifter, sulker; 0.5, 0.45 |
| 7 | **Chimneyclaw** | Uncommon | reeds; 1 | 0.08 to 0.5 | 84, 21 | rain, spring; Peeler Crab | sulker, darter; 0.45, 0.5 |
| 8 | **Sillwatcher** | Uncommon | reeds; 1 | 0.1 to 0.7 | 62, 21 | dawn, day, clear, wind; Shore Shrimp | darter, drifter; 0.6, 0.45 |
| 9 | **Knockernose** | Uncommon | lanes, reeds; 1 | 0.15 to 1.1 | 40, 21 | night, autumn; Lugworm | diver, darter; 0.55, 0.45 |
| 10 | **Lingerling**, bell only | Uncommon | lanes; 5 | 0.08 to 0.6 | 73, 21 | Shore Shrimp | drifter, sulker; 0.4, 0.4 |
| 11 | **Hushabye** | Rare | lanes, green; 1 | 8 to 60 | 2.6, 75 | dusk, night; Eel Strip or Peeler Crab | sulker, thrasher; 0.5, 0.6 |
| 12 | **Bellpull Gourami** | Rare | reeds, green; 1 | 0.4 to 2.6 | 59, 76 | dawn, day, summer; Shore Shrimp | circler, drifter; 0.6, 0.55 |
| 13 | **Staybehind**, bell only | Rare | reeds; 4 | 0.5 to 3.5 | 44, 75 | Glow Grub | feinter, darter; 0.55, 0.55 |
| 14 | **Pilgrim Snail** | Epic | lanes, reeds, green; 1 | 2 to 14 | 34, 231 | rain, fog; Glow Grub | sulker, circler; 0.5, 0.85 |
| 15 | **Wedding Guest**, bell only | Epic | green; 4 | 60 to 190 | 2.05, 230 | Eel Strip | leaper, circler, drifter; 0.7, 0.7 |
| 16 | **Oarfather** | Legendary | lanes, green; 1 | 50 to 220 | 7.1, 838 | fog, winter; Shore Shrimp | diver, circler, darter; 0.7, 0.85 |
| 17 | **Bourdon** | Mythic | green; 1 | 1,200 to 3,200 | 2.5, 5,000 | night, wind, storm; Eel Strip | circler, sulker, thrasher; 0.65, 1 |

"Share" is a fish's part of its rarity's chance in that water, 1 if nothing is said. A missed wish keeps a quarter of the chance and a missed season 60%, as elsewhere.

| Fish | Outline | Hint in the book |
| --- | --- | --- |
| `eavesdropper` | A deep hatchet keel under a flat back, one big white-edged wing of a fin, the eye low. Violet and silver | "Lives under the eaves. It knows what you said last night." |
| `doormat-sole` | A woven brown rectangle with a pale fringe on both long sides and two eyes on one face | "Most doormats do not blink." |
| `thatchdrift` | A straw-gold leaf hanging nose down, ragged at both edges, with a stalk for a chin | "Every roof here sheds a little. Some of it swims off." |
| `latchkey-tadpole` | A round green head, a long leaf of a tail, one pair of stubby legs | "As big as it will ever be. After this it is just a frog." |
| `potlid` | A copper dome with a brass knob, a dark rim, and a spike for a tail | "Every kitchen here has one. None of them is a lid." |
| `rafter-catfish` | The whole fish the wrong way up: its sail hangs below, its whiskers curl up, its pale side is on top | "Swims upside down. The ceiling is where the crumbs are." |
| `chimneyclaw` | A soot-blue crayfish with ember-orange claws and long feelers swept back | "Builds its chimney when it rains, and forgets the house." |
| `sillwatcher` | Two huge eyes standing over a long low body, a violet waterline along its side | "Two eyes for us. Two for whoever else is in the room." |
| `knockernose` | A brass trunk bent down like a door knocker, violet body, two pale bars | "It knocks before it comes in. Few things here do." |
| `lingerling` | A small round fish whose veil tail is nearly as long as the rest, white, one faded orange patch | "Comes up for the supper bell. Supper was a long time ago." |
| `hushabye` | A heavy plum body, a broad masked head, four stubby legs, a rudder of a tail | "That noise under the stairs at night is only this." |
| `bellpull-gourami` | Deep violet set with pearls, two long gold cords hanging from its chest, a masked face | "Pull one and something rings, a long way down." |
| `staybehind` | A moon-blue ribbon in a slow S, one white-edged fin rippling under it, two white rings on the tail, masked | "Everyone left when the water came. Almost everyone." |
| `pilgrim-snail` | A small masked snail under a tall leaning tower of a shell, holding out a lit paper lantern | "It is the pilgrim and the shrine, and in no hurry." |
| `wedding-guest` | A round ray turning in a white gown with a ruffled hem, an ivory mask with a gold seam, a train of a tail | "Its gown was wet at the hem. Nobody liked to mention it." |
| `oarfather` | An oar with a fish behind it: wooden blade and shaft, a masked face with a white beard, a gold collar | "He rowed your grandfather across in fog. He kept the oar." |
| `bourdon` | A great green bell on the slant, 4.6 m long, gold lip and bands, a masked face in its side, whiskers for clappers | "There were two bells. It swallowed the other one." |

- The 17 looks, as data for the generator, are in Appendix A. All were drawn at portrait size and as held in the hand with a copy of the game's generator. No outline is nearer than 0.73 to one of the 46 fish there are (1 is the same shape; two of today's reach 0.90).
- The word "crying" was taken out of Hushabye's hint. The noise under the stairs is a plump salamander.
- **When somebody lands a Bourdon, the Spirit Bell answers with one stroke by itself,** for everybody, and only once the fish is landed.
- A rod hooks a species if it can bear the lightest of its fish. The Reefheart's 2,500 kg is enough for the Bourdon, which starts at 1,200, so nobody must buy a rod to finish the page. No Fen fish needs the Bogoak Rod's strength.

### 3.4 The three that bite only while the bell rings

| Fish | Scene it belongs to | Chance a cast, Reefheart, no bait | Chance a ring |
| --- | --- | --- | --- |
| Lingerling | Supper in the lanes: somebody's pet, still coming to be fed | 42% | 93 to 96% |
| Staybehind | Folk leaving through the reeds: it swims the other way | 21% | 69 to 75% |
| Wedding Guest | The dance on the Green | 7% | 31 to 36%, or 44 to 50% with Eel Strip |

Five or six casts fit into a ring, and about five rings bring all three. They wish only for a bait, so the bell never has to wait for the weather. They count for the page [ask].

**What a wish at the shrine wakes:** fog brings the Oarfather (1 in 86 casts in fog, 1 in 213 on average) and the Pilgrim Snail; rain the Chimneyclaw and the Snail; a windy or a stormy night the Bourdon: 1 cast in 1,139 at any time, 1 in 286 on a windy night and 1 in 191 on a stormy one, or 1 in 166 and 1 in 118 with Eel Strip. Night brings the Knockernose, dusk or night the Hushabye and the Rafter Catfish, day the Latchkey Tadpole. Each season has one: Chimneyclaw in spring, Bellpull Gourami in summer, Knockernose in autumn, Oarfather in winter.

### 3.5 The coat, Bogwrapped

It sells for 2.5 times. Not mud, but water lilies on dark water: a deep teal fish with pink, white and leaf-green petals over its back and violet fins, in a soft pale haze, with seven fireflies and slowly falling petals. It comes on 8 in 1,000 of the Fen's fish, as Reefgrown does at Coral Steps, and on 16 in 100 with the Moonrake Rod. Drawn on all 17 fish and beside Mossback, Reefgrown, Duskveil and Petalfall, it looks like none of them.

```ts
{ id: 'bogwrapped', name: 'Bogwrapped', price: 2.5, look: {
  colors: { back: 0x2c4a44, side: 0x4e8a78, belly: 0xf2e6c4, fin: 0xb98ae0 }, blend: 0.82, mark: 0xf6f0ff,
  patches: { colors: [0xf4b8e4, 0xfff6fb, 0x9ad06a], amount: 0.34, where: 'back' },
  sparks: [0xfff3b0, 0xf4b8e4, 0x9fe0c8],
  aura: [ { kind: 'haze', colors: [0xd8f4e4, 0x7ac0ac, 0x5a4a8a] },
          { kind: 'lights', colors: [0xfff3a0, 0xd8ff8a], count: 7 },
          { kind: 'motes', colors: [0xffffff, 0xf4b8e4, 0xb98ae0], shape: 'feather', count: 5, drift: 'down' } ] } }
// secret/rules.ts
bogwrapped: { chance: 0.008, area: 'mistmere-fen' }
```

**A second area coat stops the build today.** The checker adds up every area's coat and passes its limit of 33% in fog, under a rainbow and under the stars. `validate.ts` (lines 993 to 1023) must count one area's coat at a time, since a fish is only ever in one area.

### 3.6 Five rods, sold by Jory

| Rod | Coins | Lure | Luck | Control | Calm | Strength, kg | How it looks | What it says |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Bogoak Rod** (side) | 45,000 | 10 | 80 | 40 | 40 | 30,000 | Black wood, silver bands, no sparks | "Five thousand years in peat. For serpents and heavy fish. It will not make you rich." |
| **Ferrypole Rod** (main) | 75,000 | 50 | 100 | 24 | 24 | 4,000 | A pale pole with a small lit lamp; drips | "Cut down from a ferry pole. It knows every yard of the bottom." |
| **Strayfire Rod** (side) | 60,000 | 42 | 200 | 4 | 18 | 2,500 | A teal flame caged at the tip; embers | "It points at treasure or at a bog. Nobody can say which until they are in it." |
| **Reedwhistle Rod** (side) | 55,000 | 72 | 70 | 14 | 12 | 300 | A glowing reed with finger holes; glints | "Hollow all the way down. The bite sings in it before you feel it." |
| **Moonrake Rod** (main) | 200,000 | 56 | 130 | 28 | 28 | 8,000 | A rake head like a glowing crescent; pale embers | "Everyone laughed at the ones who raked the mere for the moon." |

- Sparks: `ferrypole-rod` { kind: 'drip', colors: [0xbfe8e0, 0x4f9a96], rate: 1.2, burst: 8 }; `strayfire-rod` { kind: 'embers', colors: [0xb8fff0, 0x5fd8d0, 0x8a7ae0], rate: 1.6, burst: 9 }; `reedwhistle-rod` { kind: 'glint', colors: [0xf4f0c0, 0x9ad8a0], rate: 1.4, burst: 9 }; `moonrake-rod` { kind: 'embers', colors: [0xffffff, 0xcfe4ff, 0xa58ae8], rate: 2.2, burst: 13 }.
- **Main path:** Ferrypole and Moonrake, 275,000 coins. With the aquarium's income and the quests' coins the Ferrypole comes at about hour 4 and the Moonrake at about hour 13. All five cost 435,000, about 20 hours of everything a player earns. That is the whole stay, so nobody is meant to buy all five in one: a player picks the side rod that suits them, or none.
- **The Moonrake asks for half of the Fen's page,** nine species, and puts Bogwrapped on 16 fish in 100 (`coat: { id: 'bogwrapped', chance: 0.16 }`, `needs: { by: 'page', area: 'mistmere-fen', share: 0.5 }`).
- **What each side rod wins,** by the table in 3.8. All three cost less than the Ferrypole.
  - **Bogoak** is clean every time and bears 30,000 kg. It is the rod for reeling against Ithmere, and it earns less an hour than the Reefheart, which its own text says.
  - **Strayfire** makes more coins a cast than any rod but the Moonrake, 62 against the Ferrypole's 55. It pays for that with a small bar: half of its catches are clean, and it brings a sixth less XP an hour.
  - **Reedwhistle** makes more casts an hour than any rod, 184 against 152, so it is the one for mastery, for filling the Stir and for a short ring of the bell. It earns as much an hour as the Ferrypole, has the least coins a cast, and is too weak for a Bourdon.
  - **The Ferrypole** stays worth its price: it is better all round than the Reefheart, and good at everything where each side rod is poor at something.
- A stronger Reedwhistle (Lure 74, Luck 80, Control and Calm 16) was tried. It beat the Ferrypole in coins and in XP an hour at a lower price, so the Ferrypole became the trap.
- Each is a Blender model that bends in the hand. A shaft is never thinner than 1/16 m.

### 3.7 Bobbers, page prizes and other things

| Thing | Got by | What it does or shows | What it says |
| --- | --- | --- | --- |
| Lily Frog, a bobber | 12,000 coins at Jory's | A frog asleep on a lily pad. It sits up at a bite | "Sits on its leaf until something happens. Then it does not." |
| Little Roof, a bobber | 18,000 | A thatched roof afloat. Its chimney puffs at a bite | "All that shows of a very small house." |
| Chipped Mask, a bobber | 28,000 | Half a porcelain face, floating face up; white and gold glint, rate 0.6, burst 10 | "It has seen the fish first every time, and says nothing." |
| Pickled Wisp, a bobber | 45,000 | A jam jar with a marsh light in it; embers `0xb8fff0, 0x5fd8d0, 0x8a7ae0`, rate 1.4, burst 14 | "A light in a jar. It has stopped asking to be let out." |
| Swallowed Bell, a bobber | The finished page | A little green bell on its side that stands up at a bite; glint `0xf2c04c, 0xa8e0c4, 0xffffff`, rate 0.8, burst 14 | "Goes under with a small, offended note." |
| Bell in the Weeds, an ornament for the aquarium | The finished page | A green bell on its side with weed through its crown. Small fish may swim in at its mouth | |
| Thimble Bell, a charm | The finished page | Lure +6 and Luck +14, only in the Fen's waters | "The bell-wright's sample, the size of a thimble. It hums when you are near home." |
| Reed Whistle, a bobber | What Grandmother Hid (7.5) | A cut reed with three holes | "For whoever is nosy enough. Great-grandmother's own." |
| Night Light, a hat | Good Night, Mistmere (7.4) | A hat with a lamp in it | "A hat with a lamp in it, for saying good night." |
| The Blank Face, a mask to wear | The room of faces (4.9) | A white oval with nothing on it | |

The finished page gives a charm, a bobber and an ornament, as the three pages before it do. A bobber has no text in the game today: 3.10 adds it.

**For the aquarium besides (proposed, small):** a habitat, Drowned Lane, about 100,000 coins, in which the Fen's fish feel at home; and an ornament, The House in the Water, from the Water House (4.9).

### 3.8 What it earns

Base XP 28. From 8,000 casts in each water by the balance tools' steady stand-in player, with no bait or charm, and without the three fish of the bell. Bold is what each side rod wins, the Moonrake aside:

| Rod | XP a cast | Coins a cast | Clean catches | Casts an hour | XP an hour | Coins an hour |
| --- | --- | --- | --- | --- | --- | --- |
| Lamplighter, from the quay | 50.8 | 32 | 61% | 123 | 6,262 | 3,941 |
| Reefheart, the best of Coral Steps | 62.7 | 51.6 | 80% | 144 | 9,051 | 7,448 |
| Bogoak | 73.3 | 51.1 | **100%** | 116 | 8,538 | 5,954 |
| Ferrypole | 72.5 | 54.7 | 87% | 152 | 10,993 | 8,290 |
| Strayfire | 68.1 | **62.4** | 54% | 134 | 9,118 | 8,359 |
| Reedwhistle | 60.5 | 44.5 | 64% | **184** | 11,119 | 8,173 |
| Moonrake | 78.5 | 73.5 | 93% | 159 | 12,478 | 11,691 |

The design bible's target for this area is 11,700 coins an hour over about 28 hours. The aquarium brings 11,443 an hour at this level. **Two things to watch:** the Ferrypole gives only about 11% more coins an hour than the Reefheart, though 21% more XP an hour; and more luck barely helps any more, since the ceilings are nearly reached. Run `pnpm pacing` and `pnpm reel` again once the fish are in.

### 3.9 The tale that leads in: A Light That Answers

It begins and ends with somebody who keeps a light. Morwen Hale has counted a light in the west for a month. It belongs to a boy of nine who thought that her lighthouse was saying good night. No level and no page is asked for [D].

**Who is asked:** Morwen asks it only of somebody who has set foot on Coral Steps, `needs: { visited: 'coral-steps' }`, so that nobody is sent to an island they have never reached. The field exists on `Quest`. Until then one more of her lines says where to begin, since the mist and the notice board send people to her: "There is a light in the west I mean to ask about. Come by again when you have seen Coral Steps."

**Asks:** "At night I count my light going round. This past month something has been counting back." / "It comes from the west, where the chart is blank. They say the mist there lets a borrowed flame by." / "I will be plain with you. What lies beyond that mist is made for levels 35 to 60."

| # | Kind | Goal | Where and what | Said when it is done | Meanwhile Morwen says |
| --- | --- | --- | --- | --- | --- |
| 1 | Talk | Ask Keeper Ilo for a paper lantern | On Coral Steps, where he stands today | "One lantern left. It has never been lit. I think it has been waiting to be asked." / "No matches. It wants a flame that somebody else has kept. There is one on Tidelight Knoll." | "Keeper Ilo folds lanterns, at the top of Coral Steps. It is a long stair and a good view." |
| 2 | Find | Light the lantern on Tidelight Knoll | Sea (188, -167.4), y 1.65, reach 1.8: at the shrine's own lamp, reached from the terrace before it. The lantern is on the bow from here on, and **the mist opens [D]**. Label "Borrow the flame" |  | "Tidelight Knoll. Its lamp never goes out. I would know. I look at it every night." |
| 3 | Talk | Find the light that answers, to the west | Wick, by the landing lamp (34.9, 23.7), inside the Fen | "That was HER? Up on the cliff? I have been answering for a month. I thought she was saying good night." / "Keep the lantern. The mist knows it now, and it will let you by whenever you like." | "Out past the long beach, and keep west. My light will be behind you all the way." |

**Prize:** 2,500 coins, 1,800 XP, and the spirit lantern, for good.

- Morwen stands on the cliff at (34.4, 0.8) and Keeper Ilo at the top of Coral Steps, as today. The bold words say what the step does in the game.
- **The tale starts on known islands,** crosses the sea once and ends inside the Fen, about 20 minutes in all. A player who meets the mist first is sent to Morwen by the mist's own words, and by the slate on the lamp punt.
- The place's level is said twice: by Morwen, and on the sea chart.

### 3.10 Code that the fishing needs

- `only?: 'bell'` on `FishSecret` (`types.ts`, line 465) and `past?: boolean` on `CatchConditions` (`packages/shared/src/catch.ts`, line 27), read in the first filter of `catchTable` (line 83). The room adds `past: true` where it works out a cast's water (`IslandRoom.ts`, line 370) while the bell rings, at the moment of the cast.
- Requests leave bell-only fish out by default (`apps/server/src/room/Quests.ts`), and Posset may ask for one with her warning line (7.5).
- The book (`packages/shared/src/book.ts`) works out a bell-only fish's odds as if the bell were ringing, and says "only while the bell rings".
- The coat rule of 3.5.
- `description?` on `Bobber` (`types.ts`, line 451), at most 90 letters as for a charm, shown at the shop and in the bag. The fifteen old bobbers get a line each as well.
- Worth having, both small: a glow on a painted band, so that the masks are lit at night, and see-through of about 0.35 on a fish's own look, for the three ghosts.
- Tests with fixed lists to change: `content.test.ts` (lines 42 to 83, 90 to 105 on side rods, 216 and 217), `book.test.ts` (133), `walk.test.ts` (400), `gear.test.ts`, `loadout.test.ts`, `variants.test.ts` (69), `seaChart.test.ts`.

## 4. The spirit bell (task 3.4)

### 4.1 Where it hangs and how it is rung

The bell hangs in the belfry, its lip 2.9 m over the water, 1.9 m across. Its rope runs from the headstock (16.6, 14.1), 3.4 m up, to a hook on the ringing stage (16.5, 12.6). Anyone on foot within 2 m of a rope can ring it, free.

| Where | Stand at | Button | Who |
| --- | --- | --- | --- |
| The ringing stage | (16.4, 11.9) | "Ring the bell" | Everybody |
| The crossing on Crook Bridge, a second rope | (19.7, 27.6) | "Pull the bell cord" | Everybody |
| The pier, by its first lamp | (36.4, 30.7) | the same | Who has finished Good Night, Mistmere (7.4) |
| Kiln Bank, by the end of the flood wall | (18, -11.2) | the same | the same |
| The outer walk's far bend | (1.2, 48.4) | the same | the same |

- **It rings for 90 s and rests for 120 s** [ask]. Each further player who pulls within the first 20 s adds 10 s, up to 120 s in all. So the past is there at most 43% of the time, or 50% with helpers: about 17 rings an hour.
- **The rest can be seen.** Four small lamps on the corners of the tower light one by one, 30 s each, and the button says "The bell rests, 1:20".
- It is silent while Ithmere is awake ("The bell is silent").
- **Everybody in the Fen sees the same past,** aboard boats too. It is one state of the room. The page is told who rang and when, and works out the rest.
- **The past only adds.** It never takes ground away, never blocks a way and never stops a fish of the present. The dock, the shops, the shrine and ordinary fishing never need it.

### 4.2 The stroke

1. One long low stroke, 8 s of it. Gulls and crickets stop for the first 10 s.
2. A pale ring of light runs out from the tower and crosses the village in 2 s. The cords swing outward as it passes, lamp after lamp.
3. The world loses about 45% of its colour for the first 10 s, all but lamps, players and their fish. Then it comes back over 2 s to 15% below normal and stays there while the past stands. The mist sinks. The bell may be up nearly half of the time, by anybody's hand, and the Fen's teal and violet must not be gone for so long.
4. Behind the ring the houses stand up out of the water in 1.2 s. Streets rise, folk are there, windows are lit.

**Two looks carry the whole rule: solid with a pale edge holds you, see-through does not.** Streets and floors are 85% solid with an edge line two pixels wide in moon white. Houses, folk, tables and garlands are 55%, in three tones of moonlight, `#5f7fb5`, `#9fc4e6` and `#e4f2ff`, with windows and hand lamps in full amber. Dots are used only during the two seconds of change.

**The count is always on the screen.** Nine small marks and the seconds stand under the player panel. A low toll sounds 20 s and 10 s before the end, with the line "Twenty seconds. The old village is saying good night.", then three quick strokes, then the last.

Nothing shakes hard and nothing flashes: the ring is a thin line of light. Every sound here is also a line or a mark on the screen.

### 4.3 The water remembers

**Before the bell the water already shows the houses** [ask]. Each `old-house` is drawn with one number for its height, from -1 to +1. At -1 it lies in the water as its own reflection: upside down, pale, windows lit. At +1 it stands. At the stroke it swings from one to the other in 1.2 s, and at the end back.

- It is not a mirror pass. It is ordinary geometry: a corner's height is multiplied by that number, and a corner `m` that comes out below the surface slides towards the camera until it lies on it, `p = m - c * (m.y / c.y)`, where `c` points to the camera. That is just where its reflection would show. The whole is lifted a few centimetres and drawn after the sea without writing depth, as a boat's wake is (`boats/Wake.ts`, line 78). So it costs one draw a house, turns with the camera, and low quality has it too.
- 34% clear at dusk and night, fainter by day, gone in rain.
- **The second bell** hangs in the water beside the picture of the first, where the air has nothing. It is `belfry-bell` drawn the same way, at 0.82 of its size, pale blue and lit, its lip as high as the real one's and 1.9 m to the left of it on the screen, whichever way the camera looks. From the first camera both lie on open black water, 4.6 to 7.7 m down the screen from the tower's middle, and no street covers them while the bell rings. Only when the camera looks down-left does the ringing stage cover both.
- The picture of the real bell is drawn by this code too, dark, so that every quality level shows two bells in the water. `belfry-bell` is therefore left out of the mirrored world, or it would show twice. The tower itself is mirrored as usual where a level has reflections.
- Keep the houses out of `groundAt` and out of the mirrored world (`pipeline.unreflected`), so that nobody stands on one.
- If the owner says no, the houses simply appear with the bell, and pictures 1, 3 and 4 lose half their strength.

### 4.4 Streets and houses of the past

| Street | From, to | Long | Leads to |
| --- | --- | --- | --- |
| Paving round the tower | Three slabs 2.2 × 7.8 at (12.1, 12.1) (16.2, 16.2) (12.1, 16.2) | | The stage, joined to all four streets |
| Shrine Way | (9.2, 14) (4.4, 9.2) | 6.8 | The drowned steps, up to the mound |
| Hall Street | (19.8, 8.5) (24.5, 3.8) | 6.6 | The supper loft |
| Elder Street | (11.5, 16.8) (3, 25.3) | 12.0 | The Elder's Foot |
| Yard way | (19, -13.9) (13.3, -19.5) | 8.0 | The bell-wright's yard |
| Water way | (-1.6, 47.7) (-7.1, 53.2) | 7.8 | The Water House, a floor 5.2 × 4.4 at (-8.8, 54.9) |

All 2.5 m wide and 0.75 m high. They cut the walk from the bell to the shrine from 61 to 21 m, to the gate from 70 to 32, and to the dark shrine from 62 to 34. Dock, buyer and rod hall stay as far as they are, on purpose.

```
square     ghost-apron .75          12.09 12.09 135; 16.19 16.19 135; 12.09 16.19 45
shrine     ghost-bridge .75         8.38 13.19 -135; 6.25 11.06 -135
           ghost-bridge-half .75    4.66 9.47 -135
hall       ghost-bridge .75         20.54 7.75 135; 22.67 5.62 135
           ghost-bridge-half .75    24.26 4.03 135
elder      ghost-bridge .75         10.4 17.89 -45; 8.28 20.01 -45; 6.15 22.13 -45; 4.03 24.25 -45
yard       ghost-bridge .75         18.24 -14.57 -135; 16.12 -16.69 -135; 14 -18.81 -135
water      ghost-bridge .75         -2.19 48.29 -45; -4.31 50.42 -45; -6.44 52.54 -45
           ghost-floor .75          -8.77 54.87 45
```

**Houses, the supper and garlands**

```
HOUSES    old-house 0: 10.18 28 153 (reed-cutters'), 35.64 0.28 61 (eelers'), 34.37 51.34 21 (net-makers'), 51.34 23.05 23 (coopers');
          old-house[1] 0: 3.54 16.26 21 (grandmother's), 27.58 43.13 65 (ferrymen's), -8.77 54.87 135 (Water House);
          old-house[2] 0: 16.4 2.26 107 (potters')
SUPPER    ghost-supper .55: 24.82 3.46 135
GARLANDS  ghost-garlands 0: 14.14 14.14 45, four strings from the tower's eaves, 3.9 m up, to the lamp on the ridge (29.7, 3.7) 4.3 m up
          and to the ridges, 4.2 m up, at (10.18, 28) (3.54, 16.26) (16.4, 2.26)
```

- Every old house stands over its own sunken roof, at the same place, turn and version. In the present the Water House has no roof at all.
- Under each of the five streets its drowned paving can be seen in the present (2.10), and a `way-end` stands at one end of it. So nothing appears where nothing was.
- The garlands never hang lower than 3.3 m over the water, which is 2.5 m over a street.
- **Boats belong to the present.** The lane lies 18 m from the nearest street, and no hull reaches more than 7.4 m from its middle.
- The High Street is seen but cannot be walked, because boats use it.

### 4.5 The ninety seconds

| Second | What happens |
| --- | --- |
| 0 | One long low stroke. Gulls and crickets stop |
| 0 to 2 | Silence, the ring of light, eight houses stand up |
| 4 to 44 | Five folk with hand lamps walk down the High Street over the water, towards the chimneys, and fade |
| 6 to 40 | Four more leave through the reeds |
| 10 | Most of the colour comes back, and the gulls. A supper bell in the loft. Steam rises |
| 15 | "A door-bell. The house with the eel baskets goes dark." |
| 18 to 57 | Three with white faces and small lanterns leave the loft, walk in step by Hall Street, the paving and Shrine Way to the mound, bow at the gate and stay |
| 18 to 65 | Grandmother leaves her door, goes to the Elder's Foot by Elder Street, hides a box from second 35 to 48 and goes home |
| 30 | "A door-bell. The house with the blue tiles goes dark." |
| 45 | "A door-bell. The house with the boat on it goes dark." |
| 60 | "A door-bell. The house with the oar goes dark." |
| 75 | "A door-bell. The house with the flower pot goes dark." |
| 70, 80 | One low toll each |
| 87, 88, 89 | Three quick strokes |
| 90 | The last toll. The houses lie down and the streets sink |

- On a longer ring the extra seconds go in after second 75, when everybody who walks has arrived. The tolls keep their distance from the end.
- **Houses are named by the mark on the roof,** because nobody can know a name that stands nowhere. The same five marks sit on the broken roofs and on the door-bells' posts: eel baskets, blue tiles, a boat, an oar, a flower pot.
- The net-makers' and the coopers' house have no door-bell and no mark. They stay lit to the end.
- Water and windows show the time as well: after second 75 only three houses in the village are still lit, the net-makers', the coopers' and the Water House.

### 4.6 The folk of the past

| Who | Where | Drawn as | Says |
| --- | --- | --- | --- |
| Supper cook | At the far end of the table (23.9, 3.5) | `ghost-villager`, woman | "Wipe your feet. Or do not. It hardly matters today." |
| Seven at supper | Round the table. The eighth chair stands pulled out and empty at (25, 4.5), a card on it | man, woman, old one, behind the table's edge | |
| Three with white faces | On their way, then at the gate (-5.1, -4.2) | white face and lantern | "Walk with us if you like. Bow when we bow. It is only manners." |
| Four couples | On the black pool and at its edge: (23.3, 16.8) (12.5, 22.1) (25.6, 9.5) (17, 21.5) | `ghost-dancers` | "One, two, three, and mind the wet patch." |
| Fiddler | On the paving in front of the tower (18.5, 13.9) | man | "I only know the one tune. Nobody has ever stayed long enough to notice." |
| **The guest:** white face, wet hem | Alone on the garden wall (21.9, 20.9), feet in the water, its back to the first camera | `ghost-guest` | "Is it over?" then "Nobody said it was over." |
| The guest, for a player who has finished The Second Bell | Dancing with the others at (20.2, 21.8), and the wall is empty | `ghost-guest[1]` | "They kept my place." |
| Grandmother | On her way | old one | "I am not hiding anything, dear. Look the other way." |
| Bell-wright | In the yard, up and down between (11.6, -20.4) and (12.3, -23.3) | man | "One bell is for people. The other tells the water when to lie down." then "I have lost a piece of the other. Do not tell anyone who looks thirsty." |
| Door-keeper | In the Water House (-6.5, 54.9) | old one | "You are early. The water is not expected until tonight." then "Take a lamp in with you. We have plenty, and it is only a step down." |
| Child | Sitting on the flood wall (11.5, -4.1), y 0.9 | child | "Is it still Thursday where you are?" |
| Five with lamps | High Street | man, woman | "Only up the hill and back, they said. I put on my good shoes." |
| Four in the reeds | Reeds | woman, old one, child | "We left the door open. It seemed rude to shut it on the water." |

**The walks,** place at second:

- The three with white faces: (23.6, 4.7) 18, (18, 10.3) 26.5, (14.5, 9.7) 29, (9.8, 14.4) 34.5, (4.4, 9.2) 41.5, (-5.1, -4.2) 57. The second and third follow 1.2 m behind each other.
- Grandmother: (4.9, 19.7) 18, (5.9, 22.3) 21, (3.3, 25) 25, (-0.8, 28.9) 31, (-4.1, 30.7) from 35 to 48, (-0.8, 28.9) 52, (3.3, 25) 58, (5.9, 22.3) 62, (4.9, 19.7) 65.
- Down the High Street: (23.6, 27.9) 4, (43.1, 47.4) 44. Through the reeds: (-2.1, 38.2) 6, (-24, 42.4) 40.
- Nobody goes faster than 1.4 m a second, so a player keeps up with ease.

**Rules.** Where a ghost is follows from the seconds alone, so nothing is sent. Ghosts are never solid and never in the townsfolk's list, because everybody in that list is a wall. The first line shows to whoever comes within 2.2 m, the second 4 s later. They cast no shadow. All of them are two draws.

### 4.7 When it ends

| Where the player is | What happens |
| --- | --- |
| On anything of the present | Nothing |
| On a street of the past, or in the Water House | A small splash, and they stand on **the last firm ground they stood on**: "The old street goes. You are back where you last stood firm." Nothing is lost |
| On a street, line out and waiting | The line comes in, the bait is kept, then as above |
| On a street, a fish biting or on | The plank under them stays until it is over, two minutes at most. They cannot step off it meanwhile |
| In the bell-wright's yard or the supper loft | The floor is real and stays. "Call the punt" sets them down on Kiln Bank (19.2, -12.7) or on the quay (32.2, 12.7) |
| On firm ground, line out for a fish of the past | The line stays out and keeps its chance until it is reeled in |
| In a boat | Nothing |
| Joining again, or back after a lost connection | The page is told its place at once. A spot that no longer holds becomes the last firm ground, or the dock |

- The page holds the streets 0.6 s longer than the bell says and the room 1.5 s longer, so nobody falls because of a late message.
- Last firm ground, and not the nearest: otherwise walking half a street would count as crossing it.
- **A hole to close first.** `packages/shared/src/walk.ts` (line 322) and `apps/server/src/room/movement.ts` (line 100) let anybody who stands where nobody can stand walk anywhere at all. With streets that vanish, that is walking on water. Both must allow only a step that ends on a spot that fits, and the room sets people back.

### 4.8 Ways that stay

Three things last, each only for the player who earned it.

| What stays | After | What it saves |
| --- | --- | --- |
| The paving round the tower and Shrine Way, in real old stone | The five sunk lamps are turned (7.3, step 5) | Dock to shrine 46 m instead of 59, to the gate 57 instead of 68 |
| The yard way, in new boards laid by the living | The Second Bell is finished | The bell-wright's yard can be walked to at any time |
| The gate | The Second Bell is finished [D] | The lair, always |

```
yard       fen-walk .7              18.24 -14.57 -135; 16.12 -16.69 -135; 14 -18.81 -135
old-square old-paving .75           12.09 12.09 135; 16.19 16.19 135; 12.09 16.19 45
old-shrine old-paving[1] .75        8.38 13.19 -135; 6.25 11.06 -135
           old-paving[2] .75        4.66 9.47 -135
```

Where a way is both mended and ringing, the mended one counts. **Somebody else who sees a player on a way that is not open to them sees one lit plank under each step.** It says: there is a way here, and I have not earned it yet.

### 4.9 Hidden places

The quest book lists all seven from the first day as empty lines with a hint. Finding all of them gives the title Knows the Way.

| Place | Reached | The small tell | Hint | What is in it |
| --- | --- | --- | --- | --- |
| **The bell-wright's yard** (11.2, -21.6) | Yard way, while it rings | A cut rope and boards that point over the water; something brass shines there | "The old boards point at it and stop." | The second bell's tongue. A mould far wider than the bell in the tower, and a cracked bell in its hoist |
| **The supper loft** (24.7, 3.6) | Hall Street, while it rings | A torn hole seen from the ridge, and in it a floor swept clean | "Somebody is cooking under the long roof." | Supper for eight, one chair empty. Later a chair with the player's own name on its card: "Sit down" |
| **The Water House** (-8.8, 54.9) | Water way, while it rings; the door is at (-8.1, 54.2) | After dark, from the far bend, a lit house in the water and nothing above it. Wick has waved at it | "It is lit after dark, and it is not there." | The door-keeper, six chairs, one of them wet. "Take a lamp": a link of the long riddle (7.8). The House in the Water, an ornament for the aquarium |
| **The room of faces** (22.8, -18.5) | On foot, round the back of Kiln Bank | Gold-green moss where no sun comes. The door shows only when the camera is turned | "Moss does not grow gold for nothing." | "Look inside": rows of blank white faces and three empty hooks. The Blank Face, a mask to wear |
| **The humming well**, stand at (52, -1.7) | On foot, behind the Mannerly House | It hums within 6 m. One bucket is wet, the other sooty | "One bucket is wet. The other is sooty." | "Climb in": the player comes out of a chimney by the quay (38.8, 21.5), sooty for a minute. The title Sooty, and the short way to the dock for good |
| **The still reeds**, stand at (-7.1, 36.6) | On foot, the outer walk | Every clump of reeds breathes but this one | "All the reeds breathe, except these." | A covered punt with a warm lamp and nobody in it. A chest, once: 3,000 coins and 10 of the best bait. A shelf with one small keepsake for every hidden place found |
| **The dark shrine**, stand at (-10.7, 24.7) | On foot, behind the Elder | The one shrine whose lamp is out | "One lamp in Mistmere has gone out." | "Light the lamp" with the lantern's flame. It stays lit for that player and shows four lines cut in the stone (7.8) |

- **The Water House hides its own door.** While a player is inside, its near walls and roof are not drawn.
- A way of earning is new here: `{ by: 'secret', id }` for the mask, the ornament and the two titles, beside those in `Earn` today.

### 4.10 Why ring it again

- Bites come after 0.6 of the wait while it rings, in every water of the Fen: about 10% more catches an hour for somebody who rings whenever they can [ask].
- Three of the 17 fish bite only then (3.4). About five rings bring all three, but their Shiny, giant and coated ones, their mastery and Posset's requests go on.
- It opens the short ways.
- A chair at supper, after One Fish Short. Whoever sits in it hears one line more of the talk at each ring:
  - "Pass the salt. No, the other salt."
  - "Who laid eight places? There are seven of us."
  - "Is it me, or is the floor a little damp?"
  - "Nobody make a speech. Remember the last speech."
  - "He only knows the one tune, but he knows it very well."
  - "I said I would only stay a minute."
  - "Somebody has hushed the other bell. It is so quiet without it."
  - "Leave that chair. Somebody always comes late."
  - "My boots are by the door. I hope they are still by the door."
  - "More soup? There is always more soup. That is the trouble with soup."
  - "We should ask the neighbour more often. It never says much."
  - "Look up there. Somebody is fishing off our roof."
- If time allows: three clumps of reeds by the reed walks hold a round pale light while it rings. Touching one gives 3 Glow Grubs, once a ring for each player.

### 4.11 For the builder

```ts
// ways that come and go: rows of 4.4 and 4.8, and the gate of 5.4
ways: [
  { id: 'fen-paving',      open: [{ bell: true }, { puzzle: 'five-sunk-lamps' }] },
  { id: 'fen-shrine-way',  open: [{ bell: true }, { puzzle: 'five-sunk-lamps' }] },
  { id: 'fen-hall-street', open: [{ bell: true }] },
  { id: 'fen-elder-street', open: [{ bell: true }] },
  { id: 'fen-yard-way',    open: [{ bell: true }, { quest: 'the-second-bell' }] },
  { id: 'fen-water-way',   open: [{ bell: true }] },
  { id: 'fen-gate', wall: [[-8.63, -4.1], [-4.1, -8.63]], open: [{ awake: 'ithmere' }, { quest: 'the-second-bell' }] },
]
```

- `walk.with(open)` gives the walk map for a set of open ways and keeps each it has made. The page and the room call it with the same list for the same player.
- **Walking uses the map with the open ways. Casting, boats and stepping ashore always use the present one.** A bobber that is out is never moved.
- The streets are in `Footing.ts` only while they hold.
- Boats, "Step ashore" and the places where a player is set down never use a street.
- Warm up every look of the past as the place loads (`apps/client/src/fish/StandBy.ts` shows how), or the first ring stalls a phone. The number of lights must not change, because that rebuilds every shader.

## 5. The shrine (task 3.5)

### 5.1 The offering shrine

It stands at (7.1, 0) on the mound, a stone table under a small slate roof with a moon-white lamp and a white bowl, and is used from (5.9, 1.1), reach 1.6: "Make an offering". It opens one panel with four wishes, the next three weathers and the Stir. It takes coins or fish [D].

**One rule for fish: in the bowl a fish is worth twice what the stall would pay.** So a fish is always the better gift, and no second price list is needed.

| Wish | Price to begin with | What it does |
| --- | --- | --- |
| Fog, rain, wind, a storm or a clear sky | 5,000 coins | At once, for a full half day: until the next change at 5:00 or 18:00, and if that is less than 6 minutes away, through the half day after it |
| Dusk or dawn | 5,000 | The clock runs on to 18:00 or 5:00 within 10 s |
| A rare weather, **which one the player chooses** | 40,000 | At the next change that can bring it: a rainbow or an eclipse at 5:00, falling stars or northern lights at 18:00. Its luck stays inside the limit of 2 times |
| The Stir | 1,000 coins do as much as 10 catches | Coins and fish together fill at most a third of it. After a fight it takes no gifts for 24 minutes |

- **For everybody on the server [D].** Each wish then rests for one day of the game, 24 minutes, for the whole server. The same wish cannot be stacked. Chat names the giver.
- **Nobody can cut short what somebody else has paid for.** One hour of the game is one minute, so a wished weather holds for 6 to 19 minutes. While it holds, no other weather, dusk or dawn is taken, and a rare weather comes at the first fitting change after it. The panel shows how many minutes the giver gets before they pay.
- No wish is taken while the bell rings or while Ithmere is awake.
- 5,000 coins are about 13 minutes of what the area earns with its aquarium. The pacing plan sets a tenth of all spending aside for offerings.
- What each weather wakes in the Fen is in 3.4. The panel says it with the hint of one fish that likes it, for instance "He rowed your grandfather across in fog. He kept the oar.", and never with a name.

### 5.2 The Stir, and six eyes

The meter that wakes the boss can be seen in the world and is never only a number.

| Full to | The gate, from every side | The water |
| --- | --- | --- |
| 1 to 5 sixths | One more eye open for each, face by face from the left: first one eye, then both. Moon-white light behind the lids | |
| Over 5 sixths | | White rings run over the deep. Reeds go dark one after another |
| Full | All six open | "All six eyes are open. Ithmere is coming up.", told to the whole server, with **four minutes** to get there. Somebody without a lantern also reads "The mist lets every boat in. Follow the lamps, far out to the west." |

- Every catch in the Fen adds one. Needed: **200 catches, and 120 more for each further player.** The need counts only players who landed a fish in the Fen in the last five minutes, so nobody at the shop or asleep adds to it. What is kept is the share, and each catch adds its part of the need at that moment, so the share already filled never falls when somebody arrives. That is about an hour for twenty and an hour and a half for somebody alone, and about two thirds of that with offerings up to their limit.
- After a lost fight it starts a third full [D]. It belongs to the server's room and is forgotten when the room empties.
- **Why four minutes:** from Lanternquay it is about 2 minutes to the gate by Rowboat, walking included, and from Coral Steps nearly 3 and a half, or 2 and a half by Skiff. Fast travel is not planned yet: the design bible names it, but no task of the build plan holds it.
- **Everybody who is called can get in,** with a lantern or not: the mist opens for the fight (2.2) [ask].

### 5.3 Waking at a shrine

Knocked out, a player lies where they fell for 5 s and wakes at the nearest shrine they have visited [D]. In the Fen there are six spots, 1 m apart and at least 2 m from the bowl:

> (-1.4, 3.4) (-2.1, 4.1) (-2.8, 4.8) (3.5, -1.6) (3.4, -2.8) (-3.4, 2.6)

It is 9 m from there to the gate and 10 more to the ring, about 6 s. **That is the whole punishment.** If fast travel is ever built it can use the same spots.

### 5.4 The gate

The Gate of Three Faces stands on the mound at (-6.4, -6.4), turn 45: four leaning black timbers, 7.6 m wide and 5.5 m high, knotted shut with roots, and three porcelain faces with closed eyes. Through it the pale ring and the black water can be seen from the first day.

- **Open to everybody while Ithmere is awake [D].** The three faces fly off, the roots tear and lie in heaps under 2 m beside the way.
- **Open for good to a player who has finished the main quest [D].** The first "Knock at the gate" plays the roots parting. After that they draw aside when the player comes within 3 m.
- **The room keeps one mark for each player:** it is set when they pass while they may, and cleared half a metre outside. With it the wall lets them through. So the gate always lets people out, also somebody who was inside when it shut or who comes back after a lost connection.
- Others who watch see the roots stay shut, and a slab that lights under the one who walks through.
- The wall in the data is the line in 2.9, 6.4 m long. Everything before it is the mound, which nothing ever strikes.
- The place can go out with this gate shut before any boss exists.

### 5.5 The first hazard: a blue light

The design bible decided on mild hazards that end at a shrine. This is the mildest, and it teaches waking before Ithmere does [ask].

At night a round blue light hangs over the water just past one of three `way-end`: at the Elder's Foot (stand at (3, 25.3), the light at (4.1, 24.1)), on Kiln Bank ((18.5, -14.3), (17.4, -15.4)) or on the outer walk ((-1.9, 48.1), (-3.1, 49.4)). It stays for four minutes, then moves to the next. Standing within 1 m of that place, a player may press "Follow the light". **No blue light lies within 2.5 m of a rope or cord,** so nobody who means to ring is sent to the shrine: the nearest cords are 3.1 m off, and the two buttons never reach over each other. The mist closes over the picture for a second and opens at the shrine: "You followed it. You wake at the shrine, a little damp, with everything you had." It costs nothing but a fish on the line. Dorrit has warned them. It is also the quickest way to the shrine at night, which is a secret worth telling.

## 6. The arena and Ithmere (tasks 3.6 and 3.7)

**All of 6.1 and 6.2 is laid with the place, in task 3.2,** so that nothing has to move when the fight comes. The numbers were worked out from the camera, the length of a cast and the walking speed.

### 6.1 The arena in numbers

| Part | Size and place |
| --- | --- |
| Middle | (-24.04, -24.04), in the sea (-340.04, -260.04): the middle of one square of 40 m that scenery is drawn in |
| Basin | Eight sides, 18 m across, black, 5 m deep |
| Ring | 6 m wide, 1.2 m high, eight pieces `lair-ring`, 30 m across, 477 m². Round it once takes 25 s |
| Causeway | 5 m wide, 20 m long, level with the ring and the mound. Its half beyond the gate belongs to the lair |
| Belt | 8 to 10 m of deep open water, then the frame of roots and trees |
| Eight wells, flush, 1.6 m | (-24, -12) (-15.6, -15.6) (-12, -24) (-15.6, -32.5) (-24, -36) (-32.5, -32.5) (-36, -24) (-32.5, -15.6) |
| Eight lamps on the outer corners | (-17.9, -9.3) (-9.3, -18) (-9.3, -30.1) (-18, -38.8) (-30.1, -38.7) (-38.8, -30.1) (-38.7, -17.9) (-30.1, -9.3). Each lights a circle of 2.2 m whose middle is 13 m from the basin's middle, on the line to the lamp |
| Seven moon mirrors, 1 m high, none on the causeway's side | (-24, -9.6) (-9.6, -24) (-13.9, -34.2) (-24, -38.4) (-34.2, -34.2) (-38.4, -24) (-34.2, -13.9) |

- Twenty players have 24 m² each, and 3 m each of the basin's edge. No spot on the ring is farther than 5.8 m from the water, so every cast can reach it.
- 6 m is the narrowest ring on which none of twenty stand-ins ever had farther to go than out of their own circle. Players pass through each other.
- **Danger from fixed places comes at the middles of the sides, safety is at the corners.** One rule to learn.

### 6.2 What may stand there

- **Nothing rises higher above the ring than 0.62 of its distance from the ring's outer edge,** on all sides: 1.2 m at 2 m away, 5 m at 8 m. The gate, the arches and the dead tree were placed by it.
- On the ring only the wells, lamps and mirrors. No plants, quest things, treasure marks or townsfolk, and no pattern in the stone that could pass for a mark.
- Every piece here is a single model outside the joined scenery, listed in one record of game data with the places above, so that the fight can change it.
- **Boats.** A boat in the belt could set somebody down on the ring, past any gate. The lane rule (2.2) keeps every boat out of the belt, and besides, stepping ashore must never offer the ring or the causeway beyond the gate.
- Fishing in the basin when all is quiet is open to whoever has the gate. It is Green water, with no townsfolk and no errand. It should be the loneliest and best-looking place to fish in the Fen.

### 6.3 A fight, turn by turn

| Turn | Lasts | What happens |
| --- | --- | --- |
| Called | 4 min | The basin turns, the faces leave the gate. Mist and gate let everybody in |
| Entrance | 8 s | Humps pass once round the belt. It rears to 10 m while the camera rests on it for 2 to 3 s. No mark in the first 5 s, and the first is one slow circle |
| **On the line** | about 40 s | It lies low, crest 4 m or less. Any cast that lands in the basin takes hold at once. Everybody reels with the bar they know. There is no fish to land: a **grip** fills while the marker is inside the bar and falls while it is outside, and every step inside pulls the one strength they all share |
| **Loose** | about 20 s | It breaks free and strikes at the ring in waves about 2.5 s apart. The first mark comes after 2.5 s. It ends with a lunge over the ring, after which it lies dazed and can be hooked again |
| Mask gone | 5 s | The mask shatters, the next turns to the front |
| Bare face | shorter | Both turns again, with all three magics |

**Three flames are a player's life in a fight:** the lantern's, shown by their name and over their head. A mark that lands on them, or a line that snaps, puts one out. A broken mask lights one again. With none left they lie for 5 s and wake at the shrine with three.

### 6.4 The marks

| Mark | Size | Warning | To get out |
| --- | --- | --- | --- |
| Circle | 2 m in radius | 1.8 s, 1.6 from the bare face | 2.25 m |
| Lane, across the ring | 3 m wide | 1.5 s | 1.75 m |
| Lunge, across the ring | 5 m wide | 2 s | 2.75 m |
| Band, the inner or outer half of the ring on one to three sides | 3 m deep | 2 s | 3.25 m |
| A whole side | 12.4 × 6 m | 3 s | 5.9 m |
| **Get into** a lit circle, every second corner | 2.2 m | 4 s | 9.3 m at most |

- **What can be left = 3.2 m × (warning - 0.8 s).** The 0.8 s are for seeing, choosing, the thumb and a slow connection. Never less than 1.2 s. The first time a fight shows a mark it takes half as long again.
- **How many at once:** two, and one more for every four players: seven for twenty. At most two circles to a side, their edges 0.8 m apart, so there is always a gap. With four players or fewer only the side it faces and the two beside it are struck, so one player never has to run round the ring.
- **Who is hit:** the room judges at the landing and a quarter of a second later, and counts only somebody inside both times. Somebody who leaves in time on a slow connection is safe.
- Lanes and lunges are fixed to the basin's middle, never to the model's mouth, so the picture and the rule cannot part.
- **Drawn by shape first:** each kind has a pattern of its own (a spiral, long dashes, fingers, a calm ring for safety), an edge of two pixels and a fill that grows in steps and reaches the edge as it lands. Coral for danger, moon white for safety. Drawn after light, mist and darkness, on every quality level, with no spray over it.

### 6.5 Three masks and a bare face

| Mask | On the reel bar | On foot | Fish behaviour, tempo |
| --- | --- | --- | --- |
| **Tide** | A stretch of the track turns like a whirlpool for a few seconds. A bar over it shrinks step by step to 60% and grows again outside | Black water wells up through two to four wells and turns: circles, with circles at players' feet between. One may stay for 4 to 6 s and leaves 0.75 m dry on each side. No pull | drifter, circler; 0.6 |
| **Moon** | A stretch lights up for about a second, then burns: a bar over it loses a third of the grip | A mirror glows, then a lane burns from the middle of the basin to it: fans of two to four, all eight sides then all eight corners, or a march round the ring every 1.3 s. A sweep turns 10 degrees a second at most. Never along a side or down the causeway | darter, diver; 0.6 |
| **Hollow** | The track goes dark but for the light round the bar. Hands close in from both ends; touched, they hold the bar for half a second | The light sinks to half, never to black. Hands reach over the inner or the outer edge: bands. The great strike lights four corner lamps, and all else is grabbed | feinter, thrasher; 0.65 |
| **Bare face** | Two of the three, never all at once | Two kinds at a time, each with the warning it had | drifter, darter, circler, sulker; 0.7 |

- **It rises only in the middle of the basin:** crest 7 m, mask 3.2 × 4 m with its middle 5 m up, neck 2.6 m, head within 2 m of the middle but for a lunge. Coils up to 3 m high may show in the belt if they keep 3 m from the ring, so that it seems to lie round the whole lair.
- **It wears all three masks round its head,** a third of a turn apart, so that everybody can count them from any side. The one in use glows.
- The tail falls along the causeway, with 3 s of warning, if somebody stands there for more than 3 s of a loose turn. Otherwise all would wait it out there.
- By then the player has met a whirlpool, a wandering light and pale hands in the village, all of them harmless (2.21).

### 6.6 Camera, light and sound

- While it is awake and the player is on the ring, the camera follows a point half way between them and the middle of the basin (0.6 of the way on short phones), eased over a second. The whole 7 m then fits on a desktop and on a full-screen phone; with the browser's bars showing, only the tips of the horns are lost.
- It turns so that the serpent is up the screen when the fight starts and as each reel turn begins, never during strikes, because the stick's directions would change under the thumb.
- In the reel turn the picture is raised by 7% on a phone, or somebody at the outer edge stands behind the bar.
- Mist at 0.1, fog held off, marks and players always at full light. Nothing flashes more than three times a second. The setting for less flashing covers it all [D].
- Each strike has its own sound and its own pose as well.
- Other players who stand over a mark near you thin out by dots, and names are hidden while it strikes.

### 6.7 Numbers to begin with

| | |
| --- | --- |
| A mask | 61 s of one player's pulling, the bare face 70. For somebody alone 49 and 56 |
| Needed for two or more, `n` players | 1 + 0.65 × (n - 1) times as much, worked out anew whenever somebody comes or goes |
| Grip | Starts at 0.6, fills in 7 s, drains in 4.5 s |
| All in all | Nine minutes, then it sinks |

**The target: a slow player alone can win, in 8 to 9 minutes.** Alone it takes well over an hour to call the boss, this fight is meant to teach fighting bosses, and the slowest players are often on phones. With the first numbers (61 s alone too, the grip draining in 3.5 s) a slow stand-in never won. A slower grip by itself did not mend it. Both changes above together did:

| Stand-ins | Wins | Minutes | Hits each |
| --- | --- | --- | --- |
| One sharp | 100% | 5.7 | 1 |
| One steady | 100% | 6.1 | 2 |
| **One slow** | 97% | 8.1 | 10 |
| Two slow | 92% | 8.2 | 10 |
| Five steady | 100% | 5.6 | 2 to 3 |
| Five slow | 100% | 7.2 | 9 |
| Twenty mixed | 100% | 5.4 | 4 |

The shrine's panel says what to expect while the Stir fills: "One can do it. Five do it sooner." **A real slow player on a phone must win alone before task 3.7 is done.**

**Tempo is by far the most touchy number.** With 0.2 more a slow player loses every time, and with 0.4 more a steady one alone wins 8 fights in 100. Real people tire and look away, so it must be tried by hand.

**The design bible disagrees with itself here.** It says that a boss fight on the bar lasts 60 to 120 s, and also that a fight goes by turns. By turns it took 5 to 9 minutes [ask].

### 6.8 How it ends

- **Won.** Each player who helped gets their own [D]: mask shards every time, enough for the serpent rod after about six wins at most, which Linnet joins with gold (proposed); its page in the book; a coat only it gives; an outfit piece for each mask; a statue for the aquarium; a gold trophy for a win nearly unhurt. Coins, shards and level are saved in one write.
- **Out of time.** It sinks, everybody who helped gets a small reward, and the Stir starts a third full [D].
- Who helped: anybody over a small mark of seconds pulling or time on the ring.
- A full bag does not matter, and usual fishing is held in the basin meanwhile. Somebody who drops out for 20 s comes back into the fight.
- Then the roots knit, the faces hang on the gate again, and the bell can be rung.

## 7. Quests and puzzles (task 3.8)

### 7.1 The story, for the writer only

It is never told in one place, and no quest asks a player to understand it.

Two bells hung here. One called people. The other told the water when to lie down. For a wedding somebody took the second bell's tongue out, so that it would not ring over the music. The water came up to see why it was so quiet. It came to the wedding as a guest with a wet hem, and it had been asked: there was a card for it, and a chair. Nobody noticed that it had sat down on the garden wall instead, because nobody had told it where to sit. One house gave it a chair in passing and was spared. The mask makers had made it three white faces, so that nobody need stare, and it wears them still.

Who the guest is, nobody says. Nobody in the past is sad, dead or lost: they walk up the hill for the evening and leave the door open. The door-bells are a good-night and not a rite, nobody's spirit is set free, and no ghost leads the player by the hand.

### 7.2 Six quests

| Quest | Kind | From | Asks for | Task | Prize |
| --- | --- | --- | --- | --- | --- |
| A Light That Answers (3.9) | Chain | Morwen Hale, Lanternquay | A landing on Coral Steps | 3.3 | The spirit lantern, 2,500 coins, 1,800 XP |
| **The Second Bell** (7.3) | Main | Emlyn Toll | The lantern tale | 3.8 | The gate and the yard way for good, 9,000 coins, 6,000 XP |
| Good Night, Mistmere (7.4) | Chain | Wick | The lantern tale | 3.8 | Three more ropes to ring, the Night Light, 3,500 coins, 2,200 XP |
| One Fish Short (7.5) | Errand | Aunt Posset | The lantern tale | 3.8 | A chair at supper, 2,500 coins, 1,500 XP |
| What Grandmother Hid (7.5) | Errand | Jory Withy | The lantern tale | 3.8 | The Reed Whistle, 2,200 coins, 1,400 XP |
| A New Doormat (7.5) | Errand | Dorrit Slake | The lantern tale | 3.8 | The sole at her stall, 1,500 coins, 900 XP |

21,200 coins and 13,800 XP in all: nearly three hours of fishing with the Reefheart, or a little over one with the aquarium's income. No quest asks for a level [D]. None needs another but the lantern tale, and none needs luck without an end.

In the tables, **bold** says what a step is or does in the game. "Said when it is done" are the lines of the person at the step, or for a find the card that is read out. "Meanwhile" is what the giver says to somebody who comes back early.

### 7.3 The Second Bell, the main quest [D]

It is shared by Emlyn, the seven at supper, Linnet, the bell-wright and the three white faces. It mixes all five kinds of step and ends at the lair.

**Asks:** "A boat with a light on the bow. We were told there would be one. That was some time ago." / "There is one bell in this tower and two in the water. I ring mine to hear the other answer. It never has." / "Ring her, and follow the folk in the white faces. Tell me where they stop. My knees cannot keep up."

| # | Kind | Goal | Where and what | Said when it is done | Meanwhile Emlyn says |
| --- | --- | --- | --- | --- | --- |
| 1 | Visit, bell | Ring the bell and follow the white faces | (-5.2, -5.2), sea (-321.2, -241.2), reach 3, while the bell rings and from second 55 |  | "White faces, small lanterns, walking in step. They come out of the long roof. Do not hurry them." |
| 2 | Find, bell | Find whose chair stands empty at supper | The empty chair in the supper loft (25, 4.5), sea (-291, -231.5), y 0.55, reach 1.2, while it rings. The card is read out. Label "Read the card" | "For our neighbour under the Green. Three faces, with our love, so that nobody need stare." | "They bow to that gate? Then somebody was expected. There is a supper under the long roof, while she rings." |
| 3 | Catch | Land a Rare fish that wears a white face | Area `mistmere-fen`, Rare or rarer, 1 fish. From Rare up every fish here wears one |  | "Three faces. Linnet must see how the blue was laid. The Rare fish here wear one, and anything rarer." |
| 4 | Talk | Show the white face to Linnet Kilner | At the kiln | "Hold it still. There. That is our blue. My family painted three of those, each larger than a door." / "The pattern was never a flower. It is five lamps, each looking at the next, and the last looks over the water." / "They stand out there yet, all looking the wrong way. The old village still knows which way is right." | "Linnet is at the kiln. Go by the old wall, or over the roof, and knock the mud off first." |
| 5 | Solve | Turn the five sunk lamps as they once stood | `five-sunk-lamps`. When it is done the paving round the tower and Shrine Way stay for this player |  | "Ring the bell and see where each one shone. Then turn it, and go on to the next." |
| 6 | Find, bell | Find what lies in the bell-wright's yard | The bell-wright's yard (10.6, -21.1), sea (-305.4, -257.1), y 0.55, reach 1.6, while it rings. Label "Take the bell's tongue" |  | "The yard is over the water from the kiln, where the old boards stop short. You know what to do about that." |
| 7 | Talk | Take the bell's tongue to Emlyn Toll | On the quay, by the tower | "That is her tongue. Somebody took it out for a wedding, so that she would not ring over the music." / "And the water came up to see why it was so quiet. I think it only wanted somebody to tell it when." / "Keep it. Knock at the gate with it. It will know the sound, and it will stay open for you after this." |  |

**Prize:** 9,000 coins, 6,000 XP, and the gate, for good.

- Step 1 can be done in a player's first ring. They need only follow.
- The card in step 2 is the heart of the tale. It is the first thing that says that the water was a guest.
- Afterwards, in that player's rings, the wall is empty and the guest dances: "They kept my place." And two seconds after every stroke a second, lower note comes from the water: "Far down, the other bell answers." That is what Emlyn wanted to hear.
- The first "Knock at the gate" plays the roots parting, three faces turning to look, and nothing else. The lair lies still behind it.

### 7.4 Good Night, Mistmere

**Asks:** "The old houses said good night to each other. One, and then one, and then one. I counted five." / "Their door-bells still stick out of the water. If somebody pulled them in the right order, they would know." / "Know what? That we are still here! I would do it, but I am not allowed on the chimneys."

| # | Kind | Goal | Where and what | Said when it is done | Meanwhile Wick says |
| --- | --- | --- | --- | --- | --- |
| 1 | Solve | Pull the door-bells in the old order | `lights-out` |  | "Ring the big bell and watch the windows go out. That is the order. I wrote it down, and then it rained." |
| 2 | Visit | Stand on Crook Bridge after dark, from 21:00 | The roofed crossing (19.7, 28.7), sea (-296.3, -207.3), reach 2, at night. See "the answer" below |  | "Now stand under the little roof on Crook Bridge when it is dark. I want to know if they say it back." |
| 3 | Talk | Tell Wick what the houses did | On the quay | "They said it BACK? All five? I knew it. I told everyone. I told the heron." / "I have tied the old cord again in three places. Pull it there, and she rings just the same." / "And you can have my second-best hat. It has a light in it, so people can see you saying good night." |  |

**Prize:** 3,500 coins, 2,200 XP, and the Night Light, a hat.

**The answer.** When the player stands under the crossing's roof at night, the five houses in the water light and go dark one after another in the old order, three seconds apart. From each a thin ring of light runs over the water and ends at the player's feet, with that door-bell's own note and a line: "The house with the eel baskets says good night." and so on for the blue tiles, the boat, the oar and the flower pot. Then all five light once together.

- On a phone only three of the five houses fit the picture there. The rings come in from the edge and say where the others are, so nothing has to be compared.
- It needs a new kind of `sight`, `answer`. From then on the houses say it to that player every night at 21:00, wherever in the Fen they stand, without the lines.

### 7.5 Three errands, and somebody who always asks

**One Fish Short**

**Asks:** "There is a supper under that long roof, and it has been one fish short for as long as I can remember." / "You only see it while the bell rings. The cook wants a Lingerling, and they only bite then too."

| # | Kind | Goal | Where and what | Said when it is done | Meanwhile Posset says |
| --- | --- | --- | --- | --- | --- |
| 1 | Bring | Take a Lingerling to the cook at supper | `lingerling`, 1, a plain one. The cook stands in the supper loft at (23.9, 3.5), sea (-292.1, -232.5), reach 1.4, while the bell rings | "At last. We have been one fish short all evening. It has been rather a long evening." / "Go out by the street, not by the window. And tell Posset that she salts too much." | "A plain one will do. They bite in the lanes, and only while the bell rings. She is under the long roof then." |
| 2 | Talk | Tell Aunt Posset what the cook said | At the far bank | "Too much SALT? Well. She would know. She taught my grandmother's grandmother." / "She has written you a card, all the same. There is a chair for you in that loft from now on." |  |

**Prize:** 2,500 coins, 1,500 XP, and a chair in the loft, with the player's name on its card.

There is no step for landing the fish, as in A New Doormat. Only a plain fish can be handed over (`toHandOver` in `packages/shared/src/quests.ts` keeps back Shiny, Blessed, coated and favourite ones), so somebody who had landed a special one, or sold theirs, would have stood at the second step with nothing to say why.

**What Grandmother Hid**

**Asks:** "My great-grandmother hid a box the night the water came, and told nobody where. We are a stubborn family." / "But you can still see her do it, while the bell rings. She thinks that nobody is looking."

| # | Kind | Goal | Where and what | Said when it is done | Meanwhile Jory says |
| --- | --- | --- | --- | --- | --- |
| 1 | Find | Find the box great-grandmother hid | (-4.4, 31), sea (-320.4, -205), y 0.6, reach 1.6. Nothing marks it in the present but a hand's breadth of turned earth. Label "Dig here" |  | "Follow her while the bell rings, and dig afterwards. She hates to be interrupted." |
| 2 | Talk | Take the box to Jory Withy | At Withy Hall | "A whistle cut from a reed, and a note. 'For whoever is nosy enough.' That is her. That is exactly her." / "You dug, so you are the nosy one. The whistle is yours. I will keep the note." |  |

**Prize:** 2,200 coins, 1,400 XP, and the Reed Whistle, a bobber.

**A New Doormat**

**Asks:** "I want a new doormat. A Doormat Sole, if you see one. They lie in the drowned lanes and feel put upon."

| # | Kind | Goal | Where and what | Said when it is done | Meanwhile Dorrit says |
| --- | --- | --- | --- | --- | --- |
| 1 | Bring | Bring Dorrit a Doormat Sole | `doormat-sole`, 1. It bites in the lanes | "Look at it. It has taken to the work already. No, do not step on it, it is working." |  |

**Prize:** 1,500 coins, 900 XP, and the sole lies at her stall from then on.

From then on the sole lies on the pale patch at (34.9, 20.2) for that player (`doormat[1]`), and Dorrit has something new to say.

**Aunt Posset asks for fish again and again,** as Petra, Tamsin and Marisol do, with the same pay and the same rungs:

```ts
{ person: 'posset', area: 'mistmere-fen',
  ask: ['There are five for supper, and nothing will do but {fish}. I pay three times what the stall does.'],
  thanks: ['That will do nicely. Go and sit by the kettle. Somebody will want something else by and by.'] }
```

From the sixth fish on she may also ask for one that bites only while the bell rings. Then she adds: "They only bite while the bell rings. I did not say that it would be easy."

### 7.6 Two puzzles, with their pieces

**The Five Sunk Lamps** (`five-sunk-lamps`, a `turn` puzzle, "Turn the sunk lamp", reach 1.9). Five stone lamps have sunk and twisted. A touch turns one by an eighth. While the bell rings each throws a pale stripe along the way it faced of old, to the next one, and the last looks at the bell-wright's yard. So one walk past all five during one ring, 93 m or 29 s, shows the whole answer. They can be turned at any time.

| Lamp | Place, y 0.2 | In the sea | Reached from | Stands at first | Answer | Its stripe |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | (24.5, 20.3) | (-291.5, -215.7) | On the quay | 4 | 7 | 21 m, to lamp 2 |
| 2 | (9.8, 35.1) | (-306.2, -200.9) | The reed bank | 4 | 6 | 11 m, to lamp 3 |
| 3 | (-0.8, 35.1) | (-316.8, -200.9) | The reed walk | 1 | 4 | 24 m, to lamp 4 |
| 4 | (-1, 10.6) | (-317, -225.4) | The root bridge or the mound | 1 | 3 | 17 m, past the mound to lamp 5 |
| 5 | (11.2, -1.6) | (-304.8, -237.6) | The flood wall | 2 | 4 | 20 m, to the yard |

- Eighths count as in `quests.ts`: 0 looks at +z, 2 at +x. Each stripe lies within a third of a degree of its eighth.
- The stripe is drawn on ground, boards and water alike, because three of the five run mostly over land.
- **One right lamp must not light by itself,** or trying beats looking. It needs the mark `together` (7.7): all five light when all five are right.
- A lamp's one glass side has a stone beak over it, so its direction can be read with the lamp out and on any quality level.

**Lights Out** (`lights-out`, an `order` puzzle, "Pull the door-bell", reach 1.9). Five thin posts with a small bell stand in the water beside the ways. The windows of the past go dark in this order.

| List place | House | Mark on roof and post | Post, y 0.2 | In the sea | Goes dark | To be pulled |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | reed-cutters' | a rowing boat | (15.5, 28.8) | (-300.5, -207.2) | second 45 | third |
| 1 | grandmother's | a flower pot | (-0.5, 19.2) | (-316.5, -216.8) | second 75 | fifth |
| 2 | potters' | a blue tile | (12.7, -3.7) | (-303.3, -239.7) | second 30 | second |
| 3 | eelers' | two eel baskets | (38.4, -2.5) | (-277.6, -238.5) | second 15 | first |
| 4 | ferrymen's | an oar | (21.2, 43) | (-294.8, -193) | second 60 | fourth |

- Answer in the secret half: `[3, 2, 0, 4, 1]`. The walk is 143 m, 45 s, with no clock on it. A wrong pull only starts it again.
- Each post carries the same mark as its roof, so nobody has to know whose house it was.
- Both puzzles are each player's own, as the owls and the bowls are.

### 7.7 What quest data needs that it has not

| Field | On | What for |
| --- | --- | --- |
| `past?: true`, `from?: second` | visit, find, talk, bring | The step counts only while the bell rings, or from that second of it |
| `says?` | a step | One line read out when it is done, such as the card |
| `together?: true` | a `turn` puzzle | No piece lights before all are right |
| `kind: 'answer'` | a visit's `sight` | 7.4 |
| `title?` | a prize | Today titles come only from mastery |
| `askBell?` | a requester | Posset's warning line |
| `after?: { quest, line }` | a townsperson | The new line that comes first (2.15) |
| `until?: { quest, line }` | a townsperson | A line said until that quest can be taken: Morwen's, for somebody who has not seen Coral Steps (3.9) |
| `{ by: 'secret', id }` | `Earn` | Prizes of the hidden places |

- The cook is a person of the past for `bring`. Such people stand in a list of their own, `PAST_FOLK`, never in `TOWNSFOLK.people`.
- Checks to add: a spot that counts only while the bell rings can be reached from the bell with the streets open and not without them; and from it there is a way back or a button.

### 7.8 The long riddle

**The Fen's link, in full.** The dark shrine behind the Elder has the only lamp that is out. "Light the lamp" lights it from the spirit lantern, for good, and shows four lines cut in the stone:

> I stand where I have never stood,
> with every window lit.
> Come in while I am standing up
> and borrow the lamp in it.

It means the Water House. It can only be entered while the bell rings, and the door-keeper offers the lamp himself: "Take a lamp in with you. We have plenty, and it is only a step down." That last half of a sentence is the clue to the end of the chain.

**A sketch of the rest, for task 3.8 to work out** (proposal). It begins and ends at a small thing that every player walked past on the first day.

| # | Where | Turns on | What is done |
| --- | --- | --- | --- |
| 1 | The pond on Lanternquay, where small lights go round by night | Night, with the spirit lantern | One light leaves the others and settles on the footbridge. It has a line for whoever stands there |
| 2 | The lighthouse on the cliff | Fog | Morwen says one thing that she says only in fog |
| 3 | Gullwing Bar | Dawn | Something half buried in bare sand, there only for that hour |
| 4 | Brokenback Reef | The wreck | A name that can be read from one side only |
| 5 | Pedlar's Stack | A purchase | Tamsin has had something under the counter for years, for one coin |
| 6 | Tidelight Knoll | A storm | The flame that never goes out leans the wrong way |
| 7 | Coral Steps, the five bowls | A tune | The jug's song from its end to its beginning |
| 8 | Coral Steps, the highest pool | A falling star or the northern lights | What lies in the water and not in the sky |
| 9 | **Mistmere Fen, the Water House** | The bell | A lamp to borrow |
| 10 | The pond on Lanternquay again | Night, with the lamp from the Water House | "It is only a step down" |

- **The secret pool** then lies under the player's own first island: a round room of still water with a ring of small lamps. Two ideas were left over from the Fen's page and fit it: the Roofslater, a water slater that lies on a roof among the slates ("Count the slates. Then look away, and count again."), and the Longvigil, a procession of forty small lamps that is one fish.
- The design bible gives the chain a rod that nothing else gives, the pool, a title and an outfit piece.
- **Every step that waits for weather has a sure way (5.1).** Fog for link 2 and a storm for link 6 can be wished for at 5,000 coins each. Link 8 can be wished for at 40,000, or waited for. It is sure only because the giver chooses which rare weather comes; if the shrine chose, it would still be luck.

## 8. The course: what a player does here

### 8.1 The first hour

| Minute | Where | What happens | What it teaches |
| --- | --- | --- | --- |
| 0:00 | The mouth of the mist | The lamp punt, then lamps that wake two by two | The lantern leads |
| 0:20 | Between the two chimneys | The mist opens on a street under water and the tower at its end. The camera glides there once, one toll, the place's name | The bell is the point |
| 0:40 | The pier | Ashore. The first cast can be made from where one lands | You may fish before you understand |
| 3 | The quay | Wick ends the tale, Dorrit buys the catch, Emlyn asks a favour, all within 9 m | The trip pays, and where to go |
| 4 | The ringing stage | **The first ring, by their own hand.** Three white faces come out of the Long Roof, cross in front of the player and go up to the gate | What has a pale edge holds you |
| 5:30 | The mound | Three shut faces, a pale ring behind them, the shrine. The last toll leaves the player on firm ground with two ways back | Never stuck |
| 6 to 10 | The whole ring of boards, 134 m | The Elder, Withy Hall and its rods, the crossing with its second rope, the kiln, the Long Roof, a table laid for six | The map, and where everybody is |
| 10 to 25 | Any of nine places | Fishing, selling, the drifting light, the first fish with a white face | Three waters, three moods |
| 25 to 40 | Two or three rings | The card on the empty chair. A Lingerling, about four casts in ten with a good rod | The past has fish of its own |
| 40 to 60 | Anywhere | Posset begins to ask. The sunk lamps are noticed. Perhaps all six eyes open and the whole server is called | Others are here |

### 8.2 Twenty-eight hours

Levels from the XP curve, spread evenly. The two clocks count the same stay: 28 hours for somebody who only fishes, about 20 for somebody whose aquarium earns as well. **When something can be bought is told by the second clock.** By fishing alone the Moonrake would come after about 32 hours.

| Hours of fishing alone | Hours with the aquarium's income | Level | What is new to do | What opens |
| --- | --- | --- | --- | --- |
| 1 | 1 | 36 | As above | The bell, supper, the ring of ways |
| 2 | 1 to 2 | 37 | A New Doormat, Posset's requests, the sunk lamps | The paving and Shrine Way, for good |
| 3 to 4 | 2 to 3 | 38 to 39 | The bell-wright's yard and the tongue; the first Ithmere | The gate and the yard way, for good |
| 5 to 6 | 4 | 41 to 42 | The Ferrypole, about hour 4. A second charm. One Fish Short. The door-bells and the answer | Three more ropes, a chair at supper |
| 7 to 8 | 5 to 6 | 43 to 44 | What Grandmother Hid. The Water House and its verse. The still reeds | The long riddle |
| 9 to 14 | 6 to 10 | 45 to 49 | The other two fish of the past. Nine of the 17 species | The Moonrake may be bought |
| 15 to 20 | 11 to 14 | 50 to 54 | The Moonrake, about hour 13. Wishes at the shrine for the fish of fog, rain, wind and storm. A guild at 50 | Bogwrapped on 16 fish in 100 |
| 21 to 28 | 15 to 20 | 55 to 60 | The Oarfather in fog, the Bourdon on a windy or stormy night, the page with its charm, bobber and ornament, the last hidden place, Ithmere again for the shards of its rod | The rest of the sea |

### 8.3 What brings somebody back

| Every | What |
| --- | --- |
| 3.5 min | The bell: 90 s of the past, 120 s of rest |
| about 8 min | The drifting light settles in another water (3.2) |
| 10 min | Posset's next fish |
| 12 min or so | The weather turns, and the shrine can wish for it |
| 24 min | Dusk, held from 17:30 to 21:00, the best light |
| about an hour | Ithmere |

**An ordinary ten minutes in the middle of the stay:** ashore and sell; ring, or wait out the rest on the stage with whoever is there; two to four casts for the past's fish; follow the drifting light; Posset's fish; ring again by the cord at the far bend; an offering; sell. Nothing everyday needs a ring.

**Where people meet:** the ringing stage when its four small lamps are nearly lit; the mound when the eyes open; Dorrit's counter, which everybody passes on the way in and out.

## 9. The work in the engine

Line counts are guesses for code alone, beside models and data. Without the fight, about 2,200.

| What | Where | Lines | Task |
| --- | --- | --- | --- |
| Close the hole that lets somebody who stands nowhere walk anywhere; last firm ground | `walk.ts` 322, `movement.ts` 100 | 40 | 3.2, first of all |
| The builder of a big island takes its area as data; walls along turned outlines | `maps/islets.ts`, `maps/coralSteps.ts` | 150 | 3.2 |
| A look for each place, blended by distance | `Sky.apply()` | 200 | 3.2 |
| Depth limits as numbers a place can set, and circles of black water | `Water.ts` 294 to 296 | 50 | 3.2 |
| The mist ring, and lying mist | new | 100 | 3.2 |
| The rule of the mist and the lane, in page and room; the helm taken | `sail.ts` 278, `Fleet.ts` 133 | 120 | 3.2, the lantern with 3.3 |
| Houses in the water | new, as `boats/Wake.ts` | 120 | 3.2 |
| The lamp map | new | 150 | 3.2 |
| Reed tips that glow, a lit plank under others, the camera's glide | `scene/Tufts.ts` and others | 140 | 3.2, 3.4 |
| Cords | as the fishing line | 60 | 3.2 |
| Empty boats put away after two minutes | `Fleet.ts` | 30 | 3.2 |
| The sea chart at 4.4 m a pixel, and a patch with no name | `seaChart.ts` 13 | 20 | 3.2 |
| Ways that come and go, `walk.with(open)` | `walk.ts`, `movement.ts`, `Footing.ts` | 70 | 3.4 |
| The past's folk and houses: three tones, two draws, walks by the second | new | 250 | 3.4 |
| The bell in the room, the fields of 7.7, puzzles that light together | `IslandRoom.ts`, `quests.ts` | 250 | 3.4, 3.8 |
| Hidden places and titles as a way to earn | `types.ts`, `validate.ts` | 60 | 3.4 |
| Offerings, their rests and a weather that holds; the Stir, who counts for it, and its eyes; waking at the shrine | the room, a panel | 280 | 3.5 |
| The mist open to all while the boss is awake | the rule of the lane | 10 | 3.6 |
| A line of text for every bobber | `types.ts`, `validate.ts`, `bobbers.ts`, the shop and the bag | 30 | 3.3 |
| The gate's mark for each player | the room | 20 | 3.5 |

**Files a new big island touches, in order**

1. The design bible, the build plan and this file.
2. `packages/content/src/maps/mistmereFen.json` and `mistmereFen.ts`; `islets.ts`; `SEA_MAP` in `lanternquay.ts`; the place in `sea.ts`, in the same order as in `ISLETS`. Its id is saved for ever, and the same commit needs a dock and the chart's new scale.
3. `boats.ts` (dock), `shops.ts`, `townsfolk.ts`, `notices.ts`, `quests.ts`, `secret/puzzles.ts`.
4. Models (2.17), then `footprints.mjs`, then `BLOCKING` (2.18).
5. The page: `surface.ts`, `seaChart.ts`, `places.ts`, `Footing.ts`, `Tufts.ts`.
6. `areas.ts` (its three waters; the row exists and is empty), `fish/mistmereFen.ts`, `secret/mistmereFen.ts`, `variants.ts`, `secret/rules.ts`; then `pnpm pacing` and `pnpm reel`.
7. Rods, bobbers, charms, `aquarium.ts`, `looks.ts` and their icons; then `pnpm economy`.
8. The tests with fixed lists (3.10).

**Limits that bite**

- A ground model's lowest point must lie between -0.2 and 0.01 m, a model marked `water` must cross 0, and one marked `wall` may be 2.8 m wide at most.
- The tests walk a grid of half a metre and miss ways narrower than 1.2 m. All here are 2.2.
- Townsfolk must stand within 80 m of the landing along both axes. All do.
- The page refuses a cast that would pass under something overhead: the crossing's roof, the Elder's crown, the umbrella.
- Pools are always looked up under `coral-steps` today. The Fen has none, but its builder must not inherit the name.

## 10. What could go wrong

| Risk | Answer |
| --- | --- |
| **Phone:** 14.6 m of width shows a third of the village | One sight to a view. Tower, both bells, the potters' house and the shrine fit one upright picture from the rope. No puzzle compares two far things |
| **Phone:** the first ring stalls as people start to run | Every look of the past is drawn once, hidden, as the place loads |
| **Phone, low quality:** no reflections, glow or shadows, and nothing seen under water | Houses in the water, stripes, marks and the second bell are geometry. No clue rests on glow, reflection, shadow, sound or colour alone. Three reeds in ten |
| **Phone:** too much at once | Aim for 210 draws at most. By the planned sizes the busiest upright view holds about 27,500 triangles before the shadow pass and a desktop's 47,500. A judge counted three times as many for the winning plan by another method, so **measure after the first fourteen models** |
| **Phone:** the lane is steered with a thumb | 9 m wide at its narrowest, hedged with mats, and leaving it only stops the boat |
| **Tall things hide people** | Eaves at 3 m, open corners in the tower, low reeds by the ways, the frame's great trees 8 m or more from any way, and a crown with gaps on the Elder. Every place that matters is seen from at least five of the eight sides. Only the moss vault and the dark shrine are hidden from the first, on purpose |
| **20 players:** three berths | Empty boats are put away after two minutes, and the lamp brings them back. Needed before twenty can meet the boss |
| **20 players:** somebody always rings | At most half of the time, and it only adds. The grey lasts 10 s and then lifts to 15% (4.2). Lengthen the rest if it wears thin |
| **20 players:** one person's wish spoils another's | A wished weather holds, and nothing may cut it short (5.1) |
| **20 players:** the Stir runs up with idle people, or one rich player calls the boss again and again | Only who fished in the last five minutes counts, gifts fill a third at most, and 24 minutes of rest after a fight (5.1, 5.2) |
| **20 players:** a crowd at the rope | A stage of 6 × 4.4 m, a second rope, and players pass through each other |
| **20 players:** the drifting light draws them all to one spot | It moves on after five minutes, and any spot within 2.5 m of it counts |
| **Cheating or lag on the streets** | The room checks the named ways, sweeps at the end, refuses steps from somebody whose fish holds the plank up, and tells everybody their place when they come back |
| **Somebody sees it as a chore** | Nothing everyday needs the bell. The dock, the buyer, the rods and three waters are there without it |
| **One developer:** everything twice | Only eight houses, six short ways and about thirty folk are doubled. One script with two cuts makes house and broken roof |
| **One developer:** 95 models in 165 shapes | Twice as many models as Coral Steps, which has 47 in 98 shapes, though hardly heavier. The first fourteen decide the look, and the owner sees them before the rest are begun. Section 13 says what to drop |
| **Taste:** too sad, or too close to something else | No dates, graves or grief, and one light line to each ghost. The names, faces, story and fight are our own. The names were looked up (section 12), but the townsfolk and the quests not yet |
| **The page's income** | The Green pays above the usual ceilings on purpose, and bites come sooner while it rings. Run `pnpm pacing` with the bell rung as often as it can be |

## 11. The judges' faults, and what was done

| Fault found in the winning plan, or grafted from the others | Repair |
| --- | --- |
| On a phone, whoever pulls the rope saw no house | The potters' house now stands at (16.4, 2.3), straight up the screen from the rope |
| The good-night of the windows cannot be read on a phone | Rings of light run to the player's feet, each with a note and a line (7.4) |
| Houses stood square like a car park | Turned 16 to 28 degrees, each differently |
| The umbrella outshone the tower | Smaller and dim |
| The quay was a mustard-coloured lawn | Paving, peat and moss |
| The mist looked like oil | Large soft ribbons, none on the Green |
| The reed-cutters' house stood in front of Elder Street | Moved and turned |
| The lane could not be seen, and two berths were too few | Posts, mats and paired lamps; three berths; empty boats put away |
| Three blue shards to find were dull | One card on an empty chair |
| Houses in the water before the bell go beyond what the owner decided | Kept, asked for in section 14, with a way to do without |
| The tower was out of sight on arrival | The pier points at it, and the street under water leads to it |
| Crowding at the rope, ways too narrow | A stage of 6 × 4.4 m, a second rope, every way 2.2 m or more |
| The bell changed no everyday walk | The shrine, the gate and the dark shrine come much nearer, and three ways last (4.8) |
| Little reason to ring later on | 4.10 |
| The puzzle of the door-bells named houses that nothing named | Marks on roofs, posts and in the lines. Only one house has tiles |
| No plan for 28 hours | Section 8 |
| The gate would trap people inside | A mark for each player that always lets out (5.4) |
| Banks sloped so that the shallows became white foam | 0.45 m under at 1.2 m out, then steep (2.6) |
| Houses in the water would be stood on, and mirrored twice | Out of `groundAt` and of the mirrored world, with a material of their own (4.3) |
| Two bells in the water only on high, where the game mirrors the first | Both are drawn by the same code on every level (4.3) |
| The pictures light every bank, but the game lights eight lamps, four or none | A lamp map (2.20) |
| Water limits are fixed numbers in the shader | Numbers a place can set |
| Somebody could be left in the yard or the loft | "Call the punt" |
| An islet with a second dock and a seventh person cost too much | A moored punt with a slate |
| A lot of work, with a way of drawing houses that nobody has tried | 95 models instead of 100. The houses in the water are tried first, and section 13 says what to drop |
| Triangles were counted from stand-in shapes | Counted by planned size, still to be measured |
| Little lasts from what a player does | Ways, ropes, a chair with a name, the doormat, lit lamp, new lines from everybody |
| Folk walked through a moored ship | The large berth was moved |
| Three fish bite only while the bell rings | Asked in section 14 |

**A second reader then checked the repaired plan.** What changed for it: the mist opens to all for the fight, and the call lasts four minutes; the side rods each win something and cost less than the Ferrypole; a storm can be wished for, and a wish cannot be cut short; gifts to the Stir have a limit and a rest; a slow player alone can win; dusk ends when night begins; the tale waits for Coral Steps; the grey of the bell lifts; cords and blue lights stand apart; One Fish Short lost a step that could trap a player; the lane's middle line keeps clear of the berths; and the course is told by two clocks.

## 12. What was tried, and the tests to keep

**Tried in scripts,** against the game's own `walk.ts`, `sail.ts`, `cast.ts` and `boats.ts`, with the layout above:

- Every place in 2.13 is reached as listed. With the bell silent and the gate shut, not one spot of the yard, the loft, the Water House or the lair is reached.
- Least room for the middle of a player: 1.65 to 1.85 m on the ways, 2 to 2.25 on the streets, 1.95 on the mended yard way.
- All twelve boats fit a berth, let their crew ashore, leave, and sail the lane both ways without sticking. Along its middle line every one of them has at least 1.1 m to spare on either side; the Old Galleon and the Paddle Steamer have the least. Sent against the mist from every side, none got nearer than 101 m or stuck.
- No outline crosses itself. Banks lie at least 8.4 m apart, and all joins are within 0.3 m in height.
- Every water can be fished in the present, and from seven of the nine places every cast in a quarter circle lands where it should.
- Every ghost's walk stays on its street but for the two over water, and none is faster than 1.4 m a second.
- Each stripe lies within 0.33 degrees of its eighth.
- Every line, name and label fits the checker's limits: 110 letters for a line, 90 for a description, 60 for a hint, 24 for a name.
- The rows for the place, the dock, the rod shop, the coat and Posset, and the 17 looks, fit the game's own types.
- Every rod in 8,000 casts a water, with the balance tools (3.8).
- Whole boss fights with stand-in players, 100 for each kind of small group and 8 for twenty (6.7).
- Every rope, cord and place of the blue light can be stood on, and no light lies within 3 m of a rope.
- What each of the eight cameras sees of the tower, both bells and the houses in the water (section 1), and of every spot that matters.

**Keep as tests:** the table of 2.13; least room; every boat, berth and the lane; every water fished; the height rule round the lair; from every spot of the past a present way back or a button; no hull within 4 m of a street; no accepted move ever leaves anybody over deep water; every solution's stripe within 1 degree of its eighth; every Fen model named as blocking or not.

**Names looked up on 2026-12-22.** A second reader searched the fish, mutation, rod and bobber pages of fischipedia.org for the 17 fish, the rods, Bogwrapped, Mistmere, Ithmere, Roofslater and Longvigil, and found none of them. The nearest there are Bog Lantern Goby, Bog Skulker, Boglin, Mossy, Shrouded and Wisps. A web search for Mistmere, Ithmere, four of the rods and four of the fish found no game that uses them. **Still to be searched before they are built:** the six townsfolk, the six quests, the bobbers and Bell in the Weeds.

**Not tried:** the running game, Blender, a real phone, real water and light, frame rate, the length of a ring with real people, and whether any of it is fun.

## 13. Order of work, and what to drop first

1. **3.2, the picture.** The hole in `walk.ts`. The Fen's own look, water limits, lying mist and the lamp map. The first fourteen models. One house in the water, one ring by hand. **Show the owner pictures 1, 2 and 3 and stop for an answer.**
2. **3.2, the place.** The builder with its area as data; ground, ways, walls, things and people; the mist and the lane; the dock; the chart; the lair behind its shut gate. Until 3.3 brings the lantern, the mist turns every boat round, and a switch in development lets one in.
3. **3.3.** Fish, page, coat, rods, bobbers. The lantern tale, which opens the mist to players.
4. **3.4.** Ways that come and go, the bell in the room, the sweep at the end, the folk, hidden places.
5. **3.5.** Offerings, the Stir and the eyes, waking, the gate.
6. **3.6, 3.7.** The fight, on ground that already lies there.
7. **3.8.** The main quest, the chain, three errands, both puzzles, the long riddle.

After each step the place can be played and looked at as it is.

**Drop in this order if time runs short:** houses in lightning; the still reeds; the humming well; the room of faces; What Grandmother Hid; the outer walk's dark half, but keep the Water House; five of the versions of scattered plants. **Never drop:** the second bell, the houses in the water, the good-night of the windows, the rule of the last firm ground.

## 14. Questions for the owner

1. **May the water show the old houses before the bell rings?** The best still picture depends on it, but the decision so far says that ringing shows the village. Without it they appear with the bell.
2. **Does one lantern let a friend's whole boat in?** This plan says yes, so friends can bring friends. **And does the mist let every boat in while Ithmere is awake?** This plan says yes (2.2, 5.2). Two decisions meet here: the mist turns back whoever has no lantern, and the lair is open to everybody while the boss is awake. If no, the call tells those without a lantern to ask Morwen Hale.
3. **May three of the 17 fish bite only while the bell rings and still count for the page?** One needs about five rings for all three.
4. **90 seconds of past and 120 of rest?** And may a player who has seen it many times turn the greying down in Settings?
5. **May bites come sooner while the bell rings,** as in a shoal? It is worth about 10% more fish an hour to somebody who rings all the time.
6. **May dusk last longer in the Fen,** 17:30 to 21:00, in its light only?
7. **May an empty boat be put away after two minutes** at this dock?
8. **How long is a boss fight?** The design bible says 60 to 120 s on the bar. By turns, as decided later, it took 5 to 9 minutes in trials.
9. **The blue light as the first hazard** (5.5), and at the shrine (5.1) the four prices, a storm among the wishes, and a third as the most that gifts may fill of the Stir?
10. **May townsfolk say something new** once their quest is done, and may Morwen ask her tale only of somebody who has landed on Coral Steps?
11. **Names, prices and prizes:** Emlyn, Dorrit, Jory, Linnet, Wick and Posset; the 17 fish; Bogwrapped; five rods; six quests; the riddle that ends under the pond at home.

## Appendix A. The looks of the 17 fish

Ready for `packages/content/src/fish/mistmereFen.ts`, as the generator reads them (`FishLook`). Colours are numbers there, and the short names of `length`, `depth` and the rest are its own.

```
eavesdropper {length:.13,depth:.6,girth:.34,peak:.34,snout:.7,stalk:.1,belly:.9,tail:{shape:'fork',length:.26,spread:.18},dorsal:{shape:'low',from:.7,to:.86,height:.09},anal:{shape:'low',from:.5,to:.96,height:.12},pectoral:.36,pelvic:0,sideFins:{shape:'fan',edge:0xf2fbff},eye:.2,eyesAt:{along:.13,up:-.6},colors:{back:0x5a4a7c,side:0xb9c6d8,belly:0xe9f1f2,fin:0x9fd0da,eye:0x241c30},pattern:{kind:'none',color:0x4a3a6c,amount:0},marks:[{color:0x5a4a7c,from:0,to:1,rows:[0,1]}]}
doormat-sole {length:.27,depth:.6,girth:.14,peak:.44,snout:.85,stalk:.22,belly:.5,profile:[[0,.62],[.07,.9],[.16,1],[.84,1],[.93,.86],[1,.3]],tail:{shape:'fan',length:.14,spread:.13,edge:0xe6d3a2},dorsal:{shape:'low',from:.06,to:.98,height:.09,edge:0xe6d3a2},anal:{shape:'low',from:.1,to:.98,height:.09,edge:0xe6d3a2},pectoral:0,pelvic:0,eye:.13,eyesAt:{along:.12,up:.1,oneSide:true},colors:{back:0x9a6c3a,side:0xb08246,belly:0xa87a42,fin:0x7a5230,eye:0x20160e},pattern:{kind:'net',color:0x6a4526,amount:0,rows:[0,4]}}
thatchdrift {length:.2,depth:.46,girth:.26,peak:.44,snout:.05,stalk:.1,belly:.5,tail:{shape:'point',length:.12,spread:.04},dorsal:{shape:'spikes',from:.22,to:.92,height:.1},anal:{shape:'spikes',from:.36,to:.92,height:.1},pectoral:.12,pelvic:0,eye:.13,eyesAt:{along:.22,up:.2},colors:{back:0xb0843a,side:0xdcb052,belly:0xc49344,fin:0x94692e,eye:0x2a1c10},pattern:{kind:'stripe',color:0x7a5226,amount:0},spine:[[.36,-.36],[0,0],[-.36,.36]],parts:[{part:'bill',shape:'saw',length:.2,color:0x7a5226}]}
latchkey-tadpole {length:.27,depth:.36,girth:1,peak:.2,snout:1,stalk:.08,belly:.5,profile:[[0,.6],[.08,.92],[.2,1],[.32,.78],[.44,.3],[1,.07]],tail:{shape:'point',length:.05,spread:.03},dorsal:{shape:'low',from:.36,to:1,height:.11},anal:{shape:'low',from:.42,to:1,height:.1},pectoral:0,pelvic:0,eye:.18,eyesAt:{along:.12,up:.62},colors:{back:0x4e6e3c,side:0x93a850,belly:0xefe3a6,fin:0xb4c487,eye:0x1c1a14},pattern:{kind:'spots',color:0x334d2e,amount:.3,rows:[0,2]},parts:[{part:'legs',pairs:1,from:.39,to:.41,length:.2,color:0x93a850,stumpy:true}]}
potlid {length:.3,depth:.32,girth:2.7,peak:.34,snout:1,stalk:.3,belly:.14,swim:'still',lean:34,profile:[[0,.5],[.07,.78],[.24,1],[.44,.96],[.58,.72],[.8,.56],[1,.2]],tail:{shape:'point',length:.5,spread:.1},dorsal:null,anal:null,pectoral:0,pelvic:0,eye:.2,eyesAt:{along:.2,up:.62},colors:{back:0xc87a44,side:0xa85e38,belly:0xe0b080,fin:0x7a4228,eye:0x1c1410},pattern:{kind:'none',color:0x7a4228,amount:0},marks:[{color:0x7a4228,from:.54,to:.585}],parts:[{part:'legs',pairs:5,from:.18,to:.5,length:.28,color:0x8a4a2c},{part:'feelers',at:.32,up:1,way:'up',pairs:1,length:.12,thick:.16,color:0xf4cc68}]}
rafter-catfish {length:.36,depth:.36,girth:.9,peak:.28,snout:.9,stalk:.24,belly:.8,tail:{shape:'fork',length:.26,spread:.2},dorsal:null,anal:{shape:'sail',from:.3,to:.64,height:.36},pectoral:0,pelvic:0,eye:.15,eyesAt:{along:.14,up:-1},colors:{back:0xf6e8c0,side:0xcfb07c,belly:0x5a4032,fin:0x84603f,eye:0x181210},pattern:{kind:'spots',color:0x5a4032,amount:.34,rows:[2,3]},parts:[{part:'feelers',at:.03,up:.7,way:'forward',pairs:2,length:.36,thick:.03,color:0xf6e8c0,bend:-120}]}
chimneyclaw {length:.2,depth:.22,girth:1.1,peak:.2,snout:.6,stalk:.5,belly:.45,swim:'still',lean:32,turn:14,profile:[[0,.3],[.08,.6],[.24,1],[.44,.92],[.5,.72],[1,.44]],tail:{shape:'flukes',length:.24,spread:.19,edge:0xffb060},dorsal:null,anal:null,pectoral:0,pelvic:0,eye:.2,eyesAt:{along:.08,up:.7,out:.01,stalk:.03},colors:{back:0x3a4666,side:0x5a6a90,belly:0xc9743e,fin:0xe8762e,eye:0x0e0c10},pattern:{kind:'none',color:0x1e2434,amount:0},marks:[{color:0x222a40,from:.5,to:.55,rows:[0,3]},{color:0x222a40,from:.64,to:.69,rows:[0,3]},{color:0x222a40,from:.78,to:.83,rows:[0,3]}],parts:[{part:'claws',at:.2,length:.34,size:.5,color:0xe8762e},{part:'legs',pairs:4,from:.28,to:.48,length:.4,color:0x5a6a90},{part:'feelers',at:.03,up:.5,way:'back',pairs:1,length:.8,thick:.014,color:0xffb060}]}
sillwatcher {length:.3,depth:.19,girth:1.15,peak:.24,snout:1,stalk:.42,belly:.66,tail:{shape:'fan',length:.18,spread:.13},dorsal:{shape:'low',from:.8,to:.92,height:.08},anal:{shape:'low',from:.66,to:.8,height:.07},pectoral:.2,pelvic:.06,eye:.5,eyesAt:{along:.11,up:1.15,out:.01,stalk:.035},colors:{back:0x6c7a6a,side:0xa8b196,belly:0xf0ead0,fin:0x8c9a80,eye:0x4a2f8a},pattern:{kind:'none',color:0x6a4f94,amount:0},marks:[{color:0x7a5fb0,from:.14,to:1,rows:[2,2]}]}
knockernose {length:.36,depth:.29,girth:.46,peak:.46,snout:.75,stalk:.12,belly:.52,profile:[[0,.16],[.04,.24],[.17,.17],[.22,.3],[.32,.8],[.46,1],[.6,.9],[1,.12]],tail:{shape:'fork',length:.18,spread:.16},dorsal:{shape:'sail',from:.62,to:.88,height:.18},anal:{shape:'sail',from:.56,to:.88,height:.18},pectoral:.13,pelvic:.05,eye:.13,eyesAt:{along:.27,up:.3},colors:{back:0x46365c,side:0x6a5682,belly:0x9a86a6,fin:0x54446c,eye:0x1a1222},pattern:{kind:'none',color:0xefe2c8,amount:0},marks:[{color:0xe6b03e,from:0,to:.19},{color:0xefe2c8,from:.6,to:.645,rows:[1,3]},{color:0xefe2c8,from:.77,to:.815,rows:[1,3]}],spine:[[.43,-.24],[.4,-.12],[.3,-.02],[.14,0],[-.5,.02]]}
lingerling {length:.2,depth:.58,girth:.9,peak:.36,snout:.8,stalk:.18,belly:.56,tail:{shape:'fork',length:.72,spread:.48},dorsal:{shape:'sail',from:.26,to:.82,height:.34},anal:{shape:'low',from:.66,to:.92,height:.22},pectoral:.2,pelvic:.26,eye:.15,eyesAt:{along:.14,up:.2},colors:{back:0xffc39a,side:0xf4f7f4,belly:0xffffff,fin:0xbfe9ee,eye:0x23405a},pattern:{kind:'none',color:0xffffff,amount:0},marks:[{color:0xffa878,from:.34,to:.6,rows:[0,1]}]}
hushabye {length:1.15,depth:.19,girth:1.75,peak:.4,snout:1,stalk:.3,belly:.46,swim:'side',lean:34,profile:[[0,.4],[.05,.72],[.14,.86],[.23,.56],[.44,1],[.62,.8],[.72,.46],[1,.24]],tail:{shape:'fan',length:.08,spread:.07},dorsal:{shape:'low',from:.6,to:1,height:.1},anal:{shape:'low',from:.72,to:1,height:.07},pectoral:0,pelvic:0,eye:.15,eyesAt:{along:.07,up:.55},colors:{back:0x5a4664,side:0x86698c,belly:0xd8c0b8,fin:0x9a7ca4,eye:0x120e14},pattern:{kind:'spots',color:0x3a2c44,amount:.24,rows:[0,1]},marks:[{color:0x3a62b4,from:.085,to:.125,rows:[1,1]},{color:0xf6eedf,from:0,to:.125,rows:[0,3]}],parts:[{part:'legs',pairs:2,from:.27,to:.62,length:.15,color:0x86698c,stumpy:true}]}
bellpull-gourami {length:.36,depth:.5,girth:.34,peak:.42,snout:.35,stalk:.26,belly:.52,tail:{shape:'fork',length:.2,spread:.19},dorsal:{shape:'sail',from:.44,to:.74,height:.26,edge:0xffb48a},anal:{shape:'low',from:.34,to:.97,height:.2,edge:0xffb48a},pectoral:.14,pelvic:0,eye:.12,eyesAt:{along:.13,up:.35},colors:{back:0x3f3170,side:0x6d58ac,belly:0xf08e62,fin:0x8a76c8,eye:0x1a1226},pattern:{kind:'dots',color:0xf6eeff,amount:0,rows:[0,3]},marks:[{color:0x3a62b4,from:.125,to:.17,rows:[1,3]},{color:0xf6eedf,from:0,to:.125,rows:[0,4]}],parts:[{part:'feelers',at:.3,up:-.96,way:'down',pairs:1,length:.72,thick:.028,color:0xf6cc62,bend:-70}]}
staybehind {length:.85,depth:.19,girth:.32,peak:.24,snout:.6,stalk:.09,belly:.42,tail:{shape:'fan',length:.05,spread:.035},dorsal:null,anal:{shape:'low',from:.14,to:.97,height:.17,edge:0xffffff},pectoral:.1,pelvic:0,eye:.2,eyesAt:{along:.08,up:.25},colors:{back:0xffffff,side:0x8fb4d8,belly:0x7a9cc8,fin:0xc4ecf4,eye:0x23405a},pattern:{kind:'none',color:0xffffff,amount:0},marks:[{color:0x3a62b4,from:.125,to:.165,rows:[1,3]},{color:0xf6eedf,from:0,to:.125},{color:0xffffff,from:.8,to:.84},{color:0xffffff,from:.92,to:.96}],spine:[[.5,.02],[.2,.1],[-.14,0],[-.5,.08]]}
pilgrim-snail {length:.7,depth:.2,girth:1.3,peak:.3,snout:.9,stalk:.06,belly:.5,swim:'still',tail:{shape:'none',length:.02,spread:.02},dorsal:null,anal:null,pectoral:0,pelvic:0,eye:.16,eyesAt:{along:.07,up:.5},colors:{back:0x4f7f86,side:0x7fb0aa,belly:0xe2ecd4,fin:0x6e4a34,eye:0x120e14},pattern:{kind:'none',color:0x5a8a86,amount:0},marks:[{color:0xf2c04c,from:.16,to:.2,rows:[0,3]},{color:0x3a62b4,from:.085,to:.125,rows:[1,2]},{color:0xf6eedf,from:0,to:.16,rows:[0,3]}],spine:[[.5,-.24],[.2,-.2],[-.4,.32]],parts:[{part:'shell',shape:'turret',at:.44,size:1.1,width:.34,color:0xc9503e,mark:0xf6e4b4},{part:'lure',at:.13,length:.62,color:0xffd98a}]}
wedding-guest {length:2.4,depth:.12,girth:3,peak:.3,snout:1,stalk:.05,belly:.3,swim:'still',lean:40,turn:12,profile:[[0,.42],[.05,.72],[.12,.92],[.24,1],[.36,.94],[.46,.7],[.54,.26],[.6,.11],[1,.05]],tail:{shape:'point',length:.05,spread:.02},dorsal:null,anal:null,pectoral:0,pelvic:0,eye:.3,eyesAt:{along:.07,up:.9,stalk:.02},colors:{back:0xffffff,side:0xfde4ea,belly:0xf2a8bc,fin:0xc4dcf4,eye:0x23405a},pattern:{kind:'dots',color:0xf2a8bc,amount:0,rows:[0,2]},marks:[{color:0xf2c04c,from:.165,to:.205,rows:[0,3]},{color:0x3a62b4,from:.12,to:.165,rows:[1,1]},{color:0xf6eedf,from:0,to:.165,rows:[0,3]}],spine:[[.5,.1],[.2,.02],[-.1,0],[-.34,.08],[-.5,.24]],parts:[{part:'skirt',from:.03,to:.6,width:.2,color:0xffffff}]}
oarfather {length:2.7,depth:.21,girth:.72,peak:.52,snout:.6,stalk:.22,belly:.52,profile:[[0,.32],[.03,.42],[.18,.44],[.24,.16],[.28,.1],[.37,.12],[.44,.7],[.58,1],[1,.22]],tail:{shape:'sickle',length:.18,spread:.2},dorsal:{shape:'sail',from:.74,to:.88,height:.12},anal:{shape:'sail',from:.78,to:.9,height:.1},pectoral:.12,pelvic:.06,eye:.11,eyesAt:{along:.43,up:.35},colors:{back:0x2e4a56,side:0x5f8790,belly:0xe6ebdc,fin:0x3c5c68,eye:0x120e14},pattern:{kind:'none',color:0xffffff,amount:0},marks:[{color:0xf0e2c0,from:.04,to:.085},{color:0xb8854c,from:0,to:.375},{color:0xf2c04c,from:.5,to:.54,rows:[0,3]},{color:0x3a62b4,from:.455,to:.5,rows:[1,2]},{color:0xf6eedf,from:.375,to:.5,rows:[0,4]}],parts:[{part:'feelers',at:.44,up:-.9,way:'down',pairs:2,length:.13,thick:.026,color:0xffffff,bend:40}]}
bourdon {length:4.6,depth:.76,girth:1,peak:.15,snout:1,stalk:.12,belly:.5,swim:'side',profile:[[0,1],[.04,.98],[.16,.76],[.4,.66],[.62,.58],[.74,.36],[.8,.12],[1,.1]],tail:{shape:'fan',length:.15,spread:.22,edge:0xf2c04c},dorsal:null,anal:null,pectoral:0,pelvic:0,eye:.085,eyesAt:{along:.21,up:.1,out:.045},colors:{back:0x3f7a6a,side:0x5fa08a,belly:0x3f7a6a,fin:0x2f6258,eye:0x120e14},pattern:{kind:'spots',color:0xa8e0c4,amount:.12,rows:[0,4]},marks:[{color:0xd9a544,from:0,to:.085},{color:0xf2c04c,from:.125,to:.165,rows:[1,3]},{color:0x3a62b4,from:.29,to:.33,rows:[1,3]},{color:0xf6eedf,from:.165,to:.375,rows:[1,3]},{color:0xd9a544,from:.415,to:.46},{color:0xd9a544,from:.62,to:.665}],spine:[[.64,-.77],[0,0],[-.64,.77]],parts:[{part:'flippers',at:.46,length:.3,width:.13,color:0x9ad8bc},{part:'feelers',at:.01,up:.5,way:'forward',pairs:2,length:.36,thick:.014,color:0xe6cf98,bend:20}]}
```
