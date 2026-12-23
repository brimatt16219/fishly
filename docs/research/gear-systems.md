# Gear systems: enchanting, crafting, traps and nets, and the week

A design for tasks 3.9, 3.10, 3.11 and 3.12 of the build plan, made as one family. Written 2026-12-22, and gone over again the same day after a critic had read it. **Nothing here is built, and nothing in the repository was changed for it.**

**(D)** means the owner decided it on 2026-12-22. **(P)** means it is proposed here. Where a whole table is proposed, its heading says so.

- **The owner** needs sections 1 to 3, then the parts called "What the player does" in sections 5 to 8. Section 2 is the list of choices, each with an answer I recommend.
- **The engineer** needs all of it. Sections 4 to 8 hold the rules and numbers, 9 to 14 the economy, the saving, messages, files, models and tests, and the appendices the code, ready to paste.

The numbers were measured with the game's own catch tables and reel, played by stand-in players from `tools/balance`, not by people. The code in the appendices was pasted into a copy of the repository outside it and compiled and tested there; section 15 says what was tried and what is still unsure.

Friends, trading, guilds, boards and the watch for scripts (3.13 to 3.19) were designed at the same time in `docs/research/social-systems.md`. The two were read against each other, and where they share a table, a column or an order of locks it is said here. Section 12.2 has the lists they share. The plan of Mistmere Fen, `docs/research/mistmere-fen-plan.md`, came out the same evening; its fish and rods are the ones used here, and section 12.4 says where the two meet.

The names of Fisch's enchants appear in this file only to show which idea each of ours follows. None of them may appear in the game.

## 1. The short version

A catch today brings a fish. With this, it sometimes brings something beside the fish as well: a **crafting part** about once in five catches, and now and then a **relic**, a small old figure of a fish.

- **The workbench** turns parts into traps, nets, rods, charms, bobbers, decorations and bait. Parts are the price; the coins are a small fee. Every recipe is shown from the start, with how many catches are left until each part is certain.
- **The altar** lies in a grotto under Tidelight Knoll. Give it a relic at night and it puts an enchant on a rod. There are 52, in four pools, one for each kind of relic. Each rod keeps a list of what it has heard, hears nothing twice until it has heard them all, and can go back to anything on its list. The player is asked before a new enchant takes the place of another, and before one with a price goes on at all, and anything can be taken off again for nothing. So a relic can never spoil a rod.
- **Traps** lie in the water and fill by themselves, also while the player is away. **Nets** hang behind the player's boat and take a haul out of a shoal. Both give half XP and never bring parts or relics.
- **The Tide Table** is a board of nine jobs for the week, all shown at once, with three swaps. Each pays when it is done. No days, no streaks: a player who does look at it needs between one and two hours to do all nine.

Nothing here fishes for anybody. What an enchant or a crafted rod wins at the reel counts only while the player is working it (section 4.5).

### What opens when (P, but for the levels marked D)

No level opens more than two new things of this family, and level 10, which has the first charm slot already, opens one.

| Level | Opens |
| --- | --- |
| 7 | Parts begin to come up beside fish |
| 10 | The workbench, and with it the first trap and its place |
| 13 | The Tide Table |
| 14 | The first crafted rod, and a second trap place |
| 20 | Clay Relics begin to come up (trading opens here too, D) |
| 22 | The Hand Net, and a third trap place |
| 26 | A fourth trap place |
| 30 | The altar, with one Clay Relic as a gift, and Clay Relics for sale; the recipes of Coral Steps |
| 45 | Silver and Two-Faced Relics begin to come up; the recipes of the Fen |
| 60 | Silver Relics for sale; the best trap, net and crafted rod |
| 100 | The Star Relic, which opens a rod's second slot |

The line that opens the Caldera asks for no level at all, because levels open tools and never places.

### How they feed each other

```
             1 in 4 to 6                     rods, charms, bobbers, decorations, bait
  A FISH  ---------------->  PARTS --> WORKBENCH --> traps and nets --> more fish, half XP
  ON THE                       ^           |
  LINE       1 in 350          |           v  (level 30 and up)
          ---------------->  RELICS --> ALTAR, at night --> an enchant on a rod
                               ^
      chests, bosses, the Tide Table
```

| Comes from | Parts | Relics | Coins and bait |
| --- | --- | --- | --- |
| A fish on the line | yes | yes | the fish itself |
| A trap or a net | never | never | the fish, at half XP |
| The workbench, out of spare parts | no | all four kinds, from level 30 | bait |
| Buried chests | no | every 10th chest: 1 Clay | as today |
| The Tide Table | 5 at six jobs, 3 at nine | 1 Clay at six jobs, from level 30 | coins and XP a job, bait at three |
| Ithmere, the Fen's boss | 2 Mask Shards a win | 1 Silver every 4th win | as task 3.6 decides |
| The altar's keeper | no | Clay 2,500 coins, Silver 40,000 | - |
| Gifts of a guild (3.16) | no | 1 or 2 Clay a month | bait |
| A trade (3.14) | yes, but for Mask Shards | never | bait, never coins |

### Where this differs from the plan so far

- The design bible proposes that traps are bought. Here they are **made at the workbench**, once, and kept for good. That gives the first parts a use at level 10.
- The rod plan speaks of about 25 rods at launch: 12 on the main path, 6 sidegrades, 4 from quests and 3 from bosses. The four crafted rods here come on top of it, on a path of their own, and Ithmere's rod is the first of the three from bosses. The bible also says that the top rods are crafted from parts of named fish. Here that goes for the bosses' rods, and the shop keeps the best of its own ladder.
- A net is the player's own gear, hung on whatever boat they sail, so it belongs to no boat. The bible leaves upgrades for boats open for this milestone, and none is proposed here (question 16).
- The bible says traps are "hardly moved by luck". Here luck does nothing for them at all, which is simpler to say and to check.

## 2. What the owner still has to choose

The first eight are needed before building starts, and 17 before the altar opens, because an enchant can never be made worse afterwards. The rest are numbers or details that can change later without harming anybody.

| # | Question | Recommended | Why, and what the other way costs |
| --- | --- | --- | --- |
| 1 | Does a rod remember every enchant it has drawn, so that the player can go back to one? | **Yes, for one fee** | Then no relic is ever wasted, and a full list means free choice. Without it a player who took the wrong one waits for up to 28 more relics. |
| 2 | Can an enchant be carried to the next rod? | **Yes, for two fees** | Players buy a better rod about once an area, every 10 to 30 hours. Without it each new rod throws the relics of the last one away, which goes against rule 5. The enchant leaves the old rod's list, so nothing is copied. The fee follows the dearest rod the player owns and not the one on the stone, so nobody saves by drawing on a cheap rod first. |
| 3 | Does the altar give one enchant, or show three to pick from? | **One** | With one, a wanted enchant takes 15 relics on average and 29 at worst; with three, 5 and 10. Three would make relics last a third as long. The memory in question 1 already takes the sting out. |
| 4 | A grotto to walk into, or the shrine itself as the altar? | **The grotto** | It is the place players will come back to for the whole game. It costs nine more small models and a second indoor floor, which touches about twenty places in the room and the page (section 12.3). The shrine in the open air is the cheaper way, with the same rules. |
| 5 | Crafted rods on top of the planned 25? | **Yes: four, plus one for each boss** | Each has one idea of its own and is never better than the best rod sold at that level. Without them the workbench has little to offer a player who wants to fish better. |
| 6 | Are traps made once and kept, or bought and used up? | **Made once and kept** | Something that wears out asks for upkeep, and upkeep feels like a bill. |
| 7 | Can a trap hold a Shiny? | **Yes, at the plain 1 in 100** | The owner ruled it out for nets only. The count toward the certain Shiny neither helps traps nor moves by them, so that nobody has to wait by a trap. |
| 8 | What does a full Tide Table give besides coins? | **A card, and looks for 1, 3, 6, 10 and 15 cards** | Cards add up for good and never in a row, so a missed week costs nothing. |
| 9 | When is the altar awake? | **Dusk to dawn, 18:00 to 5:00** | 11 of the day's 24 minutes, with 13 to wait at most. "Night" alone, from 21:00, would be 8 minutes and a wait of 16. Only a draw needs it awake; buying, switching, taking off and looking work by day. |
| 10 | Prices of relics | **Clay 2,500, Silver 40,000, the other two never sold** | About 40 minutes and 3.4 hours of fishing at the level they go on sale. A Silver made at the bench costs 25,000, four Clay and a rare part, which is the same again. |
| 11 | Can relics be traded (task 3.14)? | **No** | They stand for level 30, 45 and 100. Parts can be traded, as decided, but for the boss's: Mask Shards stand for wins. A friend could hand over the 15 parts of a Clay Relic, and 435 for all 29 plain enchants. That is accepted: the level holds all the same, and gathering 435 parts takes about 40 hours. |
| 12 | Can parts be sold for coins? | **No** | A price would make every part a coin, and the player would sell what the next recipe needs. Spare ones can be traded. The `worth` each part has is for the trade window and its limits, and nobody ever pays it. |
| 13 | What does the line for the Caldera take? | **5 each of four plain parts, one from every water, and 20,000 coins, with no level** | About 360 catches. Certain within 1,080. It is the one recipe the main path needs. The bible says that levels open tools and not places, so the parts are the whole gate; a level on it would be a second one. |
| 14 | Does a second fish from an enchant count in full? | **Yes** | It is a fish landed on the line. It needs a second place in the bag and brings no part or relic. |
| 15 | Where do the workbenches stand? | **Before Gideon's cottage, past Corin's stall, and Linnet's own bench in the Fen** | The two spots on known islands are free on the walk map. In the Fen the mender of masks has a bench in the plan already, and her plan has her join the boss's shards. |
| 16 | Do boats get upgrades, now that crafting comes? | **Not yet** | The twelve boats already differ in speed, turning and deck, and an upgrade would blur what the dearer ones are for. A recipe for one can be added later without touching anything here. |
| 17 | How much may all this shorten the climb to level 300? | **Ask 10% more XP for every level from 30 on, before there are public players** | Two hours a day reach 300 in 295 hours today, and in 278 with everything here. A player who picks the XP enchants needs 247. See below. |

**More on 17.** The bible already says that the aquarium's XP has cut the climb from 645 hours to 295. This family adds 6% to the XP of fishing at level 14, and 22 to 36% from level 30 on. In hours to level 300, by `pnpm economy` with those shares added:

| Playing | 1 hour a day | 2 hours | 4 hours |
| --- | --- | --- | --- |
| Today | 218 | 295 | 400 |
| All of this family, enchants picked for coins | 216 | 278 | 342 |
| The same, enchants picked for XP (Old Hand, then Labour of Love, then Footnote) | 197 | 247 | 305 |
| **Way A**: levels from 30 on ask 10% more; picked for coins | 220 | 286 | 373 |
| Way A, picked for XP | 214 | 268 | 322 |
| **Way B**: no XP from the Tide Table, Old Hand +15% and Labour of Love +30%; picked for XP | 216 | 278 | 343 |

Way A leaves every enchant its bite and is one number more in `LEVELS`, but it takes levels away from whoever has them, so it is possible only while nobody but testers plays. Way B can be done at any time before the altar opens, and makes the two XP enchants dull. A third way is to accept the shorter climb. The shares are those of a player who empties every trap in time, hauls nets and does all nine jobs, so most players will gain less.

## 3. Rules the whole family keeps

| Rule | How it is kept here |
| --- | --- |
| The server decides everything of value (D) | Every drop, draw, trap fish and weekly task is rolled in the room from a seed that never leaves it. The page is told results. |
| Money buys cosmetics only; no second currency (D) | Nothing here has a price in money. Relics and parts are things in a pouch, not a coin: each has its uses, no exchange rate and no shop that takes them. What a part is `worth` in a trade is a number for limits and warnings, and is never paid. |
| Nothing about a fish can be rerolled (D) | An enchant changes the odds of the next cast. Nothing here touches a fish already caught. |
| Temporary luck at most 2 times, sale at most 25 times (D) | Enchants and crafted charms add to a rod's lasting stats. None of them multiplies luck for a time, and none touches the price of a fish except by a coat, which is under the 25 already. |
| Long odds have a visible end (D) | Every part and every relic is certain by three times its average, and the page shows how many catches that still is. No enchant repeats until its pool is empty. |
| No idle fishing (the bible, section 10) | What gear wins at the reel counts only within 1.5 seconds of a press or a release. A test plays every rod with these enchants and no hands (section 4.5). |
| Nothing a player owns gets worse (D) | An enchant, a crafted rod or a trap may be made better later and never worse. A test holds their numbers. An enchant with a price is never put on without asking, and any enchant can be taken off for nothing. |
| No gambling look (D) | The altar shows one plain line at once. No wheel, no names running past, no "so close", no failed draws, one flat price. |
| No pressure to come back (D) | Traps stop when full and keep their fish for ever. The week has no days in it. An unanswered draw waits. |
| Shared code gives the same result everywhere (D) | New rolls take streams of their own, so no catch of today changes. What enchants add to the reel uses only adding, multiplying, dividing, comparing and rounding. |

## 4. Shared ground: the pouch, the drops and what gear gives

Build this first. The altar, the workbench, traps and the week all stand on it.

### 4.1 The pouch (P)

Parts and relics live in a pouch, apart from the bag of fish. It holds 999 of each and takes no places in the bag. In the bag panel it is a new tab, **Parts**, grouped by area, each with its count, where it comes from and which recipes want it. "Sell all" never touches it, and nothing in it can be sold for coins.

A player meets it by finding something. The catch card gets a small line under the fish, "Also on the line: Tarred Twine", with a small sound, and the first part ever found adds "Parts are kept in your bag. A workbench can use them." A relic gets the sound of a coat and its own colour.

```
+--------------------------------------+
| Bag                                X |
| Fish  Rods  Bait  Parts  Traps  ...  |
|--------------------------------------|
| LANTERNQUAY                          |
| [] Tarred Twine                    7 |
|    About 1 in 18 fish here.          |
|    Sure within 41 more.              |
| [] Lamp Glass                      2 |
|    1 in 3 Wickfish, Lantern Bream    |
|    and 2 fish you have not met.      |
| RELICS                               |
| () Clay Relic                      1 |
|    Sure within 806 more fish.        |
+--------------------------------------+
```

A part that has never been found shows as a dark shape with "Something from Coral Steps", so that the list says how much there is without giving it away.

**One card for one bite.** Whatever comes up, there is one catch card and no second one after it: a second fish stands as a small picture beside the first, with its name, weight and coins on one line, and at most three small lines hang under it, in this order: a relic, parts, the new tier of a species. More than that goes in the log line of the player panel.

**The sea hears of less.** Today a Shiny or a Blessed fish is told to everybody. With enchants that make them two and three times as common, twenty players would fill the chat with one every half minute. So of each player's, the sea is told at most one in ten minutes. The rarest coats are told as they are today. `isNews` in the room decides it now, and keeps a time for each seat.

### 4.2 The drop rule (P; the guarantee at three times the average is D)

For each fish **landed on the line**, once the catch is decided:

1. Every part and relic that this fish can carry is rolled by itself. Two can come up at once.
2. The chance is `0.94 / every`, times what the player's gear adds for parts.
3. If the player has now gone `3 x every` such fish without one, it is certain. The 0.94 makes the average, certain ones included, come out at one in `every`.
4. The count starts again at 0 when one comes up. It counts only fish that could have brought it: for Lamp Glass, only the four fish that carry it.

| | Average measured, in fish that could bring it | Longest wait |
| --- | --- | --- |
| One in 3 (Brass Scale) | 3.1 | 9 |
| One in 18 (Tarred Twine) | 18.1 | 54 |
| One in 150 (Harbour Amber) | 149.9 | 450 |
| One in 350 (Clay Relic) | 348 | 1,050 |
| One in 1,200 (Two-Faced Relic) | 1,176 | 3,600 |
| One in 2,000 (Silver Relic) | 1,979 | 6,000 |
| One in 10,000 (Star Relic) | 9,924 | 30,000 |

The relics were measured over about 3,000 finds of each.

- Luck plays no part, and neither does weather. Gear can bring more **parts** (Beachcomber, Loose Thread), never more relics, and never shortens the way to the certain one.
- A fish out of a trap or a net, a second fish from an enchant, and a fish handed over in a trade roll nothing and move no count.
- A part got any other way, by a trade, a prize or a chest, leaves the count alone.
- Parts start at level 7, about fifty minutes of fishing before the workbench opens at 10. That is enough to have found five or six of each plain part by then, and nine players in ten can make a first trap the moment they arrive. Started at level 3, they lay in the pouch for hours with nothing to be done with them. Relics start at 20 (Clay), 45 (Silver and Two-Faced) and 100 (Star).

All in all 17 parts come up for every 100 fish on Lanternquay, 23 on Coral Steps and at sea, and 26 in the Fen. That is about 20 an hour at level 10, 30 at level 30 and 40 in the Fen.

### 4.3 The parts (P)

Five to an area: two from any fish caught there, two from fish that the book names, and one rare one. Each is used by at least three recipes, so none is ever useless, and the check in the game data holds that. (Until the Fen's recipes are in, seven of them have one or two.) Fisch has 71 parts of 89 that serve a single recipe; its players keep chests of them.

| Area | Part | Comes up beside | One in | Certain by | Recipes that use it | In a trade |
| --- | --- | --- | --- | --- | --- | --- |
| Lanternquay | Tarred Twine | any fish caught there | 18 | 54 | 10 | 90 coins |
| Lanternquay | Sea Oak | any fish caught there | 18 | 54 | 7 | 90 coins |
| Lanternquay | Lamp Glass | Lantern Bream, Lampshade Jelly, Wickfish, Harbourlight | 3 | 9 | 3 | 75 coins |
| Lanternquay | Brass Scale | Brass Gurnard, Moonscale Gar, Bellback Turtle | 3 | 9 | 3 | 190 coins |
| Lanternquay | Harbour Amber | any fish caught there | 150 | 450 | 4 | 750 coins |
| Coral Steps | Stair Chip | any fish caught there | 18 | 54 | 5 | 100 coins |
| Coral Steps | Coral Twig | any fish caught there | 18 | 54 | 5 | 100 coins |
| Coral Steps | Mosaic Tile | Tessera Dragonet, Masonbeak, Keystone Trigger | 4 | 12 | 3 | 60 coins |
| Coral Steps | Noon Glass | Sunbrick, Sunspoke, Noonshadow Ray | 4 | 12 | 3 | 90 coins |
| Coral Steps | Dream Down | any fish caught there | 150 | 450 | 3 | 850 coins |
| Open Sea | Torn Sailcloth | any fish caught there | 18 | 54 | 5 | 110 coins |
| Open Sea | Copper Nail | any fish caught there | 18 | 54 | 5 | 110 coins |
| Open Sea | Long Sinew | Longhaul Tuna, Sailmaker Marlin, Fathom Eel | 3 | 9 | 4 | 50 coins |
| Open Sea | Sabre Tooth | Sabrejaw Barracuda, Nightwake Shark | 2 | 6 | 3 | 180 coins |
| Open Sea | Star Iron | any fish caught there | 150 | 450 | 4 | 900 coins |
| Mistmere Fen | Singing Reed | any fish caught there | 18 | 54 | 5 | 320 coins |
| Mistmere Fen | Lamp Paper | any fish caught there | 18 | 54 | 5 | 320 coins |
| Mistmere Fen | Rusted Latch | Latchkey Tadpole, Knockernose, Doormat Sole | 4 | 12 | 3 | 200 coins |
| Mistmere Fen | Spirit Wax | Hushabye, Bellpull Gourami, Staybehind | 2 | 6 | 4 | 130 coins |
| Mistmere Fen | Drowned Silver | any fish caught there | 150 | 450 | 4 | 2,700 coins |
| Mistmere Fen | Mask Shard | each win over Ithmere | 2 a win | - | 3 | never |

"In a trade" is `worth`: what one counts as for the trade window, its limits, its warning and its log (3.14, `social-systems.md`). It is a fifth of the coins that fishing for one brings. Nobody ever pays it, and no shop reads it.

**A boss's part is never traded.** Ithmere's rod is made of 12 Mask Shards and asks for nothing else that only a win gives. If shards could change hands, the rod could be had without ever meeting him. So `mayTrade(part)` says no to every part that comes `by: 'boss'`: the room refuses it in a trade, and the trade window shows it greyed with "Only a win gives these". `social-systems.md` gives it a worth of 300 for now; it should be 0 there as here, and its `put` should ask `mayTrade`.

**The Fen's fish are those of `docs/research/mistmere-fen-plan.md`**, its 17 fish and five rods number for number, which the owner has not accepted yet. Should its page change, choose the carriers again by the same rule: Rusted Latch from two Common and one Uncommon fish that live in the drowned lanes, Spirit Wax from the three Rares. Three of the 17, the Lingerling, the Staybehind and the Wedding Guest, bite only while the bell rings. No part may depend on the bell: at least two of its carriers live in the everyday village, which holds for both. Section 12.4 has the other places where the two plans meet.

### 4.4 What gear gives: one shape for all of it (P)

Rods, enchants and charms already change four stats and the rod's strength. Everything new they can do is written in one shape, `GearGives` (appendix A), and put together in one place, `gearOf` in `packages/shared/src/gear.ts`, once for each cast. Whatever is not written changes nothing.

`gearOf(worn, at)` takes the rod, its enchants, the charms and the bait, with the hour, the sky, the water and the run of clean catches. It gives one record, `Gear`, which the room keeps with the cast and hands to every rule that needs a piece of it.

| What a thing can give | How several add up | The most together | Rule that learns it |
| --- | --- | --- | --- |
| Lure, Luck, Control, Calm (`stats`) | added | Lure 90, Calm 90, as today | `loadoutStats`, through its new last argument |
| The same, only at some hour, sky or water (`when`) | added | the same | `gearOf` decides whether it counts |
| Lure for clean catches in a row (`streak`) | added | the same | `gearOf`; `FishingHost` keeps the run |
| `strength` | multiplied | - | `gearOf` |
| `reel.fill`, `reel.drain` | multiplied | only while the player works the reel (4.5) | `reelSetup`, `stepReel` |
| `reel.slack` | multiplied | - | `reelSetup` |
| `reel.start` | added | 0.4 of the fight | `reelSetup` |
| `strike`: a chance, and the seconds on the fish that it is worth | chances added, winnings kept the same | chance 1, and only while the player works the reel | `createFishPath` says when, `stepReel` what it wins |
| `hold` | the same way | chance 0.6 | `createFishPath` |
| `nap` | added | 4 s | `createFishPath` |
| `heavier` | multiplied | 3.2 | `rollWeight`, through `rollCatch` |
| `giants` | multiplied, with the weather's | 4 | `rollWeight` |
| `coats` | multiplied, with charms and bait | 4, and never on more than a third of fish | `rollVariant`, which has it already as `coatBoost` |
| `coat`, a coat of the gear's own | tried in turn: bait, rod, enchants | - | `rollVariant` |
| `shiny`, `blessed` | multiplied | Shiny 1 in 10 by chance | `rollVariant` |
| `xp` | multiplied | - | `catchXp` |
| `second` | added | 0.25 | `rollSecond`, new |
| `bait.kept` | as separate chances | - | `FishingHost.bite`, as today |
| `bait.stronger` | multiplied | - | `gearOf` for its stats and coat, `drawWithBait` for its draw |
| `parts` | multiplied | 3 | `rollDrops`, new |
| `outOfHours` | multiplied | the plain chance | `inSeason` in `catch.ts` |
| `shoal` | the shortest wait wins | - | `FishingHost.cast` |
| `stir` | multiplied | 2 | what a catch adds to the boss's meter (task 3.6) |

**Nothing owned today is cut.** With no `gives` anywhere, `gearOf` came out the same as today's `loadoutStats`, `coatBoost` and `baitKept` in all 119,340 loadouts there are now. The most coats anybody can have now is 2.4 times, under the new most of 4.

**A third of fish at most wear an ordinary coat.** The game data is checked for that today, with the best bait and charm: it comes to 32% of clean catches in fog at night. With 4 times it would be 53%, so `coatChances` holds the third itself from now on, whatever the gear says. Up to 2.4 times nothing changes. Beyond it, coat gear stops a little short in fog and in the rare weathers.

**The most that two enchants reach on any rod** was looked at in 161,568 loadouts with every pair: Lure 90, Luck 212, Control 59, Calm 78, Strength 300,000 kg, coats 4 times, Shiny 6 times, Blessed 4.5 times, XP 1.76 times, second fish 0.2, parts 3 times. The lowest Control is -26 and the lowest Calm -20; the data check lets a rod have -50.

### 4.5 Help at the reel, and the hand it needs (P)

**What strikes and holds look like.**

- **Strike.** As the fish sets off, its marker flashes white for a moment and, if the bar is on it, the progress runs up at once by as much as 0.8 seconds on the fish would bring. If the bar is not on it, the marker still flashes and nothing is won, so the player learns to be there.
- **Hold.** The marker turns pale and stays put for the time it is held.
- **Nap.** Nothing to show: the fish simply lies still at first.

Each is a number added to a step of the fish's path, 4 for a strike and 8 for a hold, the way a leap already adds 2. So the page learns of it only with that step, a second and a half ahead, as it learns of a leap today, and the server's replay reads the same numbers.

**A strike is worth seconds, never a share of the fight.** With a share, the longest fights would shrink the most, and those belong to the rarest fish. In the first draft of this a Mythic's fight fell from 33 seconds to 8. Now, on the Reefheart Rod, seconds in a fight that is landed:

| | Common | Uncommon | Rare | Epic | Legendary | Mythic |
| --- | --- | --- | --- | --- | --- | --- |
| No enchant | 5.3 | 8.0 | 12.2 | 18.1 | 24.4 | 32.9 |
| Sharp Tug | 4.4 | 6.6 | 10.0 | 14.9 | 18.8 | 25.8 |
| Short Work, Headway | 4.2 | 6.3 | 9.6 | 14.2 | 19.0 | 25.7 |
| Thunderhand | 4.0 | 6.0 | 9.0 | 13.4 | 16.4 | 23.0 |
| Bull at a Gate | 3.8 | 5.6 | 8.3 | 12.4 | 15.1 | 20.1 |
| Thin Ice | 3.4 | 5.1 | 7.7 | 11.5 | 15.8 | 21.1 |

**The help needs a hand.** A faster fill, a slower drain and a strike's winnings count for 1.5 seconds (90 steps) after the fight begins and after each press or release, and no longer. Without that rule some of these enchants land the game's best fish for somebody who never touches the screen, which the bible rules out and a test in `reel.test.ts` forbids for bare rods. With the numbers of this document and no such rule, Bull at a Gate with Limpet on the Reefheart Rod lands 27% of Rare and rarer fish by itself, and one of them every time.

- The reel's state gains two fields, the input of the last step and the steps since it changed: one comparison and one whole number, the same on the page and in the server's replay. `reelSetup` works out a second pair of rates, `helped`, and `stepReel` picks between the two (appendix E).
- With the rule, a player who never presses, or holds all the time, lands at most 4% of Rare and rarer fish on average, and no fish more than 18 times in 100. That is over 45 sets of enchants on every rod, with all three of the charms that help at the reel.
- Whoever steers does not notice. A stand-in that follows the fish is without the help in 0.4 to 2.5% of the steps, its fights are at most 0.03 seconds longer, and it is as often clean.
- **One rod does not pass.** The Bogoak Rod of the Fen's plan (its section 3.6) has Control 40 and Calm 40. With Sleeping Sea, Limpet and the charms it lands 12% on average, and one fish 37 times in 100, with no hands. At Control 32 and Calm 34 it would do, with 6% and 23, and it would still be the steadiest rod in the Fen. Settle the rod together with this test in task 3.3.
- A script that taps on a fixed beat still gets the help. That is for the watch of 3.19, whose sign for a too even hand sees it.

The panels say it in the player's words, once, at Enid's: "It helps a hand that works the reel. It will not do the work."

Replaying 3,600 fights with every kind of help gave the same result on both sides, and 720 fights without help are step for step what they are today.

## 5. Enchanting (task 3.9)

**(D)** The set follows Fisch's: 29 plain enchants from a common relic, 8 stronger from a rare one, 8 small ones for a second slot from a very rare one, 7 with a price from a strange one. Own names. Luck on Fishly's scale. One slot a rod; a late relic opens a second. A drawn enchant is out until the pool is empty. Relics are caught or bought.

**(D as a proposal the owner has seen)** The altar lies under Tidelight Knoll and wakes at night; the first enchant is at level 30.

Everything else in this section is **(P)**.

### 5.1 What the player does

1. **Before level 30**, from 20 on, the first Clay Relics come up beside fish. The catch card says "Also on the line: Clay Relic", and the pouch says "It hums after dark. Somebody on Tidelight Knoll may know why."
2. **At level 30** the banner says "The altar under Tidelight Knoll", and the sea chart marks the islet. Anybody can land there before that: Enid Wick, who keeps the altar, stands beside an arch in the foot of the shrine and says to come back at 30.
3. **At the arch** a button says "Go down" (Enter on a keyboard). The picture closes and opens as it does at the aquarium's doors, and the player stands in the grotto: one lamplit cave with a pool, a shelf of old clay fish and a flat stone with a hollow in it. Others who are there can be seen.
4. **The first time**, Enid speaks four lines and gives a Clay Relic.
5. **At the stone** the button says "Altar" and opens its panel, with the rod in hand chosen already. On a phone it is as tall as the quest panel, 72% of the screen, and has two pages. At a desk the two stand side by side.

```
+--------------------------------------+
| Altar          a fee is 100 coins   X|
| [ Give a relic ]    This rod's list  |
|--------------------------------------|
| <        Stairwright Rod           > |
| Wears  Quicktide                     |
|        Lure +13        [Take it off] |
|--------------------------------------|
| (o) Clay Relic            you have 3 |
|     18 of 29 not heard yet     [See] |
| ( ) Silver Relic          you have 1 |
|     8 of 8 not heard yet       [See] |
| ( ) Two-Faced Relic             none |
| ( ) Star Relic          at level 100 |
|--------------------------------------|
| It whispers one of those 18, each as |
| likely as the next. You are asked    |
| before it takes Quicktide's place.   |
| [  Give 1 Clay Relic and 100 coins  ]|
+--------------------------------------+
```

```
+--------------------------------------+
| Altar          a fee is 100 coins   X|
|   Give a relic    [ This rod's list ]|
|--------------------------------------|
| <        Stairwright Rod           > |
|--------------------------------------|
| PLAIN                  heard 11 of 29|
| Quicktide                       worn |
|   Lure +13                           |
|             [ To another rod, 200 ]  |
| Motley                               |
|   Coats twice as often               |
|                    [ Wear it, 100 ]  |
| Short Work                           |
|   Fish tire 25% faster, Lure +4      |
|   For fish you land at once, only    |
|   the Lure counts.                   |
|                    [ Wear it, 100 ]  |
|   ...                                |
| STRONG                   heard 0 of 8|
+--------------------------------------+
```

6. **Give it.** The relic sinks into the hollow, the candles lean towards the rod, and after one second a plain line says what came. Nothing spins and nothing is shown passing by.

```
+--------------------------------------+
| It whispers: Well Fed                |
| Fish come about 15% heavier          |
|                                      |
| Your Stairwright Rod wears           |
| Quicktide: Lure +13                  |
|                                      |
| [          Keep Quicktide          ] |
| [           Take Well Fed          ] |
|                                      |
| Well Fed is on this rod's list now,  |
| whichever you choose.                |
+--------------------------------------+
```

   The two buttons stand one above the other, the same size and colour, and neither can be pressed for the first 0.4 seconds, as with the choices when talking to people.

   **A bare rod is asked too when the enchant has a price.** Then the buttons are "Leave it bare" and "Take Thin Ice", with "Its price: Control -14" above them. Only an enchant without a price goes on a bare rod by itself.
7. **By day** the stone sleeps. The panel works and so do "Wear it" and "Take it off", and in place of the button to give stands "It wakes at dusk, in 7 min".
8. **To another rod.** Under the worn enchant, "To another rod" lists the player's rods. The enchant goes there with its place on the list; what that rod wore stays on that rod's list.
9. **Off again.** "Take it off" costs nothing, at any hour, and leaves the rod bare. The enchant stays on the list.
10. **Enid** sells relics: her button says "Relics".
11. **Afterwards** the enchant shows under the rod's name in the bag, at the altar and on the rod itself: a strong enchant gives off a few sparks of its own colour, which others see too.

The panel says what the player will see, and puts the number behind it in a smaller line: under "40% of its moves pull a fish in, if you are on it" stands "Each worth 0.8 s on the fish".

At a desk the panel is worked with the mouse, or with the arrows, Tab and Enter; Escape closes it. If the player leaves with a question unanswered, it waits for them, for days if need be, and nothing else can be drawn until it is answered.

### 5.2 Relics

| Relic | Pool | Comes up | Certain by | From level | Used at level | Sold by Enid | At the workbench |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Clay | 29 plain | 1 in 350 | 1,050 fish | 20 | 30 | 2,500 coins from 30 | from level 30: 15 plain parts and 500 coins |
| Silver | 8 strong | 1 in 2,000 | 6,000 fish | 45 | 30 | 40,000 coins from 60 | from level 60: 4 Clay, 1 Drowned Silver and 25,000 coins |
| Two-Faced | 7 with a price | 1 in 1,200 | 3,600 fish | 45 | 30 | never | from level 45: 4 Mask Shards, 1 Clay, 1 Spirit Wax and 5,000 coins |
| Star | 8 for the second slot | 1 in 10,000 | 30,000 fish | 100 | 100 | never | from level 100: 3 Silver, 8 rare parts and 300,000 coins |

The odds of the Clay, Silver and Star Relics are Fisch's own. A relic comes **beside** the fish and never in its place, from any water, by day and night. For somebody who plays two hours a day, about 8 Clay and 1 Silver come up between level 30 and 60, and on the whole way from 30 to 300 about 110 Clay, 19 Silver, 32 Two-Faced and 3 Star Relics.

The bench is no cheaper than Enid, only another way. A Silver Relic made there costs its 25,000 coins, four Clay that Enid sells for 10,000, and a Drowned Silver, which takes about 150 catches.

### 5.3 What the altar asks

**One fee is 1% of the price of the dearest rod the player owns**, and at least 100 coins. It is the same whichever rod lies on the stone, and stands once at the top of the panel.

| | Coins | When |
| --- | --- | --- |
| Give a relic | one fee | 18:00 to 5:00 |
| Wear another from the rod's list | one fee | any hour |
| Carry an enchant to another rod | two fees | any hour |
| Take it off | nothing | any hour |

| The dearest rod owned | A fee | | The dearest rod owned | A fee |
| --- | --- | --- | --- | --- |
| Up to the Stairwright Rod (10,000) | 100 | | Ferrypole, in the Fen (75,000) | 750 |
| Mosaic (worth 14,000) | 140 | | Fourwater (worth 110,000) | 1,100 |
| Gullwake (worth 18,000) | 180 | | Moonrake, in the Fen (200,000) | 2,000 |
| Reefheart (30,000) | 300 | | A rod of 2,000,000 | 20,000 |

Why not the rod on the stone: then the cheapest way would be to draw everything on the Driftwood Rod at 100 coins a time and to carry the good one over, a chore that the numbers would ask of everybody.

Crafted, quest, boss and guild rods have no price in the shop, so each says what it is `worth`. The guild's Manyhands Rod says 75,000. A `worth` far above what the player can buy at that level would raise their fee overnight, so keep it near the price of the best rod in the shop then. A fee that grows with the player's rods keeps its weight all the way up, where a flat one would be nothing.

### 5.4 The rules of the list

- A pool holds, for each rod, the enchants that the rod has drawn **least often**. At first that is all of them; one drawn is out until all have been drawn; then all are in again.
- Every enchant still in has the same chance. The page shows which those are.
- The one the rod wears is not drawn while any other is in.
- The pool says the slot. Plain, strong and bargain share the first slot, so a rod wears one of those. The Star Relic's go in the second, and the first of them opens it, for that rod.
- To wear another from the list costs a fee and no relic, and works between the three pools of the first slot.
- To carry one to another rod takes it off the first rod's list (the count goes down by one) and puts it on the other's. So one relic is one enchant for ever: nothing is copied. A second-slot enchant opens the second slot of the rod it goes to.
- The player is asked before anything takes the place of what the rod wears, and before anything with a price goes on. That is one rule in the code, `asksFirst`.

| Pool | A certain enchant, average and worst | Any of 3 liked | Any of 5 liked |
| --- | --- | --- | --- |
| 29 plain | 15 and 29 relics | 7.5 and 27 | 5 and 25 |
| 8 strong, or 8 for the second slot | 4.5 and 8 | 2.3 and 6 | 1.5 and 4 |
| 7 with a price | 4 and 7 | 2 and 5 | 1.3 and 3 |

### 5.5 The 52 enchants

**How to read the tables.** Four waters with the rod a player has there: **LQ** is the Lamplighter Rod on Lanternquay, **CS** the Stairwright Rod and **CS late** the Reefheart Rod on Coral Steps, **Fen** the Moonrake Rod, the best of the Fen's plan, in its everyday village with no bell ringing. In each cell the pair before the semicolon is for a player who has mastered nothing. The pair after it is for one who has mastered every Common and Uncommon fish there, and so lands them at once with no fight. In a pair, the first number is what the enchant adds to coins an hour and the second to XP an hour, in percent, over the same rod without it. **c+18** means 18 more clean catches in a hundred.

The stand-in behind them reacts in a quarter of a second and works the reel all the time.

"Learned by" names the function that must know it. `gearOf` is new (section 4.4); the others exist today, but for `rollDrops` and `rollSecond`.

**The middle one of each pool**, coins/XP. This is what the pools were balanced to, and what the check of section 9.4 holds:

| Pool | | LQ | CS | CS late | Fen |
| --- | --- | --- | --- | --- | --- |
| Plain | nothing mastered | 10/9 | 10/10 | 10/11 | 9/9 |
| | mastered | 9/8 | 10/9 | 10/10 | 10/10 |
| Strong | nothing mastered | 25/14 | 25/14 | 22.5/14.5 | 22.5/13 |
| | mastered | 27/13.5 | 28/13.5 | 24.5/15 | 24.5/14 |
| With a price | nothing mastered | 19/17 | 21/16 | 22/17 | 22/28 |
| | mastered | 15/10 | 15/13 | 19/16 | 22/22 |
| Second slot | nothing mastered | 6.5/6 | 7/7 | 8/7 | 7.5/6 |
| | mastered | 7/6.5 | 8/7.5 | 8.5/8.5 | 8.5/8 |

**Help at the reel fades with mastery, and every such enchant carries something that does not.** Seventeen of the 52 work through the reel. From 200 catches a Common or Uncommon fish is landed with no fight, and then a faster reel is worth nothing for it. In the first draft some of them lost nearly all they gave. So each now has a few points of Lure beside its idea, and the panel says so: "For fish you land at once, only the Lure counts." Headway and Short Work on the Stairwright Rod now keep least, about half of what they were worth.

**A slower hand** gets as much or more. Measured again with 0.4 of a second in place of a quarter, in the Fen: Sleeping Sea +24/+39 with 31 more clean catches in a hundred (against +16/+19), Thunderhand +30/+36 (+27/+28), Surehand +12/+21 (+8/+10), Easy Water +13/+23 and Oakheart +11/+19 (+8/+10 each), Stage Fright +11/+20 (+8/+9), Short Work +16/+21 (+14/+16). Two are worth clearly less in slow hands: On a Roll, because the run breaks more often (+1 on the Stairwright Rod and +8 in the Fen, against +4 and +15), and Rude Awakening, which makes the fish wilder (+12/-10 against +17/-6). What does not touch the reel came out within two points.

**Plain: the Clay Relic (29)**

| Name | What a player reads | Data (`gives`) | Learned by | LQ | CS | CS late | Fen | Follows |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Quicktide | Lure +13 | stats { lure 13 } | `gearOf` | +11/+11 ; +14/+14 | +11/+11 ; +15/+15 | +12/+12 ; +17/+17 | +13/+13 ; +17/+17 | Hasty |
| Wishbone | Luck +28, Shiny 50% more often | stats { luck 28 }; shiny 1.5 | `gearOf`, `rollVariant` | +19/+5 c-2 ; +19/+5 | +17/+4 c-3 ; +17/+4 | +14/+4 c-3 ; +13/+4 | +6/+1 ; +6/+1 | Lucky |
| Surehand | Control +14, Lure +6 | stats { control 14, lure 6 } | `gearOf` | +6/+9 c+6 ; +7/+8 | +8/+15 c+18 ; +8/+10 | +9/+14 c+15 ; +9/+10 | +8/+10 c+6 ; +9/+10 | Controlled |
| Easy Water | Calm +20, Lure +6 | stats { calm 20, lure 6 } | `gearOf` | +6/+9 c+6 ; +7/+8 | +8/+15 c+19 ; +8/+10 | +9/+15 c+16 ; +9/+11 | +8/+10 c+6 ; +9/+11 | Resilient |
| Seaworthy | Lure +6, Luck +8, Control +4, Calm +4 | stats { lure 6, luck 8, control 4, calm 4 } | `gearOf` | +10/+9 c+3 ; +11/+8 | +11/+11 c+9 ; +12/+9 | +11/+11 c+7 ; +12/+11 | +8/+9 c+4 ; +10/+10 | Quality |
| Oakheart | Strength x4, Control +12, Lure +6 | strength 4; stats { control 12, lure 6 } | `gearOf` | +6/+8 c+6 ; +7/+7 | +8/+14 c+16 ; +8/+9 | +8/+13 c+13 ; +9/+10 | +8/+10 c+6 ; +9/+10 | Unbreakable |
| Night Owl | Luck +18, and Lure +12 from dusk to dawn | stats { luck 18 }; when { time dusk/night, stats { lure 12 } } | `gearOf` | +15/+8 c-1 ; +16/+9 | +14/+7 c-2 ; +15/+9 | +14/+8 c-2 ; +15/+10 | +8/+6 ; +9/+8 | own |
| Sunny Side | Lure +8, and +8 more from dawn to dusk | stats { lure 8 }; when { time dawn/day, stats { lure 8 } } | `gearOf` | +10/+10 ; +13/+13 | +10/+10 ; +14/+14 | +11/+11 ; +16/+16 | +12/+12 ; +16/+16 | own |
| Rainglad | Lure +8, and +12 more in rain, fog or storm | stats { lure 8 }; when { weather rain/fog/storm, stats { lure 12 } } | `gearOf` | +11/+11 ; +14/+14 | +11/+11 ; +15/+15 | +12/+12 ; +17/+17 | +13/+13 ; +17/+17 | Storming, Breezed |
| Sea Legs | Lure +9, and +9 more out on the open sea | stats { lure 9 }; when { area open-sea, stats { lure 9 } } | `gearOf` | +7/+7 ; +9/+9 | +7/+7 ; +10/+10 | +8/+8 ; +11/+11 | +9/+9 ; +11/+11 | own |
| Short Work | Fish tire 25% faster, Lure +4 | reel { fill 1.25 }; stats { lure 4 } | `reelSetup`, `gearOf` | +9/+10 c+4 ; +5/+6 | +12/+16 c+11 ; +6/+8 | +13/+17 c+10 ; +8/+9 | +14/+16 c+4 ; +11/+12 | Steady |
| Headway | Every fight starts with the reel 15% fuller, Lure +4 | reel { start 0.15 }; stats { lure 4 } | `reelSetup`, `gearOf` | +9/+10 c+4 ; +5/+6 | +11/+16 c+11 ; +6/+7 | +13/+17 c+10 ; +8/+9 | +15/+16 c+4 ; +11/+12 | own |
| Sharp Tug | Lure +6. 40% of its moves pull a fish in, if you are on it | strike { chance 0.4, seconds 0.8 }; stats { lure 6 } | `createFishPath`, `stepReel`, `gearOf` | +10/+10 c+2 ; +7/+8 | +10/+11 c+3 ; +8/+8 | +11/+13 c+3 ; +9/+10 | +15/+16 c+2 ; +13/+13 | Chaotic (its slash) |
| Stage Fright | 40% of a fish's moves come 1.5 s late, Lure +6 | hold { chance 0.4, seconds 1.5 }; stats { lure 6 } | `createFishPath`, `gearOf` | +6/+8 c+5 ; +7/+8 | +8/+14 c+14 ; +8/+10 | +8/+13 c+12 ; +9/+11 | +8/+9 c+5 ; +9/+10 | Chronos |
| On a Roll | Lure +1.5 for each clean catch in a row, up to +15 | streak { lure 1.5, most 10, back 2 } | `gearOf`, the room's count | +12/+12 ; +16/+16 | +4/+4 ; +17/+17 | +10/+10 ; +20/+20 | +15/+15 ; +20/+20 | Momentum |
| Soft Hands | A clean catch forgives twice as much, Lure +6 | reel { slack 2 }; stats { lure 6 } | `reelSetup`, `gearOf` | +6/+10 c+9 ; +7/+8 | +7/+19 c+29 ; +8/+11 | +8/+16 c+23 ; +9/+12 | +6/+9 c+7 ; +8/+10 | own |
| Well Fed | Fish come about 15% heavier | heavier 1.5 | `rollWeight` | +15/0 ; +15/0 | +16/0 ; +16/0 | +16/0 ; +16/0 | +16/0 ; +16/0 | Sea King |
| Tall Tale | Giants 3 times as often, the rest a little heavier | giants 3; heavier 1.15 | `rollWeight` | +12/0 ; +12/0 | +13/0 ; +13/0 | +13/0 ; +13/0 | +13/0 ; +13/0 | own |
| Motley | Coats twice as often | coats 2 | `gearOf` | +15/0 ; +15/0 | +15/0 ; +16/0 | +12/0 ; +12/0 | +12/0 ; +12/0 | Mutated |
| Good Knots | Turns 16% of plain fish Ropebound | coat { id ropebound, chance 0.16 } | `rollVariant` | +14/0 ; +14/0 | +14/0 ; +14/0 | +9/0 ; +9/0 | +10/0 ; +10/0 | Abyssal (its coat) |
| Magpie | Shiny twice as often, Lure +5 | shiny 2; stats { lure 5 } | `rollVariant`, `gearOf` | +8/+4 ; +9/+5 | +8/+4 ; +10/+5 | +9/+4 ; +11/+6 | +9/+5 ; +11/+6 | Blessed |
| Small Miracle | Blessed 3 times as often, Luck +5 | blessed 3; stats { luck 5 } | `rollVariant`, `gearOf` | +10/+1 ; +10/+1 | +10/+1 c-1 ; +10/+1 | +10/+1 c-1 ; +10/+1 | +8/0 ; +8/0 | own |
| Two by Two | 10% of catches bring a second fish | second 0.1 | `rollSecond` | +10/+10 ; +10/+10 | +10/+10 ; +10/+10 | +10/+10 ; +10/+10 | +10/+10 ; +10/+10 | Ghastly |
| Old Hand | XP +30% | xp 1.3 | `catchXp` | 0/+30 ; 0/+30 | 0/+30 ; 0/+30 | 0/+30 ; 0/+30 | 0/+30 ; 0/+30 | Clever |
| Quick Study | XP +12%, Lure +7 | xp 1.12; stats { lure 7 } | `catchXp`, `gearOf` | +6/+18 ; +7/+20 | +6/+18 ; +8/+20 | +6/+19 ; +8/+21 | +7/+19 ; +9/+22 | Insight |
| Waste Not | Half your bait comes back, bait works 25% better, Lure +7 | bait { kept 0.5, stronger 1.25 }; stats { lure 7 } | `FishingHost.bite`, `drawWithBait`, `gearOf` | +6/+6 ; +7/+7 | +6/+6 ; +8/+8 | +6/+6 ; +8/+8 | +7/+7 ; +9/+9 | Scrapper |
| Beachcomber | Parts twice as often, Lure +7 | parts 2; stats { lure 7 } | `rollDrops`, `gearOf` | +6/+6 ; +7/+7 | +6/+6 ; +8/+8 | +6/+6 ; +8/+8 | +7/+7 ; +9/+9 | Scavenger |
| Dinner Bell | Stirs bosses twice as fast, fish tire 20% faster, Lure +4 | stir 2; reel { fill 1.2 }; stats { lure 4 } | the boss meter (3.6), `reelSetup`, `gearOf` | +8/+9 c+3 ; +5/+5 | +10/+13 c+9 ; +6/+7 | +11/+14 c+8 ; +7/+8 | +12/+14 c+3 ; +10/+11 | Hunter |
| Open All Hours | Fish out of their hour or season bite 60% more often | outOfHours 1.6 | `inSeason` | +12/+3 c-2 ; +12/+3 | +16/+5 ; +15/+4 | +16/+6 ; +15/+4 | +12/+5 ; +11/+4 | Wormhole, made mild |

What the numbers do not show: Sea Legs is worth +16 to +18% of both out at sea, where its second half counts. On a Roll grows with the player: a species already mastered is landed at once and counts as clean. Beachcomber is for the workbench. Waste Not is for those who always use bait: with one at 10 coins a piece on every cast, it leaves them 32% more an hour. Dinner Bell is the only one that hurries a boss.

**Strong: the Silver Relic (8)**

| Name | What a player reads | Data (`gives`) | Learned by | LQ | CS | CS late | Fen | Follows |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Full Sail | Lure +18, Luck +14 | stats { lure 18, luck 14 } | `gearOf` | +25/+19 c-1 ; +29/+23 | +24/+18 c-2 ; +30/+24 | +25/+20 c-2 ; +33/+28 | +22/+20 ; +28/+26 | Divine, Mystical |
| Sleeping Sea | Control +16, Calm +24, Lure +12 | stats { control 16, calm 24, lure 12 } | `gearOf` | +13/+18 c+10 ; +14/+17 | +17/+33 c+35 ; +17/+21 | +18/+29 c+26 ; +19/+23 | +16/+19 c+7 ; +19/+21 | Herculean |
| Whale of a Time | Fish 20% heavier, Giants 2.5 times as often, Strength x10 | heavier 1.7; giants 2.5; strength 10 | `rollWeight`, `gearOf` | +25/0 ; +25/0 | +26/0 ; +26/0 | +26/0 ; +26/0 | +27/0 ; +27/0 | Sea Overlord |
| Shoalmate | 20% of catches bring a second fish | second 0.2 | `rollSecond` | +20/+20 ; +20/+20 | +20/+20 ; +20/+20 | +20/+20 ; +20/+20 | +20/+20 ; +20/+20 | Anomalous |
| Harlequin | Coats 2.5 times as often, Lure +5 | coats 2.5; stats { lure 5 } | `gearOf` | +28/+4 ; +29/+5 | +28/+4 ; +30/+5 | +23/+4 ; +25/+6 | +23/+5 ; +25/+6 | Quantum |
| Forgefire | Turns 10% of plain fish Forgemarked, Lure +5 | coat { id forgemarked, chance 0.1 }; stats { lure 5 } | `rollVariant`, `gearOf` | +32/+4 ; +33/+5 | +30/+4 ; +33/+5 | +22/+4 ; +24/+6 | +23/+5 ; +25/+6 | Quantum |
| One Eye Open | Luck +30, Lure +6, Shiny and Blessed twice as often | stats { luck 30, lure 6 }; shiny 2; blessed 2 | `gearOf`, `rollVariant` | +33/+10 c-2 ; +34/+12 | +30/+10 c-4 ; +32/+11 | +27/+9 c-3 ; +29/+11 | +19/+7 ; +20/+8 | Immortal |
| Thunderhand | Lure +12. 60% of its moves pull a fish in, if you are on it | strike { chance 0.6, seconds 0.8 }; stats { lure 12 } | `createFishPath`, `stepReel`, `gearOf` | +18/+19 c+2 ; +14/+15 | +18/+20 c+4 ; +16/+16 | +21/+23 c+4 ; +18/+19 | +27/+28 c+3 ; +24/+25 | Piercing |

None of the eight earns fewer coins than Quicktide anywhere, so a Silver Relic is never a step down.

**With a price attached: the Two-Faced Relic (7)**

The price is shown beside the gain, always, before and after it is taken. None is a pure loss: Fisch has three that only harm, and we leave those out.

| Name | What a player reads | Its price | Data (`gives`) | Learned by | LQ | CS | CS late | Fen | Follows |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Thin Ice | Fish tire 60% faster, Lure +8 | Control -14 | reel { fill 1.6 }; stats { lure 8, control -14 } | `reelSetup`, `gearOf` | +17/+17 c+2 ; +10/+10 | +21/+25 c+8 ; +12/+13 | +24/+27 c+6 ; +15/+16 | +28/+29 c-1 ; +22/+22 | Fractured |
| Greedy Guts | Fish come about 35% heavier | Lure -10 | heavier 2.6; stats { lure -10 } | `rollWeight`, `gearOf` | +25/-7 ; +23/-8 | +28/-7 ; +25/-9 | +26/-8 ; +23/-10 | +27/-8 ; +24/-10 | Greed |
| Rude Awakening | Luck +30, Shiny and Blessed 3 times as often | Calm -16 | stats { luck 30, calm -16 }; shiny 3; blessed 3 | `gearOf`, `rollVariant` | +34/+2 c-7 ; +35/+4 | +30/-1 c-13 ; +32/+3 | +25/-4 c-17 ; +27/0 | +17/-6 c-13 ; +17/-4 | own |
| Haste and Waste | Lure +26 | Fish about 15% lighter | stats { lure 26 }; heavier 0.65 | `gearOf`, `rollWeight` | +6/+24 ; +12/+31 | +5/+24 ; +14/+35 | +8/+27 ; +19/+41 | +8/+28 ; +17/+39 | own |
| Labour of Love | XP +60% | Lure -12 | xp 1.6; stats { lure -12 } | `catchXp`, `gearOf` | -8/+47 ; -10/+44 | -8/+47 ; -11/+43 | -9/+46 ; -12/+41 | -10/+45 ; -12/+41 | own |
| Bull at a Gate | Lure +12. Every move pulls a fish in, if you are on it | Calm -20 | strike { chance 1, seconds 0.8 }; stats { lure 12, calm -20 } | `createFishPath`, `stepReel`, `gearOf` | +19/+19 c-4 ; +15/+15 | +18/+16 c-7 ; +15/+15 | +20/+17 c-10 ; +18/+17 | +31/+30 c-5 ; +27/+27 | Rage |
| Fool's Gold | Coats 3 times as often | XP -20% | coats 3; xp 0.8 | `gearOf`, `catchXp` | +30/-20 ; +30/-20 | +29/-20 ; +30/-20 | +22/-20 ; +22/-20 | +22/-20 ; +22/-20 | own |

**For the second slot: the Star Relic (8)**

| Name | What a player reads | Data (`gives`) | Learned by | LQ | CS | CS late | Fen | Follows |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Nudge | Lure +9 | stats { lure 9 } | `gearOf` | +7/+7 ; +9/+9 | +7/+7 ; +10/+10 | +8/+8 ; +11/+11 | +9/+9 ; +11/+11 | Overclocked |
| Lucky Penny | Luck +12, Lure +6 | stats { luck 12, lure 6 } | `gearOf` | +12/+7 c-1 ; +13/+8 | +11/+7 c-1 ; +13/+8 | +11/+7 c-1 ; +13/+9 | +8/+6 ; +9/+8 | own |
| Wink | Shiny twice as often, Lure +4 | shiny 2; stats { lure 4 } | `rollVariant`, `gearOf` | +8/+3 ; +8/+4 | +7/+3 ; +9/+4 | +8/+3 ; +9/+5 | +8/+4 ; +9/+5 | Glittered |
| Second Helping | Fish come about 10% heavier | heavier 1.3 | `rollWeight` | +10/0 ; +10/0 | +10/0 ; +10/0 | +10/0 ; +10/0 | +10/0 ; +10/0 | Sea Prince |
| Footnote | XP +10% | xp 1.1 | `catchXp` | 0/+10 ; 0/+10 | 0/+10 ; 0/+10 | 0/+10 ; 0/+10 | 0/+10 ; 0/+10 | Wise |
| Limpet | Off the fish, the reel empties 30% slower. Lure +6 | reel { drain 0.7 }; stats { lure 6 } | `reelSetup`, `gearOf` | +5/+5 c+1 ; +6/+6 | +6/+7 c+2 ; +7/+7 | +6/+7 c+1 ; +8/+8 | +6/+6 ; +8/+8 | Tenacity |
| Caught Napping | Fish lie still for the first 2 s of a fight, Lure +6 | nap 2; stats { lure 6 } | `createFishPath`, `gearOf` | +6/+8 c+7 ; +6/+7 | +7/+13 c+17 ; +7/+8 | +8/+12 c+12 ; +8/+9 | +7/+8 c+4 ; +8/+9 | Cryogenic |
| Loose Thread | Parts 50% more often, Lure +6 | parts 1.5; stats { lure 6 } | `rollDrops`, `gearOf` | +5/+5 ; +6/+6 | +5/+5 ; +6/+6 | +5/+5 ; +7/+7 | +6/+6 ; +7/+7 | own |

Nothing here breaks the caps. Luck in these enchants adds to the rod's lasting Luck, as a rod's own does, and leaves the cap of 2 times on temporary luck alone. No enchant changes a sale price; the coats do, and stay under 25 times. Luck is worth less on the luckiest rods, because each rarity has a most it can reach (`CATCH_ODDS`): Wishbone gives +17% coins on the Stairwright Rod and +6% on the Moonrake. Past the Fen, relics are better spent on weight, coats and the reel, and the panel should not pretend otherwise.

**Left out on purpose:** enchants that cost the player health for a coat, one that puts two coats on a fish, one that brings fish from anywhere (Open All Hours is the mild form: only fish of this very water, out of their hour), and the three that only harm.

### 5.6 Two new coats

| Coat | Price | From | Look |
| --- | --- | --- | --- |
| Ropebound | 2 times | Good Knots | Tarred cord laid over the scales in crossing bands, straw and brown |
| Forgemarked | 4 times | Forgefire | Dark iron scales with seams that still glow |

Both were on the bible's list of coats to come from rods and enchants. They count in the book like the others: 43 coats in all.

## 6. Crafting (task 3.10)

**(D)** Parts drop alongside fish. Parts needed for progression have a visible guarantee at three times the average number of catches. Recipes for rods, charms, traps, bobbers and the like. The recipe is visible early (design bible, section 6).

Everything else is **(P)**.

### 6.1 What the player does

1. From level 7, parts come up beside fish (section 4).
2. **At level 10** the banner says "The workbench and a first trap", and the goal line points a new player to it once: before the woodcutter's cottage, by the west road. By then most have what the first trap takes: three Tarred Twine and three Sea Oak.
3. **At the bench** a button says "Workbench" (Enter). The panel has a page for each area. Every recipe can be seen from the first day, also those far above the player's level.

```
+--------------------------------------+
| Workbench               1,240 coins X|
| Lanternquay  Sea  Coral Steps  Fen   |
|--------------------------------------|
| [] Wicker Pot                   trap |
|    A fish every 10 min, holds 2      |
|    Tarred Twine  7/3                 |
|    Sea Oak       5/3      100 coins  |
|                [ Follow ]  [ Make ]  |
|--------------------------------------|
| [] Bollard Rod              level 14 |
|    Fights start with the reel        |
|    10% fuller                        |
|    Sea Oak       5/8                 |
|      about 1 in 18, sure within 12   |
|    Tarred Twine  7/6                 |
|    Brass Scale   1/4                 |
|      from Brass Gurnard and 2 more   |
|                [ Follow ]            |
+--------------------------------------+
```

   Each row says what the thing does. A trap or a net says what it adds to what the player has: "Holds 3, your best holds 2", "2 more fish a haul".
4. **Make** asks once, "Make a Wicker Pot? 3 Tarred Twine, 3 Sea Oak, 100 coins", and it is done: one hammer sound, a few sparks, and the thing on the panel with "Yours. Set it from the Traps tab in your bag." No waiting time and no chance of failure.
5. **Follow** puts the recipe on the goal line under the player panel, "Bollard Rod: Sea Oak 5/8, Brass Scale 1/4", counting up as parts come. One recipe or one quest is followed at a time. When all is there it says "Bollard Rod: ready at a workbench".
6. **Bait, relics and decorations** can be made again and again, and take a count from 1 to 20: a player may want four Pot Buoys in four tanks. The rest are made once and are then the player's for good. `BENCH.again` in the game data says which kinds are which, and nothing else does.
7. The book's page of a fish that carries a part says so once the fish is caught: "Carries Brass Scale, 1 in 3."

At a desk the same panel stands in the middle, with a row's picture larger. In a list, recipes that can be made now come first, then those under the player's level, then the rest by level.

### 6.2 The recipes (P)

31 in all. "Catches it takes" is the average from an empty pouch, all parts of an area gathered together in the water that suits the scarcest, with nine in ten players done by the number in brackets. "Hours" is that average at the level it opens, with the rod a player has then. Relics and Mask Shards are not fished up in so many catches, so where a recipe asks for them they stand beside the number and are not in it.

| Level | Makes | Kind | Parts | Coins | And first | Catches it takes | Hours |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | Wicker Pot | trap | 3 Tarred Twine, 3 Sea Oak | 100 | - | 69 (103) | 0.5 |
| 10 | Glass Float | bobber | 2 Lamp Glass, 3 Tarred Twine | 100 | - | 60 (94) | 0.5 |
| 11 | 10 Changeling Grubs | bait | 2 Tarred Twine, 2 Sea Oak | 0 | - | 48 (75) | 0.4 |
| 12 | Brass Thimble | charm | 3 Brass Scale, 3 Tarred Twine | 200 | 200 catches | 142 (238) | 1.1 |
| 12 | Pot Buoy | decor | 3 Sea Oak, 3 Tarred Twine | 100 | - | 69 (103) | 0.5 |
| 14 | Bollard Rod | rod | 8 Sea Oak, 6 Tarred Twine, 4 Brass Scale | 900 | - | 184 (255) | 1.4 |
| 22 | Hand Net | net | 5 Torn Sailcloth, 4 Copper Nail, 6 Tarred Twine | 500 | - | 210 (273) | 1.6 |
| 22 | Pocket Barometer | charm | 2 Lamp Glass, 2 Brass Scale, 4 Copper Nail, 1 Mosaic Tile | 1,000 | 600 catches | 196 (298) | 1.5 |
| 30 | Slatted Pot | trap | 8 Sea Oak, 6 Copper Nail, 5 Coral Twig | 600 | - | 344 (430) | 2.6 |
| 30 | Clay Relic | relic | 5 Stair Chip, 5 Coral Twig, 5 Tarred Twine | 500 | - | 201 (260) | 1.5 |
| 30 | Mosaic Rod | rod | 8 Stair Chip, 6 Mosaic Tile, 2 Noon Glass, 1 Harbour Amber | 3,000 | - | 293 (509) | 2.2 |
| 30 | Dream Feather | charm | 1 Dream Down, 6 Coral Twig | 1,500 | half of the page of Coral Steps | 183 (366) | 1.4 |
| 30 | Little Stair | decor | 5 Stair Chip, 2 Mosaic Tile | 600 | - | 91 (137) | 0.7 |
| 33 | Gullwake Rod | rod | 8 Torn Sailcloth, 4 Long Sinew, 2 Sabre Tooth, 1 Star Iron | 4,000 | - | 215 (373) | 1.6 |
| 35 | Drift Net | net | 10 Torn Sailcloth, 8 Copper Nail, 3 Long Sinew, 6 Sea Oak | 800 | - | 303 (377) | 2.0 |
| 35 | Amber Bead | charm | 1 Harbour Amber, 2 Noon Glass, 4 Tarred Twine | 1,500 | 12 coats found | 196 (389) | 1.3 |
| 45 | Reed Cage | trap | 8 Singing Reed, 3 Rusted Latch, 8 Copper Nail, 6 Coral Twig | 1,200 | - | 398 (490) | 2.6 |
| 45 | Paper Lantern | bobber | 6 Lamp Paper, 1 Spirit Wax | 3,000 | - | 108 (157) | 0.7 |
| 45 | 25 Glowpaste | bait | 2 Lamp Paper, 1 Lamp Glass | 0 | - | 46 (78) | 0.3 |
| 45 | Lost Doorstep | decor | 2 Rusted Latch, 4 Singing Reed, 4 Stair Chip | 5,000 | - | 145 (202) | 1.0 |
| 45 | Two-Faced Relic | relic | 4 Mask Shard, 1 Clay Relic, 1 Spirit Wax | 5,000 | - | 8 (18), and 4 Mask Shards, 1 Clay | 0.1 and those |
| 45 | Ithmere's rod | rod | 12 Mask Shard, 8 Singing Reed, 8 Lamp Paper | 10,000 | - | 169 (219), and 12 Mask Shards | 1.1 and those |
| 48 | Wax Earplugs | charm | 3 Spirit Wax, 4 Lamp Paper | 5,000 | half of the page of Mistmere Fen | 75 (114) | 0.5 |
| 50 | Quiet Mask | decor | 3 Mask Shard, 4 Stair Chip | 8,000 | - | 73 (113), and 3 Mask Shards | 0.5 and those |
| none | Cinderproof Line | key | 5 Tarred Twine, 5 Coral Twig, 5 Torn Sailcloth, 5 Singing Reed | 20,000 | - | 361 (451) | 2.3 |
| 60 | Silver Relic | relic | 4 Clay Relic, 1 Drowned Silver | 25,000 | - | 149 (366), and 4 Clay | 0.9 and those |
| 60 | Ironbound Cage | trap | 1 Star Iron, 2 Sabre Tooth, 4 Rusted Latch, 12 Sea Oak | 3,000 | - | 428 (638) | 2.7 |
| 60 | Great Net | net | 12 Torn Sailcloth, 6 Long Sinew, 10 Singing Reed, 2 Sabre Tooth | 2,000 | - | 397 (492) | 2.5 |
| 60 | Fourwater Rod | rod | 1 Harbour Amber, 1 Dream Down, 1 Star Iron, 1 Drowned Silver, 4 Long Sinew, 4 Spirit Wax | 45,000 | - | 612 (958) | 3.8 |
| 60 | Little Moon | bobber | 1 Drowned Silver, 4 Lamp Paper, 2 Noon Glass | 12,000 | - | 195 (393) | 1.2 |
| 100 | Star Relic | relic | 3 Silver Relic, 2 Harbour Amber, 2 Dream Down, 2 Star Iron, 2 Drowned Silver | 300,000 | - | 1,209 (1,699), and 3 Silver | 7.6 and those |

If a player had to fish up everything themselves, the four Clay Relics included, a Silver Relic would take about 1,400 catches or 9 hours, where the line brings one in 1,979; and a Star Relic about 6,000 catches or 38 hours, where the line brings one in 9,924. So the bench turns spare parts into relics, and is not a short cut.

**Something for each step:** level 10 to 14 brings a trap, a bobber, bait, a charm, a decoration and a rod; 22 a net and a charm; 30 to 35 a trap, a rod for land and one for sea, a net, two charms, a decoration and Clay Relics; 45 to 50 a trap, a bobber, bait, a charm, two decorations, relics and the boss's rod; 60 the best trap and net, a rod, a bobber and Silver Relics; 100 the Star Relic. Each later area adds its own five parts and about six recipes, so there is no gap to fill now.

**The one recipe the main path needs** is the Cinderproof Line, the gate of the Caldera (design bible, section 8: "a crafted heat-proof line"). **It asks for no level of its own**, because the bible says that levels open tools and never places. Its parts are the gate: the plainest of each water, the last of them from the Fen. Its worst case is 54 fish for each of 5 parts in each of 4 waters, 1,080 catches or about 6.8 hours, and both parts and count are on the bench from the first day. The data check holds the rule: whatever a key thing opens, its recipe has no level above the bench's own.

**Charms stay earned.** The bible says charms are earned and never bought or traded. Parts will be traded (3.14), so a charm's recipe always also asks for something the player did: catches, half a page, or coats found. The data check refuses a charm without one.

**The boss's rod** is only a recipe here: 12 Mask Shards, which is six wins at two a win, and nothing in it but the shards stands for a win. That is why shards are never traded (section 4.3). Its name, numbers and look belong to Ithmere (task 3.7); until then it is "Ithmere's rod" and its id is `ithmere-rod`.

### 6.3 What is made (P)

**Rods.** One clear idea each. "Worth" is for the altar's fee and nothing else.

| Rod | Level | Lure | Luck | Control | Calm | Strength | Its idea | Worth |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bollard Rod | 14 | 20 | 24 | 16 | 16 | 800 kg | Steady: every fight starts with the reel 10% fuller | 3,000 |
| Mosaic Rod | 30 | 28 | 30 | 10 | 10 | 1,200 kg | Coats 50% more often | 14,000 |
| Gullwake Rod | 33 | 32 | 38 | 12 | 12 | 4,000 kg | In a shoal, fish bite in 40% of the time, where others need 60% | 18,000 |
| Fourwater Rod | 60 | 50 | 105 | 24 | 24 | 6,000 kg | 25% of its moves pull a fish in, if you are on it | 110,000 |

Beside the rods sold at the same time, an hour of fishing with nothing mastered:

| Where | Rod | Coins | XP | Clean |
| --- | --- | --- | --- | --- |
| Lanternquay | Lamplighter, 2,500 coins | 3,598 | 4,912 | 89% |
| | **Bollard** | 3,736 | 5,244 | 95% |
| Coral Steps | Stairwright, 10,000 coins | 3,890 | 6,210 | 61% |
| | **Mosaic** | 3,954 | 5,825 | 54% |
| | Reefheart, 30,000 coins | 5,812 | 7,645 | 73% |
| Open sea, outside shoals | Stairwright | 4,280 | 5,807 | 76% |
| | **Gullwake** | 4,810 | 5,852 | 71% |
| | Reefheart | 7,073 | 7,174 | 88% |
| The Fen, as planned | Ferrypole, 75,000 coins | 8,399 | 11,020 | 87% |
| | **Fourwater** | 8,995 | 11,864 | 90% |
| | Moonrake, 200,000 coins | 11,881 | 12,539 | 93% |

So each is a real choice beside the rod sold then, and the best rod in the shop stays the best. In the first draft the Bollard Rod earned less than the Lamplighter, for more work; it is now a little better in every way, two levels later.

**Charms.** They go in the same three slots as the nine there are.

| Charm | Level | Gives | Also needs |
| --- | --- | --- | --- |
| Brass Thimble | 12 | Every fight starts with the reel 5% fuller | 200 catches |
| Pocket Barometer | 22 | Lure +10 in rain, fog, wind and storm | 600 catches |
| Dream Feather | 30 | Fish lie still for the first 1.5 s of a fight | Half of the page of Coral Steps |
| Amber Bead | 35 | Blessed 50% more often | 12 coats found |
| Wax Earplugs | 48 | Calm +8 | Half of the page of the Fen |

**The rest.**

| Thing | What it is |
| --- | --- |
| Glass Float, Paper Lantern, Little Moon | Bobbers. For looks only, like all bobbers |
| Pot Buoy, Little Stair, Lost Doorstep, Quiet Mask | Decorations for a tank, all ornaments, as many of each as a player cares to make |
| 10 Changeling Grubs, 25 Glowpaste | Bait that otherwise costs 10 and 12 coins a piece, for parts to spare |
| Cinderproof Line | A key thing: owned once, opens the Caldera (task 4.x) |
| Clay, Two-Faced, Silver and Star Relics | For the altar. This is where spare parts go in the end |

### 6.4 The bench's places (P)

| Where | The bench stands at | The player stands at |
| --- | --- | --- |
| Lanternquay, before Gideon's cottage | -12.6, 0.9 | -12.6, 1.9, within 2 m |
| Coral Steps, past Corin's stall | 124.4, 388.4, on the first step | 124.4, 389.4, within 2 m |
| Mistmere Fen, Kiln Bank: Linnet's own bench, 40 m from the dock | 25.6, -9.2 from that island's middle, as its plan has it | -289.7, -244.5 in the sea, within 2 m, once the island is there (3.2) |

Gideon should say so: one of his three lines becomes "The bench by my door is for anybody. Bring your own wood." The spots on Lanternquay and Coral Steps were tried on the walk map and are free. How the model sits beside the cottage and the stall still has to be looked at in the game.

In the Fen nothing has to be built. Linnet mends masks with gold at a bench of her own, the model `mender-bench`, and the Fen's plan has her join the boss's shards. So whoever makes Ithmere's rod stands beside her, and the 10,000 coins of that recipe are her gold. The spot is 2.9 m inside the bank's edge and 2.8 m from her, on that plan's outlines; the button goes to the nearer of the two, as everywhere.

## 7. Crab traps and boat nets (task 3.11)

**(D)** Traps catch the same fish as the water they lie in, for half the XP, and wait for the player. Nets on boats catch only Common and Uncommon fish, for half the XP, and never a Shiny.

Everything else is **(P)**.

### 7.1 Traps: what the player does

1. **Make one** at the workbench: the Wicker Pot, at level 10. A kind is made once and is then theirs for good. It fills every place they have: with two places, two Wicker Pots can lie out.
2. **Set it.** Stand by any water (a beach, a dock, a pool on its own step, the deck of a boat lying still), open the **Traps** tab of the bag, choose bait or none, and press "Set here". The trap drops 2.5 m ahead with a plunk, and a buoy floats over it. Others see the buoy. From then on, wherever a place is free and there is water ahead, a button in the world says "Set a trap": it lets down the same kind with the same bait as last time.
3. **Leave it.** It takes in a fish every 7 to 10 minutes by the real clock, until it is full. It goes on while the player is elsewhere or away from the game. Nothing in it is ever lost, however long it lies there.
4. **Come back.** The player's traps are marked on the sea chart, with a small "2/3" beside each. Within 3.5 m of the player, or of the side of the boat they are aboard, a button says "Empty trap (2)", or "Empty all (7)" when several are in reach. The fish go into the bag, as many as fit, and one card lists them all:

```
+--------------------------------------+
| From 3 traps                         |
| [] Kelp Wrasse        0.8 kg   +10 XP|
| [] Pier Darter        0.1 kg   +10 XP|
|    New to your book!                 |
| [] Kelp Wrasse        1.1 kg   +10 XP|
| ... and 4 more                       |
|                                      |
| [ Same bait again ]           [ OK ] |
+--------------------------------------+
```

   "Same bait again" puts back into each of them the bait it had, as far as the bag has some.
5. **Bait it**, take it up, or choose another kind, from the same tab:

```
+--------------------------------------+
| Bag                                X |
| Fish  Rods  Bait  Parts  Traps  ...  |
|--------------------------------------|
| 2 of 3 out                           |
| 1  Wicker Pot, Harbour          2/2  |
|    Full. Shore Shrimp, 14 left       |
| 2  Slatted Pot, the Lagoon      1/3  |
|    Next in 6 min                     |
| 3  free        a 4th at level 26     |
|--------------------------------------|
| Slatted Pot   holds 3, up to 100 kg  |
| Bait          [ Shore Shrimp  > ]    |
|              [ Set here ]            |
+--------------------------------------+
```

**When the map changes** under a trap, so that nobody can reach the place any more, the tab says so and offers "Bring it back" from wherever the player is. The fish in it go into the bag as usual. Without that, a change to an island would take a place away for good.

### 7.2 Traps: the numbers

| Trap | From level | Coins to make | A fish every | Holds | Heaviest kind of fish | Full after |
| --- | --- | --- | --- | --- | --- | --- |
| Wicker Pot | 10 | 100 | 10 min | 2 | 10 kg | 20 min |
| Slatted Pot | 30 | 600 | 10 min | 3 | 100 kg | 30 min |
| Reed Cage | 45 | 1,200 | 8 min | 3 | 1,000 kg | 24 min |
| Ironbound Cage | 60 | 3,000 | 7 min | 4 | any | 28 min |

| | |
| --- | --- |
| Places | 1 at level 10, 2 at 14, 3 at 22, 4 at 26 |
| Apart | 1.5 m from the player's other traps. Two players' traps may share a spot |
| Let down | 2.5 m ahead. Reached from 3.5 m, so that whoever stands at the very end of a dock can reach what they let down there |
| Bait | up to 20 pieces, one for each fish, for its draw and its coat only. A trap has no Lure, Luck or reel for the rest |
| A night away | fills the traps once: 16 fish at the very most |

**What comes up.** The same fish, by the same tables, that the line would bring there with no luck, under a clear sky, at an hour drawn by chance and in the season of the moment the fish got in. Each fish keeps that moment, also when some of the others were taken out before it. A fish whose lightest is over the trap's weight stays out. About 7 in 10 are Common, 2 Uncommon, and 1 in 15 Rare; an Epic is one in a hundred. In the Fen's Sunken Green, which has no Uncommon, 9 in 10 are Common. The three fish of the Fen that bite only while its bell rings never come up in a trap or a net.

The fish of a trap are decided from a seed that it got when it was let down, so opening the panel, leaving and coming back cannot change them. Bait can only be put into an empty trap: otherwise a player could look at the clock, count the fish and choose the bait afterwards.

| Water | A fish in the Wicker Pot | In the best trap | | Water | In the Wicker Pot | In the best trap |
| --- | --- | --- | --- | --- | --- | --- |
| Shallows | 17 coins, 12 XP | 17, 12 | | Channels | 19 coins, 14 XP | 23, 14 |
| Harbour | 17, 12 | 19, 13 | | Reef | 19, 14 | 22, 14 |
| Rocks | 23, 13 | 23, 13 | | The Deep | 14, 12 | 32, 15 |
| Pools | 16, 15 | 16, 15 | | Drowned Lanes | 22, 18 | 24, 18 |
| Lagoon | 20, 16 | 23, 17 | | Candlereeds | 21, 17 | 21, 17 |
| Drop-off | 20, 16 | 25, 17 | | Sunken Green | 19, 17 | 23, 17 |

**Is a better trap worth making?** With four out in an average water, emptied as soon as they are full:

| | More coins an hour | More after a night away | Its coins are back after |
| --- | --- | --- | --- |
| Slatted Pot, over the Wicker Pot | 66 | 110 | 9 hours of play, or half a week with the nights |
| Reed Cage, over the Slatted Pot | 156 | 9 | 8 hours, or a week |
| Ironbound Cage, over the Reed Cage | 104 | 94 | 29 hours, or two weeks |

A week here is seven hours of play and seven nights. In the first draft the late traps cost ten times as much and never paid. In coins they are cheap now, because their price is the parts.

### 7.3 Nets: what the player does

1. **Make one** at the workbench, from level 22. The Traps tab lists nets too; the one that is "on" hangs over the stern of whatever boat the player sails, and others see it there.
2. **Find a shoal**: gulls and splashes, as today.
3. **Steer into it.** At the helm, with the boat under way inside a shoal, a button says "Drop the net" (Enter at a desk; on a phone the button sits where "Set" and "Talk" do, clear of the stick). It spreads behind the boat.
4. **Tow it through.** A fish goes in for every 3 m sailed inside the shoal. A counter shows "Net 5/8". A straight run through the middle of a shoal is 26 m, just enough for the biggest net.
5. **It comes in** by itself when it is full, when the boat leaves the shoal or stops, or by "Pull it in". The haul goes into the bag and a card lists it, as with a trap.

One haul a shoal for each player: afterwards the button is not there, and the shoal goes on for everybody's lines. Sailing out and in again, or losing the connection for a moment, does not bring it back.

### 7.4 Nets: the numbers

| Net | From level | Coins to make | Holds | Coins a haul | XP a haul | Its coins are back after |
| --- | --- | --- | --- | --- | --- | --- |
| Hand Net | 22 | 500 | 4 | 52 | 51 | 1.4 hours at sea |
| Drift Net | 35 | 800 | 6 | 78 | 77 | 4.4 hours |
| Great Net | 60 | 2,000 | 8 | 104 | 102 | 11 hours |

The last column counts seven hauls an hour, and what the net adds over the one before it.

A netted fish is worth 13 coins on average and 13 XP. It is plain: never Shiny, never Blessed, never in a coat. Three shoals drift about at a time and each lasts 6 to 10 minutes, so about 20 come and go in an hour; a player who also fishes catches up with about seven.

**The bag is the limit**, as the bible says. A net stops when the bag is full, and a haul of eight in a bag of 40 has to be sold soon.

### 7.5 What each way of catching counts for (P, but for the marks)

| | On the line | Second fish from an enchant | Trap | Net |
| --- | --- | --- | --- | --- |
| XP | full | full | half (D) | half (D) |
| Clean bonus | if the reel was clean | as the first fish | no | no |
| Book, mastery, own heaviest | yes | yes | yes | yes |
| Shiny | yes, and the count moves | the same | 1 in 100, the count stands still | never (D) |
| Blessed, coats | yes | yes | at the plain odds, with the bait's | never |
| Parts and relics | yes | no | no | no |
| "Land" and "catch" steps of quests, and the week's fishing jobs | yes | yes | no; a job of its own | no; a job of its own |
| The week's job of selling | yes | yes | no | no |
| Handing it to somebody who asks for one | yes | yes | yes | yes |
| Aquarium, selling, trading (3.14) | yes | yes | yes | yes |
| The boss's meter (3.6) | yes | no | no | no |
| Guild rating, leaderboards (3.16, 3.18) | yes | yes | no | no |

A fish that came by a trade (3.14) counts for none of these but the aquarium and selling, by the owner's decision, and so not for the week's job of selling either.

A Shiny out of a trap is told to its player and not to the whole island: chat is for what somebody did.

Every fish keeps how it was caught in a new column, `items.by`, so that the later tasks can tell.

## 8. The Tide Table (task 3.12)

**(D)** Nine tasks a week, three rerolls, worth at most about 5% of a week's fishing income, plus relics, bait and looks. No streaks and no daily reset.

Everything else is **(P)**.

### 8.1 What the player does

1. **At level 13** the banner says "The Tide Table". It hangs on the notice board in the market lane, beside the forecast, and is also the tab **Week** in the quest panel (`Z`), so it can be read anywhere.
2. **All nine jobs are there at once**, each with its count and what it pays. Nothing has to be accepted: whatever the player does counts from the moment the week's table is dealt, which is when the room first sees them that week.

```
+--------------------------------------+
| The Tide Table        new in 4 days X|
| 3 done of 9          Swaps left: 3   |
|--------------------------------------|
| x Land 80 fish               80/80   |
| x Land 6 cleanly in a row      6/6   |
|   Land 4 fish with a coat      1/4   |
|       180 coins, 210 XP     [ Swap ] |
|   Land 35 fish from the      12/35   |
|   Lagoon                             |
|       180 coins, 210 XP     [ Swap ] |
|   Dig up a buried chest        0/1   |
|       180 coins, 210 XP     [ Swap ] |
|   ...                                |
|--------------------------------------|
| 3 done  Bait for 60 coins      given |
| 6 done  A Clay Relic, 5 parts        |
| 9 done  3 parts you choose, a card   |
| Cards: 2   Next at 3: Tide Dial      |
+--------------------------------------+
```

3. **A job pays the moment it is done**: a line under the player panel, "Done: Land 80 fish. 180 coins, 210 XP", with the sound of a quest step. There is nothing to collect.
4. **Swap** puts another job of the same group in place of one that is not done, three times a week, wherever the player is. The new one starts from 0. The page asks once: "Swap this job for another? 2 swaps left after it."
5. **At three, six and nine** the prize comes by itself. For nine, the panel asks which part to take three of: any plain part found before. It can be answered until the week is over; after that the room takes the plain part the player has fewest of, the next time it sees them.
6. **On Monday at 00:00 UTC** a new table is dealt. What was half done is gone, what was paid stays. The panel shows days, and hours only on the last day. It never shows seconds, and no message calls the player back.

At a desk the nine stand in three columns, one for each group: on the line, where and when, anything else.

### 8.2 What it pays

| Farthest area fished | A task pays | Nine tasks |
| --- | --- | --- |
| Lanternquay | 75 coins, 130 XP | 675 coins, 1,170 XP |
| Coral Steps | 180 coins, 210 XP | 1,620 coins, 1,890 XP |
| Mistmere Fen | 450 coins, 330 XP | 4,050 coins, 2,970 XP |
| Emberjaw Caldera | 1,000 coins, 490 XP | 9,000 coins, 4,410 XP |
| Frostspire Reach | 2,600 coins, 700 XP | 23,400 coins, 6,300 XP |
| Stormcrown Isles | 6,000 coins, 930 XP | 54,000 coins, 8,370 XP |
| The Sunken Choir | 14,000 coins, 1,220 XP | 126,000 coins, 10,980 XP |
| The Godsdeep | 31,000 coins, 1,540 XP | 279,000 coins, 13,860 XP |

A task pays by the farthest area whose level the player has reached, in which they have landed a fish, **and which they can get to alone**. Somebody with no boat of their own may have ridden along with a friend once, so they are dealt and paid as at Lanternquay until they have one. The open sea is in no row: who has fished only there and at home is paid as at Lanternquay too. All of it is fixed when it is dealt, so reaching a new area in the middle of a week changes nothing until Monday. Nine tasks are 5% of what seven hours of fishing bring there by the pacing table (section 7 of the design bible): seven hours a week is the player who comes for an hour a day.

| Done | Prize |
| --- | --- |
| 3 | Bait worth 60 coins, of a kind the player's level can buy, drawn as a chest's is |
| 6 | 1 Clay Relic, from level 30, and 5 plain parts of areas the player fishes in |
| 9 | 3 of a plain part the player chooses, and a card |

| Cards in all | Look |
| --- | --- |
| 1 | Sand Glass, an ornament for a tank |
| 3 | Tide Dial, a bobber |
| 6 | Rolled chart, worn on the back |
| 10 | Moon hood, a hat |
| 15 | Tide coat, a top |

Cards never run out and never have to be in a row: fifteen full weeks in fifteen years give the coat.

### 8.3 The 29 kinds of task

A goal with several numbers follows the eight areas, from Lanternquay to the Godsdeep.

| Group | Task | Goal, by the farthest area fished | Dealt only to |
| --- | --- | --- | --- |
| On the line | Land N fish | 80 | - |
| On the line | Land N fish cleanly | 45 | - |
| On the line | Land N cleanly in a row | 6 | - |
| On the line | Land N Uncommon or rarer | 30 | - |
| On the line | Land N Rare or rarer | 6 / 8 / 20 / 25 / 25 / 25 / 25 / 25 | - |
| On the line | Land N Epic or rarer | 1 / 1 / 3 / 4 / 4 / 4 / 4 / 4 | - |
| On the line | Land N fish with a coat | 4 | - |
| On the line | Land N Giant or Tiny fish | 2 | - |
| On the line | Land N kg of fish | 80 / 300 / 800 / 1,600 / 3,000 / 5,000 / 8,000 / 12,000 | - |
| On the line | Earn N XP from fish | 3,000 / 5,000 / 8,000 / 12,000 / 18,000 / 24,000 / 30,000 / 40,000 | - |
| On the line | Land N fish on bait | 40 | - |
| Where and when | Land N fish from X | 35 | - |
| Where and when | Land N X | 3 | - |
| Where and when | Land N fish at night | 30 | - |
| Where and when | Land N fish at dawn or dusk | 20 | - |
| Where and when | Land N fish in rain, fog, wind or storm | 35 | - |
| Where and when | Fish N different waters | 3 / 4 / 4 / 5 / 5 / 5 / 5 / 5 | - |
| Where and when | Land N different kinds of fish | 8 / 10 / 10 / 10 / 10 / 10 / 10 / 10 | - |
| Where and when | Land N fish from shoals | 15 | who has a boat |
| Anything else | Sell fish you caught for N coins | 2,500 / 3,500 / 8,000 / 25,000 / 60,000 / 140,000 / 330,000 / 700,000 | - |
| Anything else | Bring N fish that people ask for | 3 | - |
| Anything else | Pick up N crates at sea | 5 | who has a boat |
| Anything else | Dig up a buried chest | 1 | who has a boat |
| Anything else | Empty N fish from traps | 12 | who has a trap |
| Anything else | Haul a net N times | 4 | who has a net |
| Anything else | Find N parts | 12 | - |
| Anything else | Make something at a workbench | 1 | - |
| Anything else | Give the altar a relic | 1 | level 30 |
| Anything else | Visit N other players' halls | 2 | five halls are open to visit |

**How long they take.** A stand-in that reads the table and lets one catch count for several tasks:

| Level | Three done | Six done | All nine | Nine in ten have all nine by |
| --- | --- | --- | --- | --- |
| 13 | 0.5 h | 0.9 h | 1.2 h | 1.6 h |
| 30 | 0.9 h | 1.2 h | 1.7 h | 2.4 h |
| 50 | 0.9 h | 1.2 h | 1.8 h | 2.4 h |

Single tasks, one at a time, take from 5 minutes (six clean in a row) to an hour (kilos, or selling).

### 8.4 The rules of the deal

- Three tasks from each group, no kind twice. A group that is short is filled from the others.
- A task is dealt only to somebody who can do it: boat, trap, net, altar, enough waters. **Land N from X** picks from the waters of the player's areas (`weekAreas`); **Land N X** picks a Common or Uncommon fish they have caught before, whatever its hour, but never the Fen's Lingerling, which bites only while the bell rings.
- **Sell fish you caught** adds up only fish that the seller landed on the line and that never changed hands: `items.by` is `rod` and, once trading is in, `traded_at` is empty. Otherwise two friends could sell each other the same fish, and a haul would finish the job by itself. "Sell all" counts those among them and pays for the rest as always.
- **Visit other halls** is dealt only while at least five players' halls are open to visit, so that a quiet week does not make it impossible. A guild's hall (3.17) does not count.
- The deal comes from a seed the room draws once and does not keep. The nine tasks are saved as they are dealt, so changing the game data in the middle of a week changes nobody's table.
- A swap never gives back a kind that is on the table now. If nothing is left to swap to, the button is not there.
- Fish out of traps and nets count only for their own two tasks (section 7.5).
- The guild's rating (3.16) counts a finished task, 100 points in the draft of `social-systems.md`, in the transaction that sets `week_tasks.done_at`. When the bosses are in (3.6), add one kind, "Fight a boss", to the third group.

## 9. What it does to the economy

All of this section is measured or worked out from the game's own rules, for a player who comes for one hour a day, seven hours a week, two of them out at sea. "Fishing" is the best rod of the shop at that level, no enchant, nothing mastered. At level 100 the areas do not exist yet, so its numbers come from the pacing targets and are rough.

### 9.1 An hour

| | Level 14 | Level 30 | Level 60 | Level 100 |
| --- | --- | --- | --- | --- |
| Where, with which rod | Lanternquay, Lamplighter | Coral Steps, Stairwright | The Fen, Moonrake | Frostspire, by the targets |
| Fishing, coins | 3,598 | 3,890 | 11,881 | 67,500 |
| Fishing, XP | 4,912 | 6,210 | 12,539 | 18,019 |
| Traps, coins | +228 (6%) | +497 (13%) | +778 (7%) | +4,286 (6%) |
| Traps, XP | +144 (3%) | +391 (6%) | +593 (5%) | +1,886 (10%) |
| Net, coins, in an hour at sea | - | +364 (9%) | +728 (6%) | +728 (1%) |
| Net, XP, in an hour at sea | - | +358 (6%) | +717 (6%) | +717 (4%) |
| What the rod wears, coins | - | +389 (10%) | +2,673 (23%) | +21,389 (32%) |
| What the rod wears, XP | - | +621 (10%) | +1,630 (13%) | +3,564 (20%) |

- The trap line is for all the places the level allows, filled with the best trap for it and emptied as soon as they are full. Seeing to four traps takes about a minute of each hour, which is not taken off.
- The net line is for seven hauls in an hour, with the best net for the level.
- The rod wears a middling plain enchant at level 30, a middling strong one at 60, and at 100 a strong one with a small one in the second slot.

### 9.2 A week

| | Level 14 | Level 30 | Level 60 | Level 100 |
| --- | --- | --- | --- | --- |
| Fishing brings, coins | 25,189 | 27,233 | 83,164 | 472,500 |
| **In** from this family, coins | 2,271 (9%) | 8,549 (31%) | 29,666 (36%) | 204,579 (43%) |
| of that, the Tide Table | 675 (3%) | 1,620 (6%) | 4,050 (5%) | 23,400 (5%) |
| **In**, XP | 2,178 (6%) | 9,692 (22%) | 19,967 (23%) | 45,883 (36%) |
| **Out** to relics | - | 5,000 | 27,500 | 165,000 |
| **Out** to altar fees | - | 600 | 10,000 | 75,000 |
| **Out** to crafting | 1,400 | 9,000 | 23,429 | - |
| **Out**, all | 1,400 | 14,600 | 60,929 | 240,000 |
| Balance | +871 | -6,051 | -31,263 | -35,421 |
| All the player earns, with aquarium and boxes | 30,247 | 55,965 | 215,278 | 1,822,835 |
| Out, as a share of that | 5% | 26% | 28% | 13% |

- **Crafting** counts a whole page of recipes over the weeks a player spends at it: 1,400 coins at level 14 in a week, 13,500 at level 30 in a week and a half, 82,000 at level 60 in three and a half. A player who makes only what they want spends less. Recipes past the Star Relic come with later areas and are not in it, so the column for level 100 has none.
- **Relics** is a guess: at 30 two Clay bought from Enid; at 60 one Silver made at the bench of four Clay that were fished up, and one Clay bought; at 100 one Silver made and one bought, and a Star Relic made every third week. Nobody has to.
- **Fees** are five or six a week, at 1% of the dearest rod.
- So the family brings in about a third of fishing from the middle levels on, and takes out more than it brings. It is a sink, which the bible wants: about 450 of 590 million coins find nothing to buy by level 300, and relics, bait, travel and guilds are meant to take a tenth.
- **The XP is the part to watch.** About half of it is the enchant, which is meant to be felt, a quarter the traps, and the rest the Tide Table and nets. It takes 17 hours off the 295 that two hours a day need to level 300, and 48 for a player who picks enchants for their XP. Question 17 in section 2 has the table and the ways to answer it, and should be settled before the altar opens.

### 9.3 Relics

In a week of seven hours, with what 9.2 supposes is bought and made:

| | Level 30 | Level 60 | Level 100 |
| --- | --- | --- | --- |
| Clay fished, from the Tide Table, bought | 2.7, 1, 2 | 3.2, 1, 1 | 3.3, 1, none |
| Clay that goes into the bench | - | 4 | 4 |
| Silver fished, made, bought | - | 0.6, 1, none | 0.6, 1, 1 |
| Silver that goes into the bench | - | - | 1 |
| Two-Faced fished | - | 0.9 | 1 |
| Star fished, made | - | - | 0.1, 0.3 |
| **Left for the altar** | 5.7 Clay | 1.2 Clay, 1.6 Silver, 0.9 Two-Faced | 0.3 Clay, 1.6 Silver, 1 Two-Faced, 0.4 Star |

A Two-Faced Relic made of shards takes two wins over Ithmere and comes on top. A guild's gifts can add one or two Clay a month (3.16).

Somebody who buys nothing and makes nothing draws about four plain enchants a week from level 30. One of five they like comes after little more than a week on average, and all 29 take seven or eight weeks, on one rod.

### 9.4 What the balance tools must learn

**`pnpm economy` first, before anything here ships that gives XP.** It has to know traps, nets, the Tide Table, relics, altar fees and crafting, or its picture of the climb will be wrong by up to a sixth. In `tools/balance/economy.mjs`:

- `ASSUMED` gains: the share of their time that traps are not full (0.8), the share of time spent at sea (0.3), hauls an hour there (7), tasks done a week (9), relics bought a week by level, and the share of a page of recipes a player makes (0.7).
- Traps use `trapFish` and nets `netFish`, both from `packages/shared`, as the room does.
- An enchant is played as one plain one from level 30 and one strong one from level 60: Quicktide, then Full Sail. A second run plays Old Hand, then Labour of Love, for the player who climbs.
- `pnpm pacing` gets a column for "with one enchant", so that each area is priced with it in mind.

**`pnpm reel`** plays the reel with each of the 17 enchants that change it, and prints the clean share beside the plain one. It prints `idle` and `held` for each fish today, which is how often it is landed with no hands; it should print the same for each of those enchants on the steadiest rod there is, since that is where help and rod together could play by themselves (section 4.5).

**A new script, `pnpm gear`**, prints the tables of section 5.5 for a new rod or a new enchant, both pairs of each cell. It stops with an error when the middle enchant of a pool leaves its band, new or mastered: 8 to 12% of coins for the plain, 20 to 30 for the strong, 14 to 24 for those with a price, 6 to 10 for the second slot. It takes about five minutes, so it is run after a change to gear and is not part of `pnpm check`.

## 10. What is saved

All **(P)**. The tables as Drizzle code are in appendix G. The next free migration is 0016, unless the first step of `social-systems.md` takes it. `drizzle-kit` wrote it from that code in a copy of the repository (24 statements), and it ran after the sixteen there are. Every rule below was then tried with a row that breaks it: 36 rows, all refused.

### 10.1 Eight new tables

| Table | One row for | What keeps it honest |
| --- | --- | --- |
| `stock` | each part or relic a player has ever had: `count`, `fished`, `since` | `count` 0 to 999, `since` and `fished` never below 0 |
| `stock_log` | every change to the pouch that is not a find beside a fish: `change`, `reason` | never edited, never 0. **`count = fished + the sum of the changes`**, for every row, always |
| `rod_drawn` | each enchant on a rod's list: `times` | `times` at least 1 |
| `rod_enchants` | what a rod wears: `slot`, `enchant_id` | one row a slot, slots 1 and 2 only |
| `altar_offers` | an enchant drawn and not answered | the player is the key, so there can only be one |
| `traps` | a trap in the water: kind, place, water, `seed`, `since`, `left_at`, `taken`, bait | places 1 to 4, one row each, so never a fifth; at most 5 fish left inside |
| `weeks` | a player's Tide Table: `swaps`, `prizes`, `chosen` | swaps 0 to 3, prizes 0 to 3, one row a week |
| `week_tasks` | each of its nine tasks: goal, `count`, `seen`, pay, `done_at` | `count` never over the goal, and **`done_at` is set exactly when `count` reaches it**, so a task can only pay once |

A find beside a fish writes no line in `stock_log`: that would be a row for every fourth catch. `fished` counts them instead. When the pouch is full at 999, `fished` still goes up and a line of -1 with the reason `full` keeps the sum right.

`traps.left_at` holds the moment each fish got in that stayed inside when others were taken out. Without it a trap emptied into a nearly full bag would forget when the rest came, and with that their season.

### 10.2 Changes to tables there are

| Table | Change |
| --- | --- |
| `players` | `net_id` (the net on the stern, or empty), `cards` (0 or more), `recipe_id` (the recipe followed, or empty) |
| `items` | `by`: `rod`, `trap` or `net`, `rod` for everything there is now |
| `items` | new kinds `trap`, `net`, `key` |
| `items` | `items_owned_once`: one row for a player, kind and thing, for everything that is owned once. `social-systems.md` needs the same index; it is made once, with both lists of kinds |
| `species_progress` | Nothing from here. But a trap's fish counts as a player's own heaviest and not on the boards of 3.18, so **the column `line_grams` of `social-systems.md` must be there before the first fish comes out of a trap**, or nobody can tell the two apart afterwards |

`items_owned_once` closes a hole there is today: two rows for one charm or rod can be written, because nothing in the database forbids it. Any double there may already be has to go first, so the migration needs one statement written by hand, before the index:

```sql
delete from items a using items b
where a.kind in ('rod', 'bobber', 'charm', 'boat', 'bag', 'habitat', 'trap', 'net', 'key', 'look', 'flag')
  and a.player_id = b.player_id and a.kind = b.kind and a.content_id = b.content_id
  and (a.created_at, a.id) > (b.created_at, b.id);
```

It keeps the oldest of each and leaves fish and decorations alone, which may be owned many times. It was tried with a doubled charm in the table: without it the migration stops there, and the server with it.

**With the index in place, two functions of `PlayerStore` must know about it**, each in its own way:

- **`give`** hands over what somebody earned: a charm from the book, a look, a prize. It inserts today with no word on conflicts, so something earned twice in one moment would now throw, and everything given in the same statement would be lost with it. It must insert with `onConflictDoNothing()`: the player has the thing, which is all that was wanted. (`payOut`, which an earlier draft of this named, pays coins, XP and bait only and inserts no items.)
- **`buyItem`** takes coins and inserts in one transaction. It must **not** ignore the conflict, or the second purchase would take the price and give nothing. It lets the database refuse with 23505, the whole deed is undone, and the room answers `owned`. `isDuplicate(error)` is there already.

Both need a test (14.3), and both were tried on the database here: earned twice at once is one row and no error; bought twice at once is one row, one price and one refusal.

### 10.3 Every deed is one transaction

In each, the player's row is locked first (`select ... for update`), then items, then bait and `stock` in the order of their ids: the order of `social-systems.md`, so that a trade and a make can never wait for each other. Every "take away" is a guarded update that says how many rows it changed, and any other number undoes the whole deed.

**Between two servers.** One player has one page: `openPages` in the room closes the older page and waits for its writes before the newer one loads. That holds within one server. While a new version takes over from the old there are two for some seconds, later perhaps several all the time, and each has its own `openPages`. The first step of `social-systems.md` closes that ("One player, one place": a key on the player's row that each room must know, and one function, `moving`, that every write goes through). Every function below is one more way to be paid, so **build that step before any of this**, and let each go through `moving` from its first day.

| Deed | In one transaction | New function of `PlayerStore` |
| --- | --- | --- |
| A fish on the line | as `recordCatch` today; for each part and relic that was rolled: `since`, and with a find `count` and `fished`; the second fish; the tasks it moved, with their pay | `recordCatch(playerId, catches, drops, tasks)` |
| Make | parts `count >= n`, coins, the thing or the bait or the relics, a log line for each part, the task | `make(playerId, recipe, times, tasks)` |
| Draw | relic -1, fee, `rod_drawn` +1, then `rod_enchants` on a bare slot when nothing has to be asked, or else a row in `altar_offers` | `draw(playerId, rodId, enchant, relicId, fee, asks, tasks)` |
| Answer | the offer deleted **and returned**; if taken, `rod_enchants` | `answer(playerId, take)` |
| Switch | fee, only if `rod_drawn` has the enchant | `wearEnchant(playerId, rodId, enchantId, fee)` |
| Take off | the row of `rod_enchants` gone; `rod_drawn` stays | `bareRod(playerId, rodId, slot)` |
| Move | fees, off the first rod's slot, its `times` -1 (row gone at 0), the other's +1, onto the other's slot | `moveEnchant(playerId, from, to, slot, fee)` |
| Buy relics | coins, `count`, a log line | `buyRelics(playerId, relicId, count, price)` |
| First visit's relic | only if `stock_log` has no line `first visit` for the player | `welcomeRelic(playerId, relicId)` |
| Set a trap | the row, bait taken | `setTrap(playerId, trap, bait)` |
| Empty traps | for each: `taken`, `since` and `left_at`, **only if `taken` is still what the room thought**; the fish, the book, XP; the task | `emptyTraps(playerId, traps, catches, tasks)` |
| Bait or lift a trap | the row; bait left over goes back to the player | `baitTrap`, `liftTrap` |
| A haul | the fish, the book, XP, the task | `haul(playerId, catches, tasks)` |
| Deal a week | `weeks` and nine `week_tasks`, `on conflict do nothing` | `dealWeek(playerId, week, tasks)` |
| Swap | `swaps` +1 while under 3, and the task replaced only while `done_at` is empty | `swapTask(playerId, week, slot, task)` |
| Choose a part | `chosen`, only while empty; `count` +3 with a log line | `choosePart(playerId, week, partId)` |
| Every tenth chest | the relic, with a log line, inside `found` | `found` gains `relic` |

A task's pay, and the prize at three, six and nine, go in the same transaction as the deed that finished it. The coins get a ledger line with the reason `week`.

**A catch writes all its counts at once.** At level 45 one fish on Lanternquay moves the counts of up to eight parts and relics, and can move four or five weekly tasks. That is one `insert ... values (...), (...) on conflict do update` for `stock` and one `update ... from (values ...)` for `week_tasks`, never a statement for each. `pnpm load` should be run with players who have a full week and are past level 45 (section 12.4).

**Write first, then tell.** Today the room changes its own memory, tells the page and queues the write; a write that fails is only reported. That is right for a catch and wrong for a draw, where the player could see an enchant and lose it, or keep the relic. So making, drawing, answering, switching, taking off, moving, buying a relic, swapping and choosing go the other way: the room checks, asks the database, and tells the page only when that worked.

**What it costs leaves memory first.** Between the question and the answer the room's memory would still show the coins and the relic, and an ordinary purchase in the same moment would pass its check on coins that are already promised. The database would then refuse one of the two, and if that is the purchase, which was told to the page at once, the player has seen a rod they do not have. So a deed takes its price out of memory when its turn comes and gives it back if the answer is no. One deed at a time for each seat, in the same queue as its other writes:

```ts
/** What a deed costs: coins, and parts or relics by id. */
export interface Price {
  coins?: number;
  stock?: Readonly<Record<string, number>>;
}

/** Something the database decides: a draw, a make, a relic bought. */
export interface Deed {
  /** Why not, or nothing. Asked when its turn comes: the deed before it may have changed what is there. */
  check: () => string | undefined;
  price: Price;
  run: (store: PlayerStore, playerId: string) => Promise<void>;
  /** The room's memory and the page, once the database has agreed. */
  done: () => void;
  refused: (why: string) => void;
}

// in IslandRoom, beside `write`
/**
 * One deed after another for each seat, after the writes before it. What it costs
 * leaves memory before the database is asked, so that nothing can spend it twice in
 * the meantime, and comes back if the answer is no.
 */
private deed(seat: Seat, { check, price, run, done, refused }: Deed): void {
  seat.deeds = seat.deeds
    .then(async () => {
      // Its player left before its turn came. Nothing was taken yet, so nothing is lost.
      if (this.seats.get(seat.id) !== seat) return;
      const why = check();
      if (why) return refused(why);
      seat.bag.setAside(price);
      try {
        await this.asked(seat, run);
      } catch (error) {
        seat.bag.putBack(price);
        if (!(error instanceof Refused)) this.report(error);
        return refused(error instanceof Refused ? error.why : 'unknown');
      }
      done();
    })
    .catch((error: unknown) => this.report(error));
}

/** As `write`, in the same queue, but it says how it went. Somebody with nothing saved is answered at once. */
private asked(seat: Seat, run: Deed['run']): Promise<void> {
  const store = islandSettings.store;
  const { playerId } = seat;
  if (!store || !playerId) return Promise.resolve();
  const asked = seat.saving.then(() => run(store, playerId));
  const saving = asked.catch(() => {}).finally(() => this.writing.delete(saving));
  seat.saving = saving;
  this.writing.add(saving);
  return asked;
}
```

`this.report` stands for what `write` does when it fails, and `Refused` is the error with a reason from the first step of `social-systems.md`, which also has the table of what to do with each kind of database error. `seat.deeds` is new and starts as `Promise.resolve()`. `setAside` and `putBack` are new in `Bag`, which passes the parts and relics of a price on to the `Pouch`; `Bag` has a `take` of its own already, for selling.

Tried against the tables, with 63 pairs of a new deed and an old purchase, or of two deeds, sent in the same moment, either first, with coins for both, for one and for none: memory and tables agree after every pair, and no write fails unseen. When the database refuses, coins and relic are back and the purchase beside it stands. A player who leaves in the middle of a draw has paid once and finds the offer when they return; a make still waiting for its turn then never begins, and costs nothing.

If a deed fails, the page is sent `refused` with the reason, or `unknown`, and the bag as it is.

### 10.4 Sizes

A player who plays seven hours a week adds about 9 task rows, 1 week row and 60 to 100 log lines a week. Nothing here holds anything personal, and all of it goes with the player's row (`on delete cascade`). `stock_log` can be summed into one line per part each half year if it ever grows too long; not before.

## 11. Messages, and what the room checks

All **(P)**. The types and the readers that refuse anything else are in appendix H. `ROOM` gains `altar`, `bench`, `trap`, `net` and `week`. As today, a request is read by `readXRequest`, handled by `handleX(seat, request)`, and answered with what changed or `{ type: 'refused', problem }`. The page checks the same things first, to grey out a button; only the room's answer counts.

The bag message, sent on joining and after each change, also carries `PouchView`: the pouch, the counts toward the certain ones, traps, nets, key things, what each rod wears, and the recipe followed. A landed fish carries `AlsoLanded`: the ids of what came up beside it, and a second fish.

Nothing says what is in a trap before it is emptied, only how many. Nothing says a trap's seed, the week's seed or a roll.

Every request that costs something goes through `deed` (section 10.3), and its checks are made when its turn comes and not when it arrives, because the one before it may have spent the same relic.

### 11.1 The altar

| Request | The room checks, in this order | Problem |
| --- | --- | --- |
| `enter` | on foot, within 1.6 m of the arch, no line out, level 30 | `aboard`, `away`, `fishing`, `level` |
| `leave` | is in the grotto | nothing happens |
| `look` | is in the grotto. On the first visit it also gives the gift and says `welcome` | `away` |
| `draw` | at the stone (2.2 m); no offer open; the altar is awake **by the room's clock**; the relic's level, which for a Star Relic is 100; owns the rod; has the relic; has one fee | `away`, `offer`, `asleep`, `level`, `rod`, `relic`, `coins` |
| `answer` | at the stone; an offer is open | `away`, `offer` |
| `switch` | at the stone; no offer open; the rod's list has it; the rod does not wear it; has one fee | `away`, `offer`, `unknown`, `same`, `coins` |
| `bare` | at the stone; no offer open; owns the rod; it wears something in that slot | `away`, `offer`, `rod`, `unknown` |
| `move` | at the stone; no offer open; the first rod wears something in that slot; owns the other; the other does not wear the same; has two fees | `away`, `offer`, `rod`, `same`, `coins` |
| `buy` | at the keeper (2.2 m); that relic is sold; its level; no more than 999 with these; has the coins | `away`, `unknown`, `level`, `full`, `coins` |

- **The fee** is `altarFee(owned, rules)`: 1% of the price or `worth` of the dearest rod in the bag, whichever rods the request names. The page gets it in the `altar` message and shows it once.
- **The draw.** The room draws the enchant with a seed of its own, made for this one draw (`crypto.randomInt`, as a cast's seed is), from `stillIn`. Then `asksFirst(enchant, worn)` says whether there is an offer to answer, or whether it goes on at once: the answer is `drew` or `worn`.
- **An offer never runs out.** It is saved, sent again with `look`, and holds up only the altar.

### 11.2 The workbench

| Request | The room checks | Problem |
| --- | --- | --- |
| `make` | on foot, outdoors, within 2 m of a bench; the recipe's level; what it needs done, by `earnProgress`; not owned already; `times` is 1 unless `BENCH.again` has its kind; for bait and relics, room under 999; the parts; the coins, both times over `times` | `away`, `level`, `needs`, `owned`, `unknown`, `full`, `parts`, `coins` |
| `follow` | the recipe exists | `unknown` |

`times` goes up to 20 for bait, relics and decorations. That is the one list, `BENCH.again`: the panel shows its counter by it, the room checks by it, and the data check refuses a kind in it that `items_owned_once` holds to one.

### 11.3 Traps

| Request | The room checks | Problem |
| --- | --- | --- |
| `set` | owns the kind; a place is free at this level; stands still, on land or on a boat lying still; no line out; not indoors; 2.5 m ahead is water with fish, by the one walk map; 1.5 m from the player's other traps; owns the bait | `unknown`, `places`, `moving`, `fishing`, `water`, `apart`, `bait` |
| `empty` | within 3.5 m of a trap, or of it from the hull of the boat they are aboard, lying still; at least one fish in those in reach; at least one free place in the bag | `away`, `moving`, `empty`, `bag` |
| `bait` | within reach; no fish in it; owns the bait | `away`, `fish`, `bait` |
| `lift` | within reach; no fish in it. For one that is `lost`, neither: it comes back from anywhere, fish and all, as far as the bag has room | `away`, `fish`, `bag` |

- **`empty` takes from every trap in reach**, the fullest first, until the bag is full, and answers once with all of them. So one press sees to four traps on one dock.
- **3.5 m, and not 2.5.** A trap is let down 2.5 m ahead of whoever stands at the end of a dock, and nobody can stand nearer to it than that. If the reach were the same number, the rounding of the place that the page sends would decide whether its owner can ever empty it. The data check asks for at least half a metre between the two (`TRAPS.reach` and `TRAPS.ahead`).
- **`lost`** is worked out as the traps are loaded: the place is no longer water with fish, or no spot from which `ahead` reaches it can be walked to, by the walk map of today.
- The area and water of the trap are the room's own finding from the place, never the page's word. A pool on a step of Coral Steps counts only from its own height, as for a line.

### 11.4 Nets

| Request | The room checks | Problem |
| --- | --- | --- |
| `wear` | owns the net, and none is in the water | `unknown`, `net` |
| `drop` | at the helm of their own boat; under way; a net on; inside a shoal; not hauled this shoal before; a free place in the bag | `helm`, `still`, `net`, `shoal`, `done`, `bag` |
| `pull` | a net is in the water | `net` |

The room adds up the metres from the boat's own movement, which it has already checked for speed, and only those inside the shoal. The haul's seed is made when the net goes down.

**Which shoal it is.** Today `Shoals.covers` answers only yes or no. It has to name the shoal, so that each is hauled once:

```ts
// Shoals.ts, in place of covers
  /** The shoal a place lies in, by its id. */
  idAt(x: number, z: number, now: number): string | undefined {
    const { radius } = this.content.shoals;
    return this.waters.find(({ shoal }) => {
      if (!shoal) return false;
      const at = shoalAt(shoal.is, now - shoal.since);
      return Math.hypot(at.x - x, at.z - z) <= radius;
    })?.shoal?.id;
  }

  /** Whether a bobber here is in a shoal. */
  covers(x: number, z: number, now: number): boolean {
    return this.idAt(x, z, now) !== undefined;
  }
```

Over 24,060 places `covers` says what it says today. The id goes with the towed net; when it leaves that shoal, or comes in, the seat adds the id to the set of those it has hauled, and takes ids out of the set when their shoals are gone. The set lives with the seat, so a line that drops and comes back does not clear it. Sailing from one shoal straight into another brings the net in first.

### 11.5 The Tide Table

| Request | The room checks | Problem |
| --- | --- | --- |
| `look` | level 13 | `level` |
| `swap` | the task is of this week and not done; fewer than 3 swaps so far; something is left to swap to | `done`, `swaps`, `none` |
| `choose` | nine done and nothing chosen yet; a plain part, found before | `none`, `unknown` |

If the week turns between the page's look and its request, the room deals the new week, answers with that, and does nothing else.

## 12. File by file, and in what order

### 12.1 What each file needs

**`packages/content/src`**

| File | Change |
| --- | --- |
| `types.ts` | The types of appendix A. `ROD_PATHS` gains `'crafted'` and `'guild'`; `Rod` gains `worth?` and `gives?`; `Charm` gains `gives?`; `Earn` gains `cards` and `made`; `Content` gains `stock`, `parts`, `relics`, `enchants`, `altar`, `recipes`, `keyThings`, `bench`, `traps`, `nets`, `week` |
| `parts.ts`, `enchants.ts`, `altar.ts`, `recipes.ts`, `traps.ts`, `week.ts` | New: appendix B. All public, since a player may read all of it |
| `index.ts`, `secret.ts` | Export the lists and their types; add the lists to `CONTENT`, which is in `secret.ts` |
| `rods.ts`, `charms.ts`, `bobbers.ts`, `aquarium.ts`, `variants.ts`, `looks.ts`, `townsfolk.ts` | The rows of appendix C. Enid's cannot go in before her model is built: the map stops with "no footprint for townsfolk-enid" |
| `levels.ts` | `unlocks`, by the table of 12.2. Its comment about recipes and the first enchant goes |
| `notices.ts` | Tips: parts come up beside fish; the altar wakes at dusk; a trap keeps its fish for ever; a net needs a shoal |
| `townsfolk.ts` | Gideon's line about the bench (6.4) |
| `maps/lanternquayLayout.ts` or `lanternquayIsland.ts`, `maps/coralSteps.ts`, `maps/islets.ts` | Rows for the two benches and for the arch in the shrine's foot |
| `validate.ts` | `checkGives`, `checkEnchants`, `checkStock`, `checkRecipes`, `checkTraps`, `checkWeek`: appendix F. **`checkRod`** must ask every rod that is not sold for its `worth`; **`checkLoadout`** must count `gives` as doing something; **`checkVariants`** must know that an enchant can give a coat; `checkEarn` learns the two new ways. `FEWEST_USES` is 1 until the Fen's recipes are in, then 3 |
| `README.md` | How to add a part, a recipe and an enchant |

**`packages/shared/src`**

| File | Change |
| --- | --- |
| `gear.ts`, `haul.ts`, `stock.ts`, `altar.ts`, `traps.ts`, `week.ts` | New: appendix D |
| `loadout.ts`, `reel.ts`, `fishPath.ts`, `fight.ts`, `weight.ts`, `catch.ts`, `reward.ts`, `variants.ts` | Small additions with defaults, so that nothing that calls them now has to change: appendix E. Only `variants.ts` changes a shape: `baitCoat` and `rodCoat` become one list, `own`. It also holds the third of fish of 4.4. **The compiler does not find the place in `FishingHost.land` that gives them**, because it spreads them into the object: change it in the same commit, or the coats of baits and rods stop coming without a word |
| `reward.ts`, also | `unlocksReached` names a rod only if a shop sells it or a bench makes it ("Bollard Rod at a workbench"). Today it would tell everybody at level 40 about the guild's rod |
| `hall.ts` | `GROTTO_AT`; `isIndoors(z)` in place of `isInHall`; `insideOf(x, z)`, which says `'hall'`, `'grotto'` or nothing: appendix E, and 12.3 |
| `messages.ts`, `bag.ts` | Appendix H |

**`apps/server/src`**

| File | Change |
| --- | --- |
| `room/Bag.ts` | **`owns(rodId)` says yes to any rod of price 0.** A crafted rod has price 0, and so has the guild's, so today's line would give them to everybody. It must be `this.rods.has(rod.id) \|\| (rod.path === 'main' && rod.price === 0)`. Tried in the copy: with the crafted rods in the list four tests there are fail on today's line, and pass on this one. New: traps, nets, key things, `setAside` and `putBack` |
| `room/Pouch.ts` | New: counts, `since`, rolling, setting aside and putting back, in memory as `Bag` is |
| `room/Altar.ts`, `room/Traps.ts`, `room/Nets.ts`, `room/Week.ts` | New: one class for each, one instance a seat, with no database or messages in them, as `Hall.ts` and `Quests.ts` are |
| `room/Shoals.ts` | `idAt`, and `covers` by it (11.4) |
| `room/IslandRoom.ts` | The five requests; `deed` and `asked` (10.3); the grotto (12.3); `sendBook`, which works the odds out with `loadoutStats` and must ask `gearOf`; buoys and nets in the shared state; the every-tenth-chest relic in `keepFound`; in `show`, `isNews` at most once in ten minutes a seat for a Shiny or a Blessed (4.1) |
| `room/IslandState.ts` | `PlayerState` gains `glow` (the enchant whose sparks show), `net` (worn) and `towing`; `inside` may be `grotto`, so that all who are there see each other. `IslandState` gains `buoys`: kind, x, z and whether full, at most 80 |
| `fishing/FishingHost.ts` | `cast` puts the gear together once with `gearOf` and keeps it with the fish on the hook; `bite` asks it whether the bait stays; `startFight` and `decide` give the reel its help; `land` rolls the variant with it, then the parts, then the second fish. It holds the run of clean catches, and lives as long as the seat, so the run outlasts a dropped line. A new version of the server or a move to another sea starts it again, which costs a few casts |
| `db/schema.ts`, `db/PlayerStore.ts` | Section 10 |
| `load/bot.ts` | The stand-ins are past level 45, find parts, set traps and have a full week, so that `pnpm load` measures all of it |

**`apps/client`**

| File | Change |
| --- | --- |
| `index.html` | The list of panels in its style rules, `:is(#looks, #bag, ...)`, gains `#altar` and `#bench`. On a phone `#altar` is 72% high, as `#quests` is, and `#bench` 58%, as `#bag` |
| `src/ui/AltarPanel.ts`, `src/ui/BenchPanel.ts` | New, on `ListPanel` |
| `src/ui/BagPanel.ts` | Tabs **Parts** and **Traps**, beside the five there are. On a phone the tabs stand three to a row, so seven make a third row. Look at it at 390 px: if the list gets too short, put Rods, Bobbers and Charms under one tab, Gear |
| `src/ui/QuestPanel.ts` | Tab **Week** |
| `src/ui/gear.ts`, `src/ui/gearIcons.ts`, `src/ui/icons.ts` | Words for `gives` in `charmWords` and for a rod; `earnWords` learns `made` ("Make it at a workbench") and `cards` ("Fill the Tide Table 3 times"); the pictures of section 13 |
| `src/ui/CatchCard.ts` | One card for one bite: the second fish as a small picture beside the first, and at most three small lines (4.1) |
| `src/ui/FishingHud.ts`, `src/fishing/FishingLoop.ts` | The flash of a strike, the pale marker of a hold; the reel's help |
| `src/ui/BookPanel.ts` | "Carries Brass Scale, 1 in 3" |
| `src/ui/ChartPanel.ts`, `src/ui/seaChart.ts` | The player's traps, the altar's mark |
| `src/scene/Buoys.ts`, `src/scene/Nets.ts`, `src/hall/GrottoScene.ts` | New |
| `src/effects/GearEffects.ts` | An enchant's sparks in place of the rod's own |
| `src/quests/QuestLog.ts` | A followed recipe uses the same goal line |
| `src/main.ts` | The places' buttons, "Set a trap" among them, the grotto (12.3), the net's button at the helm |

**`tools/balance`**: `economy.mjs`, `reel.mjs`, `pacing.mjs` and the new `gear.mjs` (9.4).

### 12.2 Lists that this and `social-systems.md` both add to

Each is made once, by whichever task comes first, with the whole of the right-hand column in it. Then nobody has to touch it twice, or leaves the other's half out.

| List | Where | All that goes in |
| --- | --- | --- |
| `ROD_PATHS` | `types.ts` | `main`, `sidegrade`, `quest`, `boss`, then `crafted` (3.10) and `guild` (3.16) |
| `Earn` | `types.ts` | what there is, then `cards` and `made` (from here), `guild` (3.16), and `secret` with the Fen's hidden places (3.4) |
| Kinds of `items` | `schema.ts` | what there is, then `trap`, `net`, `key` (from here), `look` and `flag` (3.16) |
| `items_owned_once` | `schema.ts` and its migration | `rod`, `bobber`, `charm`, `boat`, `bag`, `habitat`, `trap`, `net`, `key`, `look`, `flag`: eleven kinds. Not `fish` and not `decor` |
| `Bag.owns` and `unlocksReached` | `Bag.ts`, `reward.ts` | the two lines of 12.1, which serve crafted rods, the bosses' and the guild's |
| `line_grams` and `line_at` | `species_progress` | from the first step there, before 3.11 lands its first fish |
| Order of locks | `docs/architecture.md` | players by id, then the guild, then items, then bait and parts by id |
| Reasons in `stock_log` | `PlayerStore.ts` | `made ...`, `altar`, `bought`, `week`, `chest`, `boss ...`, `first visit`, `full`, and from there `trade` and `guild` |

**What a level opens**, in `LEVELS.unlocks`. Rods with a recipe, baits, bags and boats with a level are added to the banner by the game. The words have to fit in 32 letters.

| Level | There today | From here | From `social-systems.md` |
| --- | --- | --- | --- |
| 8 | Your own aquarium hall | | |
| 10 | Your first charm slot | The workbench and a first trap | |
| 13 | | The Tide Table | |
| 14 | | A second trap place | |
| 15 | | | joining a guild (it says 10 there; 15 is better, see below) |
| 20 | | | trading |
| 22 | | The Hand Net and a third trap | |
| 26 | | A fourth trap place | |
| 30 | | The altar under Tidelight Knoll | |
| 40 | A second charm slot | | |
| 50 | | | making a guild |
| 60 | | Silver Relics for sale | |
| 100 | A third charm slot | A second slot on a rod | |

In the first draft level 10 opened a charm slot, the workbench, two trap places and the Tide Table, and guilds would have been a fifth. Nobody can take in five new things from one banner. So **no level has more than two lines in this list**, and a test holds it (14.1). Joining a guild moved to 15 keeps level 10 at two.

### 12.3 The grotto: every place that must know of it

The aquarium hall is the only indoor floor today, and much of the code says "indoors" and means "in a hall". The grotto is a second floor of the same kind: at `GROTTO_AT`, x 400 and z -2,000, beside the hall's 0 and -2,000. So the height test that `isInHall` makes is right for both and only its name is wrong; it becomes `isIndoors(z)`, and `insideOf(x, z)` says which.

In the room, `Seat.inside` becomes one of two kinds:

```ts
type Inside =
  | { kind: 'hall'; hall: Hall; owner: string; about: OwnerView; playerId?: string }
  | { kind: 'grotto' };
```

Then the compiler names each place that reads `inside.hall`. **It does not name the four marked below**, and each of them would go wrong without a word.

| In `IslandRoom.ts` | What the grotto needs |
| --- | --- |
| `move`, whether page and room agree | **Not named.** Compare `insideOf(move.x, move.z)` with `seat.inside?.kind`, and not only whether both are indoors |
| `moveBetween` | **Not named.** It puts everybody down at the hall's entrance or the aquarium's doors. It must take the place: the entrance of the one they go into, and coming out the door of the one they were in, which for the grotto is the arch |
| `handleHall`, `leave` | **Not named.** `if (seat.inside)` would put somebody from the grotto out at the aquarium's doors. Only out of a hall |
| `onReconnect` | **Not named.** Sends the hall as it is; from the grotto it sends the altar. `tellPlace` for both |
| `move`, the walk map | `grottoWalkMap(ALTAR)`, built once for each room |
| `showPlace` | The key `'grotto'`. A hall's key is a random UUID, so the two cannot be alike |
| `sendHall`, `tidyHalls`, `emptyHall`, `showHall`, `sign`, blocking somebody | Nothing: only for the kind `hall` |
| `held`, `stands`, `questsAt`, `atDoors` | Right as they are: no casting in there, no quest's place, no second door |

| On the page | What the grotto needs |
| --- | --- |
| `main.ts`: the ground under others, their highest point | `isIndoors`: both floors are at 0 |
| `sees`, which others are shown (`OtherPlayers.ts`) | In the grotto, those whose `inside` is `'grotto'` |
| `onSea`, for the chart and its arrows | From the grotto the arch, as from a hall its doors |
| The connection is lost | The player is put down at the arch, not at the aquarium |
| The room moves the player | Their feet change floors when `insideOf` changes |
| The frame loop, wherever it asks `inHall` | The walk map underfoot; what there is to do (the stone, Enid, the steps); the sound of a step, stone and not boards; the rain, not heard at all; the lamps; the scene that is updated; when the dark lifts; no guide's arrow, no splashes, no rainbow. The island that stays built is the shrine's |

Most of the last row goes away if `HallScene` and `GrottoScene` share one small type, `Indoors`: `walk`, `ready`, `spots`, `sees`, `uses`, `update` and `door`. The loop then asks the one the player is in, where it asks `hall` today.

The grotto's floor is made and was tried: the stone and Enid are reached on foot from the entrance, and its walls hold in 60 directions.

### 12.4 In what order

| Step | What | It can be played when |
| --- | --- | --- |
| Before | The first step of `social-systems.md`: one player in one place, `moving`, `Refused`, `items_owned_once`, `line_grams`. A pull request of its own | It changes nothing to see |
| 1 | Shared ground: types, parts and relics, `gear.ts`, the drops, the pouch, the Parts tab, the card's line. `gearOf` in place of today's sums, with nothing new in it yet. `deed` | Parts come up |
| 2 | Crafting (3.10) with the 16 recipes that need nothing from the Fen | A rod, a charm and a bobber can be made |
| 3 | Traps and nets (3.11) | A trap fills overnight, and a haul comes in |
| 4 | `pnpm economy` learns all of it (9.4), and the owner answers question 17 | The table of question 17 comes from the tool itself |
| 5 | The Tide Table (3.12) | A week can be done |
| 6 | Enchanting (3.9): the reel's help with its test first (4.5), then the grotto, the altar, the 52 | A rod wears something |
| 7 | The Fen's 6 parts and 15 recipes: with its fish (3.3), and the boss's with 3.7 | The line for the Caldera can be made |

The build plan lists enchanting first. I would build it last of the four: it needs the most models, it is the only one with a new indoor floor, and it leans on steps 1 and 5 for its relics. If the owner wants the altar first, step 6 can follow steps 1 and 4 directly.

After steps 1, 3 and 6 run `pnpm economy`, `pnpm reel` and `pnpm load`, and copy what changed into the design bible (sections 6, 7 and 11) and `docs/results.md`, as `CLAUDE.md` asks. `pnpm load` once more with parts, a guild and a full week together, when 3.16 is in: that is the most a single catch can write.

**What waits for the Fen** (step 7). Six parts: Singing Reed, Lamp Paper, Rusted Latch, Spirit Wax, Drowned Silver and Mask Shard. Fifteen recipes: the Reed Cage, the Paper Lantern, 25 Glowpaste, the Lost Doorstep, a Two-Faced Relic, Ithmere's rod, the Wax Earplugs, the Quiet Mask, the Cinderproof Line, a Silver Relic, the Ironbound Cage, the Great Net, the Fourwater Rod, the Little Moon and a Star Relic. In the lists of appendices B and C they stand after a line that says so.

**Where this meets the Fen's plan** (`mistmere-fen-plan.md`; the numbers in brackets are its sections):

| There | Here |
| --- | --- |
| Three fish that bite only while the bell rings (3.4): `only` on a fish's secret, `past` on the conditions of a cast | Only a cast from a rod says `past`. `trapFish` and `netFish` never do, and Open All Hours changes wishes and seasons but not this. A second fish may be one of the three, since it takes the cast's own conditions. The Tide Table never names one (8.4) |
| A light that drifts from place to place and shortens the wait as a shoal does (3.2) | It is no shoal: the Gullwake Rod's idea does nothing there, and no net can be dropped in it |
| Streets that hold only while the bell rings, and a lair behind a gate (4.4, 5.4) | Traps go by the map of the present, as that plan has casts do. None is let down from such a street, nor into the lair's basin, which its owner cannot reach while the gate is shut: both answer `water` |
| The Bogoak Rod, Control 40 and Calm 40 (3.6) | About 32 and 34, or a set of enchants on it fishes by itself (4.5) |
| The Thimble Bell, a charm for the Fen's waters only (3.7) | Nothing to do: `gearOf` asks a charm's `area` as `loadoutStats` does today |
| The check on coats counts one area's own coat at a time (3.5) | The same file, `checkVariants`, and other lines of it than appendix F.1 changes. What a single fish can wear is held at a third by `coatChances` besides (appendix E) |
| Linnet's bench on the Kiln Bank (2.11) | The third bench (6.4): one more row in `BENCH.benches` |
| Mask shards at every win, and what else a win gives (6.8) | `mask-shard`, two a win, never traded (4.3). A Silver Relic every fourth win is proposed here and not there |

### 12.5 Tests there are that must change

Found by pasting the appendices, the room's code of sections 10.3 and 11.4 and the words of 12.2 into a copy of the repository and running the tests of all four packages there. Of 3,812 tests these are the only ones that fail.

| Test | Why |
| --- | --- |
| `content.test.ts`, "gives a rod light only from the dearer ones up" | It reads `price`. A crafted rod has none: read `worth ?? price` |
| `content.test.ts`, "are as many as the owner asked for" | 8 charms and 15 bobbers, besides those of quests. It should leave out those that are `made` or for `cards` too |
| `content.test.ts`, "refuses a bait's coat that is worth too much" | The words of the message for a coat that nothing gives |
| `loadout.test.ts`, `variants.test.ts`, `FishingHost.test.ts` | `own` in place of `baitCoat` and `rodCoat` |
| `hall.test.ts` in `packages/shared` and in `apps/server` | `isIndoors` in place of `isInHall` |
| `shared.test.ts`, "names what a level-up opened" | Level 10 opens more |
| `catalog.test.ts` | It asks for a model of every look, so for the three new ones too |
| `ui/gear.test.ts` | It asks for a picture, a model and words for each new thing |

The last two pass by themselves once the models and pictures of section 13 and the new words in `ui/gear.ts` are there.

## 13. Models, pictures and sounds

All **(P)**. 37 models, each at most 600 triangles, in the palette there is (`palette.json`). Every one is a script in `tools/models`, built through the Blender MCP server in the open Blender window and looked at there, by the owner's rule. The rods stand as today's do: the hand at the origin, the tip 1.9 m ahead, no part thinner than 1/16 m.

### 13.1 Models

| Model | Script | What it looks like |
| --- | --- | --- |
| `workbench` | `props.py` | A heavy plank table on two trestles, 1.8 m wide. A vice at one end, a coil of rope and a saw at the other, wood shavings under it, a lantern on a hook that burns at night |
| `tide-shrine`, changed | `islets.py` | A low stone arch in the front of its foot, three steps going down into the dark, a small lantern on each side |
| `grotto-floor`, `grotto-back`, `grotto-left`, `grotto-right`, `grotto-front` | new `grotto.py` | A round-cornered cave in five pieces, as a room of the aquarium hall is. Wet dark rock below, paler rock with tide lines above, the foot of the steps in the front piece |
| `altar-stone` | `grotto.py` | A thick slab on a squat foot, waves cut round its edge. In the top a hollow the shape of a fish, which glows aqua while the altar is awake |
| `relic-shelf` | `grotto.py` | A driftwood shelf with three rows of small clay fish, no two alike, and one gap |
| `grotto-pool` | `grotto.py` | A dark pool with a rim of stones. Its water is drawn as the pools of Coral Steps are, lit from below |
| `grotto-candles` | `grotto.py` | Five candles of different heights in their own wax |
| `townsfolk-enid`, `townsfolk-enid-head` | `townsfolk.py` | A small old woman, bent forward as if to hear better. A dark blue hood, a mustard shawl, candle stubs in a row at her belt |
| `trap-wicker-pot` | new `traps.py` | A round basket with a narrow neck, straw brown |
| `trap-slatted-pot` | `traps.py` | A half barrel of oak slats, copper nails, a hinged door |
| `trap-reed-cage` | `traps.py` | A tall cage of pale reeds tied in bundles, with a paper lamp inside |
| `trap-ironbound-cage` | `traps.py` | A square cage with iron corners and a ring on top |
| `trap-buoy` | `traps.py` | A fat little buoy with a flag. The flag takes the trap's colour; it stands up straight when the trap is full |
| `net-hand-net`, `net-drift-net`, `net-great-net` | `traps.py` | A net in folds over the stern: sailcloth and twine; twice as wide with cork floats; wider still with a wooden beam and copper rings. The net in the water is drawn in code: a half ring of floats and a darker patch |
| `bollard-rod` | `rods.py` | Short, thick and dark, wound with tarred twine, its line running through an iron ring |
| `mosaic-rod` | `rods.py` | Pale stone inlaid with tiles in red, yellow and teal, no two next to each other alike |
| `gullwake-rod` | `rods.py` | White and grey, sailcloth round the grip, a copper band, one feather near the tip |
| `fourwater-rod` | `rods.py` | Four lengths joined by brass: amber, cream down under glass, blue-black iron, silver |
| `bobber-glass-float` | `bobbers.py` | A sea-green glass ball in a net of twine |
| `bobber-paper-lantern` | `bobbers.py` | A round paper lantern with a warm light inside |
| `bobber-little-moon` | `bobbers.py` | A pale full moon with three craters |
| `bobber-tide-dial` | `bobbers.py` | A brass disc with a wave across it and a pointer |
| `decor-pot-buoy` | `aquarium.py` | A red and white buoy lying on its side, its rope in a loop |
| `decor-little-stair` | `aquarium.py` | Four pale steps, with a drop of water on the second |
| `decor-lost-doorstep` | `aquarium.py` | A doorstep, a door left ajar, nothing behind it |
| `decor-quiet-mask` | `aquarium.py` | A painted mask leaning on a stone, its mouth closed |
| `decor-sand-glass` | `aquarium.py` | An hourglass in a brass frame, half run |
| `back-chart` | `clothes.py` | A rolled chart in a strap across the back |
| `hat-moon` | `clothes.py` | A soft hood with a crescent sewn on the brow |
| `top-tides` | `clothes.py` | A long coat in the first colour with three wavy bands in the second |

The Fen's bench is `mender-bench`, a model of that island's own plan. The scenery models `crab-trap` and, there, `eel-trap` are not a player's traps and stay as they are.

### 13.2 Pictures

- **21 parts and 4 relics** in `gearIcons.ts`, 10 letters by 10 like the baits and charms there. Each has its area's colour as the ground in a list, and a shape that can be told from the others in black: twine is a coil, oak a rib, glass a shard, a scale a scale.
- **4 traps and 3 nets**, the same size, and a bigger picture for the bench: the model itself, drawn as the shop draws rods.
- **Four marks for the pools**, 7 by 7: a wave (plain), a wave with a star over it (strong), a face half dark (with a price), a small star (second slot).
- **On the reel**: a white flash of the marker for a strike, a pale marker for a hold. Both are told from each other without colour: the flash is a frame round the marker, the hold a filled one.
- **On the sea chart**: a buoy with its count, a small arch for the altar.
- **The two coats** need no picture: the fish generator draws them from their data.

### 13.3 Effects and sounds

Everything here uses the spark kinds, the palette steps and the synthesiser there are.

| Moment | To see | To hear (`audio/recipes.ts`) |
| --- | --- | --- |
| A part comes up | The line on the card, the part's picture hopping once | `part`: a dry click and one short note |
| A relic comes up | The same, with a ring in the relic's colour | `relic`: two low notes that beat against each other |
| The altar takes a relic | It sinks, the candles lean to the rod, one second | `whisper`: falling noise, then a soft bell |
| Something is made | A few sparks over the bench | `hammer`: two knocks |
| A trap is let down | A splash, the buoy bobs up | `plunk`, there is one |
| Traps or a net come in | The fish on one card, one after another | `haul`, there is one |
| A strike on the reel | The marker flashes; if the bar is on it, the progress runs up at once | `tug`: one short tick |
| A weekly job is done | A line under the player panel | `questStep`, there is one |
| All nine done | A card with a stamp | `stamp`, there is one |

With "bite mark that stays lit" chosen in Settings, a strike's flash is a steady white mark for a third of a second instead.

## 14. Tests that must exist

Each of these was run on the drafts in the appendices, apart from those marked *new*. They belong in the test files the repository has.

### 14.1 `packages/content`

- The four pools hold 29, 8, 7 and 8. *New:* every id there is today is still there, by a list of ids in the test that only grows.
- *New.* No enchant, crafted rod, charm, trap or net got worse: the test keeps their numbers and compares.
- Each number in an enchant's words is one of the numbers behind it.
- Each part is used by three recipes or more (one, until the Fen's are in); each thing marked as made has exactly one recipe; no recipe asks for the relic it makes; nothing that is owned once is in `BENCH.again`.
- A boss's part is worth 0 and every other part something. No key thing has a recipe above the workbench's own level.
- *New.* Every recipe can be finished in areas whose lowest level is not above its own. Key things are left out: they have no level.
- *New.* No level has more than two lines in `LEVELS.unlocks`, and each fits the banner.
- No four traps take in more than 36 fish an hour. A trap is reached from at least half a metre further than it is let down. A net never takes a Rare.
- A player with no boat, trap, net or altar can still be dealt nine tasks and three swaps.
- A spoilt copy of the data is caught: a missing fish, a missing part, a charm with nothing to earn it, a strike worth more than a second, and some twenty more.

### 14.2 `packages/shared`

- **Nothing changes for what exists.** With no `gives`, `gearOf` equals `loadoutStats`, `coatBoost` and `baitKept` for every rod, bait, set of charms, hour and sky. The same seed gives the same catch, variant and fight as before.
- **Nobody lands a fish without touching the reel.** For every rod that is sold or crafted, with each enchant that works at the reel alone, with Limpet and with Caught Napping, and with the three charms that help there: a player who never presses, or never lets go, lands on average under 8% of Rare and rarer fish, and none more than 25 times in 100, over 120 fights each. All rods together take some minutes, so `pnpm check` plays the steadiest rod, and `pnpm reel` all of them. It is the test there is today for bare rods, made wider.
- **The hand that works the reel loses nothing.** A stand-in that steers is without the help in fewer than 5% of its steps.
- **The caps.** Every rod with every pair of enchants, its charms and bait stays within `MOST_GEAR` and the limits of the stats. Shiny by chance is never over 1 in 10.
- **The two sides agree.** For every enchant that touches the reel, a fight played with it and the replay of its record end the same, over all fish and many seeds. The help uses no powers, sines or logarithms.
- `heavier` never makes a Giant or a Tiny of a fish that was not one.
- **Coats.** With any bait, rod, charms and enchant, under any sky, no more than a third of clean catches wear an ordinary coat; up to a boost of 2.4 every chance is what it is today.
- **Drops.** Over 3,000 finds of each, the average is within 5% of one in `every` (fewer finds are too noisy for that); the longest wait is exactly three times it; a new part changes none of the others for the same seed; gear never touches relics.
- **The altar.** Nothing repeats until a pool is empty; the worn one is not drawn while another is left; every enchant has the same chance; 18:00 is awake and 5:00 is not. A fee is the same whichever rod is on the stone, and drawing on one rod and carrying the winner over never costs less than drawing on the other. Something with a price is asked about on a bare rod too.
- **Traps.** Never more fish than the clock allows, also when it runs backwards; full means still; taking some out loses no time already waited, and those that stay keep the moment they got in; the same seed gives the same fish whenever it is emptied; nothing too heavy gets in.
- **Nets.** Only Common and Uncommon, never Shiny, Blessed or in a coat.
- *New, with task 3.4.* A fish that bites only while the bell rings comes up in no trap and no net, and no weekly job names it.
- **The week.** It turns on Monday at 00:00 UTC, also over New Year. Nine different kinds. Nothing is dealt that the player cannot do, and nothing from across the sea to somebody without a boat. A swap never gives a kind that is on the table. The band is the farthest area fished.
- **The grotto.** The stone and Enid are reached on foot from the entrance, and nobody walks out through a wall. `insideOf` tells it from every room of a hall.

### 14.3 `apps/server`

- *New.* One test for each problem in section 11, and one for each request that goes through.
- **`Bag.owns` says no to a crafted rod that was not made.** Four tests there are fail without the new line, which is the proof that it is needed.
- **Two deeds in one moment**, each pair of draw, make, buying a relic and an ordinary purchase, either first, with coins for both, for one and for none: the room's memory and the tables agree, nothing is paid twice, and no write is refused that the page was told had worked. Run here on the tables with the code of section 10.3; to be written again against the room.
- **`give` twice** with the same charm in one moment: one row, no error. **`buyItem` twice**: one row, one price, `owned`.
- When the database refuses, the page is told, and the pouch, the coins and the rod are as they were.
- A player who leaves in the middle of a draw finds the offer when they come back, and has paid once. *New:* the same against the room, with `openPages`.
- *New.* The same trap emptied twice in one moment gives its fish once.
- *New.* A trap let down at the very end of a dock is emptied from that same spot, for every dock and direction.
- *New.* A full bag: traps give what fits and keep the rest; a second fish is not given; a net stops.
- *New.* A second haul from the same shoal is refused with `done`, also after sailing out and in and after a dropped line.
- *New.* The job of selling does not move by a fish out of a trap or a net, nor by one that was traded.
- *New.* A boss's part is refused in a trade (3.14), and `mayTrade` says so for every part that comes `by: 'boss'`.
- *New.* **The grotto.** Down the arch and up again ends beside the arch. A page that loses its connection down there and comes back is still there. One that closes there starts outside. The hall's `leave`, sent from the grotto, moves nobody. Nobody can cast, set a trap or call a boat in it.
- **The audit.** After several hundred deeds in a random order, `count = fished + the sum of stock_log` holds for every row, no enchant exists twice for one relic, and the coins equal the ledger.
- The reader refuses 938 spoilt requests: wrong types, numbers that are not whole, huge counts, text that is too long.
- *New.* The trap's seed, the offer's roll and the week's seed are in no message.

### 14.4 `apps/client` and `tools/balance`

- *New.* Every name, description and line of words is drawn whole in the pixel font at 390 px, at each text size.
- *New.* `gear.ts` has words for everything `gives` can hold.
- *New.* The altar's list shows at least six enchants on a phone of 390 by 844, and both buttons of the question are whole.
- `pnpm economy` runs with the new income and costs, `pnpm reel` with every enchant that touches the reel, and `pnpm gear` holds the middle of each pool (section 9.4). What `pnpm economy` prints is copied into section 11 of the design bible.

## 15. What was checked, and what is still unsure

### 15.1 Names

There are 109 new names: 52 enchants, 21 parts, 4 relics, 4 traps, 3 nets, 4 rods, 5 charms, 4 bobbers, 5 decorations, 2 coats, 3 looks, a key thing and a person. No two are alike, and none is the name of anything in the game today but Wink, which is also one of the faces a character can have. Each was looked for in 626 pages of the Fisch wiki read during this study (every enchant, rod and material, crafting, mutations, bait, the bestiary, places and patch notes), and bobbers, traps and nets against its lists of bobbers and cages on 2026-12-22. A critic then searched the whole wiki again for about 130 names of this file and of `social-systems.md`. None is a name there. "Workbench" is there as a plain word. In the Fen's plan, which came later, only the Paper Lantern stands as well: a quest there begins with a paper lantern, which becomes the spirit lantern. Should the two ever share a list, rename the bobber. Five earlier ideas were dropped because the wiki has them, and the boss's rod is called after Ithmere and not after a serpent, because a rod there begins with that word.

They were not checked against other games, or for trade marks. The legal review before the open beta should take the whole list.

### 15.2 What was tried

On 2026-12-22, in copies outside the repository. "The copy" is today's four packages with the code blocks of this document pasted in where its headings say, without what waits for the Fen. All of it was run again on the text as it stands here, but for two rows: of the values, seven were measured again and came out the same, and the climb was worked out shortly before.

| Tried | Result |
| --- | --- |
| The copy's game data, by the game's own check with appendix F in it | Sound: 46 fish and 11 rods. With the Fen's rows too, it names only the six fish and the boss's rod that come with the Fen. With that plan's 17 fish, waters, rods and coat put in as well, it names only what the Fen still has to bring: its shop, its map, the rule for a second area's coat, and Ithmere's rod. A spoilt copy is caught, with some twenty messages |
| The copy's types, in all four packages | The only errors are the places that section 12 names: `own` in three test files, and the two new ways to earn in `ui/gear.ts`. `deed` and `idAt` compile in the room as they stand here |
| The copy's tests, 3,812 in the four packages | With `own` and `owns` as section 12 says, all but eight pass, among them all 263 of the server, with the new tables and their migration in place. The eight are named in section 12.5: they count things or ask for new words, pictures and models |
| `Bag.owns` | With today's line four room tests fail, because everybody gets the crafted rods. With the new one they pass |
| Nothing changes for what exists | 119,340 loadouts, 12,000 casts and 720 fights come out as today |
| The caps | 161,568 loadouts of rod, two enchants, charms and bait stay within them. Never more than a third of fish in an ordinary coat, in 15,552 cases |
| Fights with help | 3,600 with 15 kinds of help replay to the same end |
| Fights with no hands | 45 sets of enchants on every rod, with all three charms that help at the reel: at most 4% of Rare and rarer fish on average and 18% for one fish, but for the Bogoak Rod of section 4.5 |
| Drops, over about 3,000 finds of each relic | One in 348, 1,979, 1,176 and 9,924 fish; the longest wait 1,050, 6,000, 3,600 and 30,000 |
| The database | The migration, after the sixteen there are, on the built-in database of the development server. 36 rows that break a rule are refused. After 700 deeds in random order, 229 of them refused, every count equals its log |
| Two deeds in one moment | 63 pairs, either first: the room's memory and the tables agree after each |
| The reader | 938 spoilt requests refused, 12 good ones kept |
| Which shoal a boat is in | 24,060 places: `covers` says what it says today, and `idAt` names the shoal |
| The grotto's floor | The stone and Enid are reached on foot, and the walls hold in 60 directions |
| Values of enchants, rods, traps and nets | The game's own tables, with a stand-in at the reel, over 160 fights for each fish |
| The climb to level 300 | `pnpm economy`'s own rules, with this family's shares of XP and coins added by a script of mine and not by the tool itself |
| The benches, the arch and Enid | On today's walk map: free, reachable on foot from the nearest boat dock, and nothing of a quest within 8 m |
| Style | Formatted with the repository's Biome settings, and its lint finds nothing. The imports were put in order by hand |

**Not tried:** nothing was drawn, no panel was built, the new requests never ran in a room, and no person has played any of it. Two connections that wait for each other cannot happen on the built-in database: that needs real PostgreSQL (see the tests of "One player, one place" in `social-systems.md`).

### 15.3 What I am unsure of

1. **The Fen is a plan.** Its 17 fish, its waters and its rods are those of `mistmere-fen-plan.md`, which the owner has not accepted yet. If its page or its rods change, every number marked "Fen" has to be measured again, and the fish that carry Rusted Latch and Spirit Wax chosen again. Its Bogoak Rod cannot be as steady as planned (section 4.5).
2. **The boss's numbers are not decided.** Two shards a win, a Silver Relic every fourth win and what "stirs twice as fast" is worth all depend on tasks 3.6 and 3.7.
3. **Stand-ins are not people.** They react in a quarter of a second, every time. A slower stand-in, at 0.4 of a second, gains as much or more from the enchants that help at the reel, which would be welcome (section 5.5). Whether strikes can be read in the middle of a fight, only playing shows.
4. **How often parts should come.** One in four to six is a guess at what feels generous without filling the card with noise. It is one number for each part.
5. **Luck fades on late rods.** Wishbone and One Eye Open are strong at level 30 and weak at 100, because rarities have a ceiling. If late players find that dull, the cure is in `CATCH_ODDS`, not in the enchants.
6. **The price of a Silver Relic.** 40,000 coins is three and a half hours of fishing at level 60 and half an hour at 100. It may need a second step later.
7. **XP.** With everything here two hours a day reach level 300 in 278 hours, and 247 with the enchants that give XP, against 295 today. The shares behind that are worked out, not played. Question 17 is the owner's, and `pnpm economy` should give the final table before the altar opens.
8. **Level 100** and beyond is worked out from the pacing targets, since no area there exists.
9. **One player on two servers.** Within one server the older page is closed and waited for before the newer one loads. While a new version takes over from the old, two servers can each have the player for some seconds, and some of today's writes trust the memory of the room. The row locks of section 10 keep the pouch and the coins honest all the same; the cure for the rest is the first step of `social-systems.md`, which should be merged before any of this.
10. **Macros.** Traps can be emptied by a script. They bring no parts, relics, rating or board places, so there is little to win. A script that taps on a beat also keeps the help of section 4.5. The watch of 3.19 looks at casts and fights: it would see the second and not the first.
11. **Parts that change hands become relics.** The bench turns 15 traded parts into a Clay Relic, although relics themselves are never traded. That is accepted (question 11), because the level holds all the same. If it is ever abused, the cure is one more thing on that recipe that only its owner can do, as charms have.

### 15.4 What to write into the other documents if the owner agrees

- **Design bible**: section 6 (rods: a crafted path; coats: 43), section 8 ("enough for Ithmere's rod" in place of "enough for a serpent rod"), section 7 (enchanting, crafting, traps, nets, the week, in place of the proposals there), section 10 (the grotto under Tidelight Knoll, the benches, and the rule that help at the reel needs a hand), section 11 (prices, and the tables of section 9 here), section 12 (what is not tradeable: relics, and the parts that only a boss gives).
- **Build plan**: tasks 3.9 to 3.12, with the order of section 12.4. Task 5.5 lists the second enchant slot too; it is built with 3.9 here, and only its numbers are left to look at there.
- **`docs/architecture.md`**: the eight tables, the five channels, one deed at a time for each seat ("write first, then tell"), and the order of locks.
- **`docs/research/mistmere-fen-plan.md`**, which is not mine to change: the Bogoak Rod's Control and Calm, the workbench at Linnet's, and "Ithmere's rod" where it says "the serpent rod".
- **`docs/research/social-systems.md`**, not mine to change either: `worth` 0 for Mask Shards and `mayTrade` asked by its `put`; joining a guild from level 15 rather than 10; the shared lists of section 12.2.

# Appendices: the data and the code

Everything below has been formatted by the repository's Biome settings. Imports are written as they read in the file each piece belongs to. All of it is **(P)**, but for the numbers the owner decided.

## Appendix A. Types, for `packages/content/src/types.ts`

### A.1 Types there are, and what they gain

`guild` in `ROD_PATHS`, and a third way to earn, `guild`, come from `social-systems.md`: see section 12.2.

```ts
export const ROD_PATHS = ['main', 'sidegrade', 'quest', 'boss', 'crafted', 'guild'] as const;

// Earn: two more ways
  /** So many weekly cards filled. Never in a row, only in all. */
  | { by: 'cards'; cards: number }
  /** Made at a workbench. The one recipe that makes it says what it takes. */
  | { by: 'made' }

// Rod
  /** For a rod that is never sold: what it would cost, in coins. Only the altar's fee and a trade's limits read it. */
  worth?: number;
  gives?: GearGives;

// Charm
  gives?: GearGives;

// Content
  stock: StockRules;
  parts: readonly Part[];
  relics: readonly Relic[];
  enchants: readonly Enchant[];
  altar: AltarRules;
  bench: BenchRules;
  recipes: readonly Recipe[];
  keyThings: readonly KeyThing[];
  traps: TrapRules;
  nets: NetRules;
  week: WeekRules;
```

### A.2 New types

```ts
// ---------------------------------------------------------------- what gear gives

/**
 * What a piece of gear gives besides the numbers it already has. Enchants, crafted
 * rods and crafted charms all use it, so each effect is learned in one place.
 * What is left out changes nothing. "Times" means times the plain chance or size.
 */
export interface GearGives {
  /** Always. */
  stats?: StatChange;
  /** On top of that, but only then or there. */
  when?: {
    time?: readonly TimeOfDay[];
    weather?: readonly Weather[];
    area?: AreaId;
    stats: StatChange;
  };
  /** Lure for each clean catch in a row, up to `most` of them. One that is not clean takes `back` of them away. */
  streak?: { lure: number; most: number; back: number };
  /** Times the rod's own Strength. */
  strength?: number;
  /** The reel: how fast the catch fills, how much of it is there at the start, how fast it slips away, seconds and slack. */
  reel?: { fill?: number; start?: number; drain?: number; slack?: number };
  /** The chance that a fish setting off is pulled in, as far as so many seconds on it would, if the bar is on it. */
  strike?: { chance: number; seconds: number };
  /** The chance that a fish waits so many seconds longer before a move. */
  hold?: { chance: number; seconds: number };
  /** Seconds a fish lies still when the fight begins. */
  nap?: number;
  /** Nearer to the top of its weight. Over 1 is heavier. */
  heavier?: number;
  /** Times as many giants. */
  giants?: number;
  /** Times as many of the ordinary coats. */
  coats?: number;
  /** A coat of the gear's own on a fish that has none. */
  coat?: { id: string; chance: number };
  shiny?: number;
  blessed?: number;
  xp?: number;
  /** The chance that a second fish of the same water comes up with the first. */
  second?: number;
  /** The chance that a bite leaves the bait, and how many times as strong bait is. */
  bait?: { kept: number; stronger: number };
  /** Times as many parts. Never relics. */
  parts?: number;
  /** Times as likely, for fish out of the hour, weather or season they like. */
  outOfHours?: number;
  /** In a shoal, what it multiplies the wait by, in place of the shoal's own. */
  shoal?: number;
  /** Times as much for the boss's meter. */
  stir?: number;
}

// ---------------------------------------------------------------- parts and relics

/** How often something comes up beside a fish: one in `every` on average, and certain by three times that. */
export interface Drop {
  every: number;
  /** The level it starts at. Left out, from `StockRules.level`. */
  level?: number;
}

/** A crafting part. */
export interface Part {
  /** Saved with players' pouches. Never change one. */
  id: string;
  name: string;
  description: string;
  /** Where it belongs. Its colour in lists is the area's. */
  area: AreaId;
  /** Coins one of it counts as in a trade (3.14). Nobody ever pays it. 0 for a boss's, which is never traded. */
  worth: number;
  from:
    | ({ by: 'area' } & Drop)
    /** Only beside these fish, and `every` counts only them. */
    | ({ by: 'species'; fish: readonly string[] } & Drop)
    /** So many for each win. */
    | { by: 'boss'; boss: string; count: number };
}

export const ENCHANT_POOLS = ['plain', 'strong', 'bargain', 'second'] as const;
export type EnchantPool = (typeof ENCHANT_POOLS)[number];

/** A small old figure of a fish. Given to the altar, it draws one enchant from its pool. */
export interface Relic {
  id: string;
  name: string;
  description: string;
  pool: EnchantPool;
  /** The player's level before the altar takes it. */
  level: number;
  /** Beside any fish, anywhere. */
  drop: Drop;
  /** What the altar's keeper asks for one, in coins, and from which level. Left out, it is never sold. */
  sold?: { price: number; level: number };
}

export interface StockRules {
  /** Parts begin to come up at this level. */
  level: number;
  /** Certain by this many times `every`. */
  sureAfter: number;
  /** The most of one part or relic a player holds. */
  most: number;
  /** Parts that come up less often than one in this many are rare: no prize gives them. */
  rare: number;
  /** Every so many chests hold a relic. */
  chestRelic: { chests: number; relic: string };
}

// ---------------------------------------------------------------- the altar

export interface Enchant {
  /** Saved with players' rods. Never change one, and never make one worse. */
  id: string;
  name: string;
  pool: EnchantPool;
  /** What it does, in one line. */
  words: string;
  /** What it costs the rod, for the ones with a price attached. */
  cost?: string;
  gives: GearGives;
  /** What the rod gives off with it on, over its own. */
  effect?: GearEffect;
}

export interface AltarRules {
  /** The level the way down opens at. */
  level: number;
  /** Where on the islet the way down is. */
  way: Place;
  /** The hours it takes a relic in, from dusk to dawn. */
  awake: { from: number; to: number };
  /**
   * One fee: a share of the price of the dearest rod the player owns, and the least it
   * is. It is the same whichever rod lies on the stone, so that no rod is the cheap one
   * to draw on.
   */
  fee: { share: number; least: number };
  /** A rod's enchant changed for another it has drawn, in fees, at any hour. 0 would forbid it. */
  switchFees: number;
  /** An enchant carried over to another rod, with its place on the list, in fees, at any hour. 0 would forbid it. */
  moveFees: number;
  /** The relic given on the first visit. */
  gift: string;
  /** The grotto: one floor far off on the sea's own map, as an aquarium hall is, in metres from `GROTTO_AT`. */
  grotto: {
    floor: FloorRect;
    height: number;
    entrance: { x: number; z: number; facing: number };
    exitReach: number;
    /** The altar's stone. */
    stone: { x: number; z: number; reach: number };
    /** Who sells relics there, said as the aquarium's keeper is. */
    keeper: {
      person: string;
      x: number;
      z: number;
      turn: number;
      reach: number;
      greeting: string;
      welcome: readonly string[];
      lines: readonly string[];
    };
    furniture: readonly { model: string; x: number; z: number; turn?: number; foot?: FloorRect }[];
  };
}

// ---------------------------------------------------------------- the workbench

export type MadeKind =
  'rod' | 'charm' | 'bobber' | 'decor' | 'trap' | 'net' | 'key' | 'bait' | 'relic';

export interface Recipe {
  id: string;
  makes: { kind: MadeKind; id: string; count?: number };
  level: number;
  /** The area whose page of the bench it is on. */
  area: AreaId;
  /** Parts, and for a few recipes relics, by id. */
  parts: readonly { id: string; count: number }[];
  /** In coins. */
  coins: number;
  /** What the player must have done, besides. Every charm has one, so that a charm is always earned. */
  needs?: Earn;
}

/** Something owned once that opens a way, such as the line for the Caldera. */
export interface KeyThing {
  id: string;
  name: string;
  description: string;
}

export interface BenchRules {
  level: number;
  /** What is made again and again, up to 20 at a time. Everything else is owned once and made once. */
  again: readonly MadeKind[];
  /** Where a player stands to use one. The model `workbench` is a row of the map. */
  benches: readonly Place[];
}

// ---------------------------------------------------------------- traps and nets

export interface TrapKind {
  id: string;
  name: string;
  description: string;
  /** Minutes for each fish, by the real clock. */
  minutes: number;
  /** The most fish it holds. */
  holds: number;
  /** The heaviest fish that gets in, in kg, going by the least its species weighs. */
  heaviest: number;
}

export interface TrapRules {
  /** The levels at which another one may be out. The number of rows is the most. */
  places: readonly number[];
  /** How far from the player it is let down, how near they stand to see to it, which is more, and how far apart they lie. */
  ahead: number;
  reach: number;
  apart: number;
  /** The share of a catch's XP. */
  xp: number;
  /** The most pieces of bait one holds. */
  mostBait: number;
  kinds: readonly TrapKind[];
}

export interface NetKind {
  id: string;
  name: string;
  description: string;
  /** The most fish in a haul. */
  holds: number;
}

export interface NetRules {
  /** Metres towed through a shoal for each fish. */
  metres: number;
  /** Rarities it takes. */
  takes: readonly RarityId[];
  xp: number;
  kinds: readonly NetKind[];
}

// ---------------------------------------------------------------- the week

/** What counts toward a task. `dealt` is filled in from the player's own waters when it is dealt. */
export type WeekCount =
  | {
      on: 'landed';
      water?: 'dealt';
      fish?: 'dealt';
      rarity?: RarityId;
      time?: readonly TimeOfDay[];
      weather?: readonly Weather[];
      clean?: true;
      /** Starts again at one that is not clean. */
      inARow?: true;
      coat?: true;
      sized?: true;
      baited?: true;
      shoal?: true;
      /** What is added up. Fish, if left out. */
      sum?: 'kilos' | 'xp' | 'species' | 'waters';
    }
  /** The coins for fish the player landed on the line: none out of a trap or a net, and none from a trade. */
  | { on: 'sold' }
  | {
      on:
        | 'brought'
        | 'crate'
        | 'chest'
        | 'trapped'
        | 'hauled'
        | 'part'
        | 'made'
        | 'drawn'
        | 'visited';
    };

export interface WeekKind {
  id: string;
  /** Three of the nine come from each. */
  group: 'line' | 'where' | 'else';
  /** With {n} for the goal and {x} for a dealt water or fish. */
  words: string;
  count: WeekCount;
  /** The same for everyone, or by the player's band, in the order of `bands`. */
  goal: number | readonly number[];
  /** It is dealt only to a player who has or may do this. */
  needs?: 'boat' | 'trap' | 'net' | 'altar' | 'halls';
}

export interface WeekRules {
  level: number;
  tasks: number;
  swaps: number;
  /** What each task pays, by the last of these areas the player has reached the level of and landed a fish in. */
  bands: readonly { area: AreaId; coins: number; xp: number }[];
  kinds: readonly WeekKind[];
  /** Given at so many tasks done. */
  prizes: readonly {
    tasks: number;
    bait?: number;
    relic?: { id: string; level: number };
    parts?: number;
    card?: true;
  }[];
}
```

## Appendix B. New lists, for `packages/content/src`

### B.1 `parts.ts`: the pouch and 21 parts

The six of the Fen come with its fish: leave them out until task 3.3, or the check for unknown fish stops the build.

```ts
import type { Part, StockRules } from './types.ts';

export const STOCK: StockRules = {
  level: 7,
  sureAfter: 3,
  most: 999,
  rare: 100,
  chestRelic: { chests: 10, relic: 'clay-relic' },
};

/**
 * What comes up beside a fish, five to an area: two from anything caught there, two
 * from fish the book names, and one rare one. Every part is used by at least three
 * recipes, so that none is ever useless. `worth` is a fifth of the coins that fishing
 * for one brings, in the water that suits it.
 */
export const PARTS: readonly Part[] = [
  // ---- Lanternquay
  {
    id: 'tarred-twine',
    name: 'Tarred Twine',
    description: 'It has held a hundred knots and remembers most of them.',
    area: 'lanternquay',
    worth: 90,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'sea-oak',
    name: 'Sea Oak',
    description: 'A rib of some old boat, hard as horn.',
    area: 'lanternquay',
    worth: 90,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'lamp-glass',
    name: 'Lamp Glass',
    description: 'Fish that glow keep it. Nobody has asked them why.',
    area: 'lanternquay',
    worth: 75,
    from: {
      by: 'species',
      fish: ['lantern-bream', 'lampshade-jelly', 'wickfish', 'harbourlight'],
      every: 3,
    },
  },
  {
    id: 'brass-scale',
    name: 'Brass Scale',
    description: 'It rings if you flick it.',
    area: 'lanternquay',
    worth: 190,
    from: { by: 'species', fish: ['brass-gurnard', 'moonscale-gar', 'bellback-turtle'], every: 3 },
  },
  {
    id: 'harbour-amber',
    name: 'Harbour Amber',
    description: 'Old resin from the sea bed. Something small still glows in it.',
    area: 'lanternquay',
    worth: 750,
    from: { by: 'area', every: 150 },
  },
  // ---- Coral Steps
  {
    id: 'stair-chip',
    name: 'Stair Chip',
    description: 'A crumb of the giant stair, pale as bread.',
    area: 'coral-steps',
    worth: 100,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'coral-twig',
    name: 'Coral Twig',
    description: 'It broke off by itself. Coral is generous like that.',
    area: 'coral-steps',
    worth: 100,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'mosaic-tile',
    name: 'Mosaic Tile',
    description: 'Part of a picture that nobody has seen whole.',
    area: 'coral-steps',
    worth: 60,
    from: { by: 'species', fish: ['tessera-dragonet', 'masonbeak', 'keystone-trigger'], every: 4 },
  },
  {
    id: 'noon-glass',
    name: 'Noon Glass',
    description: 'Yellow, and warm in the hand even at night.',
    area: 'coral-steps',
    worth: 90,
    from: { by: 'species', fish: ['sunbrick', 'sunspoke', 'noonshadow-ray'], every: 4 },
  },
  {
    id: 'dream-down',
    name: 'Dream Down',
    description: 'A feather from a very large pillow. Do not breathe too near it.',
    area: 'coral-steps',
    worth: 850,
    from: { by: 'area', every: 150 },
  },
  // ---- The open sea
  {
    id: 'torn-sailcloth',
    name: 'Torn Sailcloth',
    description: 'Still salty, still stubborn.',
    area: 'open-sea',
    worth: 110,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'copper-nail',
    name: 'Copper Nail',
    description: 'Green all over, straight as the day it was made.',
    area: 'open-sea',
    worth: 110,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'long-sinew',
    name: 'Long Sinew',
    description: 'What a fish swims half an ocean with.',
    area: 'open-sea',
    worth: 50,
    from: { by: 'species', fish: ['longhaul-tuna', 'sailmaker-marlin', 'fathom-eel'], every: 3 },
  },
  {
    id: 'sabre-tooth',
    name: 'Sabre Tooth',
    description: 'The fish has more. It will not miss this one.',
    area: 'open-sea',
    worth: 180,
    from: { by: 'species', fish: ['sabrejaw-barracuda', 'nightwake-shark'], every: 2 },
  },
  {
    id: 'star-iron',
    name: 'Star Iron',
    description: 'It came down hissing, long before there were boats.',
    area: 'open-sea',
    worth: 900,
    from: { by: 'area', every: 150 },
  },
  // ---- Mistmere Fen. They come with its fish (task 3.3) and its boss (3.6 and 3.7). The fish
  // named here are those of `docs/research/mistmere-fen-plan.md`.
  {
    id: 'singing-reed',
    name: 'Singing Reed',
    description: 'It hums one note, the same one, for ever.',
    area: 'mistmere-fen',
    worth: 320,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'lamp-paper',
    name: 'Lamp Paper',
    description: 'Wet for a hundred years and not yet torn.',
    area: 'mistmere-fen',
    worth: 320,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'rusted-latch',
    name: 'Rusted Latch',
    description: 'From the door of a house that is under the water now.',
    area: 'mistmere-fen',
    worth: 200,
    from: { by: 'species', fish: ['latchkey-tadpole', 'knockernose', 'doormat-sole'], every: 4 },
  },
  {
    id: 'spirit-wax',
    name: 'Spirit Wax',
    description: 'It drips upward. Keep the lid on.',
    area: 'mistmere-fen',
    worth: 130,
    from: { by: 'species', fish: ['hushabye', 'bellpull-gourami', 'staybehind'], every: 2 },
  },
  {
    id: 'drowned-silver',
    name: 'Drowned Silver',
    description: 'Spoons, mostly. The spirits do not need them.',
    area: 'mistmere-fen',
    worth: 2_700,
    from: { by: 'area', every: 150 },
  },
  {
    id: 'mask-shard',
    name: 'Mask Shard',
    description: 'A piece of a painted face. The eye still follows you.',
    area: 'mistmere-fen',
    worth: 0,
    from: { by: 'boss', boss: 'ithmere', count: 2 },
  },
];
```

### B.2 `altar.ts`: the relics and the altar

```ts
import type { AltarRules, Relic } from './types.ts';

/** Small old figures of fish, worn smooth. Beside any fish, anywhere, and never in its place. */
export const RELICS: readonly Relic[] = [
  {
    id: 'clay-relic',
    name: 'Clay Relic',
    description: 'A small clay fish with a thumbprint for an eye. It hums after dark.',
    pool: 'plain',
    level: 30,
    drop: { every: 350, level: 20 },
    sold: { price: 2_500, level: 30 },
  },
  {
    id: 'silver-relic',
    name: 'Silver Relic',
    description: 'Cold, and heavier than it looks. The tide turns it to face the sea.',
    pool: 'strong',
    level: 30,
    drop: { every: 2_000, level: 45 },
    sold: { price: 40_000, level: 60 },
  },
  {
    id: 'two-faced-relic',
    name: 'Two-Faced Relic',
    description: 'One side smiles. It gives with that one and takes with the other.',
    pool: 'bargain',
    level: 30,
    drop: { every: 1_200, level: 45 },
  },
  {
    id: 'star-relic',
    name: 'Star Relic',
    description: 'It fell, it sank, and it never quite went out.',
    pool: 'second',
    level: 100,
    drop: { every: 10_000, level: 100 },
  },
];

/** The altar in the grotto under Tidelight Knoll. */
export const ALTAR: AltarRules = {
  level: 30,
  // The arch in the front of the shrine's foot.
  way: { area: 'lanternquay', x: 188, z: -165.9, reach: 1.6 },
  awake: { from: 18, to: 5 },
  fee: { share: 0.01, least: 100 },
  switchFees: 1,
  moveFees: 2,
  gift: 'clay-relic',
  grotto: {
    floor: [-6, -7, 6, 5],
    height: 3.6,
    entrance: { x: 0, z: 3.8, facing: Math.PI },
    exitReach: 1.4,
    stone: { x: 0, z: -3.4, reach: 2.2 },
    keeper: {
      person: 'enid',
      x: 3.8,
      z: -0.8,
      turn: -100,
      reach: 2.2,
      greeting: 'Shh. Mind the lamps.',
      welcome: [
        'Watch your head. The tide cut this place, and the tide is not tall.',
        'That stone wakes at dusk and sleeps at dawn. Give it a relic and it whispers something into your rod.',
        'Each rod keeps a list. What it has heard once it does not hear again until it has heard the rest.',
        'Here is a clay one to begin with. After that you fish them up yourself, or buy one from me.',
      ],
      lines: [
        'Clay for plain whispers, silver for strong ones. The two-faced kind always wants something back.',
        'Keep what it says or keep what you had. And whatever it puts on, I take off for nothing.',
        'It helps a hand that works the reel. It will not do the work.',
      ],
    },
    furniture: [
      { model: 'altar-stone', x: 0, z: -3.4, foot: [-1.1, -0.7, 1.1, 0.7] },
      { model: 'relic-shelf', x: 4.9, z: -2.6, turn: -90, foot: [-0.9, -0.3, 0.9, 0.3] },
      { model: 'grotto-pool', x: -3.9, z: -2.2, foot: [-1.4, -1.8, 1.4, 1.8] },
      { model: 'grotto-candles', x: -1.9, z: -4.9 },
      { model: 'grotto-candles', x: 2.1, z: -5.1, turn: 140 },
    ],
  },
};
```

### B.3 `enchants.ts`: the 52

```ts
import type { Enchant } from './types.ts';

const WET = ['rain', 'fog', 'storm'] as const;

/**
 * What the altar under Tidelight Knoll puts on a rod, in four pools, one for each
 * relic. `words` is the whole of what a player reads, so it must be true: change
 * it with the numbers. An enchant may be made better but never worse, because
 * players own them.
 */
export const ENCHANTS: readonly Enchant[] = [
  // ---- Plain: the Clay Relic. 29.
  {
    id: 'quicktide',
    name: 'Quicktide',
    pool: 'plain',
    words: 'Lure +13',
    gives: { stats: { lure: 13 } },
  },
  {
    id: 'wishbone',
    name: 'Wishbone',
    pool: 'plain',
    words: 'Luck +28, Shiny 50% more often',
    gives: { stats: { luck: 28 }, shiny: 1.5 },
  },
  {
    id: 'surehand',
    name: 'Surehand',
    pool: 'plain',
    words: 'Control +14, Lure +6',
    gives: { stats: { control: 14, lure: 6 } },
  },
  {
    id: 'easy-water',
    name: 'Easy Water',
    pool: 'plain',
    words: 'Calm +20, Lure +6',
    gives: { stats: { calm: 20, lure: 6 } },
  },
  {
    id: 'seaworthy',
    name: 'Seaworthy',
    pool: 'plain',
    words: 'Lure +6, Luck +8, Control +4, Calm +4',
    gives: { stats: { lure: 6, luck: 8, control: 4, calm: 4 } },
  },
  {
    id: 'oakheart',
    name: 'Oakheart',
    pool: 'plain',
    words: 'Strength x4, Control +12, Lure +6',
    gives: { strength: 4, stats: { control: 12, lure: 6 } },
  },
  {
    id: 'night-owl',
    name: 'Night Owl',
    pool: 'plain',
    words: 'Luck +18, and Lure +12 from dusk to dawn',
    gives: { stats: { luck: 18 }, when: { time: ['dusk', 'night'], stats: { lure: 12 } } },
  },
  {
    id: 'sunny-side',
    name: 'Sunny Side',
    pool: 'plain',
    words: 'Lure +8, and +8 more from dawn to dusk',
    gives: { stats: { lure: 8 }, when: { time: ['dawn', 'day'], stats: { lure: 8 } } },
  },
  {
    id: 'rainglad',
    name: 'Rainglad',
    pool: 'plain',
    words: 'Lure +8, and +12 more in rain, fog or storm',
    gives: { stats: { lure: 8 }, when: { weather: WET, stats: { lure: 12 } } },
  },
  {
    id: 'sea-legs',
    name: 'Sea Legs',
    pool: 'plain',
    words: 'Lure +9, and +9 more out on the open sea',
    gives: { stats: { lure: 9 }, when: { area: 'open-sea', stats: { lure: 9 } } },
  },
  {
    id: 'short-work',
    name: 'Short Work',
    pool: 'plain',
    words: 'Fish tire 25% faster, Lure +4',
    gives: { reel: { fill: 1.25 }, stats: { lure: 4 } },
  },
  {
    id: 'headway',
    name: 'Headway',
    pool: 'plain',
    words: 'Every fight starts with the reel 15% fuller, Lure +4',
    gives: { reel: { start: 0.15 }, stats: { lure: 4 } },
  },
  {
    id: 'sharp-tug',
    name: 'Sharp Tug',
    pool: 'plain',
    words: 'Lure +6. 40% of its moves pull a fish in, if you are on it',
    gives: { strike: { chance: 0.4, seconds: 0.8 }, stats: { lure: 6 } },
  },
  {
    id: 'stage-fright',
    name: 'Stage Fright',
    pool: 'plain',
    words: "40% of a fish's moves come 1.5 s late, Lure +6",
    gives: { hold: { chance: 0.4, seconds: 1.5 }, stats: { lure: 6 } },
  },
  {
    id: 'on-a-roll',
    name: 'On a Roll',
    pool: 'plain',
    words: 'Lure +1.5 for each clean catch in a row, up to +15',
    gives: { streak: { lure: 1.5, most: 10, back: 2 } },
  },
  {
    id: 'soft-hands',
    name: 'Soft Hands',
    pool: 'plain',
    words: 'A clean catch forgives twice as much, Lure +6',
    gives: { reel: { slack: 2 }, stats: { lure: 6 } },
  },
  {
    id: 'well-fed',
    name: 'Well Fed',
    pool: 'plain',
    words: 'Fish come about 15% heavier',
    gives: { heavier: 1.5 },
  },
  {
    id: 'tall-tale',
    name: 'Tall Tale',
    pool: 'plain',
    words: 'Giants 3 times as often, the rest a little heavier',
    gives: { giants: 3, heavier: 1.15 },
  },
  {
    id: 'motley',
    name: 'Motley',
    pool: 'plain',
    words: 'Coats twice as often',
    gives: { coats: 2 },
  },
  {
    id: 'good-knots',
    name: 'Good Knots',
    pool: 'plain',
    words: 'Turns 16% of plain fish Ropebound',
    gives: { coat: { id: 'ropebound', chance: 0.16 } },
  },
  {
    id: 'magpie',
    name: 'Magpie',
    pool: 'plain',
    words: 'Shiny twice as often, Lure +5',
    gives: { shiny: 2, stats: { lure: 5 } },
  },
  {
    id: 'small-miracle',
    name: 'Small Miracle',
    pool: 'plain',
    words: 'Blessed 3 times as often, Luck +5',
    gives: { blessed: 3, stats: { luck: 5 } },
  },
  {
    id: 'two-by-two',
    name: 'Two by Two',
    pool: 'plain',
    words: '10% of catches bring a second fish',
    gives: { second: 0.1 },
  },
  { id: 'old-hand', name: 'Old Hand', pool: 'plain', words: 'XP +30%', gives: { xp: 1.3 } },
  {
    id: 'quick-study',
    name: 'Quick Study',
    pool: 'plain',
    words: 'XP +12%, Lure +7',
    gives: { xp: 1.12, stats: { lure: 7 } },
  },
  {
    id: 'waste-not',
    name: 'Waste Not',
    pool: 'plain',
    words: 'Half your bait comes back, bait works 25% better, Lure +7',
    gives: { bait: { kept: 0.5, stronger: 1.25 }, stats: { lure: 7 } },
  },
  {
    id: 'beachcomber',
    name: 'Beachcomber',
    pool: 'plain',
    words: 'Parts twice as often, Lure +7',
    gives: { parts: 2, stats: { lure: 7 } },
  },
  {
    id: 'dinner-bell',
    name: 'Dinner Bell',
    pool: 'plain',
    words: 'Stirs bosses twice as fast, fish tire 20% faster, Lure +4',
    gives: { stir: 2, reel: { fill: 1.2 }, stats: { lure: 4 } },
  },
  {
    id: 'open-all-hours',
    name: 'Open All Hours',
    pool: 'plain',
    words: 'Fish out of their hour or season bite 60% more often',
    gives: { outOfHours: 1.6 },
  },

  // ---- Strong: the Silver Relic. 8.
  {
    id: 'full-sail',
    name: 'Full Sail',
    pool: 'strong',
    words: 'Lure +18, Luck +14',
    gives: { stats: { lure: 18, luck: 14 } },
    effect: { kind: 'glint', colors: [0xffffff, 0xd8f0ff, 0x8fc4e8], rate: 0.8 },
  },
  {
    id: 'sleeping-sea',
    name: 'Sleeping Sea',
    pool: 'strong',
    words: 'Control +16, Calm +24, Lure +12',
    gives: { stats: { control: 16, calm: 24, lure: 12 } },
    effect: { kind: 'drip', colors: [0xbfe6ea, 0x4fc7bd, 0x2f8f92], rate: 0.8 },
  },
  {
    id: 'whale-of-a-time',
    name: 'Whale of a Time',
    pool: 'strong',
    words: 'Fish 20% heavier, Giants 2.5 times as often, Strength x10',
    gives: { heavier: 1.7, giants: 2.5, strength: 10 },
    effect: { kind: 'bubbles', colors: [0xf0fffb, 0x9fd0f0, 0x4f84a8], rate: 0.7 },
  },
  {
    id: 'shoalmate',
    name: 'Shoalmate',
    pool: 'strong',
    words: '20% of catches bring a second fish',
    gives: { second: 0.2 },
    effect: { kind: 'bubbles', colors: [0xffffff, 0xa9bcc8, 0x5a8fb0], rate: 0.8 },
  },
  {
    id: 'harlequin',
    name: 'Harlequin',
    pool: 'strong',
    words: 'Coats 2.5 times as often, Lure +5',
    gives: { coats: 2.5, stats: { lure: 5 } },
    effect: { kind: 'petals', colors: [0xff8a7c, 0xf6d04d, 0xa98bdb], rate: 0.9 },
  },
  {
    id: 'forgefire',
    name: 'Forgefire',
    pool: 'strong',
    words: 'Turns 10% of plain fish Forgemarked, Lure +5',
    gives: { coat: { id: 'forgemarked', chance: 0.1 }, stats: { lure: 5 } },
    effect: { kind: 'embers', colors: [0xfff0b0, 0xff9a3a, 0xd93a1a], rate: 1.2 },
  },
  {
    id: 'one-eye-open',
    name: 'One Eye Open',
    pool: 'strong',
    words: 'Luck +30, Lure +6, Shiny and Blessed twice as often',
    gives: { stats: { luck: 30, lure: 6 }, shiny: 2, blessed: 2 },
    effect: { kind: 'glint', colors: [0xfff8e2, 0xffe27a, 0xa98bdb], rate: 0.8 },
  },
  {
    id: 'thunderhand',
    name: 'Thunderhand',
    pool: 'strong',
    words: 'Lure +12. 60% of its moves pull a fish in, if you are on it',
    gives: { strike: { chance: 0.6, seconds: 0.8 }, stats: { lure: 12 } },
    effect: { kind: 'glint', colors: [0xffffff, 0x8ff0ff, 0x5a8fb0], rate: 1.2 },
  },

  // ---- With a price attached: the Two-Faced Relic. 7.
  {
    id: 'thin-ice',
    name: 'Thin Ice',
    pool: 'bargain',
    words: 'Fish tire 60% faster, Lure +8',
    cost: 'Control -14',
    gives: { reel: { fill: 1.6 }, stats: { lure: 8, control: -14 } },
  },
  {
    id: 'greedy-guts',
    name: 'Greedy Guts',
    pool: 'bargain',
    words: 'Fish come about 35% heavier',
    cost: 'Lure -10',
    gives: { heavier: 2.6, stats: { lure: -10 } },
  },
  {
    id: 'rude-awakening',
    name: 'Rude Awakening',
    pool: 'bargain',
    words: 'Luck +30, Shiny and Blessed 3 times as often',
    cost: 'Calm -16',
    gives: { stats: { luck: 30, calm: -16 }, shiny: 3, blessed: 3 },
  },
  {
    id: 'haste-and-waste',
    name: 'Haste and Waste',
    pool: 'bargain',
    words: 'Lure +26',
    cost: 'Fish about 15% lighter',
    gives: { stats: { lure: 26 }, heavier: 0.65 },
  },
  {
    id: 'labour-of-love',
    name: 'Labour of Love',
    pool: 'bargain',
    words: 'XP +60%',
    cost: 'Lure -12',
    gives: { xp: 1.6, stats: { lure: -12 } },
  },
  {
    id: 'bull-at-a-gate',
    name: 'Bull at a Gate',
    pool: 'bargain',
    words: 'Lure +12. Every move pulls a fish in, if you are on it',
    cost: 'Calm -20',
    gives: { strike: { chance: 1, seconds: 0.8 }, stats: { lure: 12, calm: -20 } },
  },
  {
    id: 'fools-gold',
    name: "Fool's Gold",
    pool: 'bargain',
    words: 'Coats 3 times as often',
    cost: 'XP -20%',
    gives: { coats: 3, xp: 0.8 },
  },

  // ---- Small ones for the second slot: the Star Relic. 8.
  {
    id: 'nudge',
    name: 'Nudge',
    pool: 'second',
    words: 'Lure +9',
    gives: { stats: { lure: 9 } },
  },
  {
    id: 'lucky-penny',
    name: 'Lucky Penny',
    pool: 'second',
    words: 'Luck +12, Lure +6',
    gives: { stats: { luck: 12, lure: 6 } },
  },
  {
    id: 'wink',
    name: 'Wink',
    pool: 'second',
    words: 'Shiny twice as often, Lure +4',
    gives: { shiny: 2, stats: { lure: 4 } },
  },
  {
    id: 'second-helping',
    name: 'Second Helping',
    pool: 'second',
    words: 'Fish come about 10% heavier',
    gives: { heavier: 1.3 },
  },
  {
    id: 'footnote',
    name: 'Footnote',
    pool: 'second',
    words: 'XP +10%',
    gives: { xp: 1.1 },
  },
  {
    id: 'limpet',
    name: 'Limpet',
    pool: 'second',
    words: 'Off the fish, the reel empties 30% slower. Lure +6',
    gives: { reel: { drain: 0.7 }, stats: { lure: 6 } },
  },
  {
    id: 'caught-napping',
    name: 'Caught Napping',
    pool: 'second',
    words: 'Fish lie still for the first 2 s of a fight, Lure +6',
    gives: { nap: 2, stats: { lure: 6 } },
  },
  {
    id: 'loose-thread',
    name: 'Loose Thread',
    pool: 'second',
    words: 'Parts 50% more often, Lure +6',
    gives: { parts: 1.5, stats: { lure: 6 } },
  },
];
```

### B.4 `recipes.ts`: the workbench and 31 recipes

The Fen's page comes with its fish too, and Ithmere's rod with the boss.

```ts
import type { BenchRules, KeyThing, Recipe } from './types.ts';

export const BENCH: BenchRules = {
  level: 10,
  again: ['decor', 'bait', 'relic'],
  benches: [
    // Before the woodcutter's cottage, by the west road.
    { area: 'lanternquay', x: -12.6, z: 1.9, reach: 2 },
    // In the village on Coral Steps, past Corin's stall.
    { area: 'lanternquay', x: 124.4, z: 389.4, reach: 2 },
    // The third is Linnet's in Mistmere Fen, and comes with the island (task 3.2):
    // { area: 'lanternquay', x: -289.7, z: -244.5, reach: 2 },
  ],
};

export const KEY_THINGS: readonly KeyThing[] = [
  // With the Fen's recipes (task 3.3), from here to the end of the list.
  {
    id: 'cinderproof-line',
    name: 'Cinderproof Line',
    description: 'Twine, coral, sail and reed in one cord. It will hold over fire.',
  },
];

/**
 * What the workbench makes. Parts are the price and the coins are a small fee, but
 * for relics, which are where coins go. A charm always has `needs`, because parts
 * can be traded and a charm must be earned.
 */
export const RECIPES: readonly Recipe[] = [
  // ---- Lanternquay's page, from level 10
  {
    id: 'wicker-pot',
    makes: { kind: 'trap', id: 'wicker-pot' },
    level: 10,
    area: 'lanternquay',
    parts: [
      { id: 'tarred-twine', count: 3 },
      { id: 'sea-oak', count: 3 },
    ],
    coins: 100,
  },
  {
    id: 'glass-float',
    makes: { kind: 'bobber', id: 'glass-float' },
    level: 10,
    area: 'lanternquay',
    parts: [
      { id: 'lamp-glass', count: 2 },
      { id: 'tarred-twine', count: 3 },
    ],
    coins: 100,
  },
  {
    id: 'twist-of-bait',
    makes: { kind: 'bait', id: 'changeling-grub', count: 10 },
    level: 11,
    area: 'lanternquay',
    parts: [
      { id: 'tarred-twine', count: 2 },
      { id: 'sea-oak', count: 2 },
    ],
    coins: 0,
  },
  {
    id: 'brass-thimble',
    makes: { kind: 'charm', id: 'brass-thimble' },
    level: 12,
    area: 'lanternquay',
    parts: [
      { id: 'brass-scale', count: 3 },
      { id: 'tarred-twine', count: 3 },
    ],
    coins: 200,
    needs: { by: 'catches', catches: 200 },
  },
  {
    id: 'pot-buoy',
    makes: { kind: 'decor', id: 'pot-buoy' },
    level: 12,
    area: 'lanternquay',
    parts: [
      { id: 'sea-oak', count: 3 },
      { id: 'tarred-twine', count: 3 },
    ],
    coins: 100,
  },
  {
    id: 'bollard-rod',
    makes: { kind: 'rod', id: 'bollard-rod' },
    level: 14,
    area: 'lanternquay',
    parts: [
      { id: 'sea-oak', count: 8 },
      { id: 'tarred-twine', count: 6 },
      { id: 'brass-scale', count: 4 },
    ],
    coins: 900,
  },
  // ---- The open sea's page, from level 22
  {
    id: 'hand-net',
    makes: { kind: 'net', id: 'hand-net' },
    level: 22,
    area: 'open-sea',
    parts: [
      { id: 'torn-sailcloth', count: 5 },
      { id: 'copper-nail', count: 4 },
      { id: 'tarred-twine', count: 6 },
    ],
    coins: 500,
  },
  {
    id: 'pocket-barometer',
    makes: { kind: 'charm', id: 'pocket-barometer' },
    level: 22,
    area: 'open-sea',
    parts: [
      { id: 'lamp-glass', count: 2 },
      { id: 'brass-scale', count: 2 },
      { id: 'copper-nail', count: 4 },
      { id: 'mosaic-tile', count: 1 },
    ],
    coins: 1_000,
    needs: { by: 'catches', catches: 600 },
  },
  {
    id: 'gullwake-rod',
    makes: { kind: 'rod', id: 'gullwake-rod' },
    level: 33,
    area: 'open-sea',
    parts: [
      { id: 'torn-sailcloth', count: 8 },
      { id: 'long-sinew', count: 4 },
      { id: 'sabre-tooth', count: 2 },
      { id: 'star-iron', count: 1 },
    ],
    coins: 4_000,
  },
  {
    id: 'drift-net',
    makes: { kind: 'net', id: 'drift-net' },
    level: 35,
    area: 'open-sea',
    parts: [
      { id: 'torn-sailcloth', count: 10 },
      { id: 'copper-nail', count: 8 },
      { id: 'long-sinew', count: 3 },
      { id: 'sea-oak', count: 6 },
    ],
    coins: 800,
  },
  // ---- Coral Steps' page, from level 30
  {
    id: 'slatted-pot',
    makes: { kind: 'trap', id: 'slatted-pot' },
    level: 30,
    area: 'coral-steps',
    parts: [
      { id: 'sea-oak', count: 8 },
      { id: 'copper-nail', count: 6 },
      { id: 'coral-twig', count: 5 },
    ],
    coins: 600,
  },
  {
    id: 'clay-relic',
    makes: { kind: 'relic', id: 'clay-relic' },
    level: 30,
    area: 'coral-steps',
    parts: [
      { id: 'stair-chip', count: 5 },
      { id: 'coral-twig', count: 5 },
      { id: 'tarred-twine', count: 5 },
    ],
    coins: 500,
  },
  {
    id: 'mosaic-rod',
    makes: { kind: 'rod', id: 'mosaic-rod' },
    level: 30,
    area: 'coral-steps',
    parts: [
      { id: 'stair-chip', count: 8 },
      { id: 'mosaic-tile', count: 6 },
      { id: 'noon-glass', count: 2 },
      { id: 'harbour-amber', count: 1 },
    ],
    coins: 3_000,
  },
  {
    id: 'dream-feather',
    makes: { kind: 'charm', id: 'dream-feather' },
    level: 30,
    area: 'coral-steps',
    parts: [
      { id: 'dream-down', count: 1 },
      { id: 'coral-twig', count: 6 },
    ],
    coins: 1_500,
    needs: { by: 'page', area: 'coral-steps', share: 0.5 },
  },
  {
    id: 'little-stair',
    makes: { kind: 'decor', id: 'little-stair' },
    level: 30,
    area: 'coral-steps',
    parts: [
      { id: 'stair-chip', count: 5 },
      { id: 'mosaic-tile', count: 2 },
    ],
    coins: 600,
  },
  {
    id: 'amber-bead',
    makes: { kind: 'charm', id: 'amber-bead' },
    level: 35,
    area: 'coral-steps',
    parts: [
      { id: 'harbour-amber', count: 1 },
      { id: 'noon-glass', count: 2 },
      { id: 'tarred-twine', count: 4 },
    ],
    coins: 1_500,
    needs: { by: 'coats', coats: 12 },
  },
  // ---- Mistmere Fen's page, from level 45. They come with its fish (task 3.3).
  {
    id: 'reed-cage',
    makes: { kind: 'trap', id: 'reed-cage' },
    level: 45,
    area: 'mistmere-fen',
    parts: [
      { id: 'singing-reed', count: 8 },
      { id: 'rusted-latch', count: 3 },
      { id: 'copper-nail', count: 8 },
      { id: 'coral-twig', count: 6 },
    ],
    coins: 1_200,
  },
  {
    id: 'paper-lantern',
    makes: { kind: 'bobber', id: 'paper-lantern' },
    level: 45,
    area: 'mistmere-fen',
    parts: [
      { id: 'lamp-paper', count: 6 },
      { id: 'spirit-wax', count: 1 },
    ],
    coins: 3_000,
  },
  {
    id: 'glow-bundle',
    makes: { kind: 'bait', id: 'glowpaste', count: 25 },
    level: 45,
    area: 'mistmere-fen',
    parts: [
      { id: 'lamp-paper', count: 2 },
      { id: 'lamp-glass', count: 1 },
    ],
    coins: 0,
  },
  {
    id: 'lost-doorstep',
    makes: { kind: 'decor', id: 'lost-doorstep' },
    level: 45,
    area: 'mistmere-fen',
    parts: [
      { id: 'rusted-latch', count: 2 },
      { id: 'singing-reed', count: 4 },
      { id: 'stair-chip', count: 4 },
    ],
    coins: 5_000,
  },
  {
    id: 'two-faced-relic',
    makes: { kind: 'relic', id: 'two-faced-relic' },
    level: 45,
    area: 'mistmere-fen',
    parts: [
      { id: 'mask-shard', count: 4 },
      { id: 'clay-relic', count: 1 },
      { id: 'spirit-wax', count: 1 },
    ],
    coins: 5_000,
  },
  // Ithmere's rod. Its name, numbers and look are written with the boss (task 3.7).
  {
    id: 'ithmere-rod',
    makes: { kind: 'rod', id: 'ithmere-rod' },
    level: 45,
    area: 'mistmere-fen',
    parts: [
      { id: 'mask-shard', count: 12 },
      { id: 'singing-reed', count: 8 },
      { id: 'lamp-paper', count: 8 },
    ],
    coins: 10_000,
  },
  {
    id: 'wax-earplugs',
    makes: { kind: 'charm', id: 'wax-earplugs' },
    level: 48,
    area: 'mistmere-fen',
    parts: [
      { id: 'spirit-wax', count: 3 },
      { id: 'lamp-paper', count: 4 },
    ],
    coins: 5_000,
    needs: { by: 'page', area: 'mistmere-fen', share: 0.5 },
  },
  {
    id: 'quiet-mask',
    makes: { kind: 'decor', id: 'quiet-mask' },
    level: 50,
    area: 'mistmere-fen',
    parts: [
      { id: 'mask-shard', count: 3 },
      { id: 'stair-chip', count: 4 },
    ],
    coins: 8_000,
  },
  // The way into the Caldera. It asks for no level but the bench's own: levels open
  // tools and not places, so the parts of four waters are the whole gate.
  {
    id: 'cinderproof-line',
    makes: { kind: 'key', id: 'cinderproof-line' },
    level: 10,
    area: 'mistmere-fen',
    parts: [
      { id: 'tarred-twine', count: 5 },
      { id: 'coral-twig', count: 5 },
      { id: 'torn-sailcloth', count: 5 },
      { id: 'singing-reed', count: 5 },
    ],
    coins: 20_000,
  },
  // ---- Level 60, from every water so far
  {
    id: 'silver-relic',
    makes: { kind: 'relic', id: 'silver-relic' },
    level: 60,
    area: 'mistmere-fen',
    parts: [
      { id: 'clay-relic', count: 4 },
      { id: 'drowned-silver', count: 1 },
    ],
    coins: 25_000,
  },
  {
    id: 'ironbound-cage',
    makes: { kind: 'trap', id: 'ironbound-cage' },
    level: 60,
    area: 'mistmere-fen',
    parts: [
      { id: 'star-iron', count: 1 },
      { id: 'sabre-tooth', count: 2 },
      { id: 'rusted-latch', count: 4 },
      { id: 'sea-oak', count: 12 },
    ],
    coins: 3_000,
  },
  {
    id: 'great-net',
    makes: { kind: 'net', id: 'great-net' },
    level: 60,
    area: 'mistmere-fen',
    parts: [
      { id: 'torn-sailcloth', count: 12 },
      { id: 'long-sinew', count: 6 },
      { id: 'singing-reed', count: 10 },
      { id: 'sabre-tooth', count: 2 },
    ],
    coins: 2_000,
  },
  {
    id: 'fourwater-rod',
    makes: { kind: 'rod', id: 'fourwater-rod' },
    level: 60,
    area: 'mistmere-fen',
    parts: [
      { id: 'harbour-amber', count: 1 },
      { id: 'dream-down', count: 1 },
      { id: 'star-iron', count: 1 },
      { id: 'drowned-silver', count: 1 },
      { id: 'long-sinew', count: 4 },
      { id: 'spirit-wax', count: 4 },
    ],
    coins: 45_000,
  },
  {
    id: 'little-moon',
    makes: { kind: 'bobber', id: 'little-moon' },
    level: 60,
    area: 'mistmere-fen',
    parts: [
      { id: 'drowned-silver', count: 1 },
      { id: 'lamp-paper', count: 4 },
      { id: 'noon-glass', count: 2 },
    ],
    coins: 12_000,
  },
  // ---- Level 100
  {
    id: 'star-relic',
    makes: { kind: 'relic', id: 'star-relic' },
    level: 100,
    area: 'mistmere-fen',
    parts: [
      { id: 'silver-relic', count: 3 },
      { id: 'harbour-amber', count: 2 },
      { id: 'dream-down', count: 2 },
      { id: 'star-iron', count: 2 },
      { id: 'drowned-silver', count: 2 },
    ],
    coins: 300_000,
  },
];
```

### B.5 `traps.ts`: traps and nets

```ts
import type { NetRules, TrapRules } from './types.ts';

/** Traps lie in the water and wait. A kind is made once at the workbench and is then the player's for good. */
export const TRAPS: TrapRules = {
  places: [10, 14, 22, 26],
  ahead: 2.5,
  // A metre more than `ahead`: whoever stands at the end of a dock can come no nearer.
  reach: 3.5,
  apart: 1.5,
  xp: 0.5,
  mostBait: 20,
  kinds: [
    {
      id: 'wicker-pot',
      name: 'Wicker Pot',
      description: 'Woven by hand. Yours, by the look of it.',
      minutes: 10,
      holds: 2,
      heaviest: 10,
    },
    {
      id: 'slatted-pot',
      name: 'Slatted Pot',
      description: 'Oak and copper, with a door that shuts by itself.',
      minutes: 10,
      holds: 3,
      heaviest: 100,
    },
    // With the Fen's recipes (task 3.3), from here to the end of the list.
    {
      id: 'reed-cage',
      name: 'Reed Cage',
      description: 'It hums. Fish come in to hear what it is.',
      minutes: 8,
      holds: 3,
      heaviest: 1_000,
    },
    {
      id: 'ironbound-cage',
      name: 'Ironbound Cage',
      description: 'Nothing that went in has ever argued its way out.',
      minutes: 7,
      holds: 4,
      heaviest: 100_000,
    },
  ],
};

/** A net hangs over the stern of whatever boat its owner sails. One haul for each shoal. */
export const NETS: NetRules = {
  metres: 3,
  takes: ['common', 'uncommon'],
  xp: 0.5,
  kinds: [
    {
      id: 'hand-net',
      name: 'Hand Net',
      description: 'Sailcloth and patience. It holds four.',
      holds: 4,
    },
    {
      id: 'drift-net',
      name: 'Drift Net',
      description: 'It opens behind the boat like a yawn. It holds six.',
      holds: 6,
    },
    // With the Fen's recipes (task 3.3), from here to the end of the list.
    {
      id: 'great-net',
      name: 'Great Net',
      description: 'Two people should carry it. It holds eight.',
      holds: 8,
    },
  ],
};
```

### B.6 `week.ts`: the Tide Table

```ts
import type { WeekRules } from './types.ts';

/**
 * The Tide Table: nine jobs a week, all shown at once. Each pays the moment it is
 * done. The week turns on Monday at 00:00 UTC. Nothing depends on coming back
 * tomorrow: there are no days and no streaks in it.
 */
export const WEEK: WeekRules = {
  level: 13,
  tasks: 9,
  swaps: 3,
  // Nine of them are 5% of what seven hours of fishing bring there (section 7 of the design bible).
  bands: [
    { area: 'lanternquay', coins: 75, xp: 130 },
    { area: 'coral-steps', coins: 180, xp: 210 },
    { area: 'mistmere-fen', coins: 450, xp: 330 },
    { area: 'emberjaw-caldera', coins: 1_000, xp: 490 },
    { area: 'frostspire-reach', coins: 2_600, xp: 700 },
    { area: 'stormcrown-isles', coins: 6_000, xp: 930 },
    { area: 'sunken-choir', coins: 14_000, xp: 1_220 },
    { area: 'godsdeep', coins: 31_000, xp: 1_540 },
  ],
  kinds: [
    // ---- On the line, anywhere
    { id: 'land', group: 'line', words: 'Land {n} fish', count: { on: 'landed' }, goal: 80 },
    {
      id: 'clean',
      group: 'line',
      words: 'Land {n} fish cleanly',
      count: { on: 'landed', clean: true },
      goal: 45,
    },
    {
      id: 'clean-run',
      group: 'line',
      words: 'Land {n} cleanly in a row',
      count: { on: 'landed', clean: true, inARow: true },
      goal: 6,
    },
    {
      id: 'uncommon',
      group: 'line',
      words: 'Land {n} Uncommon or rarer',
      count: { on: 'landed', rarity: 'uncommon' },
      goal: 30,
    },
    {
      id: 'rare',
      group: 'line',
      words: 'Land {n} Rare or rarer',
      count: { on: 'landed', rarity: 'rare' },
      goal: [6, 8, 20, 25, 25, 25, 25, 25],
    },
    {
      id: 'epic',
      group: 'line',
      words: 'Land {n} Epic or rarer',
      count: { on: 'landed', rarity: 'epic' },
      goal: [1, 1, 3, 4, 4, 4, 4, 4],
    },
    {
      id: 'coat',
      group: 'line',
      words: 'Land {n} fish with a coat',
      count: { on: 'landed', coat: true },
      goal: 4,
    },
    {
      id: 'sized',
      group: 'line',
      words: 'Land {n} Giant or Tiny fish',
      count: { on: 'landed', sized: true },
      goal: 2,
    },
    {
      id: 'kilos',
      group: 'line',
      words: 'Land {n} kg of fish',
      count: { on: 'landed', sum: 'kilos' },
      goal: [80, 300, 800, 1_600, 3_000, 5_000, 8_000, 12_000],
    },
    {
      id: 'xp',
      group: 'line',
      words: 'Earn {n} XP from fish',
      count: { on: 'landed', sum: 'xp' },
      goal: [3_000, 5_000, 8_000, 12_000, 18_000, 24_000, 30_000, 40_000],
    },
    {
      id: 'bait',
      group: 'line',
      words: 'Land {n} fish on bait',
      count: { on: 'landed', baited: true },
      goal: 40,
    },
    // ---- Somewhere or at some hour
    {
      id: 'water',
      group: 'where',
      words: 'Land {n} fish from {x}',
      count: { on: 'landed', water: 'dealt' },
      goal: 35,
    },
    {
      id: 'fish',
      group: 'where',
      words: 'Land {n} {x}',
      count: { on: 'landed', fish: 'dealt' },
      goal: 3,
    },
    {
      id: 'night',
      group: 'where',
      words: 'Land {n} fish at night',
      count: { on: 'landed', time: ['night'] },
      goal: 30,
    },
    {
      id: 'twilight',
      group: 'where',
      words: 'Land {n} fish at dawn or dusk',
      count: { on: 'landed', time: ['dawn', 'dusk'] },
      goal: 20,
    },
    {
      id: 'weather',
      group: 'where',
      words: 'Land {n} fish in rain, fog, wind or storm',
      count: { on: 'landed', weather: ['rain', 'fog', 'wind', 'storm'] },
      goal: 35,
    },
    {
      id: 'waters',
      group: 'where',
      words: 'Fish {n} different waters',
      count: { on: 'landed', sum: 'waters' },
      goal: [3, 4, 4, 5, 5, 5, 5, 5],
    },
    {
      id: 'kinds',
      group: 'where',
      words: 'Land {n} different kinds of fish',
      count: { on: 'landed', sum: 'species' },
      goal: [8, 10, 10, 10, 10, 10, 10, 10],
    },
    {
      id: 'shoal',
      group: 'where',
      words: 'Land {n} fish from shoals',
      count: { on: 'landed', shoal: true },
      goal: 15,
      needs: 'boat',
    },
    // ---- Everything else
    {
      id: 'sell',
      group: 'else',
      words: 'Sell fish you caught for {n} coins',
      count: { on: 'sold' },
      goal: [2_500, 3_500, 8_000, 25_000, 60_000, 140_000, 330_000, 700_000],
    },
    {
      id: 'bring',
      group: 'else',
      words: 'Bring {n} fish that people ask for',
      count: { on: 'brought' },
      goal: 3,
    },
    {
      id: 'crates',
      group: 'else',
      words: 'Pick up {n} crates at sea',
      count: { on: 'crate' },
      goal: 5,
      needs: 'boat',
    },
    {
      id: 'chest',
      group: 'else',
      words: 'Dig up a buried chest',
      count: { on: 'chest' },
      goal: 1,
      needs: 'boat',
    },
    {
      id: 'traps',
      group: 'else',
      words: 'Empty {n} fish from traps',
      count: { on: 'trapped' },
      goal: 12,
      needs: 'trap',
    },
    {
      id: 'nets',
      group: 'else',
      words: 'Haul a net {n} times',
      count: { on: 'hauled' },
      goal: 4,
      needs: 'net',
    },
    { id: 'parts', group: 'else', words: 'Find {n} parts', count: { on: 'part' }, goal: 12 },
    {
      id: 'make',
      group: 'else',
      words: 'Make something at a workbench',
      count: { on: 'made' },
      goal: 1,
    },
    {
      id: 'draw',
      group: 'else',
      words: 'Give the altar a relic',
      count: { on: 'drawn' },
      goal: 1,
      needs: 'altar',
    },
    {
      id: 'visit',
      group: 'else',
      words: "Visit {n} other players' halls",
      count: { on: 'visited' },
      goal: 2,
      // Only while the list at the aquarium's doors has five or more to choose from.
      needs: 'halls',
    },
  ],
  prizes: [
    { tasks: 3, bait: 60 },
    { tasks: 6, relic: { id: 'clay-relic', level: 30 }, parts: 5 },
    { tasks: 9, parts: 3, card: true },
  ],
};
```

## Appendix C. Rows for lists there are

Each block goes to the end of the list it names, but the coats, which go after Reefgrown, and the decorations, which go among the ornaments. `NEW_...` is only there so that the block can be read by itself.

Rows after the line "With the Fen's recipes (task 3.3)" wait for those recipes: without them nothing would make the thing, and the check says so. Enid's row waits for her model, since the map refuses a person who has no footprint.

```ts
// ---- to rods.ts
export const NEW_RODS: readonly Rod[] = [
  {
    id: 'bollard-rod',
    name: 'Bollard Rod',
    description: 'Oak, twine and stubbornness. It has never been moved by anything.',
    path: 'crafted',
    soldIn: null,
    price: 0,
    worth: 3_000,
    level: 14,
    stats: { lure: 20, luck: 24, control: 16, calm: 16, strength: 800 },
    gives: { reel: { start: 0.1 } },
  },
  {
    id: 'mosaic-rod',
    name: 'Mosaic Rod',
    description: 'No two tiles agree on a colour, and the fish follow suit.',
    path: 'crafted',
    soldIn: null,
    price: 0,
    worth: 14_000,
    level: 30,
    stats: { lure: 28, luck: 30, control: 10, calm: 10, strength: 1_200 },
    gives: { coats: 1.5 },
    effect: { kind: 'glint', colors: [0xffffff, 0xf6d04d, 0x4cc8c2], rate: 0.6 },
  },
  {
    id: 'gullwake-rod',
    name: 'Gullwake Rod',
    description: 'Point it at the gulls. It knows what they know.',
    path: 'crafted',
    soldIn: null,
    price: 0,
    worth: 18_000,
    level: 33,
    stats: { lure: 32, luck: 38, control: 12, calm: 12, strength: 4_000 },
    gives: { shoal: 0.4 },
    effect: { kind: 'drip', colors: [0xffffff, 0xa9bcc8, 0x4f84a8], rate: 0.8 },
  },
  // With the Fen's recipes (task 3.3), from here to the end of the list.
  {
    id: 'fourwater-rod',
    name: 'Fourwater Rod',
    description: 'Amber, down, star iron and silver, and not one of them gets along.',
    path: 'crafted',
    soldIn: null,
    price: 0,
    worth: 110_000,
    level: 60,
    stats: { lure: 50, luck: 105, control: 24, calm: 24, strength: 6_000 },
    gives: { strike: { chance: 0.25, seconds: 0.8 } },
    effect: { kind: 'glint', colors: [0xfff8e2, 0xf0a63c, 0x8ff0ff], rate: 1.4 },
  },
];

// ---- to charms.ts
export const NEW_CHARMS: readonly Charm[] = [
  {
    id: 'brass-thimble',
    name: 'Brass Thimble',
    description: 'For the first tug, which is always the rudest.',
    earn: { by: 'made' },
    gives: { reel: { start: 0.05 } },
  },
  {
    id: 'pocket-barometer',
    name: 'Pocket Barometer',
    description: 'It taps you on the hip when the weather turns.',
    earn: { by: 'made' },
    gives: { when: { weather: ['rain', 'fog', 'wind', 'storm'], stats: { lure: 10 } } },
  },
  {
    id: 'dream-feather',
    name: 'Dream Feather',
    description: 'Wave it once over the water and the fish forgets what it was doing.',
    earn: { by: 'made' },
    gives: { nap: 1.5 },
  },
  {
    id: 'amber-bead',
    name: 'Amber Bead',
    description: 'The thing inside it blinks when a god is near.',
    earn: { by: 'made' },
    gives: { blessed: 1.5 },
  },
  // With the Fen's recipes (task 3.3), from here to the end of the list.
  {
    id: 'wax-earplugs',
    name: 'Wax Earplugs',
    description: 'The bells can ring for somebody else.',
    earn: { by: 'made' },
    stats: { calm: 8 },
  },
];

// ---- to bobbers.ts
export const NEW_BOBBERS: readonly Bobber[] = [
  { id: 'glass-float', name: 'Glass Float', soldIn: null, price: 0, earn: { by: 'made' } },
  // For the third weekly card.
  { id: 'tide-dial', name: 'Tide Dial', soldIn: null, price: 0, earn: { by: 'cards', cards: 3 } },
  // With the Fen's recipes (task 3.3), from here to the end of the list.
  {
    id: 'paper-lantern',
    name: 'Paper Lantern',
    soldIn: null,
    price: 0,
    earn: { by: 'made' },
    effect: { kind: 'embers', colors: [0xfff1b0, 0xffc060, 0xb5483a], rate: 0.8, burst: 10 },
  },
  {
    id: 'little-moon',
    name: 'Little Moon',
    soldIn: null,
    price: 0,
    earn: { by: 'made' },
    effect: { kind: 'glint', colors: [0xffffff, 0xd8e4f0, 0x8f9ac8], rate: 1.2, burst: 12 },
  },
];

// ---- to aquarium.ts, among the ornaments
export const NEW_DECOR: readonly Decor[] = [
  { id: 'pot-buoy', name: 'Pot Buoy', kind: 'ornament', price: 0, earn: { by: 'made' } },
  { id: 'little-stair', name: 'Little Stair', kind: 'ornament', price: 0, earn: { by: 'made' } },
  // For the first weekly card.
  {
    id: 'sand-glass',
    name: 'Sand Glass',
    kind: 'ornament',
    price: 0,
    earn: { by: 'cards', cards: 1 },
  },
  // With the Fen's recipes (task 3.3), from here to the end of the list.
  { id: 'lost-doorstep', name: 'Lost Doorstep', kind: 'ornament', price: 0, earn: { by: 'made' } },
  { id: 'quiet-mask', name: 'Quiet Mask', kind: 'ornament', price: 0, earn: { by: 'made' } },
];

// ---- to variants.ts, after Reefgrown: coats that only gear gives
export const NEW_COATS: readonly Coat[] = [
  {
    id: 'ropebound',
    name: 'Ropebound',
    price: 2,
    look: {
      colors: { back: 0x6e4b33, side: 0xc8b07a, belly: 0xeadfb8, fin: 0x8a5f3a },
      blend: 0.8,
      mark: 0x5a3a26,
      patches: { colors: [0xeadfb8, 0x8a6a3e], amount: 0.36, where: 'all' },
      sparks: [0xfff3cf, 0xc8b07a, 0x6e4b33],
      aura: [
        { kind: 'haze', colors: [0xeadfb8, 0xc8b07a, 0x6e4b33] },
        {
          kind: 'motes',
          colors: [0xfff3cf, 0xeadfb8, 0xc8b07a],
          shape: 'dot',
          count: 5,
          drift: 'down',
        },
      ],
    },
  },
  {
    id: 'forgemarked',
    name: 'Forgemarked',
    price: 4,
    look: {
      colors: { back: 0x343a46, side: 0x67707e, belly: 0xa9adb4, fin: 0x4a505c },
      blend: 0.88,
      mark: 0xff9a3a,
      patches: { colors: [0xff8a2a, 0xffd27a], amount: 0.16, where: 'all', glows: true },
      sparks: [0xffffff, 0xffc060, 0xe0501e],
      aura: [
        { kind: 'haze', colors: [0xffb45a, 0xb0563a, 0x4a505c] },
        { kind: 'flares', colors: [0xfff0b0, 0xff9a3a, 0xc8462a], count: 4 },
        { kind: 'motes', colors: [0xfff0b0, 0xff9a3a, 0xd93a1a], shape: 'dot', count: 8 },
      ],
    },
  },
];

// ---- to looks.ts, one row in each of these parts
export const NEW_LOOKS = {
  back: { id: 'chart', name: 'Rolled chart', earn: { by: 'cards', cards: 6 } },
  hat: { id: 'moon', name: 'Moon hood', earn: { by: 'cards', cards: 10 } },
  topStyle: { id: 'tides', name: 'Tide coat', earn: { by: 'cards', cards: 15 } },
};

// ---- to townsfolk.ts. She stands beside the arch, and is the grotto's keeper too.
const TERRACE = 1.65;
export const NEW_PEOPLE: readonly Townsperson[] = [
  {
    id: 'enid',
    name: 'Enid Wick',
    role: 'Altar keeper',
    area: 'lanternquay',
    x: 190.7,
    y: TERRACE,
    z: -165.3,
    turn: -20,
    reach: 2.2,
    greeting: 'Do you hear it too?',
    lines: [
      'There is a stair under the shrine, and at the foot of it a stone that whispers to rods.',
      'Come back at level 30 and I will take you down. Before that it only gives people a headache.',
      'It wakes at dusk and sleeps at dawn. I have never had a morning job.',
    ],
  },
];
```

## Appendix D. New rules, for `packages/shared/src`

Both sides use them, but for `haul.ts` and the rolls, which only the room calls. None reads a clock: the time is always an argument.

| Function | What it decides | Who asks |
| --- | --- | --- |
| `gearOf(worn, at): Gear` | Everything the rod, its enchants, charms and bait come to for one cast | the room for each cast and for the book's odds; the page for the numbers it shows |
| `rollDrops(content, { fishId, area, level, partTimes }, since, seed): DropRoll[]` | Which parts and relics came up beside a fish, and the new counts toward the certain ones | the room, when a fish is landed |
| `sureWithin(every, since, rules): number` | How many more fish until one is certain | the page |
| `mayTrade(part): boolean` | Whether a part may change hands (3.14). Never one that a boss gives | both |
| `hasAll(needs, stock): boolean` | Whether the pouch holds what a recipe asks | both |
| `stillIn(enchants, pool, drawn, worn): Enchant[]` | What a pool still holds for a rod | both |
| `drawEnchant(left, seed): Enchant` | Which one the altar gives | the room |
| `altarFee(owned, rules): number` | One fee at the altar, by the dearest of the rods the player owns | both |
| `asksFirst(enchant, worn): boolean` | Whether the player is asked before the rod wears what it drew | both |
| `isAwake(hour, rules)`, `wakesIn(hour, rules)` | Whether the altar takes a relic now, and how long until it does | both |
| `grottoWalkMap(rules): WalkMap` | Where one can walk in the grotto | both, once each |
| `trapHolds(trap, kind, now): { inside, next }` | When each fish in a trap got in, which says the season it came in, and when the next will | both |
| `trapAfter(trap, kind, out, now): TrapSet` | The trap once the oldest few were taken out | the room |
| `trapFish(content, rules, trap, number, { season, bait }): HauledFish` | Which fish that was, its weight, XP, coat | the room |
| `netFish(content, rules, water, number, seed): HauledFish` | One fish of a haul | the room |
| `rollSecond(content, conditions, chance, seed): Catch` | Whether a second fish comes up, and which | the room |
| `weekAt(milliseconds): { week, ends, secondsLeft }` | Which week it is | both |
| `weekAreas(areas, { fished, level, boat }): Set` | Which areas a player's table is dealt from and paid by | the room |
| `bandOf(who, rules): number` | Which row of the pay that comes to | the room |
| `dealWeek(rules, who, seed): WeekTask[]` | The nine tasks | the room |
| `swapTask(rules, who, tasks, slot, seed): WeekTask` | What a swap gives | the room |
| `prizeParts(parts, rules, who, count, seed): string[]` | The parts at six tasks | the room |
| `mayChoose(part, rules, foundBefore): boolean` | Which parts may be chosen at nine | both |

### `gear.ts`

```ts
import type { Bait, Charm, GearGives, RodStats, StatChange, WeatherKind } from '@fishly/content';
import type { PathHelp } from './fishPath.ts';
import { baitKept, coatBoost, loadoutStats } from './loadout.ts';
import type { LandedIn } from './quests.ts';
import type { ReelHelp } from './reel.ts';

/** Everything a cast is made with, fixed when the bobber goes out. */
export interface Worn {
  rod: { stats: RodStats; coat?: { id: string; chance: number }; gives?: GearGives };
  /** What the altar put on it, the first slot first. */
  enchants: readonly { gives: GearGives }[];
  charms: readonly (Charm & { gives?: GearGives })[];
  bait?: Bait;
}

/** When and where, as far as gear cares. */
export type Moment = Pick<LandedIn, 'area' | 'time'> & {
  sky: WeatherKind;
  /** Clean catches in a row before this cast. */
  streak: number;
};

export type OwnCoat = { from: 'bait' | 'rod' | 'enchant'; id: string; chance: number };

/** What all of it comes to. Every rule that gear touches reads it from here. */
export interface Gear {
  stats: RodStats;
  /** Times each ordinary coat is likelier. */
  coatBoost: number;
  /** Coats of the gear's own, tried in this order on a fish that has none. */
  coats: OwnCoat[];
  shiny: number;
  blessed: number;
  xp: number;
  heavier: number;
  giants: number;
  second: number;
  baitKept: number;
  baitStronger: number;
  parts: number;
  outOfHours: number;
  /** What a shoal multiplies the wait by, in place of its own. */
  shoal: number | undefined;
  stir: number;
  reel: ReelHelp;
  path: PathHelp;
}

/** The most that several pieces of gear come to together. No piece reaches one alone. */
export const MOST_GEAR = {
  coatBoost: 4,
  heavier: 3.2,
  giants: 4,
  second: 0.25,
  parts: 3,
  stir: 2,
  start: 0.4,
  nap: 4,
  hold: 0.6,
} as const;

type Of = (gives: GearGives) => number | undefined;
const times = (all: readonly GearGives[], of: Of): number =>
  all.reduce((product, gives) => product * (of(gives) ?? 1), 1);
const sum = (all: readonly GearGives[], of: Of): number =>
  all.reduce((total, gives) => total + (of(gives) ?? 0), 0);

/** Two chances of the same thing as one, so that what they win together stays the same. */
function together(
  each: readonly { chance: number; amount: number }[],
  most: number,
): { chance: number; amount: number } | undefined {
  if (each.length === 0) return undefined;
  const chance = Math.min(
    most,
    each.reduce((total, one) => total + one.chance, 0),
  );
  return { chance, amount: each.reduce((all, one) => all + one.chance * one.amount, 0) / chance };
}

/** Whether what gear gives only at some hour, in some weather or in some water counts now. */
function counts({ when }: GearGives, { time, area, sky }: Moment): boolean {
  if (!when) return false;
  if (when.time && !when.time.includes(time)) return false;
  if (when.weather && !when.weather.includes(sky.id)) return false;
  return when.area === undefined || when.area === area;
}

/** What a stronger bait adds to its stats. Only what is good about it grows. */
function strongerBait(stats: StatChange | undefined, stronger: number): StatChange {
  const more: StatChange = {};
  for (const stat of ['lure', 'luck', 'control', 'calm'] as const) {
    more[stat] = Math.max(0, stats?.[stat] ?? 0) * (stronger - 1);
  }
  return more;
}

/**
 * Everything the rod, its enchants, the charms and the bait do, put together once for
 * a cast. Stats add up, "times" multiply, and `MOST_GEAR` holds the whole. With no
 * `gives` anywhere it comes to what `loadoutStats`, `coatBoost` and `baitKept` say.
 */
export function gearOf(worn: Worn, at: Moment): Gear {
  const { rod, enchants, charms, bait } = worn;
  const loadout = { charms, ...(bait && { bait }) };
  const all = [rod, ...enchants, ...charms].flatMap(({ gives }) => gives ?? []);
  const stronger = times(all, (gives) => gives.bait?.stronger);
  const more: StatChange[] = [strongerBait(bait?.stats, stronger)];
  for (const gives of all) {
    if (gives.stats) more.push(gives.stats);
    if (gives.when && counts(gives, at)) more.push(gives.when.stats);
    if (gives.streak) {
      more.push({ lure: gives.streak.lure * Math.min(at.streak, gives.streak.most) });
    }
  }
  const strike = together(
    all.flatMap(({ strike: one }) => (one ? { chance: one.chance, amount: one.seconds } : [])),
    1,
  );
  const hold = together(
    all.flatMap(({ hold: one }) => (one ? { chance: one.chance, amount: one.seconds } : [])),
    MOST_GEAR.hold,
  );
  const nap = Math.min(
    MOST_GEAR.nap,
    sum(all, (gives) => gives.nap),
  );
  const shoals = all.flatMap(({ shoal }) => shoal ?? []);
  const own = (from: OwnCoat['from'], coat: { id: string; chance: number } | undefined) =>
    coat ? [{ from, ...coat }] : [];
  const { shiny, blessed } = {
    shiny: times(all, (gives) => gives.shiny),
    blessed: times(all, (gives) => gives.blessed),
  };
  return {
    stats: {
      ...loadoutStats(rod.stats, loadout, at.time, at.sky, at.area, more),
      strength: rod.stats.strength * times(all, (gives) => gives.strength),
    },
    // What a bait adds to the coats grows with it too: twice as often becomes 2.25 times.
    coatBoost: Math.min(
      MOST_GEAR.coatBoost,
      coatBoost({ charms }) *
        (1 + ((bait?.coats ?? 1) - 1) * stronger) *
        times(all, (gives) => gives.coats),
    ),
    coats: [
      ...own('bait', bait?.coat && { ...bait.coat, chance: bait.coat.chance * stronger }),
      ...own('rod', rod.coat),
      ...all.flatMap(({ coat }) => own('enchant', coat)),
    ],
    shiny,
    blessed,
    xp: times(all, (gives) => gives.xp),
    heavier: Math.min(
      MOST_GEAR.heavier,
      times(all, (gives) => gives.heavier),
    ),
    giants: Math.min(
      MOST_GEAR.giants,
      times(all, (gives) => gives.giants),
    ),
    second: Math.min(
      MOST_GEAR.second,
      sum(all, (gives) => gives.second),
    ),
    baitKept: 1 - (1 - baitKept(loadout)) * times(all, (gives) => 1 - (gives.bait?.kept ?? 0)),
    baitStronger: stronger,
    parts: Math.min(
      MOST_GEAR.parts,
      times(all, (gives) => gives.parts),
    ),
    outOfHours: times(all, (gives) => gives.outOfHours),
    shoal: shoals.length > 0 ? Math.min(...shoals) : undefined,
    stir: Math.min(
      MOST_GEAR.stir,
      times(all, (gives) => gives.stir),
    ),
    reel: {
      fill: times(all, ({ reel }) => reel?.fill),
      start: Math.min(
        MOST_GEAR.start,
        sum(all, ({ reel }) => reel?.start),
      ),
      drain: times(all, ({ reel }) => reel?.drain),
      slack: times(all, ({ reel }) => reel?.slack),
      strike: strike?.amount ?? 0,
    },
    path: {
      ...(strike && { strike: { chance: strike.chance } }),
      ...(hold && { hold: { chance: hold.chance, seconds: hold.amount } }),
      ...(nap > 0 && { nap }),
    },
  };
}
```

### `stock.ts`

```ts
import type { AreaId, Part, Relic, StockRules } from '@fishly/content';
import { stream } from './random.ts';

export interface StockContent {
  parts: readonly Part[];
  relics: readonly Relic[];
  stock: StockRules;
}

/** The chance of a drop on one roll, so that with the certain one the average comes out at one in `every`. */
const RAW = 0.94;

export interface DropRoll {
  id: string;
  /** Rolls without one before this fish, and after it. */
  since: number;
  now: number;
  found: boolean;
}

/**
 * What comes up beside one fish landed on the line. Each part and relic that can is
 * rolled by itself, from its own stream, so a new one changes none of the others.
 * `since` says how many rolls the player has gone without it; at three times the
 * average it is certain. `partTimes` is what the gear adds: it never touches relics,
 * and the certain one comes no later for it.
 */
export function rollDrops(
  { parts, relics, stock }: StockContent,
  at: { fishId: string; area: AreaId; level: number; partTimes?: number },
  since: ReadonlyMap<string, number>,
  seed: number,
): DropRoll[] {
  const eligible = [
    ...parts.flatMap(({ id, area, from }) => {
      if (at.level < stock.level || from.by === 'boss') return [];
      const here = from.by === 'area' ? area === at.area : from.fish.includes(at.fishId);
      return here ? [{ id, every: from.every, times: at.partTimes ?? 1 }] : [];
    }),
    ...relics.flatMap(({ id, drop }) =>
      at.level < (drop.level ?? 0) ? [] : [{ id, every: drop.every, times: 1 }],
    ),
  ];
  return eligible.map(({ id, every, times }) => {
    const before = since.get(id) ?? 0;
    const sure = before + 1 >= stock.sureAfter * every;
    const found = stream(seed, `drop ${id}`)() < (RAW / every) * times || sure;
    return { id, since: before, now: found ? 0 : before + 1, found };
  });
}

/** For the player: how many more rolls until one is certain. */
export const sureWithin = (every: number, since: number, { sureAfter }: StockRules): number =>
  Math.max(1, sureAfter * every - since);

/** Whether a part may change hands. A boss's part stands for a win, so it never does. */
export const mayTrade = ({ from }: Part): boolean => from.by !== 'boss';

/** Whether something is made of what is in the pouch. */
export const hasAll = (
  needs: readonly { id: string; count: number }[],
  stock: ReadonlyMap<string, number>,
): boolean => needs.every(({ id, count }) => (stock.get(id) ?? 0) >= count);
```

### `altar.ts`

```ts
import type {
  AltarRules,
  Enchant,
  EnchantPool,
  FloorRect,
  IslandMap,
  Placement,
} from '@fishly/content';
import { GROTTO_AT } from './hall.ts';
import { pick, stream } from './random.ts';
import { WalkMap } from './walk.ts';

/**
 * What a pool still holds for a rod: the enchants it has drawn least often. So each
 * one drawn is out until all have been, and then all are in again. The one the rod
 * wears is left out while anything else is there to draw.
 */
export function stillIn(
  enchants: readonly Enchant[],
  pool: EnchantPool,
  drawn: ReadonlyMap<string, number>,
  worn?: string,
): Enchant[] {
  const all = enchants.filter((one) => one.pool === pool);
  const least = Math.min(...all.map(({ id }) => drawn.get(id) ?? 0));
  const left = all.filter(({ id }) => (drawn.get(id) ?? 0) === least);
  const others = left.filter(({ id }) => id !== worn);
  return others.length > 0 ? others : left;
}

/** The one the altar gives. Every enchant still in has the same chance. */
export const drawEnchant = (left: readonly Enchant[], seed: number): Enchant =>
  pick(stream(seed, 'enchant'), left);

/**
 * One fee at the altar, in coins, by the dearest rod the player owns. A rod that is
 * not sold says what it is worth. Which rod lies on the stone makes no difference.
 */
export const altarFee = (
  owned: readonly { price: number; worth?: number }[],
  { fee }: AltarRules,
): number =>
  owned.reduce(
    (most, { price, worth }) => Math.max(most, Math.round((worth ?? price) * fee.share)),
    fee.least,
  );

/**
 * Whether the player is asked before a rod wears what it has drawn: when it would take
 * the place of another, and when it has a price.
 */
export const asksFirst = ({ cost }: Enchant, worn: string | undefined): boolean =>
  worn !== undefined || cost !== undefined;

/** Whether the altar is awake at an hour of the game's day. */
export const isAwake = (hour: number, { awake }: AltarRules): boolean =>
  hour >= awake.from || hour < awake.to;

/** Hours of the game's day until it wakes, which are minutes of ours. 0 while it is awake. */
export const wakesIn = (hour: number, rules: AltarRules): number =>
  isAwake(hour, rules) ? 0 : rules.awake.from - hour;

/** The side of whoever stands still to sell, for walking round. */
const KEEPER_HALF = 0.35;

/** Where a player may walk in the grotto. The page and the room each build it once. */
export function grottoWalkMap({ grotto, way }: AltarRules): WalkMap {
  const { x, z } = GROTTO_AT;
  const [minX, minZ, maxX, maxZ] = grotto.floor;
  const obstacles: Placement[] = [];
  const footprints: Record<string, readonly FloorRect[]> = {};
  const block = (model: string, at: { x: number; z: number }, foot: FloorRect, turn = 0): void => {
    footprints[model] = [foot];
    obstacles.push({ model, x: at.x + x, y: 0, z: at.z + z, turn: (turn * Math.PI) / 180 });
  };
  grotto.furniture.forEach((thing, index) => {
    if (thing.foot) block(`thing:${index}`, thing, thing.foot, thing.turn);
  });
  const half = KEEPER_HALF;
  block('keeper', grotto.keeper, [-half, -half, half, half]);
  return new WalkMap({
    area: way.area,
    reach: 100,
    wade: 0,
    openWater: '',
    land: {
      grotto: [
        [minX + x, minZ + z],
        [maxX + x, minZ + z],
        [maxX + x, maxZ + z],
        [minX + x, maxZ + z],
      ],
    },
    walls: [],
    waters: [],
    stillWaters: [],
    walkways: [],
    obstacles,
    afloat: [],
    blocking: Object.fromEntries(obstacles.map(({ model }) => [model, 1])),
    footprints: footprints as unknown as IslandMap['footprints'],
  });
}
```

### `traps.ts`

```ts
import type { TrapKind } from '@fishly/content';

/** A trap in the water, as it is saved. Times are milliseconds of the real clock. */
export interface TrapSet {
  kindId: string;
  /** From when the next fish counts. */
  since: number;
  /** When each fish got in that stayed inside when some were last taken out, the oldest first. */
  left: readonly number[];
  /** How many fish have been taken out of it, which numbers the next one. */
  taken: number;
}

/**
 * When each fish in a trap got in, the oldest first, and when it takes the next, or
 * null when it is full. The season of that moment decides what a fish can be.
 */
export function trapHolds(
  trap: TrapSet,
  kind: TrapKind,
  now: number,
): { inside: number[]; next: number | null } {
  const each = kind.minutes * 60_000;
  const inside = [...trap.left];
  let next = trap.since + each;
  while (next <= now && inside.length < kind.holds) {
    inside.push(next);
    next += each;
  }
  return { inside, next: inside.length < kind.holds ? next : null };
}

/**
 * A trap after the `out` oldest fish were taken from it. The others keep the time they
 * got in. What was on its way to the next fish is kept too, except in a full trap,
 * which stood still.
 */
export function trapAfter(trap: TrapSet, kind: TrapKind, out: number, now: number): TrapSet {
  const { inside, next } = trapHolds(trap, kind, now);
  if (out > inside.length) throw new Error(`Only ${inside.length} fish in the trap, not ${out}`);
  if (out === 0) return trap;
  const since = next === null ? now : next - kind.minutes * 60_000;
  return { ...trap, since, left: inside.slice(out), taken: trap.taken + out };
}
```

### `haul.ts`

```ts
import type {
  AreaId,
  NetRules,
  Season,
  TimeOfDay,
  TrapKind,
  TrapRules,
  Weather,
} from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import { type Catch, type CatchConditions, catchTable, rollCatch } from './catch.ts';
import type { CaughtFish } from './messages.ts';
import { stream, streamSeed } from './random.ts';
import { catchXp } from './reward.ts';
import { DAY_PARTS, hoursIn } from './time.ts';
import { type FishVariant, rollVariant } from './variants.ts';
import { rollWeight } from './weight.ts';

/** Fish that come some other way than on the line. Server only: it reads the catch tables. */

/** A fish out of a trap or a net, before the room says whether it is new to the book. */
export type HauledFish = Pick<CaughtFish, 'fishId' | 'grams' | 'size' | 'xp'> & FishVariant;

/** What a trap or a net has instead of a rod: no luck, no lure, and only so much strength. */
const gearless = (strength: number) => ({ lure: 0, luck: 0, control: 0, calm: 0, strength });

/** An hour of the day at random, each part as likely as it is long: a trap lies there day and night. */
function anyHour(roll: number): TimeOfDay {
  let passed = 0;
  for (const { id } of DAY_PARTS) {
    passed += hoursIn(id) / 24;
    if (roll < passed) return id;
  }
  return 'night';
}

/** At least 1, so that no fish is worth nothing. */
const shareOf = (xp: number, share: number): number => Math.max(1, Math.round(xp * share));

/**
 * The fish of a number out of a trap, decided when it is taken out, from the seed the
 * trap got when it was let down. The hour is drawn, the sky is clear, and the season is
 * the one it got in under. It can be Shiny, Blessed or in a coat at the plain odds, but
 * the count toward a certain Shiny neither helps it nor moves. Nothing when every fish
 * of the water is too heavy for the trap.
 */
export function trapFish(
  content: Content,
  rules: TrapRules,
  trap: { seed: number; area: AreaId; habitat: string; kind: TrapKind },
  number: number,
  at: { season: Season; bait?: string },
): HauledFish | undefined {
  const seed = streamSeed(trap.seed, `fish ${number}`);
  const time = anyHour(stream(seed, 'hour')());
  const now = { area: trap.area, time, weather: 'clear', season: at.season } as const;
  const fish = rollCatch(
    content,
    {
      ...now,
      habitat: trap.habitat,
      rod: gearless(trap.kind.heaviest),
      ...(at.bait && { bait: at.bait }),
    },
    seed,
  );
  if (!fish) return undefined;
  const bait = content.baits.find(({ id }) => id === at.bait);
  const variant = rollVariant(
    content,
    {
      ...now,
      clean: false,
      sinceShiny: 0,
      coatBoost: bait?.coats ?? 1,
      ...(bait?.coat && { own: [{ from: 'bait', ...bait.coat }] }),
    },
    seed,
  );
  const { fishId, grams, size, xp } = fish;
  return { fishId, grams, size, xp: shareOf(xp, rules.xp), ...variant };
}

/**
 * One fish of a haul. The net takes only the rarities in its rules, in the measure they
 * swim there now, and what it takes is plain: never Shiny, Blessed or in a coat.
 * Nothing when none of them lives in this water. A net holds any weight.
 */
export function netFish(
  content: Content,
  rules: NetRules,
  water: { area: AreaId; habitat: string; time: TimeOfDay; weather: Weather; season: Season },
  number: number,
  seed: number,
): HauledFish | undefined {
  const from = streamSeed(seed, `net ${number}`);
  const table = catchTable(content, { ...water, rod: gearless(Number.POSITIVE_INFINITY) }).filter(
    ({ fish }) => rules.takes.includes(fish.rarity),
  );
  const all = table.reduce((total, { chance }) => total + chance, 0);
  let left = stream(from, 'fish')() * all;
  const fish = (
    table.find(({ chance }) => {
      left -= chance;
      return left < 0;
    }) ?? table.at(-1)
  )?.fish;
  const area = content.areas.find(({ id }) => id === water.area);
  const rarity = content.rarities.find(({ id }) => id === fish?.rarity);
  if (!fish || !area || !rarity) return undefined;
  const { grams, size } = rollWeight(
    fish,
    content.rules,
    stream(from, 'size')(),
    stream(from, 'weight')(),
  );
  const xp = catchXp(area.baseXp, rarity.xp, false, content.rules);
  return { fishId: fish.id, grams, size, xp: shareOf(xp, rules.xp) };
}

/**
 * The second fish an enchant may bring up with the first: another roll of the same
 * cast, from a seed of its own, or nothing.
 */
export function rollSecond(
  content: Content,
  conditions: CatchConditions,
  chance: number,
  seed: number,
): Catch | undefined {
  if (stream(seed, 'second')() >= chance) return undefined;
  return rollCatch(content, conditions, streamSeed(seed, 'second fish'));
}
```

### `week.ts`

```ts
import type { Area, AreaId, Part, StockRules, WeekKind, WeekRules } from '@fishly/content';
import { createRandom, pick, streamSeed } from './random.ts';

/** Monday 5 January 1970, 00:00 UTC. */
const FIRST_MONDAY = 4 * 86_400_000;
const LENGTH = 7 * 86_400_000;

/** Which week it is, counted from the first one, and how long it still lasts. */
export function weekAt(milliseconds: number): { week: number; ends: number; secondsLeft: number } {
  const week = Math.floor((milliseconds - FIRST_MONDAY) / LENGTH);
  const ends = FIRST_MONDAY + (week + 1) * LENGTH;
  return { week, ends, secondsLeft: Math.ceil((ends - milliseconds) / 1000) };
}

/** What the dealer has to know of a player. */
export interface WeekPlayer {
  /** The areas their table is dealt from: `weekAreas`. */
  areas: ReadonlySet<AreaId>;
  /** Things and rights a kind can ask for. */
  has: ReadonlySet<NonNullable<WeekKind['needs']>>;
  /** Every water of those areas, and the fish of them they could be sent for: Common and Uncommon ones they have caught before. */
  waters: readonly { area: AreaId; habitat: string }[];
  fish: readonly string[];
}

/**
 * The areas a table is dealt from and paid by: those the player has landed a fish in,
 * is of the level for and can get to alone. Whoever has no boat of their own may have
 * ridden along with a friend once, so for them it is the first area only.
 */
export function weekAreas(
  areas: readonly Area[],
  who: { fished: ReadonlySet<AreaId>; level: number; boat: boolean },
): Set<AreaId> {
  const open = areas.filter(
    ({ id, levels }, index) =>
      who.fished.has(id) && who.level >= (levels?.from ?? 1) && (who.boat || index === 0),
  );
  return new Set(open.map(({ id }) => id));
}

/** A task as it is dealt and saved. `about` is a habitat, written area/habitat, or a fish. */
export interface WeekTask {
  kindId: string;
  about: string | null;
  goal: number;
  coins: number;
  xp: number;
}

/** Which of the bands pays a player: the farthest one they fish in. */
export function bandOf({ areas }: Pick<WeekPlayer, 'areas'>, { bands }: WeekRules): number {
  return bands.reduce((best, { area }, index) => (areas.has(area) ? index : best), 0);
}

/** How many a task asks of a player in this band. */
const goalOf = ({ goal }: WeekKind, band: number): number =>
  typeof goal === 'number' ? goal : (goal[band] ?? goal[goal.length - 1] ?? 1);

function dealt(kind: WeekKind, who: WeekPlayer, rules: WeekRules, random: () => number): WeekTask {
  const band = bandOf(who, rules);
  const pay = rules.bands[band];
  if (!pay) throw new Error('The week has no bands');
  const { count } = kind;
  let about: string | null = null;
  if (count.on === 'landed' && count.water) {
    const { area, habitat } = pick(random, who.waters);
    about = `${area}/${habitat}`;
  }
  if (count.on === 'landed' && count.fish) about = pick(random, who.fish);
  return {
    kindId: kind.id,
    about,
    goal: goalOf(kind, band),
    coins: pay.coins,
    xp: pay.xp,
  };
}

/** Whether a kind can be dealt to this player at all, and finished by them. */
function suits(kind: WeekKind, who: WeekPlayer, rules: WeekRules): boolean {
  const { needs, count } = kind;
  if (needs && !who.has.has(needs)) return false;
  if (count.on !== 'landed') return true;
  if (count.sum === 'waters' && who.waters.length < goalOf(kind, bandOf(who, rules))) return false;
  return (!count.water || who.waters.length > 0) && (!count.fish || who.fish.length > 0);
}

/**
 * Nine tasks, three from each group and no kind twice, the same for the same seed.
 * A group that is short, for somebody without a boat, is filled from the others.
 */
export function dealWeek(rules: WeekRules, who: WeekPlayer, seed: number): WeekTask[] {
  const left = rules.kinds.filter((kind) => suits(kind, who, rules));
  const chosen: WeekKind[] = [];
  const take = (from: readonly WeekKind[], index: number): void => {
    const kind = pick(createRandom(streamSeed(seed, `kind ${index}`)), from);
    chosen.push(kind);
    left.splice(left.indexOf(kind), 1);
  };
  const groups = ['line', 'where', 'else'] as const;
  for (let index = 0; index < rules.tasks && left.length > 0; index++) {
    const own = left.filter(({ group }) => group === groups[index % groups.length]);
    take(own.length > 0 ? own : left, index);
  }
  return chosen.map((kind, index) =>
    dealt(kind, who, rules, createRandom(streamSeed(seed, `about ${index}`))),
  );
}

/** Another task in place of one, of the same group where there is one. Undefined if none is left. */
export function swapTask(
  rules: WeekRules,
  who: WeekPlayer,
  tasks: readonly WeekTask[],
  slot: number,
  seed: number,
): WeekTask | undefined {
  const held = new Set(tasks.map(({ kindId }) => kindId));
  const group = rules.kinds.find(({ id }) => id === tasks[slot]?.kindId)?.group;
  const free = rules.kinds.filter((kind) => !held.has(kind.id) && suits(kind, who, rules));
  const same = free.filter((kind) => kind.group === group);
  const from = same.length > 0 ? same : free;
  if (from.length === 0) return undefined;
  const random = createRandom(streamSeed(seed, `swap ${slot}`));
  return dealt(pick(random, from), who, rules, random);
}

/** The parts of a prize: common ones, from the areas the player fishes in. */
export function prizeParts(
  parts: readonly Part[],
  { rare }: StockRules,
  { areas }: Pick<WeekPlayer, 'areas'>,
  count: number,
  seed: number,
): string[] {
  const common = parts.filter(
    ({ area, from }) => from.by === 'area' && from.every <= rare && areas.has(area),
  );
  if (common.length === 0) return [];
  const random = createRandom(streamSeed(seed, 'prize parts'));
  return Array.from({ length: count }, () => pick(random, common).id);
}

/** Whether a part may be chosen for a full card: one found before, and neither a rare one nor a boss's. */
export const mayChoose = ({ from }: Part, { rare }: StockRules, foundBefore: boolean): boolean =>
  foundBefore && from.by !== 'boss' && from.every <= rare;
```

## Appendix E. What changes in rules there are

As differences to `packages/shared/src` on 2026-12-22, for `git apply` or by hand. Every new argument has a default that changes nothing, and with it the same seeds give the same fish, variants and fights as today: 12,000 casts, 720 fights and 119,340 loadouts were compared.

**`reel.ts` holds the rule of section 4.5.** The setup gains `helped`, a second pair of rates and what a strike wins; the state gains `holding` and `still`, the last input and the steps since it changed. `stepReel` uses the second pair while `still` is under 90. Both sides run the same function over the same record of presses, so nothing new has to be sent.

**`hall.ts` changes a name**: `isInHall` becomes `isIndoors`, and the compiler finds every place that asks it. Section 12.3 says which of them must ask `insideOf` instead.

Whoever gives `rollVariant` its conditions passes `own` in place of `baitCoat` and `rodCoat`: three test files, which the compiler names, and `FishingHost.land`, which **it does not name**, because the two are spread in there. That line becomes

```ts
own: [
  ...(loadout.bait?.coat ? [{ from: 'bait' as const, ...loadout.bait.coat }] : []),
  ...(rodCoat ? [{ from: 'rod' as const, ...rodCoat }] : []),
],
```

and, once `gearOf` is in, `own: gear.coats`.

**`loadout.ts`**

```diff
--- a/packages/shared/src/loadout.ts
+++ b/packages/shared/src/loadout.ts
@@ -9,4 +9,5 @@
   RarityId,
   RodStats,
+  StatChange,
   TimeOfDay,
   WeatherKind,
@@ -40,4 +41,5 @@
   weather?: WeatherKind,
   area?: AreaId,
+  more: readonly StatChange[] = [],
 ): RodStats {
   const total = { ...rod };
@@ -45,4 +47,5 @@
     loadout.bait?.stats,
     ...loadout.charms.filter((charm) => awake(charm, time, area)).map((charm) => charm.stats),
+    ...more,
   ];
   for (const change of changes) {
@@ -88,4 +91,6 @@
   /** Buried chests dug up. */
   chests?: number;
+  /** Weekly cards filled. */
+  cards?: number;
   /** Quests finished, by id. */
   quests?: readonly string[];
@@ -142,4 +147,9 @@
     case 'chests':
       return out(deeds.chests ?? 0, earn.chests);
+    // Handed over by the workbench and by the week, never by the book.
+    case 'made':
+      return out(0, 1);
+    case 'cards':
+      return out(deeds.cards ?? 0, earn.cards);
     case 'quest':
       return out(deeds.quests?.includes(earn.quest) ? 1 : 0, 1);
```

**`catch.ts`**

```diff
--- a/packages/shared/src/catch.ts
+++ b/packages/shared/src/catch.ts
@@ -40,3 +40,11 @@
   /** The id of the bait on the hook, if any. What it does to the stats is already in `rod`. */
   bait?: string;
+  /** What the gear does to all this (`gearOf`). Each is 1 if left out. */
+  gear?: {
+    heavier?: number;
+    giants?: number;
+    outOfHours?: number;
+    baitStronger?: number;
+    xp?: number;
+  };
 }
@@ -110,5 +118,5 @@
     return whole * inSeason(content, species, conditions);
   });
-  drawWithBait(content, conditions.bait, local, parts);
+  drawWithBait(content, conditions.bait, conditions.gear?.baitStronger ?? 1, local, parts);
   const all = parts.reduce((sum, part) => sum + part, 0);
   return local.map((fish, index) => ({ fish, chance: (parts[index] ?? 0) / all }));
@@ -135,4 +143,6 @@
     stream(seed, 'size')(),
     stream(seed, 'weight')(),
-    weatherKind(content.weather, conditions.weather).effects.giants,
+    (weatherKind(content.weather, conditions.weather).effects.giants ?? 1) *
+      (conditions.gear?.giants ?? 1),
+    conditions.gear?.heavier,
   );
@@ -148,6 +158,6 @@
     size,
     value: saleValue(fish.pricePerKg, grams, content.rules),
-    xp: catchXp(area.baseXp, rarity.xp, false, content.rules),
-    cleanXp: catchXp(area.baseXp, rarity.xp, true, content.rules),
+    xp: catchXp(area.baseXp, rarity.xp, false, content.rules, conditions.gear?.xp),
+    cleanXp: catchXp(area.baseXp, rarity.xp, true, content.rules, conditions.gear?.xp),
     waitMs: rollWait(stream(seed, 'wait')(), conditions.rod.lure, content.rules, conditions.wait),
   };
@@ -174,11 +184,14 @@
 function inSeason(content: Content, species: FishSpecies, conditions: CatchConditions): number {
   const { prefers } = secretOf(content, species);
+  const times = conditions.gear?.outOfHours ?? 1;
+  const off = Math.min(1, content.odds.offPreference * times);
+  const offSeason = Math.min(1, content.odds.offSeason * times);
   let kept = 1;
-  if (prefers.time && !prefers.time.includes(conditions.time)) kept *= content.odds.offPreference;
+  if (prefers.time && !prefers.time.includes(conditions.time)) kept *= off;
   if (prefers.weather && !prefers.weather.includes(conditions.weather)) {
-    kept *= content.odds.offPreference;
+    kept *= off;
   }
   if (prefers.season && !prefers.season.includes(conditions.season)) {
-    kept *= content.odds.offSeason;
+    kept *= offSeason;
   }
   return kept;
@@ -189,4 +202,5 @@
   content: Content,
   baitId: string | undefined,
+  stronger: number,
   local: readonly FishSpecies[],
   parts: number[],
@@ -196,5 +210,5 @@
   const drawn = local.map((species, index) => {
     const likes = secretOf(content, species).prefers.bait?.includes(bait.id) ?? false;
-    return (parts[index] ?? 0) * (likes ? 1 + (bait.draw ?? 0) / 100 : 1);
+    return (parts[index] ?? 0) * (likes ? 1 + ((bait.draw ?? 0) * stronger) / 100 : 1);
   });
   for (const rarity of new Set(local.map((species) => species.rarity))) {
```

**`weight.ts`**

```diff
--- a/packages/shared/src/weight.ts
+++ b/packages/shared/src/weight.ts
@@ -18,5 +18,6 @@
  * worth more only because it weighs more.
  *
- * `giants` is how many times likelier the weather makes a Giant.
+ * `giants` is how many times likelier the weather and the gear make a Giant. With
+ * `heavier` over 1 more of them come near the top of their size, and none goes past it.
  */
 export function rollWeight(
@@ -26,4 +27,5 @@
   weightRoll: number,
   giants = 1,
+  heavier = 1,
 ): RolledWeight {
   const { min, max } = species.weight;
@@ -37,8 +39,8 @@
     size = 'giant';
     // Squared, so most Giants are only a little over and a record is rare.
-    kilograms = max * (1 + (giantMost - 1) * weightRoll * weightRoll);
+    kilograms = max * (1 + (giantMost - 1) * weightRoll ** (2 / heavier));
   } else {
     size = 'normal';
-    kilograms = min + (max - min) * weightRoll ** skew;
+    kilograms = min + (max - min) * weightRoll ** (skew / heavier);
   }
   return { grams: Math.max(1, Math.round(kilograms * 1000)), size };
```

**`reward.ts`**

```diff
--- a/packages/shared/src/reward.ts
+++ b/packages/shared/src/reward.ts
@@ -24,5 +24,6 @@
   clean: boolean,
   rules: CatchRules,
+  times = 1,
 ): number {
-  return Math.round(areaBaseXp * rarityXp * (clean ? rules.cleanXp : 1));
+  return Math.round(areaBaseXp * rarityXp * (clean ? rules.cleanXp : 1) * times);
 }
@@ -79,7 +80,8 @@
   const reached: { level: number; words: string }[] = [];
   for (const rod of content.rods) {
-    if (rod.level > from && rod.level <= to) {
-      const words = rod.soldIn ? `${rod.name} at the shop` : rod.name;
-      reached.push({ level: rod.level, words });
+    // A rod that is won, given or bought by a guild is not opened by a level.
+    const where = rod.soldIn ? 'at the shop' : rod.path === 'crafted' && 'at a workbench';
+    if (where && rod.level > from && rod.level <= to) {
+      reached.push({ level: rod.level, words: `${rod.name} ${where}` });
     }
   }
```

**`variants.ts`**

```diff
--- a/packages/shared/src/variants.ts
+++ b/packages/shared/src/variants.ts
@@ -41,4 +41,9 @@
 }
 
+/** Whatever the gear and the sky, no more than one fish in ten is Shiny by chance. */
+const MOST_SHINY = 0.1;
+/** Nor do more than a third wear an ordinary coat, or none is special. `validate.ts` holds bait and charms to the same. */
+const MOST_COATED = 0.33;
+
 export interface VariantConditions {
   /** Where the fish lives, for coats that belong to one area. */
@@ -50,9 +55,10 @@
   /** Catches of this species since the last Shiny one, before this one. */
   sinceShiny: number;
-  /** Times likelier each ordinary coat is, from bait and charms. 1 if left out. */
+  /** Times likelier each ordinary coat is, from the gear. 1 if left out. */
   coatBoost?: number;
-  /** The coat the bait can give, and its chance. */
-  baitCoat?: { id: string; chance: number };
-  /** The same for the rod's own coat. */
-  rodCoat?: { id: string; chance: number };
+  /** Coats of the gear's own, tried in this order: the bait's, the rod's, then what the altar gave. */
+  own?: readonly { from: 'bait' | 'rod' | 'enchant'; id: string; chance: number }[];
+  /** Times likelier a Shiny and a Blessed one are, from the gear. 1 if left out. */
+  shiny?: number;
+  blessed?: number;
 }
@@ -71,15 +77,14 @@
   const boost = at.clean ? odds.clean : 1;
   const { effects } = weatherKind(content.weather, at.weather);
-  const given = (own: { id: string; chance: number } | undefined, roll: string) =>
-    own && stream(seed, roll)() < own.chance * boost ? own.id : undefined;
-  const coat =
-    rollCoat(content, at, stream(seed, 'coat')()) ??
-    given(at.baitCoat, 'bait coat') ??
-    given(at.rodCoat, 'rod coat');
+  const given = at.own?.find(
+    ({ from, chance }) => stream(seed, `${from} coat`)() < chance * boost,
+  )?.id;
+  const coat = rollCoat(content, at, stream(seed, 'coat')()) ?? given;
   return variantOf({
     shiny:
       at.sinceShiny + 1 >= shiny.guarantee ||
-      stream(seed, 'shiny')() < shiny.chance * boost * (effects.shiny ?? 1),
-    blessed: stream(seed, 'blessed')() < odds.blessed * boost,
+      stream(seed, 'shiny')() <
+        Math.min(MOST_SHINY, shiny.chance * boost * (effects.shiny ?? 1) * (at.shiny ?? 1)),
+    blessed: stream(seed, 'blessed')() < odds.blessed * boost * (at.blessed ?? 1),
     coat,
   });
@@ -100,5 +105,5 @@
   const { effects } = weatherKind(content.weather, at.weather);
   const boost = (at.clean ? odds.clean : 1) * (at.coatBoost ?? 1) * (effects.coats ?? 1);
-  return content.variants.coats.flatMap(({ id }) => {
+  const coats = content.variants.coats.flatMap(({ id }) => {
     const coat = odds.coats[id];
     if (!coat) return [];
@@ -109,3 +114,5 @@
     return [{ id, chance: coat.chance * boost * (coat.favours?.[at.weather] ?? 1) }];
   });
+  const share = coats.reduce((sum, { chance }) => sum + chance, 0) / MOST_COATED;
+  return share <= 1 ? coats : coats.map(({ id, chance }) => ({ id, chance: chance / share }));
 }
```

**`fight.ts`**

```diff
--- a/packages/shared/src/fight.ts
+++ b/packages/shared/src/fight.ts
@@ -1,6 +1,6 @@
 import type { RodStats } from '@fishly/content';
 import type { Content } from '@fishly/content/secret';
-import { createFishPath, type FishPath } from './fishPath.ts';
-import { type ReelSetup, reelSetup } from './reel.ts';
+import { createFishPath, type FishPath, type PathHelp } from './fishPath.ts';
+import { NO_HELP, type ReelHelp, type ReelSetup, reelSetup } from './reel.ts';
 
 /** What the server needs to run one fight: the numbers it plays by and the fish's path. */
@@ -16,10 +16,23 @@
  * start, which is how the server replays a fight to check it.
  */
-export function startFight(content: Content, fishId: string, rod: RodStats, seed: number): Fight {
+export function startFight(
+  content: Content,
+  fishId: string,
+  rod: RodStats,
+  seed: number,
+  help: { reel: ReelHelp; path: PathHelp } = { reel: NO_HELP, path: {} },
+): Fight {
   const secret = content.secrets[fishId];
   if (!secret) throw new Error(`Fish ${fishId} has no fight written`);
   return {
-    setup: reelSetup(secret.fight.stamina, rod, content.reel),
-    path: createFishPath(seed, secret.fight, rod.calm, content.fight, content.reel.stepsPerSecond),
+    setup: reelSetup(secret.fight.stamina, rod, content.reel, help.reel),
+    path: createFishPath(
+      seed,
+      secret.fight,
+      rod.calm,
+      content.fight,
+      content.reel.stepsPerSecond,
+      help.path,
+    ),
   };
 }
```

**`reel.ts`**

```diff
--- a/packages/shared/src/reel.ts
+++ b/packages/shared/src/reel.ts
@@ -1,4 +1,4 @@
 import type { ReelRules, RodStats } from '@fishly/content';
-import { type FishPath, isInTheAir, markOf } from './fishPath.ts';
+import { type FishPath, isInTheAir, isStruck, markOf } from './fishPath.ts';
 
 /**
@@ -40,5 +40,29 @@
   /** A fish not landed after this many steps gets away. */
   mostSteps: number;
-}
+  /**
+   * What stands in for `fill` and `drain` with the help of the player's gear, and
+   * what a strike adds with the fish inside the bar. It holds for the first `steps`
+   * after the fight begins and after each press and release, and no longer.
+   */
+  helped: { steps: number; fill: number; drain: number; strike: number };
+}
+
+/**
+ * What gear gives on the reel counts only for a player who is playing: it needs a press
+ * or a release this often. Without that, some enchants would land the best fish in the
+ * game for somebody who never touches it. Whoever steers is without the help in one or
+ * two steps of a hundred, and does not notice.
+ */
+export const HANDS_ON_SECONDS = 1.5;
+
+/** What gear does to a fight. `strike` is in seconds of filling, the rest are times and shares. */
+export interface ReelHelp {
+  fill: number;
+  start: number;
+  drain: number;
+  slack: number;
+  strike: number;
+}
+export const NO_HELP: ReelHelp = { fill: 1, start: 0, drain: 1, slack: 1, strike: 0 };
 
 export type ReelOutcome = 'fighting' | 'landed' | 'escaped';
@@ -58,4 +82,7 @@
   /** Steps the fish has spent outside the bar since the grace ended. */
   outsideSteps: number;
+  /** The input on the last step, and the steps since it last changed. */
+  holding: boolean;
+  still: number;
   outcome: ReelOutcome;
 }
@@ -88,8 +115,14 @@
 
 /** The numbers for one fight, from the fish's stamina and the rod. */
-export function reelSetup(stamina: number, rod: RodStats, rules: ReelRules): ReelSetup {
+export function reelSetup(
+  stamina: number,
+  rod: RodStats,
+  rules: ReelRules,
+  help: ReelHelp = NO_HELP,
+): ReelSetup {
   const rate = rules.stepsPerSecond;
   const seconds = fillSeconds(stamina, rules);
   const fill = 1 / (seconds * rate);
+  const drain = fill * rules.progress.drain;
   const slack = Math.max(rules.cleanSlack.seconds, rules.cleanSlack.share * seconds);
   return {
@@ -100,10 +133,16 @@
     topSpeed: rules.bar.topSpeed / rate,
     bounce: rules.bar.bounce,
-    start: rules.progress.start,
+    start: Math.min(0.8, rules.progress.start + help.start),
     fill,
-    drain: fill * rules.progress.drain,
+    drain,
     graceSteps: Math.round(rules.progress.graceSeconds * rate),
-    cleanSteps: Math.round(slack * rate),
+    cleanSteps: Math.round(slack * rate * help.slack),
     mostSteps: Math.round(rules.mostSeconds * rate),
+    helped: {
+      steps: Math.round(HANDS_ON_SECONDS * rate),
+      fill: fill * help.fill,
+      drain: drain * help.drain,
+      strike: fill * rate * help.strike,
+    },
   };
 }
@@ -118,4 +157,6 @@
     inside: true,
     outsideSteps: 0,
+    holding: false,
+    still: 0,
     outcome: 'fighting',
   };
@@ -147,4 +188,12 @@
   state.barSpeed = speed;
 
+  if (holding !== state.holding) {
+    state.holding = holding;
+    state.still = 0;
+  }
+  const helped = state.still < setup.helped.steps;
+  const { fill, drain } = helped ? setup.helped : setup;
+  state.still++;
+
   const inside = Math.abs(markOf(fish) - bar) <= half;
   state.inside = inside;
@@ -152,7 +201,8 @@
     // Nothing is won or lost (design bible, section 5).
   } else if (inside) {
-    state.progress += setup.fill;
+    state.progress += fill;
+    if (helped && isStruck(fish)) state.progress += setup.helped.strike;
   } else if (state.step >= setup.graceSteps) {
-    state.progress -= setup.drain;
+    state.progress -= drain;
     state.outsideSteps++;
   }
```

**`fishPath.ts`**

```diff
--- a/packages/shared/src/fishPath.ts
+++ b/packages/shared/src/fishPath.ts
@@ -34,12 +34,37 @@
  */
 export const IN_THE_AIR = 2;
+/** Added on the step a rod's enchant strikes the fish, and while one holds it still. */
+export const STRUCK = 4;
+export const HELD = 8;
+
+export interface PathHelp {
+  /** The chance, each time the fish sets off, that it is held still first, and for how many seconds. */
+  hold?: { chance: number; seconds: number };
+  /** The chance, each time it sets off, of a strike. */
+  strike?: { chance: number };
+  /** Seconds the fish waits before its first move. */
+  nap?: number;
+}
+
+export function isHeld(position: number): boolean {
+  return position >= HELD;
+}
+export function isStruck(position: number): boolean {
+  return (position >= HELD ? position - HELD : position) >= STRUCK;
+}
+/** The place alone, with the leap still in it. */
+function bare(position: number): number {
+  const left = position >= HELD ? position - HELD : position;
+  return left >= STRUCK ? left - STRUCK : left;
+}
 
 /** True for a step in which the fish is out of the water. */
 export function isInTheAir(position: number): boolean {
-  return position > 1;
+  return bare(position) > 1;
 }
 
 /** Where to have the bar: the fish itself, or the mark where it will land. */
 export function markOf(position: number): number {
-  return isInTheAir(position) ? position - IN_THE_AIR : position;
+  const at = bare(position);
+  return at > 1 ? at - IN_THE_AIR : at;
 }
@@ -82,4 +107,5 @@
   rules: FightRules,
   stepsPerSecond: number,
+  help: PathHelp = {},
 ): FishPath {
   if (fight.behaviours.length === 0) throw new Error('A fish needs at least one behaviour');
@@ -109,5 +135,21 @@
   /** Steps in one shake, there and back on both sides. */
   const shakeSteps = Math.max(4, Math.round(stepsPerSecond / rules.shake.perSecond));
+  const holds = help.hold && stream(seed, 'hold');
+  const strikes = help.strike && stream(seed, 'strike');
+  let struck = false;
+  let held = 0;
   let move = nextMove();
+  move.wait += stepsFor(help.nap ?? 0);
+
+  /** The next move, with what the rod's enchants do to it. */
+  function setOff(): Move {
+    const next = nextMove();
+    if (holds && holds() < (help.hold?.chance ?? 0)) {
+      held = stepsFor(help.hold?.seconds ?? 0);
+      next.wait += held;
+    }
+    if (strikes && strikes() < (help.strike?.chance ?? 0)) struck = true;
+    return next;
+  }
 
   function rulesOf(which: Behaviour): MoveRules {
@@ -218,5 +260,13 @@
   }
 
+  /** One step, with the marks a strike and a hold leave on it. */
   function next(): number {
+    const mark = (struck ? STRUCK : 0) + (held > 0 ? HELD : 0);
+    struck = false;
+    if (held > 0) held--;
+    return step() + mark;
+  }
+
+  function step(): number {
     if (spellLeft > 0) spellLeft--;
     if (move.wait > 0) {
@@ -246,5 +296,5 @@
       circle = undefined;
     }
-    move = nextMove();
+    move = setOff();
     return position;
   }
```

**`hall.ts`**

```diff
--- a/packages/shared/src/hall.ts
+++ b/packages/shared/src/hall.ts
@@ -23,8 +23,16 @@
 /** Where the middle of a hall's first room is, in the sea's own metres. */
 export const HALL_AT = { x: 0, z: -2000 } as const;
-/** Anything farther out than this in that direction is inside a hall. */
-const HALL_FROM = -1000;
-
-export const isInHall = (z: number): boolean => z < HALL_FROM;
+/** The same for the altar's grotto (`altar.ts`): as far out, and well clear of the widest hall. */
+export const GROTTO_AT = { x: 400, z: -2000 } as const;
+/** Anything farther out than this in that direction is indoors: in a hall or in the grotto. */
+const INDOORS_FROM = -1000;
+
+export const isIndoors = (z: number): boolean => z < INDOORS_FROM;
+
+/** Which floor a spot is on. Nothing means out of doors. */
+export function insideOf(x: number, z: number): 'hall' | 'grotto' | undefined {
+  if (!isIndoors(z)) return undefined;
+  return x > (HALL_AT.x + GROTTO_AT.x) / 2 ? 'grotto' : 'hall';
+}
 
 /** How far a tank's frame stands out past its water, in metres. */
```

## Appendix F. Checks, for `packages/content/src/validate.ts`

### F.1 Checks there are, and what they must learn

```ts
// checkRod, after the price: a rod that is not sold has no price to work the altar's fee out from.
  if (rod.soldIn === null && rod.path !== 'main' && !rod.worth) {
    entry.fail('it is not sold, so it must say what it is worth, for the altar.');
  }
  if (rod.worth !== undefined) entry.whole('worth', rod.worth, 1, 1_000_000_000);

// checkLoadout, for each charm: giving something is doing something.
    if (!charm.stats && !charm.coats && !charm.keepsBait && !charm.gives) {
      entry.fail('it does nothing.');
    }

// checkVariants, which takes `enchants` out of its first argument as well: a coat with no odds
// may also be an enchant's. One test reads the words.
      const given = [...baits, ...rods, ...enchants.map(({ gives }) => gives)];
      if (!given.some((gear) => gear.coat?.id === coat.id)) {
        entry.fail('has no odds, and no bait, rod or enchant gives it.');
      }

// checkEarn: the two new ways. That something made has a recipe is checked in F.2.
    case 'cards':
      entry.whole('earn.cards', earn.cards, 1, 500);
      break;
    case 'made':
      break;

// validate(), after checkAquarium.
  checkGear(content, problems);
```

### F.2 New checks

`Entry` and `repeated` are that file's own. Its `LONGEST_NAME` and `LONGEST_DESCRIPTION` can take the place of 24 and 90. `FEWEST_USES` is 1 until the Fen's recipes are in.

```ts
/** Everything about parts, enchants, recipes, traps, nets and the week. */
function checkGear(content: Content, problems: string[]): void {
  const { rods, charms, bobbers, aquarium } = content;
  const gear: GearContent = {
    ...content,
    coats: content.variants.coats,
    keys: content.keyThings,
    levelCap: content.levels.cap,
    things: [
      ...rods.map(({ id, path }) => ({ kind: 'rod', id, path })),
      ...charms.map(({ id, earn }) => ({ kind: 'charm', id, earn })),
      ...bobbers.map(({ id, earn }) => ({ kind: 'bobber', id, earn })),
      ...aquarium.decor.map(({ id, earn }) => ({ kind: 'decor', id, earn })),
    ],
  };
  checkEnchants(gear, problems);
  checkStock(gear, problems);
  checkRecipes(gear, problems);
  checkTraps(gear, problems);
  checkWeek(gear, problems);
  const giving = [
    ...rods.map((one) => ({ name: `Rod "${one.id}"`, gives: one.gives })),
    ...charms.map((one) => ({ name: `Charm "${one.id}"`, gives: one.gives })),
  ];
  for (const { name, gives } of giving) {
    if (gives) checkGives(new Entry(name, problems), gives, gear);
  }
}

import type {
  AltarRules,
  BenchRules,
  Enchant,
  EnchantPool,
  GearGives,
  KeyThing,
  NetRules,
  Part,
  Recipe,
  Relic,
  StockRules,
  TrapRules,
  WeekRules,
} from './types.ts';

/** What the new checks need of `Content`. */
interface GearContent {
  areas: readonly { id: string }[];
  fish: readonly { id: string; area: string; rarity: string }[];
  rods: readonly { id: string; stats: { luck: number; control: number; calm: number } }[];
  coats: readonly { id: string }[];
  baits: readonly { id: string }[];
  /** Everything a recipe can make that is not a part of these lists, with how it is earned. */
  things: readonly { kind: string; id: string; earn?: { by: string } | undefined; path?: string }[];
  stock: StockRules;
  parts: readonly Part[];
  relics: readonly Relic[];
  enchants: readonly Enchant[];
  altar: AltarRules;
  recipes: readonly Recipe[];
  keys: readonly KeyThing[];
  bench: BenchRules;
  traps: TrapRules;
  nets: NetRules;
  week: WeekRules;
  levelCap: number;
}

/** The longest line for what an enchant does, which is one or two lines on a phone. */
const LONGEST_WORDS = 60;
const LONGEST_COST = 24;
const LONGEST_TASK = 44;
/** So that no part is ever useless. Until the Fen's recipes are in (task 3.3), seven have only one or two: 1 until then. */
const FEWEST_USES = 3;
/** How many enchants the owner decided on for each relic. */
const POOL_SIZES: Record<EnchantPool, number> = { plain: 29, strong: 8, bargain: 7, second: 8 };
/** The least and most each thing gear gives may be. 1 or 0 changes nothing, so it is never written. */
const LIMITS = {
  strength: [1.1, 20],
  heavier: [0.5, 3],
  giants: [1.1, 4],
  coats: [1.1, 3],
  shiny: [1.1, 3],
  blessed: [1.1, 3],
  xp: [0.5, 2],
  second: [0.01, 0.25],
  nap: [0.5, 3],
  parts: [1.1, 2],
  outOfHours: [1.1, 2],
  shoal: [0.2, 0.6],
  stir: [1.1, 2],
} as const;
const REEL_LIMITS = { fill: [0.5, 2], start: [0.01, 0.3], drain: [0.3, 1], slack: [1, 3] } as const;
/** Owned once, by the index `items_owned_once` in the database: a bench can never make a second one. */
const OWNED_ONCE: readonly string[] = ['rod', 'charm', 'bobber', 'trap', 'net', 'key'];

/** Every number a line of words shows is one of the numbers behind it. */
function numbersIn(words: string): string[] {
  return words.match(/\d+(?:\.\d+)?/g) ?? [];
}
function numbersOf(gives: GearGives): Set<string> {
  const out = new Set<string>();
  const add = (value: number): void => {
    for (const shown of [value, value * 100, (value - 1) * 100, (1 - value) * 100])
      out.add(String(Number(Math.abs(shown).toFixed(1))));
  };
  const walk = (value: unknown): void => {
    if (typeof value === 'number') add(value);
    else if (value && typeof value === 'object') Object.values(value).forEach(walk);
  };
  walk(gives);
  if (gives.streak) add(gives.streak.lure * gives.streak.most);
  return out;
}

function checkGives(entry: Entry, gives: GearGives, { coats, areas }: GearContent): void {
  if (Object.keys(gives).length === 0) entry.fail('gives nothing.');
  for (const [name, [least, most]] of Object.entries(LIMITS)) {
    const value = gives[name as keyof typeof LIMITS];
    if (value !== undefined) entry.range(`gives.${name}`, value, least, most);
  }
  for (const [name, [least, most]] of Object.entries(REEL_LIMITS)) {
    const value = gives.reel?.[name as keyof typeof REEL_LIMITS];
    if (value !== undefined) entry.range(`gives.reel.${name}`, value, least, most);
  }
  if (gives.strike) {
    entry.range('gives.strike.chance', gives.strike.chance, 0.05, 1);
    // A share of the fight would make the longest fights, for the rarest fish, the shortest.
    entry.range('gives.strike.seconds', gives.strike.seconds, 0.2, 1);
  }
  if (gives.hold) {
    entry.range('gives.hold.chance', gives.hold.chance, 0.05, 0.6);
    entry.range('gives.hold.seconds', gives.hold.seconds, 0.5, 3);
  }
  if (gives.coat) {
    entry.oneOf(
      'gives.coat.id',
      gives.coat.id,
      coats.map(({ id }) => id),
    );
    entry.range('gives.coat.chance', gives.coat.chance, 0.01, 0.2);
  }
  if (gives.bait) {
    entry.range('gives.bait.kept', gives.bait.kept, 0, 0.5);
    entry.range('gives.bait.stronger', gives.bait.stronger, 1, 1.5);
  }
  if (gives.when && !gives.when.time && !gives.when.weather && !gives.when.area)
    entry.fail('gives.when never says when.');
  if (gives.when?.area)
    entry.oneOf(
      'gives.when.area',
      gives.when.area,
      areas.map(({ id }) => id),
    );
}

function checkEnchants(content: GearContent, problems: string[]): void {
  const { enchants, rods } = content;
  const twice = repeated(enchants.map(({ id }) => id));
  if (twice) problems.push(`Enchant "${twice}" is there twice.`);
  for (const [pool, size] of Object.entries(POOL_SIZES)) {
    const count = enchants.filter((one) => one.pool === pool).length;
    if (count !== size)
      problems.push(`The ${pool} pool has ${count} enchants but the owner decided on ${size}.`);
  }
  for (const one of enchants) {
    const entry = new Entry(`Enchant "${one.id}"`, problems);
    entry.id('id', one.id);
    entry.text('name', one.name, 24);
    entry.text('words', one.words, LONGEST_WORDS);
    checkGives(entry, one.gives, content);
    if ((one.pool === 'bargain') !== (one.cost !== undefined))
      entry.fail('only the ones from the bargain pool have a cost.');
    if (one.cost) entry.text('cost', one.cost, LONGEST_COST);
    const { when, ...always } = one.gives;
    if (when && Object.keys(always).length === 0)
      entry.fail('does nothing outside its hours, and must.');
    if (one.gives.stir && Object.keys(one.gives).length === 1)
      entry.fail('does nothing without a boss, and must.');
    const real = numbersOf(one.gives);
    // "About" is a figure from the balance tools, which test it.
    for (const shown of numbersIn(`${one.words} ${one.cost ?? ''}`)) {
      const about =
        new RegExp(`(about|Fish) ${shown.replace('.', '\\.')}%`).test(
          `${one.words} ${one.cost ?? ''}`,
        ) && one.gives.heavier;
      if (!real.has(shown) && !about)
        entry.fail(`its words say ${shown}, which none of its numbers is.`);
    }
    for (const rod of rods) {
      const luck = rod.stats.luck + (one.gives.stats?.luck ?? 0);
      if (luck < -100) entry.fail(`leaves ${rod.id} with no luck at all.`);
    }
  }
}

function checkStock(
  { parts, relics, stock, fish, recipes, areas }: GearContent,
  problems: string[],
): void {
  const all = [...parts, ...relics];
  const twice = repeated(all.map(({ id }) => id));
  if (twice) problems.push(`"${twice}" is the id of two things in the pouch.`);
  for (const one of all) {
    const entry = new Entry(`Pouch thing "${one.id}"`, problems);
    entry.id('id', one.id);
    entry.text('name', one.name, 24);
    entry.text('description', one.description, 90);
  }
  for (const part of parts) {
    const entry = new Entry(`Part "${part.id}"`, problems);
    entry.oneOf(
      'area',
      part.area,
      areas.map(({ id }) => id),
    );
    const { from } = part;
    if (from.by === 'boss') {
      entry.whole('from.count', from.count, 1, 5);
      if (part.worth !== 0) entry.fail('stands for a win and is never traded, so its worth is 0.');
    } else {
      entry.whole('from.every', from.every, 2, 200);
      // Without a number, 999 of them would count as nothing in a trade.
      entry.whole('worth', part.worth, 1, 100_000);
    }
    if (from.by === 'species') {
      if (from.fish.length < 2)
        entry.fail('needs at least two fish, so that one empty water does not stop it.');
      for (const id of from.fish) {
        const species = fish.find((one) => one.id === id);
        if (!species) entry.fail(`names the fish "${id}", which does not exist.`);
        else if (species.area !== part.area)
          entry.fail(`names ${id}, which lives in ${species.area}.`);
      }
      if (
        from.fish.every((id) =>
          ['legendary', 'mythic'].includes(fish.find((one) => one.id === id)?.rarity ?? ''),
        )
      ) {
        entry.fail('comes only from Legendary and Mythic fish.');
      }
    }
    const uses = recipes.filter((recipe) => recipe.parts.some(({ id }) => id === part.id)).length;
    if (uses < FEWEST_USES)
      entry.fail(`is used by ${uses} recipes and must be by at least ${FEWEST_USES}.`);
  }
  for (const relic of relics) {
    const entry = new Entry(`Relic "${relic.id}"`, problems);
    entry.whole('drop.every', relic.drop.every, 100, 20_000);
    if (relic.sold && relic.sold.price < 1_000) entry.fail('is sold for less than it is worth.');
  }
  for (const area of new Set(parts.map((part) => part.area))) {
    const common = parts.filter(
      (part) => part.area === area && part.from.by === 'area' && part.from.every <= stock.rare,
    );
    if (common.length < 2)
      problems.push(
        `${area} has ${common.length} common parts and needs two, for the week's prizes.`,
      );
  }
  const { every } = relics.find(({ pool }) => pool === 'plain')?.drop ?? { every: 0 };
  if (!relics.find(({ pool }) => pool === 'plain')?.sold)
    problems.push('The plain relic must be for sale: nobody waits on luck for a first enchant.');
  if (relics.some((relic) => relic.drop.every < every))
    problems.push('The plain relic must be the commonest.');
  if (!relics.some(({ id }) => id === stock.chestRelic.relic))
    problems.push('The relic in the chests does not exist.');
}

function checkRecipes(content: GearContent, problems: string[]): void {
  const { recipes, parts, relics, things, baits, traps, nets, keys, bench, areas, levelCap } =
    content;
  const twice = repeated(recipes.map(({ id }) => id));
  if (twice) problems.push(`Recipe "${twice}" is there twice.`);
  for (const kind of bench.again)
    if (OWNED_ONCE.includes(kind))
      problems.push(`A ${kind} is owned once, so the bench cannot make it again.`);
  const pouch = new Set([...parts, ...relics].map(({ id }) => id));
  const made = new Map<string, string>();
  for (const recipe of recipes) {
    const entry = new Entry(`Recipe "${recipe.id}"`, problems);
    entry.id('id', recipe.id);
    entry.whole('level', recipe.level, bench.level, levelCap);
    entry.oneOf(
      'area',
      recipe.area,
      areas.map(({ id }) => id),
    );
    entry.whole('coins', recipe.coins, 0, 100_000_000);
    if (recipe.parts.length === 0 || recipe.parts.length > 6)
      entry.fail('has no parts, or more than a phone shows.');
    const same = repeated(recipe.parts.map(({ id }) => id));
    if (same) entry.fail(`asks for ${same} twice.`);
    for (const { id, count } of recipe.parts) {
      if (!pouch.has(id)) entry.fail(`asks for "${id}", which does not exist.`);
      entry.whole(`count of ${id}`, count, 1, 99);
    }
    const { kind, id, count = 1 } = recipe.makes;
    entry.whole('makes.count', count, 1, 999);
    const known =
      kind === 'trap'
        ? traps.kinds
        : kind === 'net'
          ? nets.kinds
          : kind === 'key'
            ? keys
            : kind === 'bait'
              ? baits
              : kind === 'relic'
                ? relics
                : things.filter((one) => one.kind === kind);
    const thing = known.find((one) => one.id === id);
    if (!thing) entry.fail(`makes the ${kind} "${id}", which does not exist.`);
    if (kind !== 'bait' && kind !== 'relic') {
      if (count !== 1) entry.fail('makes one thing, so its count is 1.');
      const other = made.get(`${kind} ${id}`);
      if (other) entry.fail(`makes the same as ${other}.`);
      made.set(`${kind} ${id}`, recipe.id);
    }
    if (kind === 'charm' && !recipe.needs)
      entry.fail('makes a charm, which must be earned: give it needs.');
    if (kind === 'relic' && recipe.parts.some((part) => part.id === id))
      entry.fail('asks for the relic it makes.');
    if (kind === 'key' && recipe.level > bench.level)
      entry.fail('opens a place, and places are never closed by a level.');
  }
  for (const { kind, id, earn, path } of things) {
    const byHand = earn?.by === 'made' || path === 'crafted';
    if (byHand && !made.has(`${kind} ${id}`))
      problems.push(`The ${kind} "${id}" is made by hand, but no recipe makes it.`);
    if (!byHand && made.has(`${kind} ${id}`) && path !== 'boss')
      problems.push(`The ${kind} "${id}" has a recipe but is not marked as made.`);
  }
  for (const kind of traps.kinds)
    if (!made.has(`trap ${kind.id}`)) problems.push(`No recipe makes the trap "${kind.id}".`);
  for (const kind of nets.kinds)
    if (!made.has(`net ${kind.id}`)) problems.push(`No recipe makes the net "${kind.id}".`);
  for (const key of keys)
    if (!made.has(`key ${key.id}`)) problems.push(`No recipe makes the key thing "${key.id}".`);
}

function checkTraps({ traps, nets, levelCap }: GearContent, problems: string[]): void {
  const entry = new Entry('Traps', problems);
  if (traps.places.length !== 4)
    entry.fail('must have four places: the table in the database has four.');
  for (const level of traps.places) entry.whole('places', level, 1, levelCap);
  if (traps.reach < traps.ahead + 0.5)
    entry.fail('are let down where whoever stands at the edge cannot reach them.');
  entry.range('xp', traps.xp, 0.1, 0.5);
  let before = 0;
  for (const kind of traps.kinds) {
    const one = new Entry(`Trap "${kind.id}"`, problems);
    one.text('name', kind.name, 24);
    one.text('description', kind.description, 90);
    one.whole('holds', kind.holds, 1, 6);
    // Four of the best at once are what the economy can bear: 36 fish an hour.
    if ((traps.places.length * 60) / kind.minutes > 36)
      one.fail('takes in more than 36 fish an hour with four out.');
    if (kind.heaviest <= before) one.fail('is no better than the one before it.');
    before = kind.heaviest;
  }
  if (nets.takes.some((rarity) => rarity !== 'common' && rarity !== 'uncommon'))
    problems.push('Nets take only Common and Uncommon fish.');
  let held = 0;
  for (const kind of nets.kinds) {
    const one = new Entry(`Net "${kind.id}"`, problems);
    one.text('name', kind.name, 24);
    one.text('description', kind.description, 90);
    one.whole('holds', kind.holds, held + 1, 8);
    held = kind.holds;
  }
}

function checkWeek(
  { week, relics, areas, bench, levelCap }: GearContent,
  problems: string[],
): void {
  const entry = new Entry('The week', problems);
  // Two of its tasks are about the workbench.
  entry.whole('level', week.level, bench.level, levelCap);
  const twice = repeated(week.kinds.map(({ id }) => id));
  if (twice) entry.fail(`has the kind "${twice}" twice.`);
  week.bands.forEach((band, index) => {
    const last = week.bands[index - 1];
    entry.oneOf(
      'bands.area',
      band.area,
      areas.map(({ id }) => id),
    );
    if (last && (band.coins <= last.coins || band.xp <= last.xp))
      entry.fail(`band ${index} is not above the one before it.`);
  });
  for (const group of ['line', 'where', 'else'] as const) {
    // Three are dealt and three can be swapped, for somebody with no boat, trap, net or altar.
    const plain = week.kinds.filter((kind) => kind.group === group && !kind.needs);
    if (plain.length < 3)
      entry.fail(`has ${plain.length} kinds in "${group}" for a player with nothing, and needs 3.`);
  }
  for (const kind of week.kinds) {
    const one = new Entry(`Weekly task "${kind.id}"`, problems);
    one.text('words', kind.words, LONGEST_TASK);
    if (typeof kind.goal !== 'number' && kind.goal.length !== week.bands.length)
      one.fail('needs a goal for every band.');
    for (const goal of typeof kind.goal === 'number' ? [kind.goal] : kind.goal)
      one.whole('goal', goal, 1, 1_000_000);
    if (
      kind.words.includes('{x}') !==
      (kind.count.on === 'landed' && Boolean(kind.count.water || kind.count.fish))
    )
      one.fail('its words and what is dealt do not agree.');
  }
  for (const prize of week.prizes) {
    entry.whole('prizes.tasks', prize.tasks, 1, week.tasks);
    if (prize.relic && !relics.some(({ id }) => id === prize.relic?.id))
      entry.fail('gives a relic that does not exist.');
  }
}
```

## Appendix G. Tables, for `apps/server/src/db/schema.ts`

Every name it needs is imported there already, and so is `created`.

### G.1 Columns in tables there are

```ts
// in `players`
    /** The net on the stern of whatever boat they sail, and the recipe they follow. Empty for none. */
    netId: text('net_id'),
    recipeId: text('recipe_id'),
    /** Tide Tables filled, in all. */
    cards: integer('cards').notNull().default(0),
// among its checks
    check('players_cards', sql`${table.cards} >= 0`),

// in `items`, whose kinds gain 'trap', 'net' and 'key'
    /** How a fish was caught: 'rod', 'trap' or 'net'. */
    by: text('by').notNull().default('rod'),
// beside its index
    check('items_by', sql`${table.by} in ('rod', 'trap', 'net')`),
    // One of each: a second save of the same purchase, prize or make is refused.
    uniqueIndex('items_owned_once')
      .on(table.playerId, table.kind, table.contentId)
      .where(
        sql`${table.kind} in ('rod', 'bobber', 'charm', 'boat', 'bag', 'habitat', 'trap', 'net', 'key', 'look', 'flag')`,
      ),
```

`items_owned_once` is the index of the same name in `docs/research/social-systems.md`, with both lists of kinds in it (`look` and `flag` are from there). Whichever is built first makes it. Then run `pnpm --filter @fishly/server db:generate`, and put the statement of section 10.2 above the line that makes the index in the migration it writes.

### G.2 New tables

```ts
const owner = () =>
  uuid('player_id')
    .notNull()
    .references(() => players.id, { onDelete: 'cascade' });

/** How many of each part and relic a player has: the pouch. */
export const stock = pgTable(
  'stock',
  {
    playerId: owner(),
    /** The id of the part or relic in the game data. */
    contentId: text('content_id').notNull(),
    count: integer('count').notNull(),
    /** How many of them came up beside fish. The rest are lines of `stock_log`. */
    fished: integer('fished').notNull().default(0),
    /** Fish landed since the last one that came up by itself, for the certain one. */
    since: integer('since').notNull().default(0),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.contentId] }),
    check('stock_count_in_range', sql`${table.count} between 0 and 999`),
    check('stock_since_not_negative', sql`${table.since} >= 0 and ${table.fished} >= 0`),
  ],
);

/** Every other change to the pouch, with why. Never edited: count = fished + the sum of the changes. */
export const stockLog = pgTable(
  'stock_log',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    playerId: owner(),
    contentId: text('content_id').notNull(),
    change: integer('change').notNull(),
    /** Such as 'made bollard-rod', 'altar', 'bought', 'week', 'chest', 'boss ithmere' or 'full'. */
    reason: text('reason').notNull(),
    createdAt: created(),
  },
  (table) => [
    index('stock_log_player').on(table.playerId),
    check('stock_log_change_not_zero', sql`${table.change} <> 0`),
  ],
);

/** What the altar has whispered into each rod, and how often. A rod's list is these rows. */
export const rodDrawn = pgTable(
  'rod_drawn',
  {
    playerId: owner(),
    rodId: text('rod_id').notNull(),
    enchantId: text('enchant_id').notNull(),
    times: smallint('times').notNull().default(1),
    createdAt: created(),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.rodId, table.enchantId] }),
    check('rod_drawn_times', sql`${table.times} >= 1`),
  ],
);

/** The enchant each rod wears: one in the first slot, and from the Star Relic one in the second. */
export const rodEnchants = pgTable(
  'rod_enchants',
  {
    playerId: owner(),
    rodId: text('rod_id').notNull(),
    slot: smallint('slot').notNull(),
    enchantId: text('enchant_id').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.rodId, table.slot] }),
    check('rod_enchants_slot', sql`${table.slot} in (1, 2)`),
  ],
);

/** An enchant drawn that its player has not yet kept or left. One at a time, and it waits for them. */
export const altarOffers = pgTable('altar_offers', {
  playerId: owner().primaryKey(),
  rodId: text('rod_id').notNull(),
  enchantId: text('enchant_id').notNull(),
  createdAt: created(),
});

/** The traps a player has in the water. Four places, so there can never be a fifth. */
export const traps = pgTable(
  'traps',
  {
    playerId: owner(),
    place: smallint('place').notNull(),
    kindId: text('kind_id').notNull(),
    area: text('area').notNull(),
    habitat: text('habitat').notNull(),
    x: doublePrecision('x').notNull(),
    z: doublePrecision('z').notNull(),
    /** What its fish are decided from. Never sent to a browser. */
    seed: bigint('seed', { mode: 'number' }).notNull(),
    /** From when the next fish counts. */
    since: timestamp('since', { withTimezone: true }).notNull(),
    /** When each fish got in that stayed inside when some were last taken out. */
    left: timestamp('left_at', { withTimezone: true })
      .array()
      .notNull()
      .default(sql`'{}'::timestamptz[]`),
    /** How many have been taken out, which numbers the next. */
    taken: integer('taken').notNull().default(0),
    baitId: text('bait_id'),
    baitLeft: smallint('bait_left').notNull().default(0),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.place] }),
    check('traps_place', sql`${table.place} between 1 and 4`),
    check('traps_taken', sql`${table.taken} >= 0`),
    check('traps_left', sql`cardinality(${table.left}) <= 5`),
    check('traps_bait', sql`${table.baitLeft} between 0 and 20`),
  ],
);

/** A player's Tide Table for one week. */
export const weeks = pgTable(
  'weeks',
  {
    playerId: owner(),
    /** Weeks since Monday 5 January 1970. */
    week: integer('week').notNull(),
    swaps: smallint('swaps').notNull().default(0),
    /** How many of the prizes for tasks done have been given: at 3, 6 and 9. */
    prizes: smallint('prizes').notNull().default(0),
    /** The parts chosen for a full card. Empty until then. */
    chosen: text('chosen'),
    createdAt: created(),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.week] }),
    check('weeks_swaps', sql`${table.swaps} between 0 and 3`),
    check('weeks_prizes', sql`${table.prizes} between 0 and 3`),
  ],
);

export const weekTasks = pgTable(
  'week_tasks',
  {
    playerId: owner(),
    week: integer('week').notNull(),
    slot: smallint('slot').notNull(),
    kindId: text('kind_id').notNull(),
    /** The water, as area/habitat, or the fish it is about. */
    about: text('about'),
    goal: integer('goal').notNull(),
    count: integer('count').notNull().default(0),
    /** For tasks about different ones: those already counted. */
    seen: text('seen').array().notNull().default(sql`'{}'::text[]`),
    /** Fixed when it was dealt. */
    coins: integer('coins').notNull(),
    xp: integer('xp').notNull(),
    doneAt: timestamp('done_at', { withTimezone: true }),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.week, table.slot] }),
    check('week_tasks_slot', sql`${table.slot} between 0 and 8`),
    check('week_tasks_count', sql`${table.count} between 0 and ${table.goal}`),
    check('week_tasks_done', sql`(${table.doneAt} is not null) = (${table.count} = ${table.goal})`),
    check('week_tasks_pay', sql`${table.coins} >= 0 and ${table.xp} >= 0 and ${table.goal} > 0`),
  ],
);
```

## Appendix H. Messages, for `packages/shared/src`

One file for each system, as `hall.ts` and `quests.ts` hold theirs. `ROOM` in `messages.ts` gains the five names.

### The messages

```ts
import type { AreaId } from '@fishly/content';
import type { CaughtFish } from './messages.ts';

// ---- in messages.ts: `ROOM` gains `altar`, `bench`, `trap`, `net` and `week`, and a landed
// fish says what came with it.
export interface AlsoLanded {
  /** Parts and relics that came up beside it, by id. */
  found?: string[];
  /** The second fish an enchant brought, already in the bag. */
  second?: CaughtFish;
}

// ---- in bag.ts: `BagView` gains these, so the pouch is sent whenever the bag is.
export interface PouchView {
  /** Parts and relics, by id. */
  pouch: Record<string, number>;
  /** Fish landed since the last of each that can come up beside a fish. */
  since: Record<string, number>;
  /** Trap kinds, nets and key things owned, and the net on the stern. */
  traps: string[];
  nets: string[];
  net: string | null;
  keys: string[];
  /** What each rod wears, by rod id. */
  enchants: Record<string, { first?: string; second?: string }>;
  /** The recipe followed under the player panel. */
  recipe: string | null;
}

// ---- altar.ts
export type AltarRequest =
  /** At the way down, and at the foot of the steps. */
  | { type: 'enter' }
  | { type: 'leave' }
  /** At the stone: every rod's list. By day too. */
  | { type: 'look' }
  /** Give a relic. Both the relic and the fee are spent, whatever is answered. */
  | { type: 'draw'; rodId: string; relicId: string }
  /** Take what was drawn, or keep what the rod had. */
  | { type: 'answer'; take: boolean }
  /** Go back to one the rod has drawn before. */
  | { type: 'switch'; rodId: string; enchantId: string }
  /** Take off what the rod wears in a slot, for nothing. It stays on the list. */
  | { type: 'bare'; rodId: string; slot: 1 | 2 }
  /** Carry a rod's enchant over to another rod: it leaves the first one's list and joins the other's. */
  | { type: 'move'; from: string; to: string; slot: 1 | 2 }
  /** From the keeper. */
  | { type: 'buy'; relicId: string; count: number };

export type AltarProblem =
  | 'away'
  | 'aboard'
  | 'fishing'
  | 'level'
  | 'asleep'
  | 'relic'
  | 'coins'
  | 'rod'
  /** Something drawn is still waiting for an answer, or none is. */
  | 'offer'
  /** The rod wears that already. */
  | 'same'
  /** The pouch holds no more of those. */
  | 'full'
  | 'unknown';

export interface RodList {
  rodId: string;
  first?: string;
  second?: string;
  /** How often each enchant has been drawn. */
  drawn: Record<string, number>;
}

/** Drawn and not yet answered. `instead` is what the rod wears in that slot, or null for a bare one. */
export interface AltarOffer {
  rodId: string;
  enchantId: string;
  instead: string | null;
}

export type AltarMessage =
  /** `fee` is one fee, the same for every rod. */
  | { type: 'altar'; rods: RodList[]; fee: number; offer: AltarOffer | null; welcome?: true }
  | { type: 'left' }
  | { type: 'drew'; offer: AltarOffer }
  /** What a rod wears now, or null for nothing: after a draw that asked nothing, an answer, a switch, a move or `bare`. */
  | { type: 'worn'; rodId: string; slot: 1 | 2; enchantId: string | null }
  | { type: 'bought'; relicId: string; count: number }
  | { type: 'refused'; problem: AltarProblem };

// ---- bench.ts
export type BenchRequest =
  | { type: 'make'; recipeId: string; times: number }
  /** Show its parts under the player panel, or with null none. */
  | { type: 'follow'; recipeId: string | null };
export type BenchProblem =
  'away' | 'level' | 'needs' | 'parts' | 'coins' | 'owned' | 'full' | 'unknown';
export type BenchMessage =
  { type: 'made'; recipeId: string; times: number } | { type: 'refused'; problem: BenchProblem };

// ---- traps.ts
export type TrapRequest =
  /** Let one down before the player, into the first free place. */
  | { type: 'set'; kindId: string; baitId?: string }
  /** Take out of every trap in reach what fits the bag. */
  | { type: 'empty' }
  | { type: 'bait'; place: number; baitId: string }
  /** Take it out of the water. It must be empty, unless it is `lost`. */
  | { type: 'lift'; place: number };
export type TrapProblem =
  | 'away'
  | 'moving'
  | 'fishing'
  | 'water'
  | 'apart'
  | 'level'
  | 'places'
  | 'bag'
  | 'empty'
  | 'fish'
  | 'bait'
  | 'unknown';
export interface TrapView {
  place: number;
  kindId: string;
  area: AreaId;
  x: number;
  z: number;
  /** Fish in it, and milliseconds until the next, or null when full. What they are is not said. */
  fish: number;
  nextIn: number | null;
  baitId: string | null;
  baitLeft: number;
  /** The map has changed and nobody can reach it there: it may be brought back from anywhere, fish and all. */
  lost?: true;
}
export type TrapMessage =
  | { type: 'traps'; traps: TrapView[] }
  /** Out of the traps and into the bag, with half the XP. `left`: still inside, because the bag is full. */
  | { type: 'emptied'; traps: { place: number; fish: CaughtFish[]; left: number }[] }
  | { type: 'refused'; problem: TrapProblem };

// ---- nets.ts
export type NetRequest =
  | { type: 'wear'; netId: string | null }
  /** At the helm, under way in a shoal. */
  | { type: 'drop' }
  /** Bring it in before it is full. */
  | { type: 'pull' };
export type NetProblem = 'helm' | 'still' | 'shoal' | 'done' | 'bag' | 'net' | 'unknown';
export type NetMessage =
  | { type: 'down'; holds: number }
  | { type: 'holding'; fish: number }
  | { type: 'haul'; fish: CaughtFish[] }
  | { type: 'refused'; problem: NetProblem };

// ---- week.ts
export type WeekRequest =
  /** The table as it stands, dealt if this week's is not yet. */
  | { type: 'look' }
  /** Another task in place of one not yet done. */
  | { type: 'swap'; slot: number }
  /** For a full card: which part to take. */
  | { type: 'choose'; partId: string };
export type WeekProblem = 'level' | 'done' | 'swaps' | 'none' | 'unknown';
export interface WeekView {
  week: number;
  secondsLeft: number;
  swapsLeft: number;
  tasks: {
    kindId: string;
    about: string | null;
    goal: number;
    count: number;
    coins: number;
    xp: number;
  }[];
  /** Full cards in all, and whether this week's part is still to be chosen. */
  cards: number;
  choosing: boolean;
}
export type WeekMessage =
  | { type: 'week'; view: WeekView }
  /** One done, and the prize if it was the third, sixth or ninth. */
  | {
      type: 'done';
      slot: number;
      coins: number;
      xp: number;
      prize?: { bait?: { id: string; count: number }; stock?: Record<string, number>; card?: true };
    }
  | { type: 'refused'; problem: WeekProblem };
```

### The readers

What a browser sends is read by these and by nothing else.

```ts
import type {
  AltarRequest,
  BenchRequest,
  NetRequest,
  TrapRequest,
  WeekRequest,
} from './messages.ts';

const CONTENT_ID = /^[a-z0-9-]{1,40}$/;
/** The most relics, or of one thing at the bench, in one request. */
export const MOST_AT_ONCE = 20;

const isId = (id: unknown): id is string => typeof id === 'string' && CONTENT_ID.test(id);
const isWhole = (value: unknown, least: number, most: number): value is number =>
  Number.isInteger(value) && (value as number) >= least && (value as number) <= most;
/** What a browser sent, with its fields still unknown, or nothing if it is no message at all. */
const fieldsOf = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : undefined;

/** A request from a browser, or nothing if it is not one. */
export function readAltarRequest(value: unknown): AltarRequest | undefined {
  const { type, rodId, relicId, enchantId, take, from, to, slot, count } = fieldsOf(value) ?? {};
  switch (type) {
    case 'enter':
    case 'leave':
    case 'look':
      return { type };
    case 'draw':
      return isId(rodId) && isId(relicId) ? { type, rodId, relicId } : undefined;
    case 'answer':
      return typeof take === 'boolean' ? { type, take } : undefined;
    case 'switch':
      return isId(rodId) && isId(enchantId) ? { type, rodId, enchantId } : undefined;
    case 'bare':
      return isId(rodId) && (slot === 1 || slot === 2) ? { type, rodId, slot } : undefined;
    case 'move':
      if (!isId(from) || !isId(to) || from === to || (slot !== 1 && slot !== 2)) return undefined;
      return { type, from, to, slot };
    case 'buy':
      return isId(relicId) && isWhole(count, 1, MOST_AT_ONCE)
        ? { type, relicId, count }
        : undefined;
    default:
      return undefined;
  }
}

export function readBenchRequest(value: unknown): BenchRequest | undefined {
  const { type, recipeId, times } = fieldsOf(value) ?? {};
  switch (type) {
    case 'make':
      return isId(recipeId) && isWhole(times, 1, MOST_AT_ONCE)
        ? { type, recipeId, times }
        : undefined;
    case 'follow':
      return isId(recipeId) || recipeId === null ? { type, recipeId } : undefined;
    default:
      return undefined;
  }
}

export function readTrapRequest(value: unknown): TrapRequest | undefined {
  const { type, kindId, baitId, place } = fieldsOf(value) ?? {};
  switch (type) {
    case 'set':
      if (!isId(kindId) || !(baitId === undefined || isId(baitId))) return undefined;
      return baitId === undefined ? { type, kindId } : { type, kindId, baitId };
    case 'empty':
      return { type };
    case 'lift':
      return isWhole(place, 1, 4) ? { type, place } : undefined;
    case 'bait':
      return isWhole(place, 1, 4) && isId(baitId) ? { type, place, baitId } : undefined;
    default:
      return undefined;
  }
}

export function readNetRequest(value: unknown): NetRequest | undefined {
  const { type, netId } = fieldsOf(value) ?? {};
  switch (type) {
    case 'wear':
      return isId(netId) || netId === null ? { type, netId } : undefined;
    case 'drop':
    case 'pull':
      return { type };
    default:
      return undefined;
  }
}

export function readWeekRequest(value: unknown): WeekRequest | undefined {
  const { type, slot, partId } = fieldsOf(value) ?? {};
  switch (type) {
    case 'look':
      return { type };
    case 'swap':
      return isWhole(slot, 0, 8) ? { type, slot } : undefined;
    case 'choose':
      return isId(partId) ? { type, partId } : undefined;
    default:
      return undefined;
  }
}
```
