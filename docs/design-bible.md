# Fishly design bible

Version 0.15, 2026-12-20. The visual demo is built apart from measurements on a real phone and laptop. The game data has its first fish and rods. Players share an island room on a development game server: they see each other walk and fish, and fishing is decided by the room. Players sign in with an emailed code, Google or Discord, pass an age check, choose a name, make their character, and have their look, catches, XP and rod saved in a database. Clothes change at a wardrobe. Fish go into a bag of 30, are sold at the fish stall for coins, and rods are bought at the tackle shop. Players chat, with a filter, mute, block and report. Lanternquay is being built out round the old quay to an island about 80 m across; walls, deep water and dock edges now stop players. This document records what has been decided, what is proposed, and what is still open.

How to read it:

- **Decided** means the owner chose it in a scope session. Section 2 lists every decision. Change one only by asking the owner.
- **Proposed** means a starting point that follows from the decisions and the research. It can change after playtests.
- **Open** means nobody has decided. Section 16 lists these.
- Area names are final. Names of fish, rods, gods and characters are placeholders.
- Every number is a first-pass target. The pacing numbers come from `tools/balance/pacing.mjs`; rerun it after changing any of them.

Research behind this document is in `docs/research/`. Fisch is the main inspiration. Fishly copies structures that work, and uses its own names, fish, art and text. The step-by-step plan for building all of this is in `docs/build-plan.md`.

## 1. The game in one paragraph

Fishly is a free online fishing game that runs in the browser on desktop and phones. Up to 20 players share a server on a mythic sea. They cast, fight fish on a horizontal reel bar, sell or keep the catch, and spend hundreds of hours climbing through eight areas, a long rod ladder and a collection book. Each player owns a living aquarium where their catches swim, earn coins while they are away, and can be visited by others. The world is real 3D drawn as crisp pixel art.

## 2. Decisions

### Look and devices

| Topic            | Decision                                                                                                              |
| ---------------- | --------------------------------------------------------------------------------------------------------------------- |
| Look             | Real 3D rendered at low resolution and scaled up with crisp pixels and outlines                                       |
| Camera           | Angled view from above that follows the player and rotates in fixed steps                                             |
| Devices          | Desktop and phones at launch. Phones are held in portrait                                                             |
| Visual quality   | Quality levels with the same art: full effects on desktop, simpler on phones                                          |
| Animation style  | Smooth: joints move every frame. Chosen by eye in the visual demo over stepped poses                                  |
| Characters       | Customisable humans built from parts: build, skin, face, hair, hat, top, bottom, shoes, back item, coloured by swatch |
| Interface        | Fully pixel art, including text                                                                                       |
| Art source       | Everything is built in code. Fish from adjustable shapes and palettes; scenery as models built by scripts in Blender  |
| Sound            | Effects made in code (changed by the owner in task 1.15); licensed music packs, and a few commissioned tracks         |
| Extras at launch | Accessibility options and a photo mode. No controller support and English only at launch                              |

### Fishing and progression

| Topic           | Decision                                                                                                                                                                                                                                                    |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reeling         | Fisch-style horizontal bar, with a different behaviour for each species                                                                                                                                                                                     |
| Casting         | Hold to charge, let go to throw. A longer hold throws farther, and where the bobber lands decides which water is fished                                                                                                                                     |
| Waiting         | Nibbles: the bobber may twitch once or twice before the real bite. Pressing on a nibble pulls the line in empty. Nibbles do not change how long the wait is                                                                                                 |
| The bite        | Press to hook: the bobber goes under and the player has about a second and a half to press, or the fish leaves with the bait                                                                                                                                |
| The tell        | Size and style: a bigger splash for a heavier fish, and the bobber moves the way the fish fights. **And rarity, at the bite** (changed 2026-12-23): a mark in its colour and a sound of its own from Rare up. The species stays a surprise until the reveal |
| Failure         | Any fish can be lost if reel progress runs out. Common and Uncommon fish are the easiest to land                                                                                                                                                            |
| Clean catch     | Forgives a moment outside the bar: about a third of a second on the quickest fish, more in a long fight                                                                                                                                                     |
| Fight shape     | A fish moves the same from the first second of a fight to the last. Its stamina sets how long the fight is                                                                                                                                                  |
| Visible fish    | Outlines swim about in every water, alone and in schools, and a cast beside one makes its kind likelier. Several fish share each outline                                                                                                                    |
| Information     | The book reveals a fish's conditions and odds as the player masters it                                                                                                                                                                                      |
| Hidden facts    | Where, when and how often a fish bites, and how it fights, stay on the server and out of the files a browser downloads                                                                                                                                      |
| Fish style      | Stranger with rarity: Common fish are plausible fish with invented names, and the rarer a fish, the more it shows the touch of the gods                                                                                                                     |
| Grind           | 500 to 1,000 hours for a dedicated player                                                                                                                                                                                                                   |
| Long-term goals | Levels, rods, collection book, species mastery, variant collecting, crafting and enchanting                                                                                                                                                                 |
| Loadout         | Rod, bait, bobber and charms                                                                                                                                                                                                                                |
| Rods            | As many as the places need, each good at something of its own (decided 2026-12-23; it was about 25)                                                                                                                                                         |
| First rods      | Milestone 1 has a three-step ladder, each rod simply better: free, 500 and 2,500 coins                                                                                                                                                                      |
| Too heavy       | A rod never hooks a species whose lightest fish is heavier than its Strength, as in Fisch. That chance goes to the other fish in the water                                                                                                                  |
| Fish values     | Set by rarity, not by place: a Common fish sells for about the same wherever it is caught, as in Fisch, at Fishly's own scale                                                                                                                               |
| Variants        | Arrive in milestone 2, and many of them, in the manner of Fisch's mutations, with Fishly's own names and looks                                                                                                                                              |
| Enchants        | One slot per rod; a second slot unlocked late                                                                                                                                                                                                               |
| Appraisal       | None. A catch cannot be rerolled                                                                                                                                                                                                                            |
| Fish bag        | Limited and upgradeable                                                                                                                                                                                                                                     |
| Other methods   | Crab traps, boat nets and the diving bird. Spears and harpoons after the open beta (changed 2026-12-23)                                                                                                                                                     |
| Idle play       | Animals and certain rods bring a little by themselves (changed 2026-12-23), only while their player is about and doing something. No other automatic fishing. Offline income through the aquarium and traps                                                 |
| Selling         | Fixed prices at any merchant                                                                                                                                                                                                                                |
| Quests          | Short and long, in the manner of Fisch: errands, chains, a main quest for an area, a long riddle chain across the islands, repeatable requests, and a weekly pool of tasks with no streaks                                                                  |
| Puzzles         | Mechanisms, riddles of sky and weather, and hidden places. What a player solves stays open for them                                                                                                                                                         |
| Hazards         | Mild. Being knocked out sends the player to the nearest shrine with nothing lost                                                                                                                                                                            |

### World

| Topic                | Decision                                                                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Setting              | Mythic high fantasy                                                                                                                                                             |
| Launch size          | 8 big areas, about twenty smaller places between them, and as many fish as Fisch has (decided 2026-12-23; it was about 150)                                                     |
| Areas                | Lanternquay, Coral Steps, Mistmere Fen, Emberjaw Caldera, Frostspire Reach, Stormcrown Isles, The Sunken Choir, The Godsdeep: big areas, loosely in that order since 2026-12-23 |
| Area unlocks         | A different kind of gate for each area                                                                                                                                          |
| Bosses               | Three landmark bosses at launch                                                                                                                                                 |
| Boss rewards         | Everyone's fishing summons the boss, and everyone who helped is rewarded                                                                                                        |
| Boats                | Sailed across one open sea. Owned for good, summoned at docks, no upkeep or damage                                                                                              |
| The open sea         | About 400 m between big islands, with small islets, fish of its own, shoals to chase and things afloat between them                                                             |
| Crossing the sea     | By sailing only. No fast travel and no ferry, also as the sea grows, to 1,300 m since task 5.2 (decided 2026-12-23)                                                             |
| Finding the way      | Arrows to the places near while aboard, a map of every island, and a sea chart that fills in                                                                                    |
| World-changing items | Players can change weather and call events for the whole server, with shared limits                                                                                             |
| Timed events         | Yearly festivals. What belongs to one is gone when it ends, fish and rods too; some of it may come back in a later year, and nobody is promised that (changed 2026-12-23)       |
| Signature feature    | The living aquarium: home, income and collection. No breeding. Income is collected in person                                                                                    |

### Online and social

| Topic            | Decision                                                                                                                                                                                                         |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Servers          | Public shared servers of about 20 players. Progress is saved to the account                                                                                                                                      |
| Idle players     | Not removed                                                                                                                                                                                                      |
| Accounts         | Sign in before playing. No guest play                                                                                                                                                                            |
| Age              | 13 and over only                                                                                                                                                                                                 |
| Chat             | Typed text chat for every player                                                                                                                                                                                 |
| Trading          | At launch, behind a level requirement: things for things, without a tax. **And stalls of one's own with prices in coins,** open while one is away, 10% of each sale gone from the game (changed 2026-12-23)      |
| Groups at launch | Friends with join-a-friend, leaderboards, and guilds. No private servers                                                                                                                                         |
| Guilds           | In the manner of Fisch's crews: rating, a monthly season with a ranking, a bounty fish at set hours, growth to 50 members, and guild gear; with shared weekly goals, guild chat and a shared guild aquarium hall |
| Leaderboards     | Heaviest catch per species, collection completion, guild rankings                                                                                                                                                |
| Social actions   | Emotes and sitting, showing off a catch, titles and name badges. No gifting                                                                                                                                      |
| Seeing others    | Walking, the cast, line and bobber, the bite splash and the fight. A landed fish is held up over its catcher's head for a few seconds, after the catcher's own reveal                                            |
| Bumping          | Players walk through each other                                                                                                                                                                                  |
| Display names    | Chosen at sign-up. 3 to 16 letters, numbers or underscores, unique ignoring capitals, through the word filter. One free change, then one every 30 days                                                           |
| Enforcement      | Warnings first, then escalating mutes, suspensions and bans, with appeals                                                                                                                                        |

### Business and process

| Topic                | Decision                                                                                                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Team and goal        | One developer working full time with Claude, aiming at a public launch                                                                                                                                        |
| Working style        | Claude writes and verifies the code; the owner directs and tests each build                                                                                                                                   |
| Money                | Looks, each also for coins; luck for a whole sea; double XP by the hour; one starter pack a player (changed 2026-12-23). Never coins, travel, storage or random boxes. Real prices, plainly shown. Section 12 |
| Publishing           | The game's own website only                                                                                                                                                                                   |
| Testing              | A closed test, then an open beta whose progress carries into launch                                                                                                                                           |
| Updates after launch | A new area every 2 to 3 months                                                                                                                                                                                |
| Analytics            | Anonymous gameplay events only. No personal tracking                                                                                                                                                          |
| Code                 | Public GitHub repository with automatic checks                                                                                                                                                                |
| Server region        | North America first                                                                                                                                                                                           |
| Server budget        | 25 to 100 US dollars a month before the game earns anything                                                                                                                                                   |
| First builds         | A visual demo, then one polished island online                                                                                                                                                                |

### Fewer and bigger islands, and three characters (decided 2026-12-28)

- **Quality before number.** The 46 small places of the sea become 13 islands, each as big as the other big ones (a radius of about 110 m or more). With the 13 big ones of today that makes 26 places instead of 59. Every small place keeps its idea, its fish, its people and its quests, as a district of the new island. What players have done, caught and found stays theirs.
- **The owner is asked about each island before it is built:** how it looks, what is new on it, what its tale is.

| Island (names to be chosen) | Made of                                                            |
| --------------------------- | ------------------------------------------------------------------ |
| Shipwreck coast             | Brokenback Reef, The Snuffed Light, Drizzle End, Gullwing Bar      |
| Simmerdown, the kettle hill | Kettle Rock, Fort Pretend, Tidelight Knoll, The Long Way Down      |
| The fair                    | The Open Palm, Pedlar's Stack, Everybody's Evening                 |
| The great wood              | Windfall Orchard, Mothwick Wood, The Overnight Wood, Toadstools    |
| The drowned town            | Long Legs, Ebb Street, The Lowering                                |
| The builders' island        | The Half-Made Island, The Ninepenny Line, The Half-Pint            |
| The windy heights           | The Whistling Arches, Kitehook Bluff, The Upbeat                   |
| The stones that listen      | Seven Alone, The Unmoved, Dullstone, Turnturtle                    |
| The island of hours         | Stopclock, The Upturned Glass, The Weighhouse, Quarterholm         |
| Fire and lightning          | Slagwater Cut, Cinderbloom Beds, Glasswrack, Copperwood            |
| The scholars' island        | The Lending Rocks, Brushwork Cove, Skyglass Flats, Lodestone Rock  |
| The high cliffs             | Candlemouth, The Overlock                                          |
| The late island             | Hush, The Moon Basin, The Toll Rock, and something new for The Toe |

**The theme of each island (decided 2026-12-29).** The theme comes first, and everything on the island is built in it: houses, plants, ground, light, people, clothes for sale. The small places are fitted into the theme, and not the other way round.

| Island                 | Theme                                                                                                                                                           | Landmark                                                                |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Shipwreck coast        | Haunted pirate cove: mist, broken galleons, green lanterns, buried chests, a tavern in a hull. The dead and their ships, where Lashings is a town of the living | A galleon as big as a hill, broken in two, to walk through              |
| The kettle hill        | Hot-spring mountain village: steaming pools, bath houses, paper lanterns, maples, stone stairs to the shrine                                                    | The kettle on the summit; its warm river is the raft ride               |
| The fair               | **A thieves' city of dark alleys,** no fair: crooked houses, lanes, ways over the roofs, coloured smoke, hooded traders                                         | Follows from the theme                                                  |
| The great wood         | A magical twilight forest, all of it                                                                                                                            | The Perch, a giant tree with a bit of the sun asleep in it              |
| The drowned town       | "A beautiful water city with water canals" (the owner, 2026-12-29): canals for streets, in the manner of Venice, always half under water, gracefully            | Follows from the theme                                                  |
| The builders' island   | A harbour of machines, steampunk: brass, steam, cogs, cranes, rails                                                                                             | Follows from the theme                                                  |
| The windy heights      | Lonely and majestic (the owner, 2026-12-30): grey peaks with snow on them, mist, eagles, still stone shrines, high above a sea of clouds                        | A giant arch of stone between two peaks, that every ship can sail under |
| The stones that listen | A ruined palace with hedges, long water and statues that walk: overgrown and peaceful, grand and sad (the owner, 2026-12-30)                                    | A great broken dome, seen from far out at sea                           |
| The island of hours    | Four seasons at once, a quarter each, with clocks and sundials between them                                                                                     | Follows from the theme                                                  |
| Fire and lightning     | Volcanic storm land: black sand, lava, burning flowers, trees of glass and copper under a purple storm                                                          | The volcano                                                             |
| The scholars' island   | A castle school of magic with academics, cosy and mysterious, with a lost overgrown wing and an observatory (the owner, 2026-12-31)                             | A castle grown from a huge cliff, with many towers and lit windows      |
| The high cliffs        | Crystal and candle caves, mostly inside the rock                                                                                                                | A cave below that one sails into, and the lake above, open to the sky   |
| The late island        | Dreamlike and strange                                                                                                                                           | A fallen asteroid, in the place of The Toe                              |

- **Every island has** a huge landmark that comes out of its theme, a new secret, three to five new fish with a very rare one among them, three rods (changed by the owner, 2026-12-29: see "Rods with a moment" in section 7), clothes and things for the house in its style, and one tale that ties its old small places together. **Caves and insides only where they fit.**
- **The thieves' city** is for levels 60 to 100; the tavern, where the music of Everybody's Evening is played, and the pedlar are open to everybody. A hooded contact in the tavern gives three shady jobs. Whoever has done them gets the thieves' mark, which opens the black market for good. Its wares change each night, with a list of what comes again and when, so that nothing is missed for good. One gets about over the roofs. Darker and tense in its mood, but nothing is ever stolen from a player, and there are no random boxes and no gambling. Undersold, at Lanternquay, is its secret branch.
- **The windy heights, decided by the owner, 2026-12-30:** lonely and majestic, grand and still, and no bright land of kites. The landmark is a giant natural arch between two peaks, with waterfalls dropping from it. To use: columns of wind that lift one to the next ledge, ropes to slide down, and fishing in the sea of clouds from the edge of a cliff, which grows out of the kites and the nine cloud fish that Kitehook Bluff has already. No gliding with a kite and no kites to buy. The old places keep their ideas: the gates to sail through, the kites of Kitehook Bluff, few and quiet, and the storm of The Upbeat, far up.
- **The ruined palace, decided by the owner, 2026-12-30:** two moods in one. Overgrown and peaceful: broken white halls, roses and roots, warm light through open roofs. Grand and sad: the gold and the banners of a last ball, long over. The landmark is a vast dome with half its shell gone. To use: statues that change places when nobody looks, and lead to hidden things; a hedge maze that is laid out anew each game day, with a prize pool in its middle; and long still pools whose fish are seen as shadows before the cast. **The stone hand does not come here:** the owner finds it is not needed, so the Open Palm stays where it lies, near home, with its quest and its fish. No dance in the ballroom. Its four rods are those of the table in "Rods with a moment", kept by the owner on the same day. A tree growing through the dome is proposed.
- **Order:** nearest to home first.
- **Room to walk (decided by the owner, 2026-12-30).** On every island, old and new, a main way is 3 m wide and free and a side lane 2 m, measured between whatever stops a player. Nothing stands in the line of a way. A stair, a bridge and a door have 2.5 m of free level ground before them, at both ends. No paving leads into a wall, a way that looks open is open, and no corner of a house hangs over the water. `pnpm island <id>` measures it, and a test fails for a main way under 2 m.
- **The last five islands, decided by the owner in advance, 2026-12-31,** so that nothing has to be asked before they are built:
  - **The island of hours:** dreamy, quiet and magical. Landmark: an enormous clock tower where the four seasons meet, whose hands show the game's real time. To use: a great lever that makes the four quarters change places for a few minutes, for everybody, with other fish; the inside of the tower with turning cogs and moving platforms, up to the hands; fishing through a hole cut in the ice of the winter quarter; and the hour that is not there, a thirteenth stroke once a game day that opens a hidden place for a minute.
  - **Fire and lightning:** wild and beautiful, awe and not danger. Landmark: a huge volcano that lightning strikes again and again, with glowing flowers round it. To use: a copper rod raised in the storm, so that the next strike charges the water and better fish bite for a while (inside the cap on luck); a lake of lava with fish of its own, for heat-proof rods or a rented one; glass trees that ring, and a tune that opens a hidden place; a raft of stone down the river of lava to the sea.
  - **The scholars' island** (changed by the owner, 2026-12-31): a castle school of magic, grown from a huge cliff, dark stone and warm light, with one big connected castle inside. This takes the place of the library as big as a cliff. All of it is under "Duskquill, the castle school".
  - **The high cliffs:** luminescent caverns, with bright crystals that glow in vibrant colours (the owner's own words). Landmark (proposed): one crystal as tall as a tower in the sea cave that one sails into, and its light on everything. To use: crystals that glow and sound when touched, whose chains of light open doors; a cart on rails through the caves, with switches; water that lights up at every step and cast, with the fish as moving lights (never which fish); a crystal of one's own that grows over several days and becomes a glowing thing for the house. The candles of Candlemouth keep a quarter.
  - **The late island:** a beautiful dream, soft and weightless: drifting rocks, stars even by day, huge moons, water that hangs in the air. Landmark: the fallen asteroid. To use: long floating jumps between the rocks; fishing over the edge into the starry sky; the hollow inside of the asteroid, where something still glows, with the island's best fishing; doors that stand alone and lead to another spot each night.
  - **Their rods** are the twenty of the table in "Rods with a moment", all kept. The owner judges them in play.
- **Hidden behind a house (decided by the owner, 2026-12-31):** the house turns see-through, and the round hole goes. Only the one or two houses that really hide the player fade, and the character is always drawn clearly.
- **The rod shop gets an inside:** a showroom, with rods on the walls and on racks that one walks up to. **The workbench gets a yard of its own:** a large roof on posts with open sides, a forge, an anvil, timber and tools. **Both built** in task 5.131: see "What one goes into" under Lanternquay's districts.

- **The Toe goes** and an asteroid takes its place (decided 2026-12-29). The owner does not like it.
- **Lanternquay is laid out anew as a whole.** Much was added to it over time that its first plan did not know of. Everything on it stays; where it stands may change.

#### Crookgable, the thieves' city (theme decided 2026-12-29; the name and everything below it proposed)

Levels 60 to 100. Its middle is at (-92, 398), south of home between Hollowkeel and Coral Steps, and it is 100 m in radius: with the 60 m of sea that every two places keep between them there is no room for more. It climbs from its harbour in the south to its highest house in the north, and each row of houses is the wall of the next street up: **its flat roofs are the edge of that street,** and the ways over the roofs are real ways. The camera looks from the south-east at first and can be turned, so houses have windows on their sides too. **No street is straight** (proposed): the lanes bend, narrow and end blind, 114 houses stand crooked between them, some lean over the way or are joined above it, and flights of steps lead up between them. A house in front of the player opens in a circle, wider here than elsewhere, so that nobody is lost in a lane.

```text
                 N (up)
   -105              0              105
      .  .-----------------.   .--------.
    .   /   THE TALL STORY  \  | PEDLAR'S|===  own jetty, nearest to home
   /   |  11 m: nine houses, |-|  STACK  |
  |    |  one on another     | '-\------'
  | T  '--[]-----------[]---'     \
  | H   THE SLATES  7.6 m, roofs   \   east road
  | E    o cistern   planks         |
  |     '---[]-------------[]--'    |
  | V   UPPER LANES  4.2 m  ||roof  |
  | A   '-[]--#BLIND GATE--[]--'    |
  | T    ELBOW LANES  0.95 m       /
  | S \                          .'
   \   '.  LOOKAWAY QUAY  .-----'
     '.   \__  ====  ____/   (o) EVERYBODY'S EVENING
        '-..__ dock __/     tavern and its round terrace
   [] a flight of stairs    # the market's door    === a jetty
```

| District            | What is there                                                                                                                                |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Lookaway Quay       | The harbour. The Watch counts what comes in by the front, and nothing else                                                                   |
| Everybody's Evening | The tavern. Its round terrace over the water is the old pier, with its eight stones, its stage and its cook. Open to every level             |
| Elbow Lanes         | The lowest streets, one arm wide for the eye and three metres for the feet. The market's door is at a blind end                              |
| The Upper Lanes     | The street on the first roofs, with a long roof that runs out over the lower town                                                            |
| The Slates          | The roofs themselves: planks from house to house, a cistern that one fishes in, a trader who is only up there                                |
| The Vats            | The dyers' yard in the west, where the smoke gets its colours                                                                                |
| The Tall Story      | The landmark: nine crooked houses one on top of another. In the highest window a red lamp burns. Nobody lights it, and it is never explained |
| Pedlar's Stack      | Tamsin Rook, her hut and her prices, as ever, on the corner nearest home with a jetty of her own. Open to every level                        |

- **Not Lashings, not Undersold, not Hollowkeel:** no pirates, no ships, no dead. Undersold is the branch that the guild opened in a town where nobody would look. This is the head house.
- **The guild** is called the Quiet Hands. It takes nothing from anybody any more. **What it guards are names:** a book of all who came here to be somebody else. The Watch wants that book.
- **Three shady jobs** open the market for good: a fish past the guards, a parcel that nobody may ask about, a way over the roofs at night. Then a thumb in purple ink, which shows only by the red lamps.
- **The market** has a round of five nights. Each stall shows what is not out tonight and in how many nights it is again.
- **Everything below here is proposed.** Two waters: Lookaway Harbour, and the Roof Cistern, up on the Slates. Five fish: Turncoat and Drainpiper (common), False Bottom (uncommon), Watertight Alibi (epic) and Nobody in Particular (legendary).
- **What the market sells,** all for coins, a thing a night at each stall: five baits at 11 to 16 coins, each with something lost for what it gains; five pieces of clothing (10,000 to 60,000); five things for a tank (12,000 to 95,000). A fourth stall, up on the roofs, needs no mark and has three bobbers by turns (9,000 to 26,000). The market has no kind of ware for furniture, so the False Bookcase (18,000) and the Red Lamp (9,000) are in the usual list of furniture.
- **The tale,** The Quiet Hands, from level 75, in eight steps: somebody means to sell the book of names to the Watch. Its prize is the Softshoe Rod (luck 158, lure 56, control 27, calm 31, 22,000 kg), a little over the Moonrake Rod of level 60 and under the Cradlerail Rod of level 78.
- **The secret,** The Tenth Floor: a riddle with no mark on any map, about the lamp that nobody lights. It gives smoke to walk in, for the eye only, and does not explain the lamp.
- **Made way for it:** Hum Below keeps to the water north-east of the city, the Dawdler goes round the far side of Windfall Orchard, the Lantern Drift passes south of the island, and one sea mark and one berth of Raftmarket were moved.

#### Owlight, the great wood (theme decided 2026-12-29; the name and everything below it proposed)

A quarter past sunset at every hour. Four hundred years ago the sun sat down in a tree here to get its breath, so the night has never come in, and nobody has slept since. They have all been ready for bed the whole time. Levels 10 to 50, as its four old places were.

- **The landmark** is the Perch: a tree as high as a lighthouse with a piece of the sun asleep in its branches. Its light runs down the bark into the Afterglow Pool, over a fall, and out through the wood as a river, the Dimwater.
- **Its own light** is low gold between the trunks and blue-green where the gold does not reach. Trees as tall as towers are violet, rose and deep green. Lamps bow over the ways, and caps and bells shine. Its nights are kept light, so that the ways can be read on a phone.
- **Its parts:** Nightcap Row (houses in stumps, with nightcaps for roofs), the Perch on its two terraces, the Yawning Bank with a bed that nobody has claimed, the Dark End where the night stands and waits, and the four old places as districts: Windfall Orchard, Mothwick Wood, The Overnight Wood and Toadstools. All that they do is as it was.
- **Two waters,** the Dimwater and the Afterglow Pool. Five fish: Dimmet (common), Yawning Gudgeon (uncommon), Tu-Whit (rare), Tu-Whoo (epic) and The Last of the Light (legendary, 15 to 64 kg).
- **The tale,** A Chair for the Night, from level 35, in nine steps: the night is only shy, and has to be asked in. The player brings a chair from the Overnight Wood, a pie from the orchard and a lamp that gives no light from Mothwick Wood, bows, and keeps still. Nobody in it is wicked. Its prize is the Sit-Up-Late Rod (lure 40, luck 78, control 18, calm 28, 3,500 kg).
- **The secret,** Past Bedtime: a riddle with no mark on any map, about a bed, a very small note and five wooden owls. It gives an owlet asleep on one's shoulder, for the eye only.
- **Mungo Eiderdown** buys fish and sells night things that were never used: the Owlhood (14,000), the sleep mask (6,000) and the quilt cape (11,000). A turned-down bed, an owl lamp and a spotted stool are in the usual list of furniture.
- **Made way for it:** the Dawdler goes round the wood and Stopclock on their far side, and one spot of Doubtful Isle was moved.
#### Rosewater, the water city (theme decided 2026-12-28 and 2026-12-29; the name and the rest below it proposed)

**Decided by the owner, 2026-12-29: "a beautiful water city with water canals".** Beauty comes first in all that one sees, and the canals are its heart. No joke buildings, nothing shabby, nothing in the way of a view. An earlier plan of this place, a vain city that would not admit it was sinking, is dropped with its name.

A city of warm, faded plaster and pale stone, always half under water, because it was built to be: the sea comes in under the arcades of its palaces as far as the lowest step, and has since the first day. Whatever stands in it stands there twice, once in the air and once in the water. At dusk the room of rose glass at the top of its tower is lit, and its light lies on every canal. Levels 20 to 100, as its three old places were and a little past them. It lies between Simmerdown and Kitehook Bluff, its middle at (-10, -566), and reaches 110 m.

```
              N          the Garden Islets
      .-----.  .------.  .---.   .-----------.
      |     |  |      |  |   |   |    The    |
      '--=--'  '-=----'  '-=-'   |  Lowering |
      .-----------------.   ~~~  |           |
      |[T]  the Mirror  |==~~~===|__quay_____|
      |       Square    |  ~~~~~~~~~~~~~~~~~~~~~~  the Grand Canal
 Long '--=---------=----' ~~ .--------.  .------.
 Legs .-----. ~ .------. ~~~ | the    |  | Ebb  |
 ##===|  the Lily  |/ \===| Orange |==| St.  |
 ##   |  Banks  ~  |    ~~~~ | Quays  |  '------'
      '-----' ~ '------' ~~~ '--------'
              ~    dock       S     T the Evenglass   / \ the Halfmoon Bridge
```

- **The canals.** The Grand Canal comes in from the south, bends round the Mirror Square and goes out to the east, wide enough for every boat of the game. **The Halfmoon Bridge** goes over it in one arch as high as a mast, and on a still evening the water makes it a whole moon. Four quiet canals and two short ones run off it through all of the city, each with a walk along one side at least; on the other the houses may stand in the water. Every other bridge is one low, round arch: boats without a mast go under (rowboats, rafts, the odd teapot), and whatever has one stops there. They are the first bridges of the game that are walked over and sailed under.
- **The landmark** is the Evenglass, a slender tower of rose plaster and white arcades with a room of rose glass under a green dome, about 48 m high. Before it lie the Mirror Square, a hand under the sea, and the Hall of Waters with its three domes, which looks at itself in it.
- **Its parts:** the Lily Banks (landing and homes on both sides of the Lily Canal, roses up to the roofs), the Mirror Square, the Orange Quays (arcades, a market, small orange trees), the Garden Islets (three gardens with water for a wall, wisteria, cypresses, a white temple) and the three old places as districts. Long Legs stands in the open water on the west side, at the end of a pale walk. Ebb Street is the oldest quarter, the one that dries out twice a day. The Lowering is where the pale stone of the city was cut. All that they do is as it was, and all three wear the city's look: Ebb Street and the Lowering have its pale stone and white edges, balustrades, a broad stair, roses in the arches of their quay walls, arcades, orange trees and cypresses, and the Lowering is a sunken water court whose carved ledges come to light as it empties. Long Legs stays timber, the quarter of the fishermen, with awnings, lamps and flowers of the city.
- **Palaces** stand in the canals with an open arcade that the water comes into. Paper lamps hang over the quiet canals, slender boats lie before the doors, and stairs go down into clear water, where one can stand to the knees.
- **The water** has colours of its own there, clear green in the canals and mint over the paving of the square, and shows what stands over it more plainly than the sea does elsewhere. The canals are the one sea, no water of their own, so none of this costs a frame anything.
- **Two waters,** the Grand Canal and the quiet canals. Five fish: Rose Bleak (Common), Eventide (Uncommon, at dusk), Balcony Drum (Rare), Gilded Regent (Epic) and **The One Below** (Legendary), which is seen where one's own reflection should be. A Mythic needs a move of its own in the fight and was left for another island.
- **Six people:** Jessamy Wake at the landing, Ambrosine Vesper who lights the tower, Corisande Blow who blows glass and keeps the shop under the arcade, Philomel Arbour of the gardens, Coralie Ripple who looks into the square, and Hector Boom with the gun of the Orange Quays.
- **The tale,** A Light for the Canals (level 60, eight steps): the wind has washed the rose out of one of the forty panes of the Evenglass, and a white stripe lies on the water. The new pane takes something of each old quarter: sand from the Lowering, the lamplighter's flame from Ebb Street, a very long rope from Long Legs. Then one stands on the Halfmoon Bridge and sees the light come down the canal.
- **The secret,** What the Water Shows (level 25): there is a second ball in the Mirror Square, and it is upside down. It gives the Rose mask, and at level 78 the way to the Slow Waltz. Beside it are three small finds: coins in the fountain, two chairs and a cat with a berth.
- **To wear and for the house:** the Rose boater (18,000), the Canal cape (16,000), the Rose mask from the secret, a lamp of rose glass and an orange tree in a pot.
- **Four rods,** by the table in "Rods with a moment".
- **Makes way for it:** the way of the stray snow, one spot of Doubtful Isle, one of the Swallow's five places and one mark in the open sea.

#### Burnishaw, the machine harbour (theme decided 2026-12-29; the name and everything below it proposed)

**Decided by the owner, 2026-12-29:** warm and grand. Shining brass and copper, red brick, glass halls, white steam in golden light, thousands of small lamps at night. A proud, handsome harbour: not dark, not sooty, not a joke. Its landmark is a giant clockwork crane that really turns and lifts ships out of the water. The Ninepenny Line becomes a small steam train round the island; steam lifts go between the levels; a bridge opens when big boats come in; levers and valves wake parts of the harbour for a while; small airships drift between the towers and now and then drop a parcel. The name and everything else here is **proposed**. Built in task 5.138.

```
        N    .---------------- Upstairs (10.6 m) --------------.
             | clock   o fountain     [  the Glass Engine  ]   |\\ stair   ( ) Ninepenny
             | tower   | court        '-- station ---- lift ---'         #===( )  Line
             '--------.|=====rails==========o==============.   |
     stair //  square ||   Patience Quay   [CRANE]  cradle |   o station
      .-----.  .------'~~~~~~(berth)~~~~~~~~~~~~~~'--------|   |
     ( Half- )=|  Long |                          | Brass  |===(The Half-Pint)~slip
     ( Made  ) o  Quay |        the Basin         | Row    o   |
      '-----'  |      .'~~~~~~~~~~~.  .~~~~~~~~~~~'.       |   |
               '------ landing ----==  ==------------------'   |
        rails  o===================== || =======================
                                      || the Courtesy        S
```

- **Where:** round (340, 580), radius 118, near where the Ninepenny Line lay. The Lantern Drift goes round it by the north, and one spot of Doubtful Isle and one stray's way make room.
- **Its parts:** the Long Quay in the west with the landing, Patience Quay under the crane, Brass Row in the east (shops and packing houses), the Upstairs, a terrace ten metres up with the Glass Engine, a clock tower and a fountain court, and the three old places, each at the end of an iron gangway: the Half-Made Island in the west, the Ninepenny Line in the north-east, the yard of the Half-Pint in the south-east. All that they do is as it was.
- **Room to walk** (the owner's rule of 2026-12-30, after Rosewater): along the bands of brick in its paving 3 m are free from end to end, and before each stair, bridge, gangway, jetty, lift and the door of the hall 2.5 m of level ground, as wide as the thing itself. Houses stand wall to wall or with a real lane between them. `packages/shared/src/burnishaw.test.ts` holds it to that.
- **The landmark** is Grand Patience, a clockwork crane about 56 m high on the quay by the Basin. By the room's clock it lowers its hook, lifts a ship out of the water, swings her over the Basin and sets her in a cradle, and later back.
- **The train** goes round on slender iron arches, 10.6 m up, so that nobody is ever in its way and every boat goes under. Two trains, five stops, about two minutes round. One gets on where it stands and off at any stop; whoever leaves the game aboard wakes on the landing that is nearest to the last stop.
- **Five steam lifts,** one at each stop and one to the Upstairs, go up and down by themselves. Two broad stairs go up as well.
- **The Courtesy** is the bridge over the way in. Boats without a mast go under. For one with a mast it rises, once nobody stands on it, and it never comes down while a boat is under it. There is always the way round the Basin on foot.
- **Machines:** a lever and two valves. Each wakes its part for everybody for four minutes (the great lamps, hung from mast to mast along the quays and before the glass hall; the fountains; the warm outflow), and some fish bite only then.
- **Airships:** three, slowly between the towers. Now and then one drops a parcel into the water near by, inside the limits of what floats by.
- **Two waters,** the Basin and the warm outflow, and five fish: Rivet Rudd (Common), Spring Tench (Uncommon, while the fountains are awake), Samovar Bream (Rare), Overwound Pike (Epic) and **The Night Express** (Legendary), a long fish with a row of lit windows. Tench, pike and Express bite only while a machine is awake.
- **An inside,** the Glass Engine: a winter garden with an engine in it, or the other way round. Two wheels turn there, a boiler breathes out, palms stand in copper tubs, and the pool that cools the engine is water of the Basin, to be fished in.
- **Seven people:** Pippa Callow, who meets the boats; Thaddeus Ratchet, who winds the crane; Araminta Spindle with rods and brass by weight; Bartle Tock of the clock; Goodwin Latch, who minds the bridge; Fernanda Dew, who waters the palms; and Dot Ember, nine, who counts the trains.
- **The tale,** One Tooth Short (level 66, eight steps): once in every round the crane stumbles, for as long as one blinks. The new tooth takes a drawing from the Half-Made Island, nine old pennies from the Ninepenny Line and three coats of paint from the Half-Pint, and at the end one stands under the clock and hears nothing at all.
- **The secret,** The Sixth Stop (level 25): there are five stops, and by night one hears six bells. **A Full Head** (level 86) is the way to the showpiece, by four valves before the glass hall, and **Not Known Here** an errand of Goodwin Latch's, on whose head the parcels land. Three small finds: a key on a hook, eleven hats, and the very first timetable.
- **To wear and for the house:** the Brass lenses (15,000), the Wind-up key (22,000), the cap of the Sixth Stop from the secret, a brass samovar (12,500) and Little Patience, a crane for the shelf (19,000).
- **Four rods,** by the table in "Rods with a moment".

#### Highlorn, the windy heights (theme decided 2026-12-30; the name and everything below it proposed)

**Decided by the owner, 2026-12-30:** lonely and majestic. Grey peaks with snow on them, mist, eagles, quiet stone shrines, high above a sea of clouds. Grand and still: not cheerful and not a joke. Its landmark, seen from far out at sea, is one enormous natural stone arch between two peaks, tall enough for every ship to sail under, with waterfalls dropping from it. What one uses there: columns of wind that lift one to the next ledge, ropes to slide down, and fishing in the sea of clouds from the edge of a cliff, for fish that are found nowhere else. No gliding with a kite, and no kites for sale. The name and everything else here is **proposed**. Built in task 5.139.

```
   N            /\  the summit, 73 m
       ~ ~ .---/  \---------------.
     ~ ~  /   (  )  THE CROWN  (  )\           /\
    ~ ~ .-|     the Upbeat, in      |  sea    /  \ the Needle
  c  ~ ~| |     its tarn  26.4 m    |=stair==.|_| shrine 34 m
  l  ~ ~| '--w--------+=stair-------'   THE WINDGATE goes from the
  o  ~ ~| the Cloudbrink  17 m (cave)|  buttress north-east to the
  u  ~ ~'-w-=stair=-----|fall|-------'  Needle, over 39.6 m
  d   ~ ~| Stillsteps, the village 9 m |=bridge=.---------.
  13 m   '-------------=stair=--w------'  ~ ~  ( Kitehook  )~ cloud
       ~ ~ ~ ~ ~ ~ ~  | the Lee  |     ~ ~     ( Bluff     )~ 2 m
      #   #    #   #  '---==-----'              '---==----'
     the Whistling Arches  landing                         S
      w: a column of wind up; one rope goes from the Needle to Kitehook
```

- **Where:** round (477, -114), radius 89, some 140 m east of where the Whistling Arches lay and about half way to Kitehook. It is a little smaller than the others, since its neighbours leave no more room; it makes up for that by lying in five levels one above the other.
- **Levels:** about 15 to 90, by its three old places: 15 to 45 at the arches in the sea, 15 to 60 at the Upbeat, 40 to 80 in the new clouds, 75 to 90 at Kitehook. Its ground is open to everybody.
- **Its parts, from below:** the Lee, a small shore with the landing (1.2 m); Stillsteps, a village of a few stone houses (9 m); the Cloudbrink, a long ledge over the clouds with a line of shrines (17 m); the Crown, a high bowl under the summit with a dark tarn in it that mirrors the sky and the mountain (26.4 m); the Windgate, the great arch; and the Needle, a peak that stands alone in the sea, with the last shrine on its ledge (34 m).
- **The great arch** stands across the usual view, so that the sea is seen through it: one curve of living rock from the buttress beside the Crown to the Needle, its crest 39.6 m high and its opening 33 m, with falls from its lip and its underside. The way over it goes up and down its back in steps.
- **One mountain,** not many cones: the summit, 73 m, with long shoulders round the back of the tarn. The rock lies in beds of a few greys, and snow only where it can lie.
- **The sea of clouds** lies level under the Cloudbrink, 13 m over the water, and thins out to loose heads on the sea and down at the village. (It lay at 8 m at first: from so high up the rock hid the float.)
- **The old places:** the Whistling Arches stand in the sea below the village, with their course and its times. The Upbeat lies in the tarn, so that its storm turns round the top of the mountain. Kitehook Bluff is the low headland in the south-east, at the end of a hanging bridge, with its cloud, its kites and its horn.
- **Room to walk:** main ways 3 m, lanes 2 m, and 2.5 m of free level ground at both ends of every stair, bridge, column of wind and rope. Every ledge has an edge that holds whoever walks: nobody falls.
- **On foot everywhere.** Three stairs go from the shore to the Crown. The wind and the ropes are the quick and the beautiful way, never the only one.
- **Columns of wind:** one from each ledge to the next, seen by the leaves and the snow that go up in them. One steps in and is carried up.
- **Ropes:** from the Needle down over the sea to Kitehook, from the Crown to the village, and from the Cloudbrink to the village.
- **Fishing the clouds:** from the brink one casts as one would into any water. The old cloud up here lies so thick that a float rides on it; the young one at Kitehook does not carry one, and there the bait still hangs from a kite. A sea in the sky, if there is ever one, would be sailed on; this is only ever fished from its shore.
- **One stream** ties the levels together: it leaves the tarn, falls to the Cloudbrink before the mouth of a cave, falls again into the village and at last into the sea.
- **Five people:** Ingrith Fell, who rings the low bell; Eamon Stillwell, who lives by the fall because it is loud; Rurik Stane, who builds walls and sells what is over; Sigrun Hale, who watches the eagles; Maren Skerry, who rows people over. With them the keepers of the three old places.
- **The tale, An Answer** (level 58): every evening one bell is rung on the brink, and nobody answers it. It goes by Bryony Fetch at the arches, the names in the cave, Eamon Stillwell, the weight on Swithin Spool's kite and Ambrose Tacet's one note, and so ties the old places to the mountain. It ends on the Needle at dusk, and its prize is Far Answer.
- **The secret, Those Who Wait** (level 20): at dawn five standing stones are told that it grows light, in the order in which the light finds them, and then one looks from the crest of the arch at what they look at. 3,000 coins and the Dawn feather.
- **Two errands:** Something Small and Grey (level 90, after the tale) for Weather Permitting, and Gone Ahead (level 42), which begins when a curtain on the Crown is drawn, and takes it to Mungo Eiderdown on Owlight, for Wide Awake.
- **The Hush:** a cave behind the water on the Cloudbrink, with the names of all who rang and a pool of light. Nothing sounds in it but drops.
- **Five new fish** of the old cloud and the tarn: Stair Char, Fleece Dace, Updraught Ray, Cold Front, and the very rare Long Answer.
- **To wear and to have:** the Dawn feather, a snow hood, a rope and bell; the evening bell and a stone by itself for the house. Three hidden places.
- **Four rods,** by the table in "Rods with a moment".

#### Gracefall, the ruined palace (theme decided 2026-12-30; the name and everything below it proposed)

**Decided by the owner, 2026-12-30:** two moods in one, overgrown and peaceful, and grand and sad; a great broken dome seen from far out at sea; statues that change places while nobody looks and lead to hidden things; a hedge maze laid out anew each game day with a prize pool in its middle; long still pools whose fish are seen as shadows; the four rods of the table in "Rods with a moment". No stone hand, no dance. The name and everything else here is **proposed**. Built in task 5.140.

```
   N              .-~ the Gatecrasher, a tree ~-.
        ________  (   THE OPEN BALLROOM   )        .--.
   w   |THE LONG|__(  under the dome, 78 m )_ rose (Dull-)
       |GALLERY  __  rain on its floor    __|court \stone/
       '-=stair='   '------==stairs==-----'  =stair= '==' 
   .-------.   |door|      8 m           .-----------.
   |  The  |        .-. | long | .-.  L  |  THE      |
   |Unmoved|  L     | | | water| | |     = TURNABOUT |
   |garden |        | | |      | | |     |  a maze   |
   '-------'   3 m  '-' |______| '-'  L  '---=-------'
     ~ ~ ~ ~ \       CARRIAGE STEPS    /  ~ ~ ~ ~
    ( Turnturtle )==| landing 1.2 m |        o   o
    (  a boat    )  '------==------'  fallen o  Seven o
                                  '=columns=o  Alone  o      S
      L: where a statue may stand, two or three in each district
```

- **Where:** round (-290, -582), radius 108. That is where the Unmoved and Dullstone lay, 86 and 77 m off, and it is the only free water near any of the four that is wide enough: Rosewater is 62 m away to the east, Quarterholm 61 m to the north-west. Turnturtle and Seven Alone come from farther off.
- **Levels:** 12 to 150 by its old places. What is new on it is for levels 80 to 130. Its ground is open to everybody.
- **Three heights:** the Carriage Steps by the sea (1.2 m), the gardens (3 m), and the palace on its terrace (8 m).
- **The great dome** is 60 m wide and stands 78 m over the sea, more than any mountain of the game. The north and west of its shell stand, green copper outside, and night blue with gold stars inside. The south and east are gone but for bare gilded ribs, which keep its shape against the sky, so the usual camera looks into it.
- **The Gatecrasher** is the tree that came to the last ball without being asked, through the floor. Its crown fills the hole in the dome.
- **Its districts:** the Open Ballroom, with rain standing on its floor; the Long Gallery, half a roof, gold frames, faded banners and dusty chandeliers; the Rose Court; the Still Waters, one long water that holds the dome upside down and two narrow ones beside it; the Turnabout, the maze; the Carriage Steps with the landing.
- **The old places:** the Unmoved is the palace's west garden, with its nights as ever. Dullstone is a dull rock off the north-east shore, over a bridge, its geode inside. Seven Alone lies in the sea in the south-east and is reached dry over a row of fallen columns, which ends at its first rock and nowhere else, so that the post still has to go by rod. Turnturtle lies in the bay in the south-west and turns over there, with the five cave pieces and eight oars. Each keeps its people, fish, quests, hidden things and a landing.
- **The Listeners:** six statues of guests and ten low plinths. One goes to another plinth only while nobody is near enough to see either. The server decides it, the same for everybody. Under each statue's feet a line is cut, to be read only while the plinth is empty; seven of the ten make the secret. So nobody has to wait for a certain statue, and nobody who stands and looks can keep the secret from the others. Each also looks at something hidden.
- **The Turnabout:** eleven by eleven walks, 2.6 m wide, from the number of the game day alone, by the same rule on the page and in the room. Two gates, a prize pool in the middle. Whoever is within when the day changes keeps the maze they went into until they are out of it; only then do they get the new one. So nobody is shut in or pushed.
- **The still pools** show their fish as shadows, in three sizes and three ways of moving. A cast beside one is a cast for a fish of that size. The page is told the size and the way it moves, never the fish.
- **The Cloakroom:** a niche with a sealed door in the terrace wall, west of the great stairs, where the guests' coats still hang. It takes one of each guest: a Curtsey Minnow, a Dance Card, a Chandelier Koi, a Footman Pike and the Last Guest. Then it stands open for a minute, for everybody. A room of its own was left out: Dullstone's geode is the inside of this island.
- **Who is there:** Hobart Trace, who calls the carriages once the ball is over; Mags Trowel, who takes the palace away brick by brick, each with a number, and buys fish against an honest stone; Linnet Shears, who asks the hedges in; Isolde Varnish, who mends forty-one portraits in the rain; Auberon Sconce, who lights the ballroom every night until his list is done.
- **The tale, Regrets Only** (level 108, seven steps): the last ball never ended, since one invitation was never answered, and Auberon would not put out the lights before the list was done. It goes by all four old places and ends under the dome, where one learns what the card really asked: _regrets only_. Whoever says nothing, comes. Two hundred and eleven wrote for nothing, and the last guest is the player.
- **The secret, Nobody Stood Here:** seven of the ten lines under the Listeners, then a night of standing still among them on the lawn. Its prize is a wreath of ivy.
- **The errand, One Too Many** (level 96): a forty-second face among forty-one portraits, which is a small dark fish that would like to be somebody.
- **To wear and for the house:** the wreath, a powdered wig, a brick hod and the train of a gown; a small chandelier, a portrait of nobody and an urn of roses.

#### Longwhile, the island of hours (theme decided 2026-12-31; the name and everything below it proposed)

**Decided by the owner, 2026-12-31:** dreamy, quiet and magical; four seasons at once, a quarter each; an enormous clock tower where they meet, whose hands show the game's real time; a great lever that makes the quarters change places for a few minutes for everybody, with other fish; the inside of the tower with cogs and moving platforms up to the hands; fishing through a hole cut in the ice; the hour that is not there, a thirteenth stroke once a game day that opens a hidden place for a minute; the four rods of the table in "Rods with a moment". The name and everything else here is **proposed**. Built in task 5.141.

```
   N        THE FELL 11 m        |        THE KNOLL 6 m
          (firs, ice dial)       |mud    (the Cuckoo House)
        [gap: Rest of Winter]    |boot       cherries        .-.
    .---------------.     XI    XII    I                 ==(Stop )
   (  THE LONG ICE   )           |          II  lambs      (clock)
    '--- o -- o ----'            |      ( blossom pond )    '-'
  WINTER    ( ice hole )  X      |gate               III  SPRING
          Tobit          .-------+-------.
   IX -------- W road ---|  OLD PUNCTUAL |--- E road ------ III
  AUTUMN                 |  108 m, over  |                SUMMER
      ( water clock )    |  the Odd Day  |    ( flower clock )
              VIII       '-------+-------'      IV
     .-.     ( leaffall tarn )   |     ( midsummer pool )
   ( The   )      VII   Hesper   |       V   .------------------.
   ( Weigh )                     VI   wheat (  UPTURNED GLASS    )
   ( house )    barns: shops     |     hives (  sand, on its side )
     '-'      THE THRESHING FLOOR|            '------==---------'      S
                             landing
```

- **Where:** round (-540, -460), radius 108. Quarterholm lay 72 m off, and it is the only free water there that is wide enough: Gracefall is 62 m away to the south-east, Toll Rock 121 m to the north-west. The Weighhouse comes up from the south-west; Stopclock and the Upturned Glass come from the far side of the sea.
- **Levels:** 30 to 100 by its old places. What is new on it is for levels 60 to 130.
- **It is a clock seen from above.** Four straight roads run from the tower to the shore, on the old kerb stones that part the seasons, and a round road goes by twelve hour stones, each cut with its number. So the map is a dial, and nobody can get lost: every stone says which way the tower is.
- **Old Punctual,** the tower, is 108 m high, a third more than the dome of Gracefall. It stands on four legs over the basin of the Odd Day, with a pendulum of 14 m swinging above the lid. Its four faces are 15 m across and show the hour of the game to the minute; at night they are moons. It opens as a whole where it hides the player, as the dome does.
- **The four quarters** lie as they did on Quarterholm: summer nearest the first camera, spring to the right, autumn to the left and winter behind. Each has its ground, its trees, its light and what drifts in its air, and each keeps the time in its own way: a sundial, a clock of water, a cuckoo that lives in a house, a dial of ice.
- **The quarter lever,** by the south leg of the tower. A pull rings a warning for 12 seconds; then the seasons go round by one quarter for four minutes, for everybody, and come back. After that it rests for four minutes. Colours, snow, leaves, light and air go round, and with them whose fish bite in which pond. Nothing that is walked on changes. A line that is out keeps the water that it was cast in, and so does every trap. While they are turned, one fish more bites, which nobody meets otherwise. A real season or a festival changes nothing here.
- **The old places:** Quarterholm is the island itself: its basin, its hare, its gate and its week of mud stay in the middle and on the north road, and its four ponds lie each in the middle of a quarter. The Weighhouse weighs the harvest in autumn. The Upturned Glass lies in the dunes of summer. Stopclock, over a bridge in the bay of spring, is the tower that stood here before: it lay down. Each keeps its people, fish, quests, hidden things, insides and a landing.
- **The Works,** inside the tower: four floors of cogs, joined by platforms that go by the clock alone, as the lifts of Burnishaw do, so page and room have the same place for them. Whoever leaves the game on one stands on the floor they came from. At the top is the balcony before the great hands. On the floor of the Works lies the oil bath, with fish of its own.
- **The Long Ice:** a lake that is walked on. With a saw one cuts a hole at one of five marks and has it for five minutes. While another season lies there the lake is a shallow to wade through, and the holes stand open.
- **The hour that is not there:** at noon the tower strikes twelve, and then once more. For a minute, which is an hour of the game, a door stands in the leg toward spring. Behind it is everything for which nobody had the time. One may stay as long as one likes and always goes out again.
- **High ground in every quarter,** walked up by broad stairs. Winter is a fell in two steps, with horns of rock over it, a frozen fall and arches of ice. Spring goes down to the bay in two terraces, with a brook and small falls. Summer is a high meadow with a cliff, dunes and a lagoon. Autumn is a ridge that a gorge cuts in two, with a roofed bridge. The tower stands on a round court with steps to its four roads. Turning the seasons changes none of it.
- **Holes in the ice are small,** so a throw towards one slips over the ice and into it.
- **Something great to each,** in the tower's cream stone, midnight blue and gold: a frozen carousel of fish on the crown of the fell; a clock of eight bowls that fill, tip and pour; a sundial 11 m high, whose real shadow falls on the right hour; a hall of pendulums, no two of one length.
- **The gates of time:** over each road stands an arch that wears one season on one side and the next on the other, with a clock in it.
- **Time lies about:** cogs half sunk in grass and ice, a few of them turning, clock faces in the paving, and pieces of the island that hang in the air round the tower.
- **People:** Casimir Chime winds the tower and gives the tale; Hortense Halfpast keeps the lever; Barley Latterday brings in a harvest that is never done, and sells rods, looks and things for the house; Nils Floe has the saw at the ice; Mortimer Nook is a postman; Peony Quartermain tends the sundial. All who lived in the four old places are still there.
- **Fish:** Cogtooth in the oil of the Works, Minuteling and Frostdial, the Turncoat Trout that bites only while the seasons are turned, and the Thirteenth Stroke, legendary, in the hour that is not there.
- **The tale,** The Hour Nobody Had, from level 104: whose hour is it that the tower strikes at noon? Errands: Right Twice a Day and To Whoever Is In. Three hidden places.

#### Thunderhearth, the island of fire and lightning (theme decided 2026-12-31; the name and everything below it proposed)

**Decided by the owner, 2026-12-31:** wild and beautiful, awe and not danger: a volcanic storm land of black sand, lava, burning flowers, trees of glass and of copper under a purple storm; a huge volcano that lightning strikes again and again, with glowing flowers round it; a copper rod raised in the storm, whose strike charges the water; a lake of lava with fish of its own for heat-proof rods; glass trees that ring, and a tune that opens a hidden place; a raft of stone down the river of lava to the sea; the four rods of the table in "Rods with a moment". The name and everything else here is **proposed**. Built in task 5.142.

```
   N            THE ORGAN 12 m            COPPERWOOD 5 m
          (columns of basalt, 3 steps)   ( six great trees )
      back way    .-----.               (  /|\ great rod 9 m )~ Struck
     .-----------'  1|2|3 '---.          '------==----------'    Cove
    /      .-""""""-.          \              ||
   |     .'          '.         \        GLASSWOOD
 W |    (  OLD FLINT   )  step   |   ( ringing trees, the splash )   E
   |     '.  70 m    .' ,--------.    kiln, bowl      Lettice
   | brow 17 '-.  .-'===( LAVA    )
   | ridge 13   shoulder( LAKE    )--.
   |  bench 5   9       '--------' \\ '----- bridge
 CINDERBLOOM                        \\ GORGE   \
 (walled garden,      road            || \\     '--------.
  terraces of fire)   |      gorge -==bridge==- \\  SLAGWATER CUT
   '--- arches ---- EMBERWICK         ||   wedge '( crust, the grin )
        black beach   | landing       rafts           S
```

- **Where:** round (753, -352), radius 115, in the middle of its four old places and clear of its neighbours. **Levels:** 40 to 130 by its old places; what is new on it is for levels 65 to 130.
- **Old Flint,** the volcano, is 74 m high. Its broad south-west flank is climbed in four steps, at 5, 9, 13 and 17 metres, to a lookout over the lake. Lava falls from a notch in the crater down the side that the first camera sees. The mountain is called so because the sky strikes it like flint and steel.
- **The storm** hangs over the peak alone, violet and slow, by day too: one mass of billows with a flat underside that the crater lights. A bolt falls at most every nine seconds, thin and drawn, on the crater or on something near the player that was struck before: four copper masts, the wreck on the beach, the needle in the sea, the great splash. It lights the cloud and never the whole picture, and the glass on the roofs of Emberwick glows for some seconds after. Whoever has switched flashing and shaking off sees it stand still and fade.
- **Fire and glass everywhere, danger nowhere.** Lava stops a player as a wall does. Nothing here hurts.
- **Seven districts:** Emberwick, the village by the landing, with the shop; the gorge with its two bridges and the raft; Slagwater Cut, behind which one arm of the river sets; the Glasswood round Glasswrack; Copperwood on its plateau; the Organ, columns of basalt in three steps; Cinderbloom, whose garden has grown out into terraces of burning flowers. Under the west flank lies a black beach with arches.
- **The great rod:** a mast of copper on the headland of Copperwood, down until somebody winds it up. The next strike goes into it and runs down into Struck Cove, whose water is charged for four minutes, for everybody: better fish bite there, inside the cap of 2 times on luck. Then it rests for five minutes. The room decides all of it.
- **The lake of lava** has fish of its own. A heat-proof rod casts into it, and so does any rod with the tongs that hang on the hearth of Emberwick: 1,200 coins for half an hour, on this island only.
- **Glass trees that ring:** seven great ones in the Glasswood, each with its note. Old Flint hums a tune of five notes; whoever rings it back opens the Ringing Room, inside the great splash of glass, for a minute and for everybody near.
- **The raft:** pumice floats, on lava too. A slab of it goes from the upper bridge down the arm to the sea, where it hisses and stops at the landing.
- **Fish:** four of the lava lake and the charged cove, and one that is very rare and bites only while both are awake.
- **People:** Garnet Bellweather keeps the shop at Emberwick; Emmeline Rodd minds the great rod; Persis Tyne has the rafts; Phineas Strike has counted every bolt since he was nine, and gives the tale. Crispin Scaldwell, Lettice Gaffer, Fennimore Tilth, Ottoline Pitch and Humphrey Stook are still there.
- **The tale,** Answer by Return: the sky has been writing to the mountain for as long as anybody has counted. The letters are glass. It goes by all four old places, and ends with somebody carrying the answer up.
- **Four rods** as in the table: the showpiece throws lightning, more often in a storm; the shop's lays bombs on the track; the tale's is for experts; the fourth holds the golden middle.

#### Nodaway, the late island (theme decided 2026-12-31; the name and everything below it proposed)

**Decided by the owner, 2026-12-31:** a beautiful dream, soft and weightless: drifting rocks, stars even by day, huge moons, water that hangs in the air. The landmark is a fallen asteroid, in the place of the Toe, which goes. Long floating jumps between the rocks; fishing over the edge into the starry sky; the hollow inside of the asteroid, where something still glows, with the island's best fishing; doors that stand alone and lead to another spot each night; the four rods of the table in "Rods with a moment". The name and everything else here is **proposed**. Built in task 5.144.

```
   N                .------ THE NOD 6 m -----.   TOLL ROCK
        .----------'  (ledge, a bed's view)   '--( five doors )--.
      /     .-"""-.         door 3   ||            '-------'      \
     |    .'  ring '.              stair        . * .  * . .  *    |
     |   ( THE SOFT  )                ||  BRINK *  (4) 13 m  .  * \
 W   |   ( LANDING   )=causeway       ||   3 m  . .  (3)   *   .   | F
 LONG COUNT '. 50 m .'                ||       *   (2)    BAY  *   | A   E
 (sheep go    '---' crater water      ||       (1)  .  *  OF .     | R
  over a wall)          HUNG WATER   stair      *  . (5) STARS * ./  RIM
     |  door 5       ( a pond up in     \\     . * .   *    . *  /
      \                the air )          '--------------------'
   HUSH .-.                          door 2        MOON BASIN
  ( white, )     FORTY WINKS                      ( dark hill, )
  ( a tree )     (village, shop)   door 1         ( silver bowl)
       '--'  '-------- landing ---------'  '-----------'
                          S
```

- **Where:** round (900, -700), radius 116. The Toe lay at (960, -760), but a big island there would reach past the edge of the sea; this lies as far out as one can, and the old spot is still on its ground. **Levels:** 150 to 300 by its old places; what is new on it is for levels 200 to 300.
- **The Soft Landing,** the asteroid, came down so gently that nobody woke. It is 48 m high, violet rock with seams of light, and a ring of its own crumbs still goes round it. It lies in a crater with water round its foot, and is the first thing one sees from far out at sea.
- **What became of the Toe.** Its id, its water, its six fish, its find, its quest and its coat all stay, as the crater's. Where one tickled the Toe one now **knocks** on the asteroid: it hums, whoever knocked is set down gently on the causeway, the water round it is odd for two minutes, and in the Godsdeep the sleeper turns over and bites come sooner, as before. The Hampers still picnic there, and still say that it is a perfectly ordinary hill. Three fish whose names were about feet have others. Whoever had any of it has it still.
- **The dream over the land:** drops and ribbons of water hang still in the air, small rocks with a tuft of grass drift at different heights, a small moon has set in the meadow, and a huge pale blue one lies low behind the village. Stars lie in the Bay of Stars by day too: that is the edge of the island, where the ground stops and the sky begins. None of it hangs in the line of a way.
- **Far out at sea** a belt of small rocks goes round the whole island, and a ring of crumbs round the rock itself. In play the picture is some 40 m wide, so the belt is what a boat meets first, and the whole rock is never in one picture.
- **Floating jumps.** At the edge of a rock lies a pale round stone. Whoever stands on it and presses floats in one long slow arc to the next: twelve of them, over the Bay and back, and one from the highest rock all the way down to the meadow. They are ways written from end to end, as Highlorn's winds and ropes are, and the room says where a player is. Nobody can fall. Nothing that is needed for an old place lies behind one.
- **Over the edge:** from the Brink, the Far Rim and the rocks a line goes down among the stars, and fish swim in them.
- **The Hollow,** inside the asteroid: one great room round a pool that shines. Over it hangs what still glows, which breathes, with stones that circle it. The island's best fishing, and its strongest rod in a cradle.
- **Six doors** stand about the island, each alone in its frame. Each leads to another, and which one changes at noon with the moon: never the same one two nights running, and the whole round comes again after 24 nights. Whoever goes through six in a row, with no more than 60 seconds between them, comes out in **the secret,** the Airing Cupboard, where dreams are hung up to dry between two nights. From then on its own door on the Nod opens from outside as well.
- **Hung water:** a pond that never came down. It is fished from beside it.
- **The Long Count:** sheep go over a wall, one after another, slowly, and do not quite come down.
- **People:** Barnaby Nodd keeps the island asleep and gives the tale; Ottoline Quilt has the shop at Forty Winks; Ambrose Tally counts; Fenella Updraft knows the rocks. Perpetua Mumm, Merrin Halfpenny, Honoria Hamper and the troll's face are still there.
- **The tale,** Do Not Wake It (level 205, seven steps). Something is asleep in the rock, and has kicked its blanket off. An ear to the rock; quiet, a light and a supper from the old places; the four pieces of the blanket from the drifting rocks; Ottoline sews them; tucked in, and three clean catches in the Hollow without waking it. It pays Loose Ends, 14,000 coins and 21,000 XP. What sleeps there is never seen and never named.
- **Five fish,** one very rare. **Four rods** as in the table.

#### Glowering, the high cliffs with their caverns (theme decided 2026-12-31; the name and everything below "Decided" proposed)

**Decided by the owner, 2026-12-31:** luminescent caverns "with glowing and bright crystals, with vibrant, luminescent colors"; and again: "i really want to put emphasis on deep, intricite caves with beautiful lumniscent and crystals". So the caves are the island and the outside is their shell: they go down at least four levels, the most beautiful one lies at the very bottom, they are a network and no row of rooms, and they hold many kinds of light. The landmark: one crystal as tall as a tower in the sea cave that one sails into. To use: chains of light that open doors, a cart on rails with switches, water that lights up at every step and cast, and a crystal of one's own that grows over several days. The candles of Candlemouth keep a quarter. Four rods as in the table of "Rods with a moment". The name and everything else here is **proposed**. Task 5.143.

```
  N          the crown 50 m (nobody climbs it)          SECTION, from the way in down to the last light
        .--=========================--.
      .'   .--------------------.  ()  '-. Weeps         +24  Brow   +12 the open lake (The Overlock)
     /    (  THE BROW 24 m  (o)  )==[]==\ ()()                 |(o) one looks down
    |  17  '------------------'  17  \ 11 \ ()      ___________|____________________________________
    |   []=     sheer face  |~|fall   '--.6 \      +2 | VIOLET NAVE==WET CURTAIN  UNPICKED   candle
  W | 11   .---------------------.        |  | E       |    |  \      (behind     GARDEN      halls
    | []  /   ring   A            \  THE  |  |         |    |   \      the fall)  /  |  \       |
    |  6  |        PILOT LIGHT    |  OVERLOCK          -8 |  WINDING WELL--EGG   /   |   POINTS==cart
    | PRICKLES       46 m        /  (tub, lake)          |   ((  ))---BREATHE-IN  DAMP       |  \
     \  []==\                   /\  '--------'       -16 |    ((  ))         \   PARLOUR====='   WRONG
      CANDLE \   ==landing     /  \  LONG LIP             |  LIT SHALLOWS=====----'   |          SIDING
      MOUTH    UNDERLEDGE   (arch)  \                 -26 |   ~~raft~~ DARK REACH ~~~ CROSSED BEAMS
       '-slit-'-- beach --'     \ way in               -40 |            \____ THE LAST LIGHT ____/
                          S                                 (a lift from there up to the Pilot Light)
```

- **Where:** round (-618, -72), radius 117, where Candlemouth lay. The Overlock came over from (672, -120). **Levels:** 35 to 115 by its old places; what is new is for 65 to 150.
- **Made way for it:** the Lantern Drift passes south of the island, and one spot of Doubtful Isle moved from -600, 120, which would now lie in that way, to -510, 240.
- **Outside, the shell:** dark cliffs in the shape of a horseshoe, 24 m high with a crown of 50 m, round a sea cave whose roof came down long ago. One sails in under an arch. **The Pilot Light,** 46 m of crystal, stands in the water there. Quarters: the landing inside the cave, Underledge (a village that has never bought a lamp), the Prickles, the Brow with a hole that one looks down into the Nave by, the Weeps (water in three steps), the Long Lip with one foot of the arch, Candlemouth, The Overlock.
- **Thirteen caverns under it,** beside the five halls of candles and the open lake. Each has its own family of colours, a crystal of its own shape, and its own water. The way into each wears the colour of where it leads.

| Cavern               | Depth | Colours                       | Its crystal, and what else shines                      | How one gets there                                         |
| -------------------- | ----- | ----------------------------- | ------------------------------------------------------ | ---------------------------------------------------------- |
| The Violet Nave      | +2    | violet, magenta, ice          | columns as in a cathedral; a shaft of day; a dark well | the ring of the sea cave; the Well; the Garden             |
| The Wet Curtain      | 0     | deep blue, amber              | sheets that hang; veins of amber; falls                | behind the long fall outside; the Nave; the Well           |
| The Unpicked Garden  | -2    | rose, coral, pale green       | flowers of thin plates; moss; moths                    | the Prickles; the Nave; a slide down to the Parlour        |
| The Points           | -6    | amber, copper, teal           | cubes; lamps that carts rub alight                     | Underledge; the cart                                       |
| The Winding Well     | -8    | from violet to teal           | needles, down a shaft with a stair round it            | the Nave and the Curtain at its top, three doors below     |
| The Inside of an Egg | -8    | gold in a grey shell          | a geode that one stands in                             | a crawl off the Well, easily missed                        |
| The Breathe-In       | -12   | green, turning teal           | a tight, winding passage of points; glowing moss       | the Well; it opens on a ledge high over the Shallows       |
| The Damp Parlour     | -14   | leaf green, gold, pink        | mushrooms as high as houses, hanging threads           | the slide; the Breathe-In; the cart                        |
| The Lit Shallows     | -20   | teal, aqua, lime              | shelves like open books; water that answers every step | the foot of the Well; the Parlour; a ladder to Candlemouth |
| The Wrong Siding     | -18   | fire red, orange              | opal in one lump                                       | only by the cart, with both points thrown                  |
| The Dark Reach       | -26   | ink blue, pale green stars    | threads of small lights over a black river             | only by water, on a raft from the Shallows                 |
| The Crossed Beams    | -32   | ice white, pale gold          | beams as thick as houses that one walks along          | the raft; a long stair from the Shallows                   |
| The Last Light       | -40   | all of them, green and violet | the root of the Pilot Light, and an aurora in the rock | a door in the Beams that only a chain of light opens       |

- **One feels the depth:** the Brow has a hole with the Nave under it, the Well winds down round its own shaft with the Shallows shining up from below, the Breathe-In opens on a ledge over a hall, and under the Beams there is nothing but the glow of the last cave.
- **Loops and short cuts:** the way back is never the way there. The ladder from the Shallows to a hatch near Candlemouth and the cage from the Last Light to the landing open from their far side, and stay open for whoever has opened them.
- **Chains of light:** a crystal that is touched glows for a while and sounds its note, and light goes on from one to the next if it is near enough. A whole chain from a source to a door opens the door for everybody near. An easy one in the Garden opens a slide down to the Parlour, by either of two ways round; a hard one in the Beams opens the way to the Last Light, and whoever begins it with the two stones of ice, which are out again after 15 seconds, comes too late. No tune and no order: it is about which stones to choose.
- **The cart** goes round from the Points by the Parlour and back. Two switches lie on its way, and whoever rides throws them. One pair of positions leads to the Wrong Siding.
- **Water that answers:** in the Lit Shallows every step and every cast sends out a ring of light, and lights wander where fish are. They are drawn by the page alone and say nothing of what bites.
- **A crystal of one's own** grows in the Unpicked Garden over five days by the clock of the room. It never dies. Each day its owner may feed it one colour, and at the end it becomes a lamp for the house, in one of several shapes.
- **Fish:** in nearly every cave a water with a look of its own, the rarest in the last.
- **The map of the caves:** the small map shows the rock cut open. A cave one has been in is drawn in its own light, one that a known cave leads to is a grey shape, and of the others there is nothing.
- **Life:** moths of light, newts and crabs that light up when somebody passes, drips that ring on the water, nets of light on the walls near it.
- **People:** Wendeline Murk of Underledge, who sells no lamps, Orson Truckle at the Points, Primrose Greenaway in the Garden, Cosmo Penhallow and Idony Bray. **The tale** For Better or Worse: two lights that wrote to each other from opposite ends of the rock. **Errands:** Lights Out and On Second Thoughts. Two hidden places, and two short cuts that count as such.
- **Eight fish,** all with a light of their own, from the Dimlet, which is in every cave, to one that lives in the Last Light alone.

#### Duskquill, the castle school (theme decided 2026-12-31; the name and what is marked so proposed)

**Decided by the owner, 2026-12-31,** in place of the library of giant books, which was built, seen and turned down:

- **The scholars' island is a castle school of magic.** Its landmark is a castle grown from a huge cliff, with many towers, bridges and lit windows. The great library is its heart, inside; the observatory's dome sits on the tallest tower.
- **Its look:** dark blue-grey stone, steep dark roofs, hundreds of golden windows, ivy and lanterns. Cosy and mysterious.
- **Inside it is one big connected castle:** ten to twelve rooms on five levels, from cellars with a lake over a great hall, the library and classrooms to the towers and the dome. One walks from one to the next through halls and moving stairs.
- **Three lessons with professors,** each a short game of its own: enchanting, potions, stars.
- **An enchanting table in the castle, open by day too.** Whoever wants to use it must first pass the lesson in enchanting. The altar under Tidelight Knoll stays as it is.
- **A new tier of relic,** after the manner of Fisch's tiers, with a lesson of its own that gives access to it (the owner said "maybe", and it was then settled as yes).
- **Four secrets:** stairs that move, and never swing while somebody stands on them; a hidden room, shown only to whoever solves a riddle spread through the castle, with the island's strongest rod in it; the lost old wing, where books whisper, locked at first and opened by the story; and a dark, glowing lake under the castle with fish of its own and something very large and very rare.
- **A story as a new student:** a letter invites the player, who gets a robe, takes the lessons, passes a last test and graduates. That opens the lost wing and the hidden room.
- **No school houses,** and no points between any.
- **Still wanted from before:** a few small harmless spells while fishing, inside the caps on luck; a big book to ride, now between the levels of the castle; a telescope with other stars each night, which gives a small reward and tells when rare fish come; and the four rods of the table in "Rods with a moment".

Everything below is **proposed**. Built in task 5.143.

```
   N     the sea, 15 m and more below
     .------------------------------.      COVE (Brushwork)
    | DOME   great hall    keep      |        .--U--.
    | (  )=###===#####==#####==[ ]   | ~ink  |      |
    |  ##     castle on its cliff    | falls  '-.   |
    |  ==bridge==  .----- '----------'       |  CHALK DOWN 8 m    Lending
 W  |  ##   ||     | terraces, stair |(Inkwell)( bones of a )==Rocks  E
    |  west range  |  .------------. |  ||      ( sea beast  )
 THE LOST WING     |  | FORECOURT  | |  =||= bridge
 (ruined, ivy,     '--'            '-'   ||     .----------.
  a tree in it)    .--------------.      ||    |  SKYGLASS  |
    '--- way ------| OUTER COURT  |     =||=   |   FLATS    |
   LODESTONE       | gatehouse    |      ||    |            |
   CRAG 5.6 m      | glasshouse   |      ||     '----------'
  (pool)           | boat stable  |      ||
                   '---- gate ----'     =||=
      '------- village lane --- landing ---'|
                          S            river of ink
```

- **Where:** round (565, 310), radius 123, between the old Lending Rocks and Skyglass Flats and clear of its neighbours.
- **The castle outside** stands on the topmost of three terraces of slate, 15 m up. The rock goes on inside its walls, so that nobody sees where the cliff ends and the masons began. Two ranges meet at the great tower, about 95 m over the sea with the green dome on it; a high bridge joins them across the terraces.
- **Ink** falls from the foot of the east range into the Inkwell and runs through the island to the sea, under three bridges.
- **Ten quarters:** the landing and the village lane; the outer court with its gatehouse, glasshouse and boat stable; the forecourt with an orrery; the castle on its terraces; the Lost Wing, ruined and overgrown; Lodestone Crag; Skyglass Flats; the chalk down under the bones of a sea beast; Brushwork Cove; and Lending Rocks off the east shore.
- **Twelve rooms on five levels.** Cellars: the Undercroft with the Unlit Lake, and the Stillroom, where potions are taught. Ground: the Stairwell, which is the middle of everything, and the Great Hall. Above: the Library, and the Scriptorium with the enchanting table. Then the upper stacks and the long schoolroom. In the towers: the Head's study and the hidden room. At the top: the dome. And behind its own door, the Lost Wing.
- **The way up:** two flights in the Stairwell swing between landings by the clock, the same for everybody, and wait while anybody stands on them. The Riding Book goes up and down between the floors of the Library.
- **The story, A Place Has Been Kept for You:** the letter, the robe (a student's gown in ink blue, unlike the Robe of the wardrobe and the Order robe of the Unlanded), three lessons, and **the Long Question** as the last test, since "exam" belongs to the rods.
- **The lessons:** in potions one stirs, heats and stops at the right moment by the sound and colour of the kettle, and may then brew what `drinks.ts` pours, with no new luck above the cap; in enchanting one traces signs in the order the table shows them; in stars one joins the picture of the night.
- **The Unwritten Relic,** above Silver and Star. It gives one of eight enchants that fill **both** slots of a rod and are worth about 40% an hour, a little above Silver and Star together (about 35%), so that nobody's enchants lose worth. Each shows on the rod for others. About 1 in 10,000 fish from level 120, certain at three times that, and one for passing the advanced lesson; never sold. Only at the castle's table, and only after the advanced lesson in enchanting. The pool is emptied before anything comes twice, as with every relic, and before one goes the page names what is lost from both slots.
- **What a lesson teaches on the side:** each of the three first ones gives a small spell, said from the emotes for nothing: After You (bites 8% sooner), Second Helping (Giants a fifth more often) and Borrowed Light (a tenth more luck, under the cap of twice). Each helps for two minutes, then none can be said for ten. They help less than any potion and never add up with one.
- **The telescope,** from 18 to 5 o'clock for whoever has passed the lesson in stars: two pictures to join. The first night of a day pays six minutes of play, and the stars tell of one rare fish: how rare it is, in which sea, and what hour or weather it waits for, never which one.
- **Each room has lamps of its own,** along its walls and beside its things. The Great Hall is the grandest: three long tables with students at them, the teachers' high table on its dais, a hearth as high as two people, long banners between tall windows, and sixty-six candles that float.
- **The Unlit Lake is lit from below,** and now and then something very large goes by in the light.
- **Four old places** keep their play, fish, people, errands and ids: Lending Rocks, Brushwork Cove, Skyglass Flats and Lodestone Rock.

- **Three characters to an account.** Each has its own name, look, level, coins, fish, rods, boats, quests and guild. Friends, blocks, settings, bans and whatever is ever bought with money belong to the account. All three are free from the start. After signing in, the player chooses whom to play. A character can be deleted: its name has to be typed, and it can be taken back for seven days. Only one of them plays at a time. **Built** in task 5.130: see "Who will you play?" under Onboarding.
- **A clothes shop with a dressing room** takes the place of the wardrobe in the lane: a building at Lanternquay that players walk into, with somebody who keeps it, clothes on show and a curtain. Behind it they see themselves large, try on everything, buy and change. What they own is changed for free. A wardrobe for their own house lets them change into what they own there. **Built** in task 5.131.
- **A short story opening.** Old Bascombe rows a new player in at dawn. The first fish is caught from his boat; selling, the bag, the book and saving for a rod follow ashore.

## 3. Pillars

Use these to settle arguments about features.

1. **Every cast moves several goals.** One catch adds XP, coins, species mastery, a chance at a variant, and progress toward the server's boss. No hour of play should move only one bar.
2. **Skill earns speed and quality, not permission.** Ordinary fishing stays relaxed. Tension is saved for fish that deserve it.
3. **Fish are characters.** A species is recognised by how it fights and how it swims in the aquarium, not only by its picture.
4. **The grind is long and honest.** Odds become visible, long odds have a guarantee, and money never shortens the climb.
5. **Other players are good news.** More people fishing means more bosses, better weather and more to look at. Nothing is taken from one player by another.
6. **It looks hand-made at every moment.** Stable pixels, readable shapes, and lighting that makes each area a place.
7. **Small enough to ship.** One developer. Systems that multiply existing content beat systems that need new content.

## 4. Core loop

1. **Prepare.** Choose a spot, a rod, bait and charms, and a time or weather. The collection book shows what lives where.
2. **Look.** Fish swim by as dark shapes, alone and in schools. A larger shape means something rarer. A cast beside one makes its kind likelier ("Fish one can see", below).
3. **Cast.** Hold to charge, release to throw. The player faces where they want the line to go; a ring on the water shows where it will land and turns red over ground. A longer hold throws farther, and the water the bobber lands in decides which fish can bite.
4. **Wait.** The bobber sits until a bite. Rod and bait shorten the wait. It may twitch once or twice first: a nibble, which is not the bite. Pressing during the wait, nibble or not, pulls the line in empty.
5. **Hook.** The bobber goes under with a splash and a mark shows over it. The player presses to set the hook, and a fish that is not hooked in time leaves. The bite gives a tell: the size of the splash says how heavy the fish is, and the bobber moves the way that fish fights. Neither says how rare it is.
6. **Reel.** The horizontal bar fight (section 5).
7. **Reveal.** Species, weight, variant, and whether it is new to the book. A fish that gets away is never named.
8. **Decide.** Sell it, keep it for the aquarium, use it for crafting, trade it, or offer it at a shrine.
9. **Upgrade.** Rods, boats, tanks, enchants, access to the next area.

### Fish one can see (task 5.44)

Decided: outlines swim in every water for a few minutes, alone or in schools of 5 to 15; an outline is shared by several fish, none is chosen before the cast, and Skyglass Flats stays something of its own, where all fish are seen and stalked. Elsewhere it is an extra: whoever casts where they stand fishes exactly as well as before. The numbers are proposed.

- **Five outlines,** by what one would see from above: small fry, always in a school of 7 to 15; a fair-sized fish, alone or 5 to 8 together; a long, thin one; a broad, round one; and now and then a **great dark shape** almost four metres long, about one in fourteen of those that come. In each water every outline stands for two fish or more. The great one stands for the heaviest of its Rare fish and rarer.
- **Two or three about each player,** a few more for a crowd, each for two and a half to five and a half minutes. Dawn, dusk, rain, fog and spring bring more; wind, storms, night and winter fewer. Which come follows from what bites at that hour, so a player who watches learns when eels are about. Small fry like the shade of a dock, the foot of a fall and the shore; a great one keeps to open water.
- **A cast beside one** makes the fish of that outline four times as likely beside the others of their rarity, and no rarity likelier, so it is a choice of a fish and not of a price. The bite comes after 0.85 of the wait, which pays for walking to it; it never adds up with a shoal or a light. A great one also brings luck of 1.5 times, inside the limit of 2 times for all luck of the moment, and makes a Giant eight times as likely.
- **One fish turns to the bobber** and is that line's alone. A single one belongs to whoever tempted it first; a school has a fish for everybody, one fewer with each bite, and breaks up when two are left. Pulled in before the bite, it goes back. What bites may still be another fish: the outline makes a kind likelier, never certain.
- **They notice things.** A boat under way sends them down, and so does a great fish of a hunt. A school parts round whoever wades into it and round a bobber, and closes behind.
- **None** in the waters that are there for a moment, are carried about or lie over cloud; the list with its reasons is in `packages/content/src/secret/passers.ts`. Lava has them.
- **Learning it:** the ring that shows where a cast lands grows green beside one, and the first time a line says why. Old Bascombe has a word on it. The book says with a fish's hours what it looks like in the water.

`pnpm places seen` plays every place by somebody who never casts beside one, half of the time and always. Always brings between 4.5% fewer and 4% more coins, and between 6% fewer and 1% more XP; only in Windfall Orchard, where it means leaving the fallen fruit, is it worse. The other tables of section 7 are of casts beside none.

Proposed timings for an active player:

| Stage      | Seconds per catch | Catches per hour |
| ---------- | ----------------- | ---------------- |
| First hour | about 33          | 110              |
| Mid game   | about 24          | 150              |
| Endgame    | about 20          | 180              |

Proposed: with the starter rod a bite comes after 11 to 21 seconds, and a rod's Lure takes its percentage off that. The wait never drops below 2.4 seconds. (Until 2026-12-29 it was 14 to 26, and 3; the owner asked for bites about 20% sooner. With the faster reel below, players of every level land about 16% more fish in an hour, and earn that much more XP and coins.) Fisch let waits reach zero and then had to invent new stats to replace the one that ran out.

Proposed numbers for the cast and the bite, first-pass and to be tuned by the owner's hand:

- A cast lands 2.5 metres away with no charge and 9 metres at full charge, which takes 1 second of holding. The bobber is in the air for 0.6 seconds.
- A wait has up to 2 nibbles, each somewhere between a fifth and four fifths of the way through it, and at least 2 seconds apart and from the bite.
- The player has 1.5 seconds to press at the bite. The server allows a quarter of a second more for the message to arrive.
- **Rarity at the bite (built, task 5.93).** From Rare up the mark over the bobber stands in the rarity's colour under a sign of its own shape, a few sparks of that colour go up, and a sound says the same: one more rising note for each rarity up to Mythic, and for the four past it a thing that nothing else in the game sounds like. The sign never blinks, and with a steady mark nothing does. Others see only the splash.
- **A fish let go makes the next one come later,** by what is left of seven and a half seconds since its bite, whether it was missed, walked away from or hooked and dropped; whoever fought it out waits no longer. Without that, leaving every plain fish alone would bring up to a third more coins an hour from the Fen on (proposed; `pnpm choosy`).
- The splash has three sizes: under 400 grams, up to 3 kilograms, and heavier.
- Walking away calls off a cast or a wait. It does not let go of a fish that has bitten.

Which water a bobber lands in comes from the island's map in the game data (`packages/content/src/maps`): outlines of Harbour and Rocks water, and Shallows everywhere else. A bobber that lands on land or on a dock is refused. On the island as it stands, the Harbour is around the dock, the Rocks are to the east, and the Shallows are everywhere else.

### The fish bag

**Decided:** limited and upgradeable. **Proposed:** it starts at 30 fish and grows to about 200 through coin upgrades. A boat adds no space: boats are for travel (the owner, 2026-12-22). A full bag means a trip to a merchant, which every area has. Bag space is never sold for real money.

**Decided (task 1.10):**

- **Fish are sold at a merchant.** The player stands at the merchant's stall; the server checks they are there. On Lanternquay the merchant is the fish stall on the arrival quay.
- **A full bag stops casting.** The cast is refused with a message saying the bag is full, until the player sells a fish or lets one go. A catch is never lost to a full bag.
- **Selling:** one fish, or the whole bag at once. A fish marked as a favourite is never sold by "Sell all", and cannot be sold or let go until it is unmarked. Selling a fish of Rare or above asks first.
- **Rods are kept.** A bought rod is the player's for good, and any owned rod can be taken up from the bag anywhere, outside a cast. Rods are bought at the tackle shop on the rise.

**Wares in the world (first version, task 5.101).** At every tackle shop, bait stall and coat stall two to five of the things sold there stand on it or by it as they look, and the nearest has its name and price over it. Pressed, or by the button of the shop, the shop opens on that thing. A bait lies in a bucket, a jar or a basket, and its picture is on the tag. They are for the eye only: nobody walks into them, and a rod that waits for a deed stands by its giver instead.

**Clearer places (first version, task 5.101).** One picture for each trade (fish bought, tackle, bait, coats, a bench, post, a bed) hangs over the nearest place of its kind, between 4.5 and 34 metres off. Whoever waits for fish shows them over their name with a tick or a count; a fish not caught yet is a shadow there. A door that a tale opens within 90 metres is looked at once. The board of the day's heaviest stands where the lanes cross on Lanternquay and is wiped at midnight, by Greenwich.

**What now? (first version, task 5.106).** One window with four pages: what is nearest to being done, what bites now, what helps now, and the goal of every sea. It says nothing that the player's own book, chart and sky do not: fish still dark are counted and never named, and a fish whose hours are not told yet is not hinted at. A level that opens nothing has a line of its own. Clean catches in a row are named on the card from the third, and nowhere else but in this window; they earn nothing.

**Built (task 1.10):** the bag holds 30 fish at first (larger bags are below). A Bag button at the top of the screen (or `I`) shows the fish, newest first, with weight and worth, a Favourite button and Let go, and a Rods tab to take up an owned rod. Standing at the fish stall shows "Sell fish", and at the tackle shop "Tackle shop", as the wardrobe does. Letting a fish go asks first. The bag size, the merchant and rod shop places and the rarity from which selling asks first are game data in `packages/content`. Every coin change is a line in the coin ledger.

**Decided (task 2.6): larger bags.** Six more, bought with coins at the tackle shop, in order, the later ones from a level. A bag only makes room: it is not seen on the character, never sold for real money, and never taken away or made smaller. The prices are proposed; each of the later ones is a few hours' income in the area for its level.

| Bag                   | Fish | Coins     | Level |
| --------------------- | ---- | --------- | ----- |
| Old Satchel           | 30   | Free      | 1     |
| Wicker Creel          | 40   | 200       | 1     |
| Oilskin Pack          | 50   | 900       | 8     |
| Netmender's Sack      | 65   | 8,000     | 20    |
| Dockhand's Trunk      | 80   | 40,000    | 45    |
| Barrel Pack           | 110  | 250,000   | 100   |
| Harbourmaster's Chest | 150  | 1,500,000 | 180   |

A full bag takes about 16 minutes to fill at first and about 53 with the largest, as fishing also gets faster.

**Decided (task 2.6): tools for a full bag.** The fish can be sorted by newest, value, weight or rarity, and the browser remembers which. At the fish stall the player chooses what one press sells: every fish, or only Common, or everything up to a rarity. Favourites are always kept, and Rare or special fish still ask first. Since task 5.88 those that the button would sell have a coin before their price.

### Other ways to catch

**Decided:** crab traps and boat nets.

- **Crab traps are another way to catch the same fish (decided 2026-12-22),** as whatever lives in a water can turn up in a trap there. **And nine creatures come only from a trap (decided 2026-12-23,** in place of the earlier word that there are none): they have a page of the book of their own, Pot Luck, and every other page can still be finished with a rod alone. Built in task 3.11.
  - A kind of trap is made once at the workbench and is then the player's for good, in every place they have: 1 at level 10, then 2 at 14, 3 at 22 and 4 at 26. The Wicker Pot (level 10) takes a fish every 10 minutes and holds 2 of up to 10 kg; the Slatted Pot (30) holds 3 of up to 100 kg; the Reed Cage (45) and the Ironbound Cage (60), both made in the Fen, take one every 8 and 7 minutes and hold 3 and 4.
  - It is let down 2.5 m ahead of the player, from land, a dock, beside a pool or off a boat lying still, with bait or none, and seen to from 3.5 m. It fills by the real clock, also while its owner is away, stands still when full and keeps its fish for ever. What is in it is decided from its own seed and the season each fish got in under, and bait goes only into an empty one, so nothing is won by looking first.
  - Its fish give half XP, count for the book and mastery, can be Shiny at the plain 1 in 100 and wear a coat, and bring no parts. Luck does nothing for it. They do not move the way to a certain Shiny, quests that ask to land or catch, or any board.
- **A whole school in the net (built, task 5.121; numbers proposed).** Whoever owns a net and stands still, ashore or on a boat, within 6 m of a school they can see may throw it by hand: every fish of the school that is in the water comes in, all of one Common or Uncommon kind, with a net's half XP, as far as the bag has room. Then the net dries for 15 minutes, also through a reload.
- **Boat nets (built in task 3.11).** A net is made at the workbench and hangs over the stern of whatever boat its owner sails: the Hand Net at level 22 holds 4, the Drift Net at 35 holds 6, and the Great Net at 60, made in the Fen, 8. At the helm, under way in a shoal, a button lets it down; it takes in a Common or Uncommon fish for every 3 m sailed inside the shoal and comes in when it is full, when the boat stops or when the shoal is behind it. One haul to a shoal. Net catches give half XP, count toward mastery, and are plain: never Shiny, Blessed or in a coat. The bag is their limit.
- **A diving bird (task 5.45, Proposed but for the bird itself, which the owner chose):** the plummet, the first way of fishing that is aiming at a fish. Hold, and it flies out over a mark, out to 12 m and back, while the player turns with the fish they mean; let go, and it drops; when the water shines, one press calls it up. Too early, and it has nothing; too late, and it has eaten it and looks at you.
- **Animals won by kindness (task 5.48, decided 2026-12-23 that they have levels and small powers; the rest Proposed):** ten that live aboard, each met once at a place that stands: the Quay Cat (Lanternquay), the Rain Duck (Drizzle End), the Barnacle Pup (off Gullwing Bar), the Stair Tortoise (Coral Steps), the Moth Fox (Mothwick Wood), the Ferry Dog (Mistmere Fen), the Bluff Goat (Kitehook Bluff), the Hearth Newt (Emberjaw Caldera), the Usher Penguin (Frostspire Reach) and the Tray Sloth (Swelter).
  - Each wants one small thing first: that one stands still, sits down, turns one's back, bows, follows, or lets the boat lie. Then it is fed what its kind loves on three to five visits, eight real hours apart. Never bought, never by chance, and none goes hungry or leaves: a meal is a treat and not a duty.
  - One goes along, the others lie about on the boat, as many as it has room for. Everybody sees them and may stroke them. A name goes through the filter of the chat; whoever gives a bad one is reported as a player.
  - Nine hats, earned and never bought: one is free, seven are for half of an area's page in the book, and the crown is for ten species landed as Giants.
  - Ten levels, by fishing beside it (1 a fish) and by meals (12). Each gives one small thing, at its last level: Lure +4, Calm +8 in rain, 8% more parts, a fish that naps longer, 20% more of fish outside their hours, 3% more XP, bait kept at 8%, a start of 4% on the reel, Control +3, a clean catch that forgives 20% more. No luck, no coats, nothing Shiny or Blessed. `pnpm pets` holds each at 6% of coins and XP an hour or less, so that nobody has to swap the dearest for the best.
  - It is won, never bought: an errand of Philippa Stint, deputy lookout of Long Legs, from level 26. It comes along from her second step on, so that it is learned before it is one's own. It sits on the shoulder, and on the stern of one's own boat, and others see it. Its name comes out of a list of sixteen. Three more plumages are earned: 40 fish brought up, five kinds of its page, all nine.
  - It takes what one sees: the kinds of that outline, at the plain odds of each rarity, none whose species grows past 3 kg, never a Giant and never from under a great shape. Half XP. A fish may be Shiny or in a coat at the plain odds.
  - Nine **skimmers** come only with it, on a page of their own, Off the Top: quick ones that draw a wake over the water and to which a bobber is nothing. Everybody sees them, and they come by sooner for whoever has a bird that is ready.
  - It is good for six dives and feels like one more every two and a half minutes, by the real clock, so that it is a change from fishing. An hour of it brings 3 to 7% of what a rod of the level does in coins and 2 to 5% in XP, on top; without any rest it would be 29 to 77% (`pnpm places bird`).
  - A splash that hits nothing sends off what is just beside it, and a school lets itself be dived into twice. Fish that have turned to somebody's line are left alone, and so is their school. It does not go out in a storm, indoors, over lava, from a boat under way or with a line out.
  - Its fish count for the book and mastery, as those of traps do, and not for quests that ask to land or catch, for the way to a certain Shiny, for any board or for jobs of landing or selling. The week has a job of its own for whoever has the bird: ten fish brought up.

## 5. The reel

**Decided:** a horizontal track. A fish marker moves along it. Holding the input pushes the player's bar one way; releasing lets it drift back. Progress fills while the fish is inside the bar and drains while it is outside. One input, so it works with a mouse button, the space bar or one thumb.

**Decided:**

- Any fish gets away if progress empties. There is no floor. Common and Uncommon fish are the easiest to land: slow, and quick to fill.
- A fish moves the same from the first second of a fight to the last. Its stamina sets how long the fight is.
- A **clean catch** forgives a moment outside the bar. It gives 1.5 times XP and a small boost to variant odds.
- **Quick-reel (decided with task 2.3).** From mastery tier 3, a Common or Uncommon fish is landed the moment it is hooked, with no reel fight, and counts as a clean catch. It is always on once earned, with no switch. Rarer fish are always fought. The bite and the press stay: the player learns it was a mastered fish only when it comes in.

**Proposed numbers,** first-pass and to be tuned by hand once the fight can be played:

- The fight moves in 60 fixed steps a second.
- The bar is 30% of the track, 0.3% wider for each point of Control, and never above 60%. Holding speeds it rightward and letting go speeds it leftward, both at 3 track lengths a second each second, up to 1.2 track lengths a second. It bounces off each end with a quarter of its speed.
- Progress starts at 30% and cannot fall in the first second. Filling from empty takes 3.75 seconds for a fish of no stamina and 31.7 for one of the most, with the fish inside the bar throughout. It falls five sixths as fast as it fills. (The owner asked on 2026-12-29 for a bar that fills about 20% faster. It is lost no faster than before. The grip on a great boss is a bar of its own and stays as it was.)
- A clean catch allows the fish outside the bar for 8% of its fill time, and never less than a third of a second: 0.35 seconds for the quickest fish, less than 1 second for a Rare, about 2 for the Tidewarden. The first second does not count.
- A fish not landed in 2 minutes gets away.
- Each point of Calm takes 0.5% off how far and how fast a fish moves, down to half.

**Proposed rules:**

- Beginners start with a wide bar. Stardew Valley's creator has said its fishing starts too hard; Fishly starts easy and tightens by species.
- An accessibility option switches between holding and tapping to toggle.

**Behaviours.** Each species combines one to three of these with its own tempo and stamina.

| Behaviour | What the marker does                                         |
| --------- | ------------------------------------------------------------ |
| Drifter   | Slow, smooth wandering                                       |
| Darter    | Short pauses, then a fast jump to a new spot                 |
| Diver     | Keeps pulling toward one end of the track                    |
| Sulker    | Sits still, then bursts away                                 |
| Feinter   | Starts one way and reverses                                  |
| Circler   | Steady back-and-forth rhythm that speeds up                  |
| Leaper    | Leaves the water for about half a second and lands at a mark |
| Thrasher  | Rapid small shakes that make the edges of the bar unreliable |

All eight of these are built (the last four in task 2.11). **Decided (2026-12-22):**

- **Who has the new four:** fish of Rare and up in every place, each given the way that suits it. Common and Uncommon fish keep the first four, so the early game plays as it did.
- **A leap neither wins nor loses.** Progress stands still while the fish is in the air. Arrowheads on the track show where it will land, and the test is to have the bar there in time.

**A perfect cast** (task 5.79, built 2026-12-25): let go between the two gold ticks, 86% to 96% of the meter, and the bite comes a tenth sooner, with a sparkle and a sound. Missing it, or holding on to the end, costs nothing. The room judges it. Not for kites, lines let down or great fish.

**Potions and daft drinks** (task 5.79, built 2026-12-25): Nell on the first beach and the keeper of every inn pour them. Clover Fizz gives a quarter more luck, under the cap of twice in all; Ginger Hurry shortens waits by 15%; Tall Order makes Giants half as likely again; each for ten minutes by the clock, awake or away. They cost 40 to 60 coins and 4 to 5 more a level, or two common parts, and never money. Two of a kind do not add up. Jig Juice sets one dancing and Statue Squash turns one to stone until they walk, 15 coins each. **The hardest titles shimmer** (the whole book, an unhurt boss, the last rank of a crew, level 200 and up, 200,000 points for a guild, mastery of a Mythic or rarer), and hold still for whoever asked for less flashing. **Each place has a phrase of music** (task 5.34), six quiet notes made from its mood and name, heard on arriving and not again within five minutes of being there.

Proposed details: about two in three of a Feinter's moves begin with a false start; a Circler makes six swings, each quicker, then gathers itself; the bobber is pulled out of the water when a fish leaps. The bite shows each in its own way, as it does the first four.

**Fourteen more for late waters** (tasks 5.33 and 5.95, built 2026-12-25; proposed numbers in `packages/content/src/secret/fight.ts`). Fish of Rare and up beyond the first areas have them, about 55 in all; none of Lanternquay was changed. Each says on the bar what is coming before it bites, and a line of words under the bar says it too, with whatever slows the bar just then. **What they do to the climb** (2026-12-25): no Common or Uncommon fish has one, so the first rod still lands Commons clean half the time (50.3% for a steady player), a player who never touches the reel lands at most 6 in 100 of them with the best rod, every enchant pool stays in its band, and by `pnpm economy` before and after, the collector is at level 300 after 295 hours instead of 297 and the fisher after 359 as before.

| Behaviour  | What it does                                                | What tells it                            |
| ---------- | ----------------------------------------------------------- | ---------------------------------------- |
| Skater     | Slides on past where it aims                                | A gold mark where the slide ends         |
| Froster    | Leaves frost where it lingers; the bar is slow on it        | White stretches of the track             |
| Burrower   | Digs in and is out of sight for a moment                    | Crumbs under it, then a bump about there |
| Bolter     | Is elsewhere at once                                        | Arrowheads that blink there first        |
| Rider      | Brings gusts that carry the bar                             | Streaks one way, thin before thick       |
| Pair       | Two markers, both to be held                                | Two small fish on one line               |
| Swaller    | Swells and shrinks; small, it is held only by the middle    | Its size, and two ticks on the bar       |
| Shoulderer | Shoves a bar that has it only at the end                    | Shoulders, and ticks where it is safe    |
| Doubler    | Has a double                                                | Only the real one makes ripples          |
| Listener   | Moves on when the bar is worked; lies still for quiet hands | Its ears, up while it listens            |
| Singer     | Goes from note to note of a tune that comes round again     | A note at the next place, and the sound  |
| Bower      | Bows now and then, and the line fills twice as fast         | Gold under it before and in the bow      |
| Shier      | Starts away from a bar that comes at it fast                | A mark beside it as it starts            |
| Slipper    | Slips toward the end of the bar it is nearer to             | Drops about it                           |

**A move of its own for each of the 15 Mythics,** first after four seconds and then every eight to eleven, with nearly a second's warning. Good for whoever is on it: Harbourlight's lamplight, Godsash's sunbeam, Fairweather's fair spell, Isleback's swell, The Little Sleeper's doze. Something to do for a gift: Bourdon's three tolls, Threadbare's loose thread, The Answer's question, Longvigil's candle, First of All's light to be kept with from end to end. To be got through: a cloud, wing dust, a new moon, a downpour, and Quittance's ledger, in which gain and loss both count double. A player at Control and Calm 15 lands every one, mostly sooner than without its move (Harbourlight in 24 seconds, not 34).

A fish with several behaviours keeps to one for 2.5 to 5 seconds, then changes. A wandering fish turns back toward the middle of the track, because a bar left alone rests against an end and a fish that lingered there would be landed by a player who is not playing.

Experts should be able to name the fish from its movement before the reveal. The same behaviour drives how that species swims in the aquarium.

**Bosses** use the same bar with phases: the behaviour set changes at progress thresholds, and the fight lasts 60 to 120 seconds.

**Typical lengths:** Common 4 to 8 seconds, Rare 10 to 20, Legendary 20 to 40.

`pnpm reel` plays every fish with stand-in players that steer toward the fish and differ only in how late they see it. With the Quayside Rod, one that sees the fish a quarter of a second late takes 3 to 5 seconds on a Common fish, 6 to 8 on an Uncommon, 14 on a Rare, 16 on the Wickfish and 33 on the Tidewarden, and lands all of them. One that sees it 0.4 seconds late lands them all as well, but takes 80 seconds over a Tidewarden. A player who never steers lands at most 3 in 100 of any fish. At Coral Steps the one a quarter of a second late takes 5 to 8 seconds on a Common fish, 7 to 14 on an Uncommon, 12 to 18 on a Rare, 25 and 30 on the two Epics and 37 on the Noonshadow Ray. The Godsash, with the Lamplighter Rod, takes 35. These are a guide to which fish are harder than which, not to what a person will score.

## 6. Fish

### Rarity

**Ten tiers for fish, and tiers for things (decided 2026-12-23, task 5.113).** Above Mythic come **Exotic** with a black aura, **Prismatic** with a rainbow one, **Secret** and **Divine.** Rods, bait, bobbers, crafting parts, charms, boats, looks and decorations have the same tiers and colours, with **Trash** below Common for things alone; a fish is never trash. No fish that exists changes its tier or price.

**Built (task 5.113; the numbers are proposed): the four past Mythic are wonders.** Luck alone brings one, and nobody needs one: a wonder stands under its page in the book and is not counted on it, and no page, prize, rod, errand, part or weekly job may ask for one (the content check refuses it). It comes only to a line in a hand, never into a trap, a net or a bird, no outline is ever its own, and its chance is taken from the Common fish of the one water it lives in, so that no other fish is a hair rarer for it. In a hall it earns what a Mythic does.

| Wonder              | Tier      | Where                                     | Weight, kg        | Worth, about | Prefers          |
| ------------------- | --------- | ----------------------------------------- | ----------------- | ------------ | ---------------- |
| Blackdamp           | Exotic    | Warm Shore and Slowfire, Emberjaw Caldera | 40 to 160         | 7,500        | Dusk, night      |
| Sundog              | Prismatic | Under the Floes, Frostspire Reach         | 30 to 120         | 10,000       | Dawn, day; clear |
| The Great Low       | Exotic    | The wild sea of the Stormcrown Isles      | 30,000 to 60,000  | 8,900        | Storm, wind      |
| The Whole Rest      | Prismatic | The whirling sea of the Sunken Choir      | 45,000 to 85,000  | 12,000       | Dusk, night      |
| The Counterpane     | Divine    | His water, the Godsdeep                   | 70,000 to 120,000 | 28,500       | Night            |
| What Was Quiet      | Secret    | The hush of the Late Isles                | 55,000 to 100,000 | 12,800       | Fog, clear       |
| Last Ferry Home     | Secret    | The harbour of Lanternquay, for any rod   | 5 to 9.5          | 12,000       | Night            |
| Barefoot            | Secret    | The lagoon of Coral Steps, for any rod    | 5 to 9.5          | 12,000       | Night            |
| Somebody Home       | Secret    | The Drowned Lanes of the Fen, for any rod | 5 to 9.5          | 12,000       | Dusk, night      |
| Ninth Wave          | Secret    | The open sea, all of it, for any rod      | 5 to 9.5          | 12,000       | Wind, storm      |
| Undelivered Morning | Divine    | The melted sky, Frostspire Reach          | 60 to 240         | 25,000       | Night, dawn      |

A giant counts neither for the stone of the Weighhouse, nor for a job of the week that asks for kilograms, nor as the heaviest catch of the day: nothing else could be measured against it.

Each tier has an aura of its own whatever the fish wears: black with a thin cold rim that shows on a night sea, seven bands of colour that run outward, moonlight with signs in it and what the fish was a moment ago, and a sunrise. It is held up for 8 to 12 seconds, two to three of them before its card, has a sound that nothing else makes and is told in chat; a Secret or a Divine one also puts a banner before the whole sea. Every fish that is made after a real one, or after a real thing, carries one true fact (`fact`, 80 letters at most), told in the book once it is caught: 236 of them (task 5.94).

**Built (task 5.113): the tier of a thing follows from the climb, and nobody writes one down** (`packages/content/src/tiers.ts`). The eight areas have the first eight tiers, from Common at Lanternquay to Prismatic in the Godsdeep, and a thing has the tier of where on that climb somebody comes by it: by its level, or, for what is only looks, by when a tenth of all the coins earned so far would pay for it, or by what earns it, in hours of fishing. What is seldom found, comes by luck or is won from a boss stands a step or two higher. Rods, bait, bobbers, charms, parts, relics, boats, bags, traps, nets, decorations and every style of a look have one. The name of a thing stands in its tier's colour with its mark in the bag, the shops, at the bench, in trades, at the altar, the kiln, the wardrobe, in the hall, on the catch card, on the player panel and in chat. All eleven colours have a contrast of at least 4.5 on the panels, measured by a test. A tier changes nothing that a thing does.

**Trash** is two new things, a Bent Hook and an Odd Boot, beside one fish in 30 at Lanternquay and out at sea. Neither is a prize or in a chest; the bench turns four hooks into five Silver Minnows and three boots into twenty Lugworms. Nothing that players own already became Trash.

Split for one launch area of 17 species (it was 19 until the two trap creatures were dropped, 2026-12-22):

| Tier      | Species per area |
| --------- | ---------------- |
| Common    | 5                |
| Uncommon  | 5                |
| Rare      | 3                |
| Epic      | 2                |
| Legendary | 1                |
| Mythic    | 1                |

Eight areas give 136 species, and the open sea has 12 more. The three bosses are a seventh tier, Primordial, on top of that.

Proposed chance of each tier on a plain cast, and the most that luck can raise it to:

| Tier      | Plain chance | Most with luck | XP, times the area base |
| --------- | ------------ | -------------- | ----------------------- |
| Common    | 60%          |                | 1                       |
| Uncommon  | 28%          | 50%            | 1.5                     |
| Rare      | 9%           | 20%            | 3                       |
| Epic      | 2.4%         | 6%             | 6                       |
| Legendary | 0.5%         | 1.5%           | 15                      |
| Mythic    | 0.1%         | 0.4%           | 40                      |
| Exotic    | 1 in 4,000   | twice that     | 60                      |
| Prismatic | 1 in 6,250   | twice that     | 80                      |
| Secret    | 1 in 10,000  | twice that     | 100                     |
| Divine    | 1 in 25,000  | twice that     | 150                     |

When a water has no fish of a tier that the rod can hook, that tier's chance is shared among the rest. Lanternquay's base XP is 19, the open sea's 22, Coral Steps' 26 and Mistmere Fen's 28. A catch whose reel progress never drops pays one and a half times the XP.

### How a fish is drawn

Proposed, and built as a first version in the visual demo.

- Every fish is a 3D model built in code from one entry of data: body length, height, thickness, where it is tallest, how blunt the head is, the tail shape, the fins, four colours and a pattern (plain, stripe, bars, spots, dots or net). A new species needs no modelling.
- A species may also have what most do not: a height drawn point by point, a bump on its brow, a horn, quills, a squared body, a curved body, eyes set high, a second back fin, fans, rays or wings for side fins, painted bands, or eight arms (added with task 2.10).
- An animal that is not a fish is made of **parts** laid on a body, in any mix (added with task 2.12): a bill (sword, saw, hammer or a curl of teeth), flippers, legs, claws, feelers (whiskers, horns and tusks too), feathery gills, a shell (dome, spiral, turret or fan), a wavy hem, tentacles, a star's arms and a lit lure. It may also have flukes or a shark's tail, eyes on stalks, on a hammer's ends or both on one side, beat its tail up and down, hold still, or turn its face to whoever looks. There is a sample of each of 39 kinds of animal to start from.
- The catch card, the book and the bag show a **portrait**: the model drawn by itself as a small pixel picture with a one-pixel dark outline, under fixed lighting, so it looks the same at any time of day. Every portrait fills the same frame whatever the real size of the fish; the weight says how big it is.
- A fish on the line is drawn at least 0.8 metres long so that small fish can be seen at all. This is larger than life.
- **Shiny look:** every colour is turned to the opposite hue, a band of light runs down the fish every couple of seconds, and it sparkles. The card also says "Shiny" in words, so it never depends on colour alone.

**Decided (2026-12-22), and built in task 2.12:** the generator draws every kind of sea creature in Fisch's list of fish, in Fishly's own designs: sharks, whales, turtles and other reptiles, jellies, squid and nautilus, crabs and shrimp, shells and snails, stars and urchins, upright seahorses, and worms. The five fish Lanternquay still lacks, its Mythic among them, were written with it. A player who has already finished that page keeps its charm and bobber.

### What defines a species

A species is one entry of data in `packages/content`, in two halves.

- **Public,** which the browser downloads: name, area, rarity, the hint the book shows before it is caught, weight range, price per kilogram and look.
- **Secret,** which only the server reads: which of its area's waters it lives in, its share of catches among fish of the same tier, its preferences for time of day, weather and season, and how it fights (one to three behaviours, a tempo and a stamina). It also holds which baits it likes.

**Decided:** the secret half stays on the server. The book is meant to reveal a fish's conditions and odds as the player masters it, and that only works if the answers are not in the game's files for anyone to read. The server sends each player what their mastery has earned.

**Decided:** fish get stranger with rarity. In every area the Common fish are plausible fish with invented names, and the rarer a fish, the more it shows the touch of the sleeping gods, so a rare catch is recognised at a glance. In Lanternquay that touch is lantern light.

Each area has a few kinds of water. Lanternquay has shallows, harbour and rocks. Every water must have a Common fish with no preferences, so a cast always has something to catch.

Preferences shift odds; they do not lock fish out. A fish at the wrong time of day is much less likely, not impossible: proposed, it keeps a quarter of its usual chance for each preference it misses, and what it gives up goes to the other fish in that water. Hard locks are saved for a few landmark fish. This keeps every session productive.

**Built (tasks 5.96 and 5.120.1; the numbers are proposed): every fish from Uncommon up is a small riddle,** with two things at least that it likes: a bait, and an hour, a sky or a season. Of the 132 Common fish 33 like an hour or a sky besides their bait, which is every one that can: each water keeps one Common fish that minds nothing, and 110 of the 148 waters have only one Common fish. So half of them, as once planned, cannot be reached without taking the free one away (counted with task 5.96). A liking that a fish got after players knew it without is `even`: it is mild, about twice as likely in its hours as out of them, and takes nothing away over the days. What such a fish gives up outside its hours it has back within them, at the cost of the plain Common fish of that water alone, so every other fish bites exactly as often at every hour as before. A test holds each rarity in each water to that.

**The book tells it bit by bit:** its bait and a riddle at the first catch ("It comes once the lamps are lit, when hats come off."), its hour at 4 catches, its weather at 10 and its season at 25. This is sooner than the mastery tiers told it.

**Hunters and prey:** 21 fish live on others. Within 9 m of a school of what one eats it is a third likelier, and a great outline comes by twice as often where a school is about. Nothing says which fish hunt.

**Travellers:** four fish on a page of their own, the Wayfarers, are in another water every day of the week, by the clock (`packages/content/src/travellers.ts`), and nine people say where one is today or will be tomorrow. Caught three times, the book has its whole round. The Journeyman Salmon (Uncommon) keeps to the early waters; Poste Restante (Rare), the Tinker Turtle (Epic) and the Big Top Ray (Legendary) go farther. The chance is out of all casts there that day (4%, 2.5%, 1.2%, 0.5%), off the Common fish alone.

**The famous one among its kind:** ten Common and Uncommon species have one with a name, one in 300 of them, such as Nelson the Dock Sprat. It looks its part, sells for four times the price, is told in chat and has a line in the book. It is kept as a coat is, but is counted among none, and nothing brings it sooner.

**What one calls out (task 5.94):** the catcher shouts something over the fish, in a bubble that those near read too: about 160 lines by how rare it is, what animal it is and what is special about it, in capitals from Legendary up, never the same twice running. The room picks it. Mute and block hold for it.

### The first fish

Lanternquay's 17: 12 written for milestone 1, and five with task 2.12, a crab, a jellyfish, a turtle, a nautilus and a whale. Names are placeholders. The charm and the boat that this page earns still ask for 12 fish, as before, so nobody who was on the way to them has further to go. The bobber asks for all 17.

| Fish            | Tier      | Weight, kg   | Coins per kg | Water             | Prefers          | Fights as                |
| --------------- | --------- | ------------ | ------------ | ----------------- | ---------------- | ------------------------ |
| Pier Darter     | Common    | 0.05 to 0.3  | 45           | Harbour           |                  | Darter                   |
| Dock Sprat      | Common    | 0.02 to 0.12 | 68           | Harbour           |                  | Drifter                  |
| Tide Gudgeon    | Common    | 0.04 to 0.25 | 54           | Shallows          |                  | Sulker                   |
| Pebble Perch    | Common    | 0.15 to 0.9  | 24           | Rocks, shallows   |                  | Diver                    |
| Bollard Crab    | Common    | 0.06 to 0.4  | 38           | Rocks, harbour    |                  | Sulker, drifter          |
| Lantern Bream   | Uncommon  | 0.3 to 1.6   | 26           | Harbour           | Dusk, night      | Drifter, sulker          |
| Reed Lancer     | Uncommon  | 0.4 to 2.4   | 17           | Shallows          | Dawn, day        | Darter, diver            |
| Kelp Wrasse     | Uncommon  | 0.25 to 1.4  | 29           | Rocks             | Day              | Drifter, darter          |
| Rain Mullet     | Uncommon  | 0.5 to 2.8   | 14           | Shallows, harbour | Rain, fog, storm | Diver                    |
| Lampshade Jelly | Uncommon  | 0.3 to 1.8   | 23           | Harbour, rocks    | Dusk, night      | Drifter                  |
| Moonscale Gar   | Rare      | 1.2 to 6     | 24           | Harbour, rocks    | Night            | Feinter, sulker          |
| Brass Gurnard   | Rare      | 0.8 to 3.6   | 36           | Rocks, shallows   | Dawn, dusk       | Thrasher, diver          |
| Bellback Turtle | Rare      | 2.5 to 9     | 14           | Shallows          | Dawn, day        | Circler, diver           |
| Wickfish        | Epic      | 1.5 to 7     | 60           | Harbour           | Dusk, night      | Circler, darter, drifter |
| Vesper Nautilus | Epic      | 1.2 to 5     | 88           | Rocks             | Dusk             | Feinter, drifter         |
| Tidewarden      | Legendary | 9 to 32      | 42           | Rocks             | Dawn, night      | Circler, diver, sulker   |
| Harbourlight    | Mythic    | 110 to 280   | 28.5         | Harbour           | Night, fog       | Leaper, diver, sulker    |

**Decided:** four of them also have a season, gently: Reed Lancer in spring, Kelp Wrasse in summer, Brass Gurnard in autumn and Moonscale Gar in winter. Out of its season a fish keeps 60% of its chance, not the quarter a missed time or weather leaves, so a season never spoils a session.

### The fish of the open sea

**Decided (task 2.9):** 12, on a page of their own. Names are placeholders. Some have a season too, at the same gentle 60%.

| Fish               | Tier      | Weight, kg     | Coins per kg | Water          | Prefers             | Fights as                |
| ------------------ | --------- | -------------- | ------------ | -------------- | ------------------- | ------------------------ |
| Wake Herring       | Common    | 0.1 to 0.6     | 30           | Channels       |                     | Darter                   |
| Ropeback Mackerel  | Common    | 0.4 to 2.4     | 7.4          | Channels, deep |                     | Drifter, darter          |
| Hullhead Cod       | Common    | 0.8 to 5       | 3.7          | Reef, deep     |                     | Sulker                   |
| Spindrift Flyer    | Uncommon  | 0.2 to 1.3     | 34           | Channels       | Wind, clear, storm  | Darter                   |
| Anchor Grouper     | Uncommon  | 8 to 60        | 0.76         | Reef           |                     | Sulker, diver            |
| Longhaul Tuna      | Uncommon  | 14 to 90       | 0.5          | Channels, deep | Dawn, day, summer   | Drifter, darter          |
| Fathom Eel         | Uncommon  | 2 to 14        | 3.1          | Reef, deep     | Dusk, night         | Diver                    |
| Sabrejaw Barracuda | Rare      | 6 to 42        | 3.9          | Channels, reef | Dawn, dusk          | Darter, feinter          |
| Sailmaker Marlin   | Rare      | 60 to 280      | 0.56         | Channels, deep | Wind, clear, spring | Leaper, diver            |
| Moonbell Opah      | Epic      | 30 to 150      | 3.1          | All three      | Night, winter       | Circler, drifter, sulker |
| Nightwake Shark    | Legendary | 160 to 640     | 2.6          | Deep           | Dusk, night, autumn | Thrasher, diver, darter  |
| Isleback           | Mythic    | 1,000 to 3,400 | 2.6          | Deep           | Dawn, day           | Sulker, diver, thrasher  |

The Isleback weighs a tonne or more, so no rod of Lanternquay's hooks it. It waits for a rod from Coral Steps, whose Strength must be 1,000 kg or more. A fish that would be longer than a boat is drawn no more than 3.75 m long, tail and all, when it is held up.

### The fish of Coral Steps

**Decided (task 2.10):** 17, on a page of their own, each with an outline no other fish has. Each is drawn from a real animal, listed in `docs/research/coral-steps.md`. Names are placeholders, and what each prefers and how it fights are proposed.

| Fish               | Tier      | Weight, kg   | Coins per kg | Water            | Prefers             | Fights as                |
| ------------------ | --------- | ------------ | ------------ | ---------------- | ------------------- | ------------------------ |
| Stepskipper        | Common    | 0.02 to 0.12 | 133          | Pools            |                     | Darter                   |
| Clingcap           | Common    | 0.01 to 0.08 | 210          | Pools            |                     | Sulker                   |
| Masonbeak          | Common    | 0.5 to 4     | 4.7          | Lagoon           |                     | Drifter                  |
| Sunbrick           | Common    | 0.1 to 1.2   | 16           | Lagoon           | Day                 | Drifter                  |
| Newelnose          | Common    | 0.6 to 4.5   | 4.3          | Drop-off, lagoon |                     | Drifter, darter          |
| Tessera Dragonet   | Uncommon  | 0.01 to 0.04 | 910          | Pools            | Day                 | Drifter                  |
| Baluster Eel       | Uncommon  | 0.05 to 0.4  | 105          | Lagoon           | Day, wind           | Sulker, diver            |
| Templebanner       | Uncommon  | 0.1 to 0.6   | 67           | Lagoon           | Clear, summer       | Drifter                  |
| Caltrop Puffer     | Uncommon  | 0.3 to 2.5   | 17           | Lagoon           | Night               | Sulker                   |
| Keystone Trigger   | Uncommon  | 0.4 to 2.4   | 17           | Drop-off, lagoon | Dawn, day           | Sulker, darter           |
| Volute Seahorse    | Rare      | 0.03 to 0.2  | 770          | Pools            | Dawn, clear, spring | Circler, drifter         |
| Sunspoke           | Rare      | 0.3 to 1.6   | 91           | Lagoon, drop-off | Dusk, night         | Feinter, sulker          |
| Undertread         | Rare      | 12 to 95     | 1.66         | Drop-off         | Night, fog          | Diver, sulker            |
| Loosestone Octopus | Epic      | 1 to 8       | 61           | Pools            | Dusk, rain, storm   | Feinter, darter, sulker  |
| Dreambrow          | Epic      | 30 to 190    | 2.45         | Drop-off, lagoon | Day, summer         | Feinter, circler, diver  |
| Noonshadow Ray     | Legendary | 40 to 230    | 7.2          | Drop-off         | Day, clear          | Leaper, darter, drifter  |
| Godsash            | Mythic    | 120 to 270   | 27.8         | Drop-off         | Dawn, autumn        | Circler, thrasher, diver |

The smallest are worth the most by weight, because a fish's price follows its rarity. The Undertread, the Dreambrow and the Noonshadow Ray need the Quayside Rod or better, and the Godsash the Lamplighter Rod or better.

### The fish of the Scullery

**Proposed (task 5.7), built.** Six, on a page of their own that is there once one of them has been caught, so that the page of Coral Steps is no longer for anybody. They are crockery, suds and what is left in the bottom of a cup. Two waters: the great sink under the steps, and the water beside a floating cup, wherever it has got to.

| Fish          | Tier      | Weight, kg   | Coins per kg | Water            | Prefers | Fights as               |
| ------------- | --------- | ------------ | ------------ | ---------------- | ------- | ----------------------- |
| Rinsefin      | Common    | 0.03 to 0.22 | 76           | Sink, cup's wake |         | Darter, drifter         |
| Lathersnout   | Uncommon  | 0.2 to 1.6   | 27           | Sink             |         | Drifter, sulker         |
| Jughandle Eel | Rare      | 0.3 to 2.4   | 44           | Sink             |         | Circler, sulker         |
| Cupshadow     | Rare      | 0.8 to 6     | 17.5         | Cup's wake       |         | Drifter, diver          |
| Mendseam      | Epic      | 1.2 to 9     | 40           | Sink, cup's wake |         | Feinter, darter         |
| Old Dregs     | Legendary | 8 to 52      | 26           | Sink             | Night   | Sulker, diver, thrasher |

By `pnpm pacing scullery` a cast there brings about a fifth more coins than one on Coral Steps, as in the Midway Isles, and a cup's wake takes a third of the wait besides. That is what the run down the stair is worth. Its base XP is 22, below that of Coral Steps: with 26 it gave over a third more XP than any place beside it.

### The fish of the low harbour

**Proposed (task 5.8), built.** Six, on a page of their own that is there once one of them has been caught, so that the first page of the book is no longer for anybody. They are what the light of the town was the light of: a ripple, the streak under a lamp, the window over a door, a mirror, a candlestick, an evening. One water, under the market street of Lanternquay, for players from level 60.

| Fish            | Tier      | Weight, kg | Coins per kg | Prefers   | Fights as               |
| --------------- | --------- | ---------- | ------------ | --------- | ----------------------- |
| Shimmerdab      | Common    | 0.3 to 2.2 | 15           |           | Drifter, darter         |
| Quaystreak      | Uncommon  | 0.8 to 5   | 11.2         | Night     | Darter, drifter         |
| Fanlight Ray    | Uncommon  | 1.2 to 8   | 7.2          |           | Sulker, drifter         |
| Pierglass Pike  | Rare      | 3 to 18    | 9.8          | Dawn, day | Feinter, darter         |
| Girandole Squid | Epic      | 5 to 26    | 19.5         | Night     | Circler, diver, feinter |
| Duskhoard       | Legendary | 40 to 210  | 11           | Dusk      | Sulker, diver, thrasher |

Its base XP is 34. What an hour there brings is in the table of every place in section 7.

### The fish of Mistmere Fen

**Decided (task 3.3):** 17, on a page of their own, three of which bite only while the spirit bell rings and count for the page all the same. Each is a part, a person or a habit of the drowned village. From Rare up each wears a face of white porcelain, and from Epic up a mended seam of gold. Names, preferences and fights are proposed.

| Fish             | Tier      | Weight, kg     | Coins per kg | Water                     | Prefers                       | Fights as                 |
| ---------------- | --------- | -------------- | ------------ | ------------------------- | ----------------------------- | ------------------------- |
| Eavesdropper     | Common    | 0.01 to 0.08   | 236          | Lanes, green              |                               | Darter, drifter           |
| Doormat Sole     | Common    | 0.1 to 0.9     | 21           | Lanes                     |                               | Diver, sulker             |
| Thatchdrift      | Common    | 0.02 to 0.16   | 118          | Candlereeds               |                               | Drifter, diver            |
| Latchkey Tadpole | Common    | 0.05 to 0.4    | 47           | Lanes, candlereeds        | Day                           | Drifter, darter           |
| Potlid           | Common    | 0.3 to 1.6     | 11           | Candlereeds, green        |                               | Sulker, diver             |
| Rafter Catfish   | Uncommon  | 0.3 to 2.2     | 20           | Lanes                     | Dusk, night                   | Drifter, sulker           |
| Chimneyclaw      | Uncommon  | 0.08 to 0.5    | 84           | Candlereeds               | Rain, spring                  | Sulker, darter            |
| Sillwatcher      | Uncommon  | 0.1 to 0.7     | 62           | Candlereeds               | Dawn, day, clear, wind        | Darter, drifter           |
| Knockernose      | Uncommon  | 0.15 to 1.1    | 40           | Lanes, candlereeds        | Night, autumn                 | Diver, darter             |
| Lingerling       | Uncommon  | 0.08 to 0.6    | 73           | Lanes                     | **only while the bell rings** | Drifter, sulker           |
| Hushabye         | Rare      | 8 to 60        | 2.6          | Lanes, green              | Dusk, night                   | Sulker, thrasher          |
| Bellpull Gourami | Rare      | 0.4 to 2.6     | 59           | Candlereeds, green        | Dawn, day, summer             | Circler, drifter          |
| Staybehind       | Rare      | 0.5 to 3.5     | 44           | Candlereeds               | **only while the bell rings** | Feinter, darter           |
| Pilgrim Snail    | Epic      | 2 to 14        | 34           | Lanes, candlereeds, green | Rain, fog                     | Sulker, circler           |
| Wedding Guest    | Epic      | 60 to 190      | 2.05         | Green                     | **only while the bell rings** | Leaper, circler, drifter  |
| Oarfather        | Legendary | 50 to 220      | 7.1          | Lanes, green              | Fog, winter                   | Diver, circler, darter    |
| Bourdon          | Mythic    | 1,200 to 3,200 | 2.5          | Green                     | Night, wind, storm            | Circler, sulker, thrasher |

The three waters are the Drowned Lanes, the Candlereeds and the black Sunken Green, which has no Uncommon fish and so pays best. The three of the past wish for no more than a bait, so the bell never has to wait for the weather. The Reefheart Rod can hook every one of them, so nobody has to buy a rod to finish the page. **When somebody lands a Bourdon, the bell in the tower answers with a stroke of its own,** if it is not ringing or resting, and the past stands up for everybody.

**The drifting light (proposed).** About every 8 minutes a pale light settles for 5 minutes by one of nine places to stand, always on another water than the last, and fish within 2.5 m of it bite after 0.6 of the wait. It is the same for everyone, and whoever is in the Fen is told where. It does not add to the bell: the shorter wait counts.

### The fish within Mistmere and within Emberjaw

**Proposed (task 5.9), built.** Two pages of their own, there once one of their fish has been caught, so that no page that somebody has filled grew longer. Within Mistmere are fifteen, in four waters: what a supper left behind, what a bell under the water has rung into shape, what comes to a window once somebody is home, and what the black pool on the High Moss has kept.

| Fish            | Tier      | Weight, kg   | Coins per kg | Water           | Prefers             | Fights as                |
| --------------- | --------- | ------------ | ------------ | --------------- | ------------------- | ------------------------ |
| Sopling         | Common    | 0.04 to 0.3  | 65           | Kitchen         |                     | Drifter, darter          |
| Dumpling Goby   | Uncommon  | 0.3 to 1.8   | 25           | Kitchen         |                     | Diver, sulker            |
| Simmerling      | Rare      | 0.8 to 5     | 31           | Kitchen         | Dusk, night         | Darter, circler          |
| Hearthkeeper    | Legendary | 24 to 110    | 14.2         | Kitchen         | Night, dawn         | Sulker, thrasher, diver  |
| Tremolo Dace    | Common    | 0.05 to 0.35 | 55           | The second bell |                     | Darter, feinter          |
| Clapperling     | Uncommon  | 0.4 to 2.4   | 18.5         | The second bell |                     | Drifter, thrasher        |
| Overtone        | Epic      | 2 to 13      | 36           | The second bell | Dawn, dusk          | Feinter, circler         |
| Unrung          | Legendary | 30 to 130    | 12           | The second bell | Night               | Circler, sulker, feinter |
| Stepwaiter      | Common    | 0.06 to 0.4  | 48           | A lit window    |                     | Sulker, darter           |
| Windowlit Perch | Uncommon  | 0.4 to 2.2   | 20           | A lit window    |                     | Drifter, diver           |
| Latecomer       | Rare      | 0.9 to 5.5   | 28           | A lit window    |                     | Darter, leaper           |
| Porchlight Eel  | Epic      | 3 to 18      | 26           | A lit window    |                     | Circler, diver           |
| Peatling        | Common    | 0.05 to 0.35 | 56           | High Moss       |                     | Sulker, drifter          |
| Tuftback Char   | Rare      | 0.8 to 5     | 31           | High Moss       | Wind, clear, summer | Darter, diver            |
| Butterbelly     | Epic      | 3 to 17      | 27           | High Moss       | Fog, rain           | Sulker, diver            |

Within Emberjaw are sixteen: four in the warm water of the giant's ear, and three in each of his four dreams, of wool, of warm snow that falls upward, of soup and of bed.

| Fish           | Tier      | Weight, kg   | Coins per kg | Water              | Prefers     | Fights as                |
| -------------- | --------- | ------------ | ------------ | ------------------ | ----------- | ------------------------ |
| Earworm        | Common    | 0.05 to 0.35 | 47           | His ear            |             | Circler, drifter         |
| Stirruptail    | Uncommon  | 0.3 to 1.8   | 23           | His ear            |             | Darter, diver            |
| Whorlfin       | Rare      | 0.9 to 5.4   | 27.5         | His ear            | Dawn, dusk  | Sulker, circler          |
| Hearsay        | Epic      | 3 to 17      | 26.5         | His ear            | Night       | Feinter, darter          |
| Purlfish       | Common    | 0.08 to 0.5  | 33           | Dream of the sea   |             | Drifter, sulker          |
| Dropstitch     | Rare      | 0.8 to 5     | 30           | Dream of the sea   |             | Circler, darter          |
| Knitwhale      | Epic      | 20 to 90     | 4.8          | Dream of the sea   |             | Diver, drifter           |
| Flurrykin      | Common    | 0.03 to 0.25 | 68           | Dream of snow      |             | Darter, drifter          |
| Snowshoe Sole  | Rare      | 1 to 5.6     | 26           | Dream of snow      |             | Sulker, diver            |
| Hot Icicle     | Epic      | 3 to 15      | 29.5         | Dream of snow      |             | Leaper, darter           |
| Noodlewhip     | Common    | 0.06 to 0.4  | 41           | Dream of supper    |             | Drifter, darter          |
| Crouton Crab   | Rare      | 0.7 to 4.4   | 34           | Dream of supper    |             | Thrasher, sulker         |
| Latticepie Ray | Epic      | 8 to 44      | 10.2         | Dream of supper    |             | Circler, sulker          |
| Nodfin         | Common    | 0.07 to 0.45 | 37           | Dream of the night |             | Sulker, drifter          |
| Eiderdown Ray  | Rare      | 3 to 16      | 9            | Dream of the night |             | Drifter, diver           |
| Last Yawn      | Legendary | 28 to 120    | 13           | Dream of the night | Night, dawn | Circler, drifter, sulker |

By `pnpm places`, without bait and without the shorter waits by a lit window and at the end of a dream: within Mistmere 6,810 coins an hour at level 45, 3% below the middle place of its level, where the Fen itself brings 9,280; within Emberjaw 8,630 at level 60, 11,900 at 75 and 13,240 at 90, which is 15%, 23% and 6% above the middle. Nothing in them pays more than the best place outdoors of its level.

### The fish of One Root

**Proposed (task 5.117.2), built.** 17, on one page for the four caves under the old islands, which is there once one of them has been caught. Each cave gives the XP of the island above it: 19, 26, 28 and 32 for a Common fish.

| Fish          | Tier      | Weight, kg  | Coins per kg | Water                     | Prefers     | Fights as                 |
| ------------- | --------- | ----------- | ------------ | ------------------------- | ----------- | ------------------------- |
| Snuffback     | Common    | 7 to 34     | 0.5          | The First Water           |             | Drifter, sulker           |
| Bygone Bream  | Uncommon  | 8 to 46     | 0.89         | The First Water           |             | Circler, drifter          |
| Taperwhisker  | Rare      | 9 to 75     | 2.08         | The First Water           | Dusk, night | Sulker, diver             |
| Old Hundredth | Epic      | 9.5 to 160  | 3.13         | The First Water           |             | Drifter, thrasher, sulker |
| Dimling       | Common    | 0.1 to 0.7  | 25           | The Dull Pool, any colour |             | Drifter, darter           |
| Blushgill     | Uncommon  | 0.4 to 2.4  | 17           | Rose, gold                |             | Circler, drifter          |
| Verdigrim     | Rare      | 1.2 to 7    | 21.2         | Rose, green               |             | Sulker, feinter           |
| Noonday Ray   | Epic      | 4 to 22     | 20.4         | Gold, blue                | Day         | Diver, circler            |
| Sevenlight    | Legendary | 14 to 70    | 22.8         | Green, blue               | Dusk, night | Circler, feinter, darter  |
| Steepling     | Common    | 0.15 to 0.9 | 19           | The Heart of the Peat     |             | Drifter, circler          |
| Stumblefin    | Uncommon  | 0.5 to 3.1  | 13.3         | The Heart of the Peat     |             | Sulker, drifter           |
| Wickmouth     | Rare      | 2 to 11     | 13.4         | The Heart of the Peat     | Night, dawn | Sulker, feinter           |
| Tannin King   | Legendary | 16 to 90    | 18           | The Heart of the Peat     |             | Diver, thrasher, sulker   |
| Twanger       | Common    | 0.3 to 1.7  | 10           | His left and right side   |             | Darter, drifter           |
| Rustcheek     | Rare      | 3 to 16     | 9.2          | His left side             |             | Sulker, thrasher          |
| Steamfrill    | Epic      | 8 to 45     | 10           | His right side            |             | Circler, feinter          |
| Bedspring Eel | Legendary | 20 to 110   | 14.7         | His left side             |             | Darter, circler, diver    |

Nine more came with the Ice Larder and Turnturtle (task 5.117.3, proposed, built), on the same page:

| Fish           | Tier      | Weight, kg  | Coins per kg | Water         |
| -------------- | --------- | ----------- | ------------ | ------------- |
| Leftover       | Common    | 0.2 to 1.2  | 14           | The melt      |
| Bottom Shelf   | Uncommon  | 0.6 to 3.6  | 11.4         | The melt      |
| Old Preserve   | Rare      | 3 to 16     | 9.2          | The melt      |
| Midnight Snack | Epic      | 8 to 45     | 10           | The melt      |
| Tiptoe Goby    | Common    | 0.15 to 0.9 | 19           | Her lee       |
| Hush Ray       | Uncommon  | 0.8 to 5    | 8.2          | Her lee       |
| Benchwarmer    | Common    | 0.3 to 1.7  | 10           | The Fish Well |
| Bilge Ladle    | Rare      | 3 to 16     | 9.2          | The Fish Well |
| Last One In    | Legendary | 18 to 100   | 16.2         | The Fish Well |

The four of the First Rods are the heaviest fish of the first hours. The lightest of each is still within the 10 kg of a Driftwood Rod, so a first rod can hook every one of them, and no other rod may be cast there.

By `pnpm places` an hour in a cave is worth about what one on the island above it is, for a player with nothing mastered:

| Cave               | Level | Rod         | Coins, cave | XP, cave | Coins, island | XP, island |
| ------------------ | ----- | ----------- | ----------- | -------- | ------------- | ---------- |
| The First Rods     | 3     | Driftwood   | 3,060       | 3,880    | 2,610         | 3,870      |
| The First Rods     | 10    | Driftwood   | 3,060       | 3,880    | 3,640         | 4,930      |
| The Borrowed Light | 20    | Stairwright | 3,950       | 6,140    | 3,890         | 6,250      |
| The Cuttings       | 45    | Ferrypole   | 6,530       | 9,590    | 9,280         | 12,160     |
| The Springs        | 75    | Moonrake    | 12,380      | 12,590   | 9,380         | 13,680     |
| The Ice Larder     | 110   | Hundredheat | 10,610      | 13,600   | 9,490         | 13,920     |

Turnturtle, on no island, brings 10,930 coins and 13,020 XP at level 110 with the same rod, up for ten minutes of every twenty-four.

The Cuttings are reckoned with half of their lamps lit, and are as good as the other small places of those levels; the Fen itself has the better of them because its drifting light counts there.

### The fish of Emberjaw Caldera

**Built (task 4.10), names, preferences and numbers proposed.** 17, on a page of their own. Each is a thing that somebody needs for a good night: on the shore his bath and what he wears, in the Slowfire his hearth and his smithy, and in the Throat what he swallowed, what he snores and what he dreams. **From Rare up they are asleep,** with their eyes shut, all but the last, which is a toy.

| Fish            | Tier      | Weight, kg     | Coins per kg | Water            | Prefers             | Fights as                |
| --------------- | --------- | -------------- | ------------ | ---------------- | ------------------- | ------------------------ |
| Bathplug        | Common    | 0.1 to 0.7     | 23           | Shore            |                     | Sulker, diver            |
| Footwarmer      | Common    | 0.3 to 1.8     | 9.8          | Shore            | Dusk, night         | Drifter, sulker          |
| Coalbiter       | Common    | 0.4 to 2.4     | 7.4          | Slowfire         |                     | Sulker, darter           |
| Toastfork       | Common    | 0.1 to 0.6     | 29           | Slowfire, Throat | Dawn, day           | Darter, diver            |
| Hiccup          | Common    | 0.05 to 0.4    | 41           | Throat, Slowfire |                     | Darter, drifter          |
| Toothbrush Goby | Uncommon  | 0.05 to 0.35   | 115          | Shore            | Dawn, dusk          | Darter, drifter          |
| Kippertie       | Uncommon  | 0.2 to 1.2     | 33           | Shore            | Day, summer         | Drifter, diver           |
| Farrier Eel     | Uncommon  | 1 to 5         | 7.6          | Slowfire         | Rain, storm         | Diver, sulker            |
| Firedog         | Uncommon  | 3 to 14        | 2.66         | Slowfire         | Dusk, night, autumn | Sulker, darter           |
| Wheezebox       | Uncommon  | 0.6 to 3.4     | 11.4         | Throat           | Fog, rain, winter   | Drifter, darter          |
| Bolster Bass    | Rare      | 2 to 12        | 12.3         | Shore            | Night               | Sulker, circler          |
| Ladlejaw        | Rare      | 6 to 34        | 4.34         | Slowfire, Throat | Dawn, day           | Diver, thrasher          |
| Zizz            | Rare      | 1 to 6         | 26           | Throat           | Night               | Feinter, drifter         |
| Reveille        | Epic      | 3 to 15        | 29           | Shore, Slowfire  | Dawn, spring        | Leaper, darter, circler  |
| Lost Wisdom     | Epic      | 90 to 420      | 1.05         | Slowfire, Throat | Wind, storm         | Sulker, diver, thrasher  |
| The Hundredth   | Legendary | 45 to 140      | 10.2         | Slowfire, Throat | Night, spring       | Leaper, circler, drifter |
| Threadbare      | Mythic    | 1,600 to 4,200 | 1.87         | Throat           | Night, clear, fog   | Circler, diver, sulker   |

The Warm Shore takes any rod and has six of them, up to an Epic. Twelve live in lava. The free Pothook Rod can hook all but the Threadbare, so half of the page, which the Hundredheat asks for, never waits for a dearer rod. **When somebody lands a Threadbare the giant sighs,** as after the lullaby, and fish bite sooner there for everybody for three minutes.

### The fish of Frostspire Reach

Proposed (task 5.19). 26 on one page, in ten waters: the floes, the green deep under the Shin Road, the Rime Lake with a water for each of the three outlines under its ice, the bath and the black well inside his arm, and the sky in his hand, which is another water while the lantern burns. Each part's fish together give a small prize long before the page is full: a bobber, an ornament, a charm and a lamp. The two rarest belong to none of them. Where and when each bites is in `packages/content/src/secret/frostspireReach.ts`, and players work it out.

| Fish             | Rarity    |
| ---------------- | --------- |
| Hobnail Herring  | Common    |
| Lone Mitten      | Common    |
| Frostbeard Cod   | Uncommon  |
| Left Ski         | Rare      |
| Muffler Shark    | Epic      |
| Splint Eel       | Common    |
| Longdrop Sculpin | Uncommon  |
| Crampon Ray      | Rare      |
| Ropelength       | Epic      |
| Sliver Smelt     | Common    |
| Skateblade       | Uncommon  |
| Breath Char      | Common    |
| Snowglobe Puffer | Rare      |
| Undersnow Burbot | Common    |
| Icicle Pike      | Uncommon  |
| Slowthaw         | Rare      |
| Grandfather Rime | Epic      |
| Old Midwinter    | Legendary |
| Marrowbone Goby  | Common    |
| Honeycomb Shrimp | Uncommon  |
| Bathhouse Newt   | Rare      |
| Tallowblind      | Common    |
| Funny Bone       | Epic      |
| Skydrip          | Common    |
| Wishfall         | Rare      |
| The Sky He Meant | Mythic    |

### The fish of Swelter

Proposed (tasks 5.66.1, 5.66.2 and 5.123.1). Twenty-three on one page so far, base XP 36. The river is two waters by the hour: while the rain falls, and until most of it has run off, it is the risen one, where what lives in the gutters comes down. Any rod will do for seven of the first eight. The Basin is seven waters: itself, and one for each of the six roads a pour can take. The temple's pools bring the rest (task 5.66.3).

| Fish           | Rarity   | Water                |
| -------------- | -------- | -------------------- |
| Litterleaf     | Common   | The river, always    |
| Lampspitter    | Uncommon | The river, not risen |
| Rootwhisker    | Rare     | All three            |
| Gutterling     | Uncommon | The river, risen     |
| Downspout Eel  | Rare     | The river, risen     |
| Brolly Ray     | Epic     | The river, risen     |
| Padling        | Common   | Under the pads       |
| Drip-tip Angel | Uncommon | Under the pads       |

| Fish                | Rarity    | Water                                     | Bites best                                         |
| ------------------- | --------- | ----------------------------------------- | -------------------------------------------------- |
| Lidling             | Common    | The Basin, always                         | At any time                                        |
| Stairperch          | Uncommon  | The Basin with nothing poured             | Dawn and day                                       |
| Pond Porter         | Rare      | The Basin with nothing poured             | Dusk and night, rain or fog                        |
| Brimlet             | Uncommon  | Any pour                                  | Not at night                                       |
| Doormat Ray         | Rare      | The amber road                            | Day and dusk, summer and autumn                    |
| Coiljug Eel         | Rare      | The mint road                             | Dusk and night, spring and summer                  |
| Mouthful            | Epic      | The rose road                             | Dawn and dusk, rain or storm                       |
| Carafe Squid        | Rare      | The milk road                             | Night and dawn, clear or fog                       |
| Gentleman Gar       | Epic      | The plum road                             | Dusk and night, autumn and winter                  |
| Elder Shingle       | Epic      | The ink road                              | Night and dawn, fog or wind                        |
| Fivefall            | Legendary | Any road, only with five jugs in one pour | Dawn and dusk, spring and summer                   |
| What They Asked For | Mythic    | Any road, only with five jugs in one pour | Dawn and night, rain or storm                      |
| Pouter              | Common    | The pool in the Huff                      | At any time                                        |
| Cold Shoulder       | Rare      | The pool in the Huff                      | Dusk, autumn and winter, in wind, fog or clear sky |
| The Last Word       | Epic      | The pool in the Huff                      | Night, in storm, wind or rain                      |
| Chipling            | Common    | The cistern, under any rain               | At any time                                        |
| Gulletspout         | Uncommon  | The cistern in drizzle or downpour        | Day and dusk                                       |
| Misted Monocle      | Rare      | The cistern steaming                      | Dawn and dusk                                      |
| String of Pearls    | Rare      | The cistern in dew                        | Night and dawn                                     |
| Nothing Much        | Epic      | The cistern dry                           | Day and night, summer and winter                   |

Each also likes a bait. The island's own coat is **Pitcherlit**, lime with a crimson rim and lamps of mint in it: 3 times the price, on 8 in 1,000 of the island's fish. The Rainstick brings it more often.

### The fish of Old Daylight

Proposed (task 5.69.3). Twenty-two on one page. An hour there from level 140 pays about 10% more coins and 12 to 20% more XP than its neighbours (`pnpm places`). The deep of the lake is out of reach of the bank: one casts into it from the head of a beast or from the High Shelf. Everything in the tar is slow and heavy, and comes up as a black lump that one rubs clean with a thumb on its card (it cleans itself after a while, and the room has given the fish long before). The hollows hold water only on a night after the ring was full.

| Fish           | Rarity    | Water                             | Bites best               |
| -------------- | --------- | --------------------------------- | ------------------------ |
| Pumice Dab     | Common    | The bay and the rim's pools       | At any time              |
| Stone Sprat    | Common    | The bay and the rim's pools       | Day, dusk                |
| Not Home Yet   | Uncommon  | The bay and the rim's pools       | Dusk, night              |
| Hailjaw        | Rare      | The bay and the rim's pools       | Wind, storm              |
| Buckler Fry    | Common    | The pools of Fern Deep            | At any time              |
| Quilltetch     | Uncommon  | The pools of Fern Deep            | Dawn, day                |
| Regatta        | Rare      | The pools of Fern Deep            | Clear, wind              |
| Caller-By      | Epic      | The pools of Fern Deep            | Dawn, dusk; rain, fog    |
| Wicklight      | Common    | The lake and The deep of the lake | At any time              |
| Noonday        | Uncommon  | The lake and The deep of the lake | Day                      |
| Lychgate Gar   | Rare      | The lake and The deep of the lake | Dawn, dusk               |
| Slow Candle    | Epic      | The deep of the lake              | Night; clear, fog        |
| Swanless       | Legendary | The deep of the lake              | Dawn, night; fog, rain   |
| First of All   | Mythic    | The deep of the lake              | Dawn; clear              |
| Cobblet        | Common    | The tar                           | At any time              |
| Inkwell Curl   | Uncommon  | The tar                           | Night, dawn              |
| Never Hurried  | Rare      | The tar                           | Clear, fog               |
| Latch Scorpion | Epic      | The tar                           | Dusk, night; wind, storm |
| Tabletop       | Epic      | The tar                           | Day; clear               |
| Greenwake      | Common    | The hollows, after a full ring    | At any time              |
| Uncurl         | Rare      | The hollows, after a full ring    | Spring, summer           |
| Held Breath    | Epic      | The hollows, after a full ring    | Autumn, winter           |

### The fish of Stormcrown Isles

Proposed (task 5.22). Twenty-three on one page, base XP 40. The Terraces are three waters by the clock: what is left over between waves, what the seventh fills, and the few basins of those that jump about, where the better fish are. The great basins fill only on a day of storm, and the pool on glass wakes for a minute after each strike.

| Fish                | Rarity    | Water                                                                             | Bites best                      |
| ------------------- | --------- | --------------------------------------------------------------------------------- | ------------------------------- |
| Chain Bream         | Common    | In the Lee                                                                        | At any time                     |
| Tin Herring         | Common    | In the Lee; The Wild Sea                                                          | At any time                     |
| Bollard Blenny      | Uncommon  | In the Lee                                                                        | Day and dusk                    |
| Oilskin Mullet      | Uncommon  | In the Lee; The Eye                                                               | Rain or storm                   |
| Anchor Crab         | Rare      | In the Lee; The Eye                                                               | Night and dawn, wind or storm   |
| Gale Gurnard        | Common    | The Wild Sea                                                                      | At any time                     |
| Ten-Umbrella Squid  | Uncommon  | The Wild Sea                                                                      | Night and dusk                  |
| Flag Shark          | Rare      | The Wild Sea                                                                      | Dusk and night, storm or wind   |
| Porthole Grouper    | Epic      | The Wild Sea; The Eye                                                             | Dawn and day, storm or fog      |
| Hotfoot Sole        | Common    | The Pool on Glass; The Pool on Glass, Awake                                       | At any time                     |
| Windowpane Eel      | Uncommon  | The Pool on Glass; The Pool on Glass, Awake                                       | Day and dawn                    |
| Crackle Ray         | Rare      | The Pool on Glass, Awake                                                          | Dusk and night, storm or rain   |
| Filament            | Epic      | The Pool on Glass, Awake                                                          | Night, storm or wind            |
| Pocket Sunfish      | Common    | The Eye                                                                           | At any time                     |
| The Spare Heir      | Legendary | The Eye                                                                           | Day and dawn, summer and spring |
| Fairweather         | Mythic    | The Eye                                                                           | Day, clear or rainbow           |
| Flood Goby          | Common    | A Slate Basin; After the Seventh; A Basin That Jumps About; A Great Basin, Filled | At any time                     |
| Landing Loach       | Common    | A Slate Basin; After the Seventh                                                  | At any time                     |
| Loose Slate         | Uncommon  | After the Seventh; A Basin That Jumps About                                       | Day and dawn                    |
| Overflow Eel        | Uncommon  | A Slate Basin; After the Seventh                                                  | Dusk and night                  |
| Foam-Maned Jack     | Rare      | After the Seventh; A Basin That Jumps About; A Great Basin, Filled                | Wind or storm                   |
| Seventh-Bell Wrasse | Epic      | After the Seventh; A Basin That Jumps About; A Great Basin, Filled                | Day and dusk, storm or rain     |
| Drowned Duchess     | Legendary | A Great Basin, Filled; A Basin That Jumps About                                   | Night and dusk, storm           |

### Within Lashings (tasks 5.67.4 and 5.117.7, proposed)

- **The Unpaid Bill** is reached only by the third gangway, for the last rank with both living crews, and nobody needs anything from it. A round of drinks there is served from memory, in three servings of three, four and five, and pays 260 coins and 210 XP once in 20 minutes, less than fishing for the two or three minutes it takes. What it is for is the quiet after it: for seven minutes everybody at the window waits a fifth less for a bite.
- **Its water**, the Long Drop, has four fish one sees through: Slate Herring (Common), Overslept Eel (Rare), Tablecloth Ray (Epic) and Quittance (Mythic). By `pnpm places` an hour there lies between 0% and 13% over the middle place of its levels, beside the Low Harbour's 6% to 23%.
- **The Strongroom** has seven locks. Each asks to be shown a fish from another place, looks, and gives it back: Lanternquay, the Near Isles, the open sea, Coral Steps, the Fen, the Caldera and the Midway Isles. Behind them lie thirteen coins, and a book of all that was borrowed.
- **Owing**, the tale of the town, opens at level 50, for its hardest lock asks for a fish of the Caldera. It pays 13,013 coins, 11,000 XP, a title and a bobber, the Paper Promise. For good: six things in six places, three hats at one table, every window of the hung ship lit, and she no longer drips.
- **Thirteen Plates** opens after Three Corks, for beginners as well. Who it was is one of four, drawn for each player. A wrong accusation costs nothing.

### The fish of Lashings

Proposed (tasks 5.67.1 and 5.67.5). Nineteen, with the four of the Unpaid Bill beside them. The first eight are all in the Dregs, which are water for a first rod: seven of them can be hooked with the Driftwood Rod, and the shark with the Lamplighter. Base XP is 22, as for the places without a band of levels. Each has moved into, put on or been mistaken for something that a ship lost. The other eleven live where one looks down: eight in the Drop, under the hung ship, and three in the bilge under the hold.

| Fish              | Rarity   |
| ----------------- | -------- |
| Scupper Goby      | Common   |
| Rustcoat Rockfish | Common   |
| Lodger Blenny     | Uncommon |
| Ensign Fry        | Uncommon |
| Swabtail          | Uncommon |
| Peg-Leg Crab      | Rare     |
| Roundshot Puffer  | Rare     |
| Blinker Shark     | Epic     |

| Fish               | Rarity    | Water     |
| ------------------ | --------- | --------- |
| Lowlight Cod       | Common    | The Drop  |
| Four of Soles      | Common    | The Drop  |
| Two-Lump Crab      | Uncommon  | The Drop  |
| Last Post Eel      | Uncommon  | The Drop  |
| Gilt-Tooth Wrasse  | Rare      | The Drop  |
| Figurehead Grouper | Epic      | The Drop  |
| Good Holding       | Legendary | The Drop  |
| Reward Offered     | Mythic    | The Drop  |
| Grumbling Loach    | Common    | The bilge |
| Tally Shrimp       | Uncommon  | The bilge |
| After-You Leech    | Rare      | The bilge |

### The fish of the Midway Isles

**Proposed (task 4.3):** 25, on the page the places of this region share, nine in the orchard, seven at Long Legs and nine in Mothwick Wood. Base XP is 24. Those marked with a fruit come up only among it.

| Fish              | Tier      | Weight, kg   | Coins per kg | Water           | Prefers                           | Fights as                |
| ----------------- | --------- | ------------ | ------------ | --------------- | --------------------------------- | ------------------------ |
| Stalkling         | Common    | 0.02 to 0.14 | 119          | Windfall Stream |                                   | Darter                   |
| Leafturn          | Common    | 0.05 to 0.4  | 42           | Windfall Stream | Autumn                            | Drifter                  |
| Russet Rudd       | Common    | 0.1 to 0.8   | 21.5         | Windfall Stream | **Apples**                        | Diver                    |
| Pearbelly         | Uncommon  | 0.3 to 1.8   | 23.5         | Windfall Stream | **Pears**                         | Sulker                   |
| Damson Loach      | Uncommon  | 0.1 to 0.7   | 61           | Windfall Stream | **Plums**, dusk, night            | Drifter, diver           |
| Coreling          | Rare      | 0.2 to 1.2   | 121          | Windfall Stream | **Apples**, dawn, day             | Feinter, drifter         |
| Waspwaist         | Rare      | 0.15 to 0.9  | 162          | Windfall Stream | **Pears**, clear, wind, summer    | Darter, circler          |
| Stonedrop         | Epic      | 0.8 to 4     | 108          | Windfall Stream | **Plums**, dusk, night            | Diver, sulker            |
| The Unpicked      | Legendary | 12 to 48     | 31           | Windfall Stream | **Any fruit**, dawn, dusk, autumn | Circler, sulker, diver   |
| Splinterback      | Common    | 0.1 to 0.7   | 24           | Under the Legs  |                                   | Darter                   |
| Pailmouth         | Common    | 0.3 to 2.2   | 7.6          | Under the Legs  | Rain, storm                       | Sulker                   |
| Ropewalker        | Uncommon  | 0.2 to 1.2   | 35           | Under the Legs  | Dusk, night                       | Diver, drifter           |
| Washline Wrasse   | Uncommon  | 0.3 to 1.6   | 26           | Under the Legs  | Dawn, day, clear, wind            | Drifter, darter          |
| Stiltstander      | Rare      | 0.5 to 3     | 49           | Under the Legs  | Fog, clear                        | Sulker, feinter          |
| Plumbline         | Epic      | 6 to 28      | 15.5         | Under the Legs  | Dawn, dusk                        | Diver, circler           |
| Old Counterweight | Legendary | 90 to 380    | 3.9          | Under the Legs  | Night, winter                     | Sulker, diver, thrasher  |
| Birchbark Dace    | Common    | 0.05 to 0.45 | 38           | Lamplit Pools   |                                   | Darter                   |
| Snuffling         | Common    | 0.04 to 0.3  | 56           | Lamplit Pools   | Dusk, night, dawn                 | Drifter                  |
| Paperfin          | Uncommon  | 0.2 to 1.4   | 30.5         | Lamplit Pools   | The Paper Moth                    | Drifter, darter          |
| Wickwhisker       | Uncommon  | 0.4 to 2.6   | 16.4         | Lamplit Pools   | Dusk, night, the Candle Moth      | Sulker, diver            |
| Fernfeather       | Rare      | 0.3 to 1.9   | 77           | Lamplit Pools   | Spring, the Fern Moth             | Circler, drifter         |
| Gloamwing         | Rare      | 0.4 to 2.4   | 61           | Lamplit Pools   | Dusk, night, the Dusk Moth        | Leaper, drifter          |
| Cinderowl         | Epic      | 1.5 to 7.5   | 58           | Lamplit Pools   | Night, the Cinder Moth            | Feinter, sulker, darter  |
| Lampeater         | Legendary | 14 to 60     | 25           | Lamplit Pools   | Night, fog, clear                 | Sulker, thrasher, diver  |
| Grandmoth         | Mythic    | 95 to 270    | 30           | Lamplit Pools   | Night, summer, autumn             | Circler, leaper, drifter |

Seven more come only from the deeper hooks of the winches of Long Legs, on the page of Pot Luck: Mopstar, Cooper Shrimp and Mittenclaw on the half rope, and Cellar Pig, Cobweb Crab, Gramophone Whelk and Nightcap Octopus on the long one. The octopus weighs 12 kg or more, so only a Slatted Pot or better brings it up.

### The fish of the Near Isles

**Proposed (task 4.2):** 19, on one page for the four places. Prices follow the rarity as everywhere.

| Fish              | Tier      | Weight, kg   | Coins per kg | Water                       | Prefers                | Fights as               |
| ----------------- | --------- | ------------ | ------------ | --------------------------- | ---------------------- | ----------------------- |
| Dripling          | Common    | 0.01 to 0.07 | 240          | Drizzle Water               |                        | Darter                  |
| Wellyfish         | Common    | 0.3 to 1.9   | 9.4          | Drizzle Water               | Rain, storm            | Sulker                  |
| Brollyfish        | Uncommon  | 0.4 to 2.2   | 18           | Drizzle Water               | Rain, storm            | Drifter, diver          |
| Croakwader        | Rare      | 1 to 5       | 29           | Drizzle Water               | Rain, fog, dusk, night | Leaper, sulker          |
| Cloudbelly        | Epic      | 2 to 8       | 53           | Drizzle Water               | Rain, fog, storm       | Circler, drifter        |
| Furred Dace       | Common    | 0.1 to 0.7   | 24           | The Kettle                  |                        | Drifter                 |
| Cosy Pout         | Uncommon  | 0.5 to 2.6   | 15           | The Kettle                  |                        | Sulker, drifter         |
| Whistlespout      | Common    | 0.2 to 1.2   | 14           | The Rolling Boil            |                        | Darter, diver           |
| Copperbottom      | Epic      | 3 to 11      | 37           | The Rolling Boil            |                        | Thrasher, sulker        |
| Smoulder Minnow   | Common    | 0.02 to 0.18 | 96           | Lamplit Water               |                        | Darter, drifter         |
| Mothfin           | Common    | 0.05 to 0.4  | 42           | Lamplit Water               | Dusk, night            | Drifter                 |
| Snuffercap        | Uncommon  | 0.4 to 2.2   | 18           | Lamplit Water               | Dusk, night            | Diver, sulker           |
| Fluebrush         | Rare      | 1 to 5       | 29           | Lamplit Water               | Dusk, dawn             | Thrasher, diver         |
| Burning Glass     | Epic      | 2 to 9       | 48           | Lamplit Water               | Night                  | Circler, sulker         |
| Thumbling         | Common    | 0.05 to 0.35 | 47           | The Hollow                  |                        | Sulker                  |
| Ringfinger Wrasse | Uncommon  | 0.3 to 1.8   | 22           | The Hollow, The Closed Hand |                        | Darter                  |
| Knucklebone Goby  | Common    | 0.1 to 0.7   | 23           | The Closed Hand             |                        | Drifter, sulker         |
| Fortune Fin       | Rare      | 0.8 to 3.2   | 43           | The Closed Hand             |                        | Feinter, drifter        |
| Lifeline          | Legendary | 8 to 34      | 45           | The Closed Hand             | Night                  | Circler, diver, drifter |

The Rolling Boil and The Closed Hand are the Kettle and the Hollow for as long as the kettle boils and the hand is shut (`packages/content/src/isles.ts`). The Near Isles' base XP is 19, as Lanternquay's. `pnpm pacing near-isles` gives, over all six waters, as much as Lanternquay with every rod: about 2,500 coins an hour with the Driftwood Rod and 4,100 with the Stairwright. The Kettle and the Hollow by day pay least, the boil and the closed hand most, and neither lasts.

### The fish of the Far Isles

**Proposed (task 4.5):** 13 so far, eight at Skyglass Flats and five in the Low Hold. Prices follow the rarity as everywhere.

| Fish              | Tier      | Weight, kg  | Coins per kg | Water                         | Prefers     | Fights as                  |
| ----------------- | --------- | ----------- | ------------ | ----------------------------- | ----------- | -------------------------- |
| Saltpin           | Common    | 0.03 to 0.3 | 61           | The Skyglass, a quick shadow  |             | Darter                     |
| Saltcrack Bream   | Common    | 1 to 5      | 3.4          | The Skyglass, a broad shadow  |             | Drifter, sulker            |
| Saltcloth Ray     | Common    | 8 to 40     | 0.42         | A wide shadow                 |             | Drifter, diver             |
| Saltcellar        | Uncommon  | 0.2 to 0.9  | 42           | The Skyglass, a quick shadow  | Dawn, day   | Sulker, darter             |
| Cloudback Halibut | Uncommon  | 6 to 24     | 1.55         | A broad shadow, a wide shadow | Day         | Diver, drifter             |
| Quicksilver Wisp  | Rare      | 0.1 to 0.7  | 225          | A quick shadow                | Clear sky   | Feinter, darter            |
| Topsy Perch       | Epic      | 2 to 9      | 48           | A broad shadow                | Dawn, dusk  | Leaper, diver              |
| Cradlemoon        | Legendary | 25 to 140   | 11.6         | A wide shadow                 | Night       | Circler, drifter, thrasher |
| Ballast Loach     | Common    | 0.3 to 1.6  | 10.5         | The hold, lamplit or dark     |             | Diver, sulker              |
| Ledger Flounder   | Uncommon  | 0.8 to 4    | 9.6          | The Lamplit Hold              |             | Drifter                    |
| Gilt Button       | Rare      | 0.4 to 2    | 72           | The Lamplit Hold              |             | Circler, darter            |
| Stowaway Eel      | Uncommon  | 1 to 6      | 6.8          | The Dark Hold                 |             | Sulker, darter             |
| Gunport Sturgeon  | Legendary | 30 to 150   | 10.4         | The Dark Hold                 | Dusk, night | Diver, thrasher, drifter   |

The Far Isles' base XP is 28. A bite takes a quarter of the usual wait once a shadow has turned, which pays for the time it took to find one: a stand-in who creeps about has a shadow at the bobber about four seconds after the last fish. In the dark of the hold fish bite three tenths sooner. What an hour brings at each is in section 7.

### The fish of the Ember Isles

**Proposed (task 4.11):** 14 so far, eight at Slagwater Cut and six in the Bellows. Prices follow the rarity as everywhere. No fish of the lava wishes for an hour: the crust and the breath are clocks enough.

| Fish                | Tier      | Weight, kg   | Coins per kg | Water                                           | Prefers    | Fights as                  |
| ------------------- | --------- | ------------ | ------------ | ----------------------------------------------- | ---------- | -------------------------- |
| Pumice Puffer       | Common    | 0.05 to 0.4  | 45           | The Quench                                      |            | Drifter                    |
| Quenchtail          | Uncommon  | 0.5 to 3     | 13.5         | The Quench                                      |            | Darter, diver              |
| Quarrelfin          | Rare      | 1 to 6       | 25           | The Quench                                      | Dawn, dusk | Feinter, darter            |
| Twice-Smelt         | Common    | 0.05 to 0.5  | 37           | The Red Cracks, the Grin                        |            | Darter, drifter            |
| Seamsplitter        | Uncommon  | 1 to 7       | 6            | The Red Cracks, the Grin                        |            | Sulker, diver              |
| Pig-Iron Grunt      | Rare      | 4 to 20      | 7.2          | The Red Cracks, the Grin                        |            | Sulker, thrasher           |
| Ear-to-Ear          | Epic      | 6 to 30      | 15           | The Grin                                        |            | Feinter, drifter, sulker   |
| Mantle Ray          | Legendary | 60 to 300    | 5.4          | The Grin                                        |            | Circler, diver, thrasher   |
| Perspirat           | Common    | 0.02 to 0.15 | 115          | The Dew                                         |            | Darter                     |
| Coughdrop           | Rare      | 0.4 to 2.2   | 67           | The Dew                                         |            | Sulker, circler            |
| Stokestoat          | Common    | 0.3 to 2     | 8.6          | The banked fire, the risen one, and the heart's |            | Darter, drifter            |
| Grateperch          | Uncommon  | 0.6 to 3.4   | 11.8         | The Banked Fire                                 |            | Sulker, diver              |
| Leather Bellowsfish | Epic      | 3 to 14      | 31           | The Risen Fire, Under the Heart                 |            | Diver, leaper              |
| Kindleheart         | Legendary | 40 to 210    | 7.8          | Under the Heart                                 |            | Circler, thrasher, drifter |

The Ember Isles' base XP is 32, as the Caldera's. In the cracks of Slagwater Cut fish bite a third sooner than elsewhere, for a crack is open for a minute or so. The Grin and the water under the heart pay best, but each is there only a part of the time: half of it in the Bellows, a quarter at the Grin. What an hour brings is in section 7.

**Proposed (task 4.12):** 19 so far, five at Glasswrack, five at Cinderbloom Beds and nine over the cloud of Kitehook Bluff. Slagwater Cut and The Bellows share the page. Base XP is 32. Prices follow the rarity as everywhere.

| Fish               | Tier      | Weight, kg   | Coins per kg | Water                               | Prefers                 | Fights as                |
| ------------------ | --------- | ------------ | ------------ | ----------------------------------- | ----------------------- | ------------------------ |
| Marblecheek Goby   | Common    | 0.05 to 0.4  | 42           | The Glass Roots, The Strike Bowl    |                         | Darter, sulker           |
| Pane Flounder      | Uncommon  | 0.4 to 2.4   | 17           | The Glass Roots, The Strike Bowl    | Dawn, day               | Drifter, diver           |
| Bottleneck Squid   | Rare      | 0.8 to 4     | 36           | The Glass Roots                     | Dusk, night             | Darter, feinter          |
| Stormglass Puffer  | Epic      | 2 to 9       | 48           | The Strike Bowl                     | Fog, rain, storm, wind  | Sulker, circler          |
| Forkstroke         | Legendary | 6 to 30      | 52           | The Strike Bowl                     | Storm, rain             | Bolter, thrasher, leaper |
| Ashpan Loach       | Common    | 0.1 to 0.6   | 26           | The Bed Pool                        |                         | Sulker                   |
| Pollen Dory        | Uncommon  | 0.3 to 1.8   | 22           | At a Sootpoppy                      |                         | Drifter, darter          |
| Cinder Petticoat   | Rare      | 0.6 to 3     | 48           | At a Wickbell                       |                         | Circler, drifter         |
| Posy Axolotl       | Epic      | 1 to 5       | 86           | At a Cinderposy                     |                         | Feinter, sulker          |
| Everember          | Legendary | 5 to 22      | 68           | At a Kindlecrown                    |                         | Leaper, circler, diver   |
| Puffball Sprat     | Common    | 0.01 to 0.08 | 210          | Low on the Cloud                    |                         | Drifter                  |
| Linen Ray          | Uncommon  | 2 to 12      | 3.4          | Low on the Cloud, Over the Cloud    | Clear, wind             | Drifter, diver           |
| Mizzle Angler      | Rare      | 1.5 to 7     | 20.5         | Low on the Cloud                    | Rain, fog, storm        | Sulker, feinter          |
| Swallowtail Dace   | Common    | 0.1 to 0.7   | 23.5         | Over the Cloud                      |                         | Darter, diver            |
| Bunting Eel        | Rare      | 0.8 to 4     | 36           | Over the Cloud, High over the Cloud | Day, dusk               | Circler, darter          |
| Thistledown Jelly  | Epic      | 1 to 6       | 75           | Over the Cloud                      | Dawn, dusk, wind, clear | Circler, drifter         |
| Larkfin            | Common    | 0.03 to 0.3  | 58           | High over the Cloud                 |                         | Diver, darter            |
| Marestail Seahorse | Epic      | 0.5 to 3     | 148          | High over the Cloud                 | Dawn, day               | Feinter, circler         |
| Cumulus Calf       | Legendary | 40 to 220    | 7.4          | High over the Cloud                 | Day, clear, wind        | Thrasher, diver, drifter |

The four at a flower come one to a flower and no other way, for certain (section 8). They are not in the script's sums. High over the cloud pays most, for whoever stops the string there.

### Weight and variants

- Most fish weigh within the species range, more of them light than heavy. 2 in 100 are **Giant**, heavier than the range by up to twice its top, and 2 in 100 are **Tiny**, down to half its bottom. Value follows weight, so a Giant is worth more only because it weighs more. Weights are kept in whole grams.
- **Decided:** variants arrive in milestone 2, and there will be many of them: a wide family in the manner of Fisch's mutations, from the water, rods, bait, weather and events, each with Fishly's own name and look. Whatever a fish carries, the multipliers together stop at 25 times.
- **Decided: Shiny,** 1 in 100, sells for 5 times. Guaranteed by the 300th catch of that species without one. The odds and the counter are always visible in the book.
- **Decided: Blessed,** about 1 in 200, sells for 8 times. **Decided (2026-12-22):** it has one look, one aura and one set of effects wherever the fish is caught, as in Fisch: darkened scales with warm amber light glowing between them, and embers drifting off. An earlier plan gave each area a look of its own. Some rods and enchants will raise the chance.
- **Coats:** every other variant. A fish wears one coat at most, and can be Shiny and Blessed as well. The game has eighty-eight, most of them told in the sections of their places: the twenty-four below and the ten of the weather and seasons after them, whose odds and prices are proposed, six that only a bait can give (see "Bait" in section 7), Coral Steps' own, the Fen's, and two that only an enchant puts on. The owner chose the twelve from Electric to Crystalline from a list drawn up after Fisch's mutations.
- **Decided: general names may be shared.** A plain word such as Frozen or Galaxy may be used for a coat even though Fisch has a mutation of that name. Names Fisch made up, and its looks, are still never copied: every look and aura here is our own.
- A clean catch makes every variant a quarter likelier. A quick-reeled fish counts as clean. Luck does not touch variants.
- **Decided: the reveal.** For a Shiny, a Blessed, or a coat that sells for 7 times or more: a longer freeze, a jolt, a flash, a burst of sparks in the fish's colours and a sound of its own. Players nearby see the fish glow as it is held up, with its variants in its name, and everyone on the island gets a line in chat, except players blocked either way. Any other coat has a smaller burst and its own sound, and no line in chat. A special fish is held up in the world for a second and a half before its card comes, so its catcher sees the moment too, and stays up for seven seconds; a plain fish for four.
- **Decided: auras.** Every special fish has one, on the card, in the book and held up in the world. Auras grow with what the variant sells for: a light one under 3 times, a full one from 3, and from 7 the greatest, which also lights the ground at the player's feet. A fish that is several things at once has everything each brings, but one halo, from the best. With "Less flashing" on, lightning and glints change slowly.
- **Decided:** there is no appraisal. Variants only come from the water, and are never rerolled.

| Coat        | Comes    | Chance       | Sells for | Look                                                    |
| ----------- | -------- | ------------ | --------- | ------------------------------------------------------- |
| Mossback    | Any time | 6 in 1,000   | 1.5 times | Green, with patches of moss along the back              |
| Rustbitten  | Any time | 6 in 1,000   | 1.5 times | Old iron, flaking orange                                |
| Inkdipped   | Any time | 6 in 1,000   | 2 times   | Near black                                              |
| Porcelain   | Any time | 6 in 1,000   | 2 times   | White with blue painted markings                        |
| Patchwork   | Any time | 6 in 1,000   | 2 times   | Squares of five bright colours                          |
| Glass       | Any time | 3 in 1,000   | 3 times   | See-through                                             |
| Pearlwash   | Any time | 3 in 1,000   | 3 times   | Mother of pearl, its colours sliding along the body     |
| Sunbaked    | Day      | 10 in 1,000  | 2 times   | Terracotta, cracked by the sun                          |
| Dawnstruck  | Dawn     | 10 in 1,000  | 3 times   | Pink and gold, faintly glowing                          |
| Duskveil    | Dusk     | 10 in 1,000  | 3 times   | Violet, with the first stars alight                     |
| Nightsilver | Night    | 10 in 1,000  | 3 times   | Moonlit silver, glowing                                 |
| Frozen      | Any time | 2 in 1,000   | 4 times   | Ice, with mist rolling off it, snowflakes and glints    |
| Toxic       | Any time | 2 in 1,000   | 4 times   | Acid green, dripping, with bubbles and fumes            |
| Electric    | Any time | 1.5 in 1,000 | 5 times   | Lightning that jumps along it                           |
| Ember       | Any time | 1.5 in 1,000 | 5 times   | On fire, with sparks rising                             |
| Crystalline | Any time | 1.5 in 1,000 | 5 times   | Cut gem, with shards circling it and coloured glints    |
| Abyssal     | Any time | 1 in 1,000   | 6 times   | Black-blue, with curling arms and deep-sea lights       |
| Cursed      | Any time | 1 in 1,000   | 6 times   | Purple smoke, runes circling it, lit eyes               |
| Aurora      | Night    | 3 in 1,000   | 6 times   | Curtains of northern light above it                     |
| Solar       | Day      | 1.5 in 1,000 | 7 times   | A small sun: beams, a halo and loops of fire            |
| Spectral    | Any time | 0.7 in 1,000 | 7 times   | A ghost, with pale copies trailing behind and wisps     |
| Galaxy      | Night    | 1.5 in 1,000 | 8 times   | Stars and clouds moving inside it, stars circling it    |
| Angelic     | Any time | 0.4 in 1,000 | 10 times  | White and gold, with a halo, beams and falling feathers |
| Hollow      | Any time | 1 in 2,000   | 10 times  | Dark and see-through, with ghost light inside           |

**Coats of the weather and the seasons (task 2.7, proposed numbers).** Each is found only while its weather or season lasts. Three older coats also come far more often in a weather that suits them: Electric 8 times in a storm, Aurora 10 times under the northern lights, Solar 20 times in an eclipse.

| Coat        | Found in      | Chance      | Sells for | Look                                              |
| ----------- | ------------- | ----------- | --------- | ------------------------------------------------- |
| Rainglazed  | Rain          | 10 in 1,000 | 2 times   | Wet slate blue, dripping                          |
| Windcombed  | Wind          | 10 in 1,000 | 2 times   | Pale green streaks, with feathers and gusts       |
| Fogwoven    | Fog           | 10 in 1,000 | 2.5 times | Grey and soft at the edges, with mist rising      |
| Stormglass  | Storm         | 8 in 1,000  | 4 times   | Dark glass with lightning inside, under a cloud   |
| Rainbow     | Rainbow       | 30 in 1,000 | 8 times   | Every colour in turn, with coloured rays          |
| Stardust    | Falling stars | 30 in 1,000 | 8 times   | Night blue, scattered with gold stars             |
| Petalfall   | Spring        | 4 in 1,000  | 2.5 times | Blossom pink, dropping petals                     |
| Highsummer  | Summer        | 4 in 1,000  | 2.5 times | Sea green and orange, glinting                    |
| Harvestgilt | Autumn        | 4 in 1,000  | 3 times   | Rust and gold leaf, dropping leaves               |
| Snowdusted  | Winter        | 4 in 1,000  | 3 times   | Frosted white along the back, with falling flakes |

**A coat of a place and of a rod (task 2.10, numbers proposed).** Reefgrown, coral pink and teal with patches of growth and rising bubbles, sells for 2 times. It comes on 8 in 1,000 of Coral Steps' fish. Bogwrapped (task 3.3), deep teal under water lilies, with fireflies about it, sells for 2.5 times and comes on 8 in 1,000 of the Fen's, and on 16 in 100 with the Moonrake Rod. The Reefheart Rod also puts it on a fifth of the fish that would have had no coat, wherever they are caught. A coat of the water comes first, then the bait's, then the rod's, so none takes another's place.

**Quenched (task 4.10, numbers proposed),** the coat of Emberjaw Caldera: hot steel that has been put in the sea, blue and plum with straw-gold patches, under white steam. It is cool where Ember and Blessed burn. It sells for 3 times, and comes on 8 in 1,000 of the Caldera's fish and on 12 in 100 with the Cradlerail Rod and 20 in 100 with the Hundredheat Rod. For it the most that a rod's own coat may add to the average price was raised from 25% to 40%: by then luck is at its ceilings, and what a rod does to a fish is what still makes it worth more.

**Coats that wear a thing, a wrap or a shape (built, task 5.97; numbers proposed).** Eleven older coats now carry something on the fish, and twenty-four new ones belong each to one small place: Brollied carries an umbrella, Quarterholm's holds a pocket watch, one swims upside down. Such a coat comes on whatever is landed within 14 m of its place and nowhere else, sells for 7 or 8 times, and is told to the island. Nothing in the game asks for one.

**Coats to come (proposed).** The owner wants many more. Each is built with the task that brings its source, and a new one is only data. Names were checked against the Fisch wiki's list as far as it could be read, and need checking again before each is built.

| Source         | With                 | Coats                                                                                            |
| -------------- | -------------------- | ------------------------------------------------------------------------------------------------ |
| Rods, enchants | Tasks 2.15 and later | Forgemarked and Ropebound (built, from enchants), and one belonging to each rod late in the game |
| Areas          | Each area            | Icebound (Frostspire Reach), others                                                              |
| Bosses, events | Milestone 3          | Drownsong, Wyrmscaled, Lanternfest                                                               |

Lessons kept from Fisch: natural variants stay modest and the strong ones belong to gear and events; a fish wears one coat, so prices cannot stack without end; and the limit of 25 times is there from the start.

### What fish do in the hand

- **Built, task 5.122; numbers proposed.** Seventeen acts (`packages/content/src/handActs.ts`): whoever holds up a fish that has one is offered it on the use button, once for each time it is held up, and everybody near sees it. A puffer blows itself up, a crab claps, a drum hums its one song.
- **Proposed, built (task 5.47): a fish says something.** Its line is on the catch card and stays in its page of the book. A second line comes at mastery 2. About a tenth of the Shinies have a part of their own that answers the joke of the plain fish: the Lone Mitten has found the other one.
- **Proposed, built (task 5.47): four new things in the drawing kit.** Company (small ones beside it), a picture on its side, a worn thing that only it has, and a look that changes with the hour. The book shows the other hour at a press. Eleven fish use them.
- Five of them help for a moment: a quicker bite, a little luck (within the ceiling of 2 times), a likelier Giant, warmth in the cold, or a word to a greater fish. Then that help rests for half an hour, so that no fish is carried as gear.
- **A fish that brings a greater one (5.120.2):** five Common or Uncommon fish may each ask one rare fish of the same water to the next cast, 1 time in 4. It only ever takes the place of a Common fish.
- **Once in a life:** each of the five late areas has one fish that bites once for each player, 1 in 300 casts there and certain by the 250th fish landed there. The book counts towards it. Progress never needs one. It may be let go or sold like any other; the book remembers it.
- **Animals that are let go (built, task 5.121; numbers proposed):** a seal, a walrus, a penguin, a manatee and a dolphin may come to the float in place of a Common fish, 1 cast in 120 of their waters. Each comes up beside it, looks at whoever fishes there and swims off. It is never held up, worn, kept, traded or asked for, it is never Shiny and wears no coat; the book counts it, and it leaves what it would have been worth in coins, once.
- **Guests of the week (5.120.2):** two fish of other waters stay in a strange water from Monday to Sunday, the same two for everybody, told by people of the towns.
- **One landmark with one fish** was built with the sea marks: each of the eight has its own.

### Sale value

`value = price per kg × weight × variant multipliers`, with the combined multiplier capped at 25 times. **Decided:** every merchant pays the same fixed price.

**Decided (task 2.9): rarity sets a fish's value, not the place it comes from,** after Fisch's own list of fish. A heavy fish has a low price per kilogram. An average fish sells for about this much:

| Tier      | Coins      |
| --------- | ---------- |
| Common    | 7 to 10    |
| Uncommon  | 20         |
| Rare      | 72 to 78   |
| Epic      | 222 to 240 |
| Legendary | 764 to 900 |
| Mythic    | 5,000      |
| Exotic    | 7,500      |
| Prismatic | 10,000     |
| Secret    | 12,000     |
| Divine    | 25,000     |

So a new water earns more only by holding more of the big, rare fish. How the later areas reach the coins an hour in section 7 under this rule is open until each is written: better rods, more casts an hour and more rare fish all count toward it.

Fisch let three independent multipliers stack and later cut its top mutations by more than 40%. The cap is set before launch so that cut is never needed.

### Luck

Luck shifts odds toward rarer tiers. Each tier has a maximum chance that luck cannot exceed. A rod's Luck is a percentage: every tier above Common is multiplied by it and stopped at its ceiling, and Common is what is left. Luck changes only which fish bites, never its weight. Luck from all temporary sources (weather, offerings, events) is capped at 2 times. Fisch events reached 99 times and players said normal play then felt pointless.

## 7. Progression

### Pacing targets

From `tools/balance/pacing.mjs`, for active play only:

| Area             | Levels     | Hours in area | Total hours | Coins per hour |
| ---------------- | ---------- | ------------- | ----------- | -------------- |
| Lanternquay      | 1 to 15    | 5             | 5           | 2,000          |
| Coral Steps      | 15 to 35   | 15            | 20          | 4,800          |
| Mistmere Fen     | 35 to 60   | 28            | 48          | 11,700         |
| Emberjaw Caldera | 60 to 95   | 51            | 99          | 20,000         |
| Frostspire Reach | 95 to 135  | 74            | 174         | 30,000         |
| Stormcrown Isles | 135 to 180 | 103           | 276         | 42,000         |
| The Sunken Choir | 180 to 235 | 151           | 427         | 58,000         |
| The Godsdeep     | 235 to 300 | 218           | 645         | 80,000         |

**The Caldera's target is 20,000 (task 4.13), and the four after it are proposals for milestone 5.** They were 28,000, 67,500, 160,000, 374,000 and 810,000, from before any late rod was played, and no rod could have come near them. Fish cost the same everywhere for their rarity, and every rarity has a ceiling that luck stops at, so with the best Luck and the shortest waits fish as they are bring about 16,000 coins an hour, by the page of the Caldera. All above that has to come from what a rod does to a fish. What a rod with every rarity near its ceiling makes there with nothing mastered:

| The rod's own coat                       | Coins an hour | Would fit        |
| ---------------------------------------- | ------------- | ---------------- |
| None                                     | 16,300        |                  |
| Worth 3 times, on three fish in ten      | 23,900        | Emberjaw Caldera |
| Worth 5 times, on three fish in ten      | 31,200        | Frostspire Reach |
| Worth 8 times, on four fish in ten       | 49,600        | Stormcrown Isles |
| The same, a second fish one time in four | about 62,000  | The Sunken Choir |
| The same again, and fish twice as heavy  | about 80,000  | The Godsdeep     |

(The last two rows are sums and were not played.) With everything mastered each is about half as much again. **Proposed main-path prices to go with them:** 1.6, 3.5, 7 and 14 million coins for the rods of the four areas, in place of 4, 10, 25 and 60 million, which is about what the climb in section 11 can pay. `docs/research/m5-late-game.md` rests its suits and coats on the old numbers: at half an hour to an hour of all that comes in, its first pieces would cost about 40,000 coins in Frostspire, 80,000 in Stormcrown, 120,000 in the Choir and 170,000 in the Godsdeep.

- The last area opens at about 430 hours.
- The level cap of 300 arrives at about 645 hours for a player who only fishes. The aquarium's XP shortens that a great deal: see the economy script in section 11.
- Collections continue past 1,000 hours (see mastery below).
- XP to the next level is `135 × (L + L²/100)`. Half of all XP falls after level 231, so early levels arrive quickly. Since 2027-01-01 the first levels ask for less: 40% of it at level 1, rising smoothly to all of it at level 80 (`LEVELS.ease`). It may be eased further, and never made steeper.

The script also plays the fish that are written through the real catch rules, for each rod in each water at each time of day, through every season and every weather as often as it comes. Since task 4.13 which fish bites, its weight and its coats are worked out exactly and only the fight is played, so every number is good to about 1%, and the script says how good. For Lanternquay's 17 fish:

| Rod                           | XP a cast | Coins a cast | Landed | Clean | Casts an hour | XP an hour | Coins an hour |
| ----------------------------- | --------- | ------------ | ------ | ----- | ------------- | ---------- | ------------- |
| Driftwood Rod                 | 32.8      | 22.1         | 100%   | 78%   | 118           | 3,872      | 2,607         |
| Driftwood Rod, all mastered   | 34.8      | 23.3         | 100%   | 96%   | 141           | 4,893      | 3,279         |
| Quayside Rod                  | 34.3      | 23.7         | 100%   | 83%   | 127           | 4,343      | 2,997         |
| Quayside Rod, all mastered    | 35.8      | 24.9         | 100%   | 96%   | 152           | 5,456      | 3,802         |
| Lamplighter Rod               | 36.3      | 26.8         | 100%   | 87%   | 136           | 4,935      | 3,636         |
| Lamplighter Rod, all mastered | 37.4      | 28.2         | 100%   | 96%   | 166           | 6,191      | 4,666         |
| Stairwright Rod               | 37.9      | 28.6         | 100%   | 90%   | 147           | 5,559      | 4,193         |
| Stairwright Rod, all mastered | 38.6      | 30.1         | 100%   | 96%   | 182           | 7,010      | 5,460         |
| Reefheart Rod                 | 41.0      | 39.2         | 100%   | 93%   | 161           | 6,611      | 6,319         |
| Reefheart Rod, all mastered   | 41.4      | 41.2         | 100%   | 96%   | 204           | 8,440      | 8,411         |

For Coral Steps' 17, over its three waters:

| Rod                           | XP a cast | Coins a cast | Landed | Clean | Casts an hour | XP an hour | Coins an hour |
| ----------------------------- | --------- | ------------ | ------ | ----- | ------------- | ---------- | ------------- |
| Driftwood Rod                 | 38.3      | 20.1         | 100%   | 43%   | 109           | 4,156      | 2,183         |
| Driftwood Rod, all mastered   | 45.8      | 21.5         | 100%   | 94%   | 141           | 6,441      | 3,025         |
| Quayside Rod                  | 41.3      | 23.9         | 100%   | 50%   | 116           | 4,798      | 2,780         |
| Quayside Rod, all mastered    | 47.9      | 25.5         | 100%   | 94%   | 151           | 7,244      | 3,855         |
| Lamplighter Rod               | 44.5      | 27.2         | 100%   | 59%   | 125           | 5,546      | 3,392         |
| Lamplighter Rod, all mastered | 50.0      | 28.9         | 100%   | 93%   | 164           | 8,192      | 4,732         |
| Buttress Rod                  | 48.4      | 27.6         | 100%   | 79%   | 100           | 4,824      | 2,746         |
| Buttress Rod, all mastered    | 51.4      | 29.1         | 100%   | 96%   | 121           | 6,199      | 3,515         |
| Stairwright Rod               | 46.7      | 29.0         | 100%   | 64%   | 134           | 6,282      | 3,894         |
| Stairwright Rod, all mastered | 51.6      | 30.7         | 100%   | 93%   | 179           | 9,250      | 5,510         |
| Wishribbon Rod                | 47.7      | 37.4         | 100%   | 37%   | 115           | 5,464      | 4,281         |
| Wishribbon Rod, all mastered  | 55.9      | 39.7         | 100%   | 87%   | 154           | 8,614      | 6,126         |
| Spillway Rod                  | 43.9      | 27.2         | 100%   | 55%   | 164           | 7,182      | 4,442         |
| Spillway Rod, all mastered    | 49.9      | 28.9         | 100%   | 93%   | 240           | 11,985     | 6,928         |
| Reefheart Rod                 | 51.6      | 39.3         | 100%   | 72%   | 148           | 7,619      | 5,803         |
| Reefheart Rod, all mastered   | 55.6      | 41.8         | 100%   | 94%   | 201           | 11,172     | 8,383         |

The targets there are 45 XP and 40 coins a catch and 120 catches an hour. XP is there from the Lamplighter up. Coins start at about 27 with the Lamplighter and reach 40 with the Reefheart, the best rod the island sells, so its prices were left alone. The Wishribbon comes close on coins for a third of the price, but its small bar is hard to keep clean. The Buttress earns least in an hour: it is bought for the giants nothing else can lift.

For Mistmere Fen's 17, over its three waters, without the three that bite only while the bell rings:

| Rod                           | XP a cast | Coins a cast | Landed | Clean | Casts an hour | XP an hour | Coins an hour |
| ----------------------------- | --------- | ------------ | ------ | ----- | ------------- | ---------- | ------------- |
| Driftwood Rod                 | 43.6      | 25.3         | 100%   | 46%   | 107           | 4,684      | 2,716         |
| Driftwood Rod, all mastered   | 50.9      | 26.9         | 100%   | 93%   | 136           | 6,944      | 3,678         |
| Quayside Rod                  | 46.7      | 28.9         | 100%   | 52%   | 115           | 5,373      | 3,324         |
| Quayside Rod, all mastered    | 53.1      | 30.7         | 100%   | 93%   | 147           | 7,779      | 4,501         |
| Lamplighter Rod               | 50.9      | 32.6         | 100%   | 61%   | 123           | 6,269      | 4,012         |
| Lamplighter Rod, all mastered | 56.0      | 34.5         | 100%   | 93%   | 158           | 8,839      | 5,447         |
| Stairwright Rod               | 54.3      | 35.3         | 100%   | 68%   | 132           | 7,188      | 4,669         |
| Stairwright Rod, all mastered | 58.2      | 37.3         | 100%   | 92%   | 172           | 9,995      | 6,393         |
| Reefheart Rod                 | 62.7      | 52.2         | 100%   | 79%   | 144           | 9,041      | 7,521         |
| Reefheart Rod, all mastered   | 65.0      | 55.0         | 100%   | 93%   | 188           | 12,224     | 10,346        |
| Bogoak Rod                    | 73.0      | 51.7         | 100%   | 97%   | 116           | 8,438      | 5,968         |
| Bogoak Rod, all mastered      | 73.3      | 54.3         | 100%   | 99%   | 139           | 10,212     | 7,559         |
| Reedwhistle Rod               | 60.6      | 45.0         | 100%   | 64%   | 184           | 11,114     | 8,261         |
| Reedwhistle Rod, all mastered | 64.7      | 47.5         | 100%   | 89%   | 265           | 17,140     | 12,580        |
| Strayfire Rod                 | 68.3      | 63.7         | 100%   | 53%   | 134           | 9,132      | 8,528         |
| Strayfire Rod, all mastered   | 73.6      | 67.3         | 100%   | 84%   | 170           | 12,500     | 11,423        |
| Ferrypole Rod                 | 72.6      | 55.4         | 100%   | 86%   | 151           | 10,984     | 8,386         |
| Ferrypole Rod, all mastered   | 73.9      | 58.3         | 100%   | 94%   | 196           | 14,462     | 11,412        |
| Moonrake Rod                  | 78.5      | 74.7         | 100%   | 92%   | 159           | 12,457     | 11,848        |
| Moonrake Rod, all mastered    | 79.2      | 78.5         | 100%   | 96%   | 205           | 16,221     | 16,081        |

The targets there are 65 XP and 90 coins a catch, 130 catches and 11,700 coins an hour. The Moonrake reaches 11,900. The Ferrypole brings only about a tenth more coins an hour than the Reefheart, though a fifth more XP. Each side rod wins one thing: the Bogoak is clean nearly every time and lifts 30,000 kg, the Strayfire makes the most coins a cast short of the Moonrake, and the Reedwhistle the most casts.

And for the open sea's 12, over its three waters:

| Rod                           | XP a cast | Coins a cast | Landed | Clean | Casts an hour | XP an hour | Coins an hour |
| ----------------------------- | --------- | ------------ | ------ | ----- | ------------- | ---------- | ------------- |
| Driftwood Rod                 | 31.5      | 18.7         | 100%   | 41%   | 112           | 3,540      | 2,102         |
| Driftwood Rod, all mastered   | 38.3      | 20.1         | 100%   | 97%   | 142           | 5,436      | 2,850         |
| Quayside Rod                  | 35.1      | 25.0         | 100%   | 48%   | 119           | 4,172      | 2,969         |
| Quayside Rod, all mastered    | 40.8      | 26.6         | 100%   | 94%   | 151           | 6,167      | 4,021         |
| Lamplighter Rod               | 39.0      | 29.0         | 100%   | 62%   | 128           | 4,985      | 3,700         |
| Lamplighter Rod, all mastered | 43.2      | 30.7         | 100%   | 95%   | 164           | 7,100      | 5,041         |
| Stairwright Rod               | 41.8      | 30.9         | 100%   | 73%   | 138           | 5,770      | 4,264         |
| Stairwright Rod, all mastered | 44.6      | 32.6         | 100%   | 95%   | 180           | 8,045      | 5,883         |
| Reefheart Rod                 | 47.0      | 46.5         | 100%   | 85%   | 152           | 7,120      | 7,043         |
| Reefheart Rod, all mastered   | 48.2      | 48.9         | 100%   | 94%   | 202           | 9,750      | 9,906         |

With the Lamplighter Rod, each of its waters alone, and inside a shoal:

| Water        | Coins an hour | In a shoal |
| ------------ | ------------- | ---------- |
| The channels | 3,602         | 4,655      |
| The reef     | 3,438         | 4,397      |
| deep         | 4,086         | 5,259      |

So the sea pays a little less than the quay with the first rod, and about an eighth more with the third. Sailing out is not counted.

"All mastered" is a player with quick-reel on every Common and Uncommon fish and the 5% better price on all.

The targets are 30 XP and 18 coins a catch and 110 catches an hour. Coins include variants, which add about 24% to the average fish's price and 30% on a clean catch: Shiny and Blessed give about 8% and the coats the rest. The weathers raised coins an hour by 4 to 5% over all. This is without bait. Each fish is fought by a stand-in player that steers toward the fish a quarter of a second late, and a cast, a bite and a reveal are taken as 5 seconds. The stand-in never tires or misjudges, so it lands everything and is clean more often than a person will be. Prices and XP were not retuned to it; they wait for the fight to be played by hand.

Fisch's level 1,000 is estimated at hundreds of hours, so this is the same order of size. These hours assume the player levels by fishing in the right area; gates in section 8 will add to them.

**Emberjaw Caldera (task 4.10).** For its 17, over its three waters. "(shore)" is a rod that lava would burn, played on the Warm Shore alone. The gold out of the lava is counted in:

| Rod                                  | XP a cast | Coins a cast | Landed | Clean | Casts an hour | XP an hour | Coins an hour |
| ------------------------------------ | --------- | ------------ | ------ | ----- | ------------- | ---------- | ------------- |
| Reefheart Rod (shore)                | 67.8      | 42.5         | 100%   | 75%   | 145           | 9,855      | 6,181         |
| Reefheart Rod (shore), all mastered  | 71.5      | 44.9         | 100%   | 95%   | 194           | 13,894     | 8,729         |
| Moonrake Rod (shore)                 | 80.6      | 55.3         | 100%   | 89%   | 162           | 13,074     | 8,970         |
| Moonrake Rod (shore), all mastered   | 82.2      | 58.2         | 100%   | 97%   | 218           | 17,879     | 12,669        |
| Toothpick Rod                        | 86.5      | 68.0         | 100%   | 95%   | 122           | 10,562     | 8,302         |
| Toothpick Rod, all mastered          | 87.4      | 70.7         | 100%   | 100%  | 152           | 13,266     | 10,743        |
| Quickmatch Rod (shore)               | 68.8      | 41.3         | 100%   | 62%   | 208           | 14,341     | 8,612         |
| Quickmatch Rod (shore), all mastered | 74.3      | 43.7         | 100%   | 89%   | 327           | 24,265     | 14,269        |
| Longstraw Rod (shore)                | 70.3      | 46.9         | 100%   | 56%   | 145           | 10,167     | 6,786         |
| Longstraw Rod (shore), all mastered  | 76.3      | 49.6         | 100%   | 86%   | 193           | 14,698     | 9,562         |
| Cradlerail Rod                       | 93.0      | 90.4         | 100%   | 96%   | 168           | 15,634     | 15,192        |
| Cradlerail Rod, all mastered         | 93.7      | 94.3         | 100%   | 100%  | 226           | 21,222     | 21,365        |
| Hundredheat Rod                      | 93.0      | 108.9        | 100%   | 94%   | 177           | 16,483     | 19,296        |
| Hundredheat Rod, all mastered        | 94.0      | 113.8        | 100%   | 99%   | 245           | 22,990     | 27,828        |
| Pothook Rod                          | 59.0      | 48.2         | 100%   | 47%   | 121           | 7,137      | 5,825         |
| Pothook Rod, all mastered            | 67.5      | 50.3         | 100%   | 93%   | 159           | 10,743     | 8,005         |
| Held Breath                          | 80.7      | 65.9         | 100%   | 78%   | 126           | 10,172     | 8,310         |
| Held Breath, all mastered            | 84.4      | 68.7         | 100%   | 97%   | 160           | 13,517     | 11,004        |

| Water        | Coins an hour | While he sighs |
| ------------ | ------------- | -------------- |
| Warm Shore   | 12,255        | 13,589         |
| The Slowfire | 18,624        | 20,471         |
| The Throat   | 25,078        | 27,597         |

(The waters are with the Hundredheat Rod.) Two things were raised in task 4.13. Gold is stuck to one fish in five out of lava, 40 to 160 coins, where it was one in eight and 30 to 100: about 20 coins a cast in place of 8. That is what makes lava worth a rod that is good at nothing else, and it helps a lesser rod more than the best. And the Hundredheat costs 800,000 coins and not 900,000, the least that the ladder's own rule allows after the Cradlerail. With it the Caldera brings 18,800 coins an hour over its three waters, and 27,100 with everything mastered.

### What an hour is worth at every place (task 4.13)

`pnpm places` plays every place of the sea with the rods that a player of its levels has in hand, by the economy script, and counts what the place itself does to a cast: the rain at Drizzle End, the hour that Stopclock lends, the wait under the arch that hums, the seconds it takes to stalk a shadow. It is without bait. Sailing there, traps, moths, quests and Ithmere are not in it.

| Level | Place                | Rod         | Coins  | XP     | Coins, all mastered | XP, all mastered |
| ----- | -------------------- | ----------- | ------ | ------ | ------------------- | ---------------- |
| 3     | Lanternquay          | Driftwood   | 2,580  | 3,870  | 3,240               | 4,890            |
| 3     | The Open Palm        | Driftwood   | 2,490  | 3,410  | 3,280               | 5,140            |
| 10    | Drizzle End          | Lamplighter | 4,400  | 5,340  | 5,670               | 6,770            |
| 10    | Upper Crust          | Lamplighter | 4,380  | 6,050  | 5,620               | 7,410            |
| 10    | The Snuffed Light    | Lamplighter | 4,290  | 5,470  | 5,660               | 7,140            |
| 10    | The open sea         | Lamplighter | 4,170  | 5,650  | 5,890               | 8,290            |
| 10    | Lanternquay          | Lamplighter | 3,590  | 4,930  | 4,610               | 6,180            |
| 10    | Windfall Orchard     | Lamplighter | 3,370  | 5,590  | 4,560               | 7,760            |
| 10    | The Open Palm        | Lamplighter | 3,370  | 4,720  | 4,450               | 6,510            |
| 10    | Lashings             | Lamplighter | 3,270  | 4,930  | 4,390               | 7,010            |
| 10    | Kettle Rock          | Lamplighter | 2,990  | 4,850  | 4,060               | 6,570            |
| 20    | Mothwick Wood        | Stairwright | 5,340  | 7,000  | 7,330               | 9,690            |
| 20    | Seven Alone          | Stairwright | 5,260  | 7,350  | 7,010               | 9,650            |
| 20    | Long Legs            | Stairwright | 5,050  | 6,400  | 6,930               | 8,940            |
| 20    | Upper Crust          | Stairwright | 5,040  | 6,730  | 6,560               | 8,350            |
| 20    | Drizzle End          | Stairwright | 5,040  | 6,050  | 6,570               | 7,670            |
| 20    | The Snuffed Light    | Stairwright | 4,910  | 6,200  | 6,580               | 8,130            |
| 20    | The open sea         | Stairwright | 4,760  | 6,440  | 6,820               | 9,320            |
| 20    | The Scullery         | Stairwright | 5,030  | 7,270  | 6,570               | 9,210            |
| 20    | The Whistling Arches | Stairwright | 4,370  | 7,260  | 6,070               | 9,920            |
| 20    | Toadstools           | Stairwright | 3,990  | 6,090  | 6,040               | 10,110           |
| 20    | Coral Steps          | Stairwright | 3,890  | 6,280  | 5,510               | 9,250            |
| 20    | The Dawdler          | Stairwright | 3,840  | 6,240  | 5,730               | 9,910            |
| 20    | Windfall Orchard     | Stairwright | 3,830  | 6,300  | 5,230               | 8,610            |
| 20    | Lashings             | Stairwright | 3,770  | 5,730  | 5,100               | 7,920            |
| 20    | Kettle Rock          | Stairwright | 3,410  | 5,370  | 4,720               | 7,360            |
| 30    | Mothwick Wood        | Reefheart   | 7,930  | 8,520  | 11,020              | 11,530           |
| 30    | The open sea         | Reefheart   | 7,780  | 7,860  | 11,340              | 11,160           |
| 30    | Seven Alone          | Reefheart   | 7,790  | 8,840  | 10,550              | 11,520           |
| 30    | The Lowering         | Reefheart   | 7,820  | 8,660  | 11,130              | 11,900           |
| 30    | Upper Crust          | Reefheart   | 7,580  | 7,920  | 10,040              | 9,990            |
| 30    | Long Legs            | Reefheart   | 7,560  | 8,000  | 10,420              | 10,740           |
| 30    | Quarterholm          | Reefheart   | 7,530  | 8,970  | 9,910               | 11,610           |
| 30    | Raftmarket           | Reefheart   | 6,780  | 9,810  | 9,170               | 12,700           |
| 30    | The Scullery         | Reefheart   | 7,470  | 8,770  | 9,750               | 10,960           |
| 30    | The Whistling Arches | Reefheart   | 6,530  | 8,810  | 9,280               | 12,030           |
| 30    | Toadstools           | Reefheart   | 5,950  | 7,610  | 9,150               | 12,020           |
| 30    | Coral Steps          | Reefheart   | 5,800  | 7,620  | 8,380               | 11,170           |
| 30    | Lashings             | Reefheart   | 5,670  | 7,160  | 7,750               | 9,550            |
| 30    | The Dawdler          | Reefheart   | 5,600  | 7,610  | 8,670               | 11,890           |
| 30    | The Low Hold         | Reefheart   | 5,550  | 8,790  | 8,660               | 14,020           |
| 30    | Skyglass Flats       | Reefheart   | 5,460  | 9,100  | 8,130               | 13,460           |
| 45    | Mistmere Fen         | Ferrypole   | 9,290  | 12,170 | 13,060              | 16,550           |
| 45    | Stopclock            | Ferrypole   | 8,740  | 12,160 | 11,970              | 16,210           |
| 45    | Quarterholm          | Ferrypole   | 8,410  | 11,090 | 10,860              | 13,860           |
| 45    | The Lowering         | Ferrypole   | 8,330  | 10,190 | 11,970              | 14,000           |
| 45    | The open sea         | Ferrypole   | 8,250  | 9,100  | 12,130              | 12,850           |
| 45    | The Weighhouse       | Ferrypole   | 7,470  | 11,130 | 10,130              | 15,160           |
| 45    | Raftmarket           | Ferrypole   | 6,990  | 11,370 | 9,530               | 14,780           |
| 45    | The Whistling Arches | Ferrypole   | 6,860  | 10,240 | 9,840               | 14,040           |
| 45    | Glasswrack           | Ferrypole   | 6,480  | 11,830 | 9,060               | 16,100           |
| 45    | The Low Hold         | Ferrypole   | 5,650  | 10,260 | 8,890               | 16,210           |
| 45    | Skyglass Flats       | Ferrypole   | 5,390  | 9,880  | 7,950               | 14,260           |
| 60    | Mistmere Fen         | Ferrypole   | 9,290  | 12,170 | 13,060              | 16,550           |
| 60    | The Low Harbour      | Ferrypole   | 8,930  | 11,940 | 12,680              | 16,320           |
| 60    | Stopclock            | Ferrypole   | 8,740  | 12,160 | 11,970              | 16,210           |
| 60    | Quarterholm          | Ferrypole   | 8,410  | 11,090 | 10,860              | 13,860           |
| 60    | The Lowering         | Ferrypole   | 8,330  | 10,190 | 11,970              | 14,000           |
| 60    | The open sea         | Ferrypole   | 8,250  | 9,100  | 12,130              | 12,850           |
| 60    | The Weighhouse       | Ferrypole   | 7,470  | 11,130 | 10,130              | 15,160           |
| 60    | Raftmarket           | Ferrypole   | 6,990  | 11,370 | 9,530               | 14,780           |
| 60    | Glasswrack           | Ferrypole   | 6,480  | 11,830 | 9,060               | 16,100           |
| 60    | Emberjaw Caldera     | Ferrypole   | 6,400  | 12,140 | 9,170               | 17,060           |
| 60    | Slagwater Cut        | Pothook     | 5,180  | 7,790  | 7,710               | 12,510           |
| 75    | Stopclock            | Moonrake    | 12,430 | 13,770 | 17,080              | 18,220           |
| 75    | The Low Harbour      | Moonrake    | 12,270 | 13,300 | 17,530              | 18,160           |
| 75    | The Weighhouse       | Moonrake    | 10,620 | 12,640 | 14,270              | 16,640           |
| 75    | Kitehook Bluff       | Moonrake    | 9,920  | 14,040 | 12,970              | 17,520           |
| 75    | Raftmarket           | Moonrake    | 9,670  | 12,680 | 13,280              | 16,590           |
| 75    | Emberjaw Caldera     | Moonrake    | 8,780  | 13,570 | 12,580              | 18,800           |
| 75    | The Bellows          | Held Breath | 8,230  | 8,910  | 11,200              | 12,010           |
| 75    | Slagwater Cut        | Moonrake    | 6,930  | 13,180 | 11,650              | 21,380           |
| 75    | Cinderbloom Beds     | Moonrake    | 2,430  | 8,710  | 3,590               | 12,850           |
| 90    | The Bellows          | Cradlerail  | 15,440 | 13,590 | 22,220              | 18,790           |
| 90    | Emberjaw Caldera     | Cradlerail  | 15,360 | 16,130 | 21,900              | 22,200           |
| 90    | The Low Harbour      | Cradlerail  | 13,980 | 15,130 | 20,380              | 21,010           |
| 90    | The Weighhouse       | Cradlerail  | 12,450 | 14,710 | 16,730              | 18,830           |
| 90    | Kitehook Bluff       | Cradlerail  | 11,190 | 15,710 | 14,890              | 19,910           |
| 90    | Raftmarket           | Cradlerail  | 10,830 | 14,210 | 15,240              | 19,050           |
| 90    | Cinderbloom Beds     | Cradlerail  | 2,750  | 10,330 | 4,080               | 14,580           |

**What was wanted:** at each level several places, each best at something and none a waste of time. What the table shows:

- **Within a level nearly every place lies within a quarter of the middle one** in coins, and within 15% in XP. The rod makes the income, and the place is a choice. Four stand out by about a third in coins: Slagwater Cut below at 60, where a player has no good rod for lava yet, Stopclock above at 75, where its levels end, and the Caldera and the Bellows above at 90.
- **Coins and XP seldom lead at the same place.** The sea pays coins and little XP; the Arches, Raftmarket and Skyglass Flats the other way round. Of the big islands the Fen leads from 40 on and the Caldera once its own rods are bought.
- **Before the Cradlerail the Caldera's pay is in its deeper lava.** Over all three waters a Toothpick or Held Breath brings 8,000 coins an hour, but in the Throat, and under the giant's heart in the Bellows, about 11,000 to 12,000, as much as a Moonrake brings in the Fen.
- **Cinderbloom Beds pays next to nothing by the hour,** and is not meant to: its one Common fish is there to pass the time. What is worth coming for are the flowers, each with a fish that comes for certain, a Legendary among them.
- **Small places are mastered quickly.** Two or three everyday fish are soon caught 200 times, and then bite without a fight, so the Arches or Glasswrack pay their best after about three hours and the Fen after about twelve.

**What was changed, all of it upward but one:** in some waters fish now always bite sooner (`packages/content/src/secret/quickWaters.ts`), as each brought a fifth to two fifths less than its neighbours: the Rolling Boil (half the wait, so that forty seconds are three bites), the water the Dawdler stirs up (three quarters), the dark of the Low Hold (0.7) and the cracks of Slagwater Cut (0.65). Among fallen fruit in the orchard it is three quarters too, and where slag drips into the Quench half, not 0.65. The arch that hums gives 20% and no longer 30%, for it was the best place for XP at every level from 15 to 45. No price of a fish was touched.

### Every rod side by side (task 4.13)

`pnpm places rods`: an hour in the three waters of Mistmere Fen with nothing mastered, and in the Caldera's two of lava for the rods that lava does not burn. The worth of a rod that no shop sells is what the altar reckons with.

| Rod            | Kind  | Price or worth | Sold             | Coins  | XP     | Clean | Casts | Lifts, kg | In lava, coins and XP |
| -------------- | ----- | -------------- | ---------------- | ------ | ------ | ----- | ----- | --------- | --------------------- |
| Driftwood      | Main  | 0              |                  | 2,720  | 4,680  | 46%   | 107   | 10        |                       |
| Quayside       | Main  | 500            | Lanternquay      | 3,320  | 5,370  | 52%   | 115   | 100       |                       |
| Lamplighter    | Main  | 2,500          | Lanternquay      | 4,010  | 6,270  | 61%   | 123   | 600       |                       |
| Bollard        | Made  | 3,000          |                  | 4,270  | 7,120  | 77%   | 130   | 800       |                       |
| Pothook        | Quest | 6,000          |                  | 4,170  | 6,480  | 62%   | 125   | 850       | 6,700 and 7,030       |
| Buttress       | Side  | 7,000          | Coral Steps      | 3,380  | 5,570  | 84%   | 98    | 10,000    |                       |
| Derrick        | Side  | 9,500          | Midway Isles     | 4,240  | 6,490  | 68%   | 122   | 3,000     |                       |
| Stairwright    | Main  | 10,000         | Coral Steps      | 4,670  | 7,190  | 68%   | 132   | 900       |                       |
| Wishribbon     | Side  | 11,000         | Coral Steps      | 5,450  | 6,220  | 34%   | 111   | 600       |                       |
| Spillway       | Side  | 12,000         | Coral Steps      | 5,230  | 8,060  | 57%   | 161   | 120       |                       |
| Windpipe       | Quest | 12,000         |                  | 5,320  | 7,490  | 65%   | 134   | 1,500     |                       |
| Mothwing       | Quest | 13,000         |                  | 4,640  | 6,870  | 62%   | 127   | 700       |                       |
| Slowcoach      | Quest | 14,000         |                  | 4,580  | 6,870  | 86%   | 112   | 2,000     |                       |
| Mosaic         | Made  | 14,000         |                  | 4,910  | 6,730  | 60%   | 130   | 1,200     |                       |
| Gullwake       | Made  | 18,000         |                  | 4,990  | 7,230  | 64%   | 133   | 4,000     |                       |
| Contrary       | Quest | 22,000         |                  | 6,110  | 8,170  | 69%   | 134   | 2,400     |                       |
| Reefheart      | Main  | 30,000         | Coral Steps      | 7,520  | 9,040  | 79%   | 144   | 2,500     |                       |
| Pendulum       | Quest | 40,000         |                  | 7,170  | 8,890  | 71%   | 132   | 2,500     |                       |
| Bogoak         | Side  | 45,000         | Mistmere Fen     | 5,970  | 8,440  | 97%   | 116   | 30,000    |                       |
| Reedwhistle    | Side  | 55,000         | Mistmere Fen     | 8,260  | 11,110 | 64%   | 184   | 300       |                       |
| Strayfire      | Side  | 60,000         | Mistmere Fen     | 8,530  | 9,130  | 53%   | 134   | 2,500     |                       |
| Held Breath    | Quest | 70,000         |                  | 6,730  | 8,890  | 80%   | 129   | 6,000     | 9,500 and 10,180      |
| Ferrypole      | Main  | 75,000         | Mistmere Fen     | 8,390  | 10,990 | 86%   | 151   | 4,000     |                       |
| Manyhands      | Guild | 75,000         |                  | 7,830  | 11,650 | 95%   | 172   | 4,000     |                       |
| Highflier      | Side  | 90,000         | Ember Isles      | 9,170  | 11,490 | 75%   | 164   | 3,500     |                       |
| Toothpick      | Side  | 90,000         | Emberjaw Caldera | 6,830  | 9,380  | 97%   | 124   | 60,000    | 9,560 and 10,830      |
| Fourwater      | Made  | 110,000        |                  | 8,990  | 11,840 | 89%   | 159   | 6,000     |                       |
| Quickmatch     | Side  | 130,000        | Emberjaw Caldera | 10,310 | 13,040 | 63%   | 202   | 400       |                       |
| Fourth Face    | Boss  | 140,000        |                  | 9,950  | 11,350 | 96%   | 148   | 12,000    |                       |
| The Tenth Lamp | Quest | 150,000        |                  | 11,040 | 13,850 | 85%   | 183   | 9,000     |                       |
| Longstraw      | Side  | 150,000        | Emberjaw Caldera | 9,360  | 9,580  | 53%   | 140   | 3,000     |                       |
| Moonrake       | Main  | 200,000        | Mistmere Fen     | 11,850 | 12,460 | 92%   | 159   | 8,000     |                       |
| Cradlerail     | Main  | 400,000        | Emberjaw Caldera | 13,690 | 14,210 | 98%   | 172   | 20,000    | 17,300 and 15,980     |
| Hundredheat    | Main  | 800,000        | Emberjaw Caldera | 18,050 | 14,970 | 97%   | 182   | 60,000    | 21,830 and 16,900     |

- **Each rung of the main path is worth its step,** and each specialist leads its price in one thing: casts, clean catches, weight or luck.
- **Held Breath,** free in the Bellows, came out ahead of the Toothpick for 90,000 coins. It now has Lure 28 and not 40: a little behind it in lava in both coins and XP, and far behind in Strength and clean catches.
- **The Tenth Lamp,** the prize of the longest riddle, brings within 7% of what the Moonrake does and more XP, so whoever has solved it can pass over the Ferrypole and wait with the Moonrake. It was left as it is, for players may have it.
- **The Longstraw** is poor in coins for its price, since past Luck 200 every rarity is near its ceiling. It is for whoever hunts Shiny and Blessed fish.

### What levels unlock

Levels unlock tools and social features, not places: joining a guild at 15, trading at 20, the first enchant at 30, charm slots at 10, 40 and 100, guild creation at 50, crafting recipes about every 10 levels, and named rods along the way. Places are unlocked by the gates in section 8.

**Decided (task 2.1):**

- **A level gives only what it unlocks.** No coins or items are handed out for a new level: the reward is what the level opens, such as a rod that can now be bought or trading at 20. A level that opens nothing is still marked.
- **A banner, and fishing goes on.** A pixel banner names the new level and what it opened, for about three seconds, with the chime. Nothing stops, and nearby players see a burst of light over the player.
- **No "next level brings" line.** The player panel keeps its XP bar and numbers; it does not name the next unlock.
- **A title every few levels (decided 2026-12-23, built in task 5.84):** 37 of them, every three to five levels up to 50 and every ten from there to 300, from "Slightly Damp" at 3 to "And Then Home for Tea" at 300. They are worn as the others are, under the name, and chosen in the quest book, which tells only of the next one still to come. Names are proposals (`packages/content/src/levelTitles.ts`).
- **XP for finding things (decided 2026-12-23, built in task 5.84),** once each: for a place landed on, 100 and 0.3 for each metre it lies from home; for a rod come by, 100 and 8 for each level it asks for; for a finished page, three times what its least fish gives, for each fish on it. Every place there is brings about what fishing for as long as the round trip does, to level 10 and no further. Whoever had found, owned or finished something before gets theirs at their next visit, with no word said. What was paid for is kept with their quests as one record, and the database takes it only if it has grown, so nothing pays twice.
- **Effects follow the pixel rules (decided with task 2.1).** Bursts of light are sparks drawn into the low-resolution picture on whole pixels, in palette steps, moving on twos, and thinning by a pattern instead of fading. Every moment shares one feel: a short freeze, shake by whole pixels, a flash. The interface moves in steps, never gliding. A player who asks for less flashing gets no flash or shake. `docs/research/effects.md` holds the research behind this.

### Loadout

**Decided:** rod, bait, bobber and charms.

- **Rod:** the main tool. See below.
- **Bait:** optional and used up. See below.
- **Bobber:** only for looks, and seen by everyone on the water. See below.
- **Charms:** small bonuses that are earned and never bought, so a player can build a style without more rods. See below.

A cast fishes with what was on the line when it was thrown. Changing gear while the bobber is out counts from the next cast.

### Bait

**Decided (task 2.5):** baits are sold by 1, 10 or 50 at the tackle shop: sixteen at first, six more with task 5.96, and eight for the levels 45 to 270 with task 5.32.

- **The bite takes the bait.** Landed, lost or missed, one piece is gone. Pulling in before a bite keeps it. When the last piece goes, the hook is bare and the player is told.
- **Some baits draw certain fish.** The shop and the bag show whom: pictures of the fish of these waters that the player knows, and dark shapes of those they do not, by outline and number alone, so that nothing says which fish it is (task 5.96). The book names a species' favourite at its first catch. A drawn fish counts for up to twice its usual share. That can bring rare fish more often too, but no rarity can pass the same ceiling that holds for luck.
- **Some trade one stat for another.**
- **Some give coats, and six coats come only from bait.** The owner asked for this. A fish that already has an ordinary coat keeps it.

| Bait            | Coins | Level | What it does                                   |
| --------------- | ----- | ----- | ---------------------------------------------- |
| Lugworm         | 2     | 1     | Fish that like it bite 60% more                |
| Shore Shrimp    | 3     | 1     | Fish that like it bite 80% more                |
| Peeler Crab     | 5     | 3     | Fish that like it bite 80% more                |
| Glow Grub       | 7     | 5     | Fish that like it bite 80% more                |
| Eel Strip       | 10    | 9     | Fish that like it bite twice as often. Calm -8 |
| Bread Crust     | 1     | 1     | Lure +12, Luck -10                             |
| Dancing Midge   | 6     | 4     | Lure +20, Control -6                           |
| Lead Dough      | 6     | 6     | Calm +18, Lure -15                             |
| Silver Minnow   | 9     | 7     | Luck +30, Lure -12                             |
| Peppered Prawn  | 4     | 2     | 8% chance of Peppered, which sells for 2 times |
| Sugared Fly     | 6     | 6     | 6% chance of Candied, 2.5 times                |
| Salted Roe      | 8     | 8     | 5% chance of Saltcrusted, 3 times              |
| Changeling Grub | 10    | 11    | Ordinary coats twice as often                  |
| Glowpaste       | 12    | 12    | 4% chance of Neon, 4 times                     |
| Goldleaf Minnow | 18    | 15    | 2.5% chance of Gilded, 6 times. Luck +10       |
| Bloodmoon Leech | 25    | 18    | 2% chance of Bloodmoon, 8 times. Lure -10      |
| Cold Porridge   | 2     | 2     | Common fish are twice as likely beside others  |
| Bookworm        | 12    | 9     | XP +25%, Lure -12                              |
| Suet Pudding    | 15    | 13    | Nearer their top weight, giants +50%, Lure -10 |
| Raw Onion       | 3     | 5     | Nothing. Everybody near is in tears            |
| Fizzing Lozenge | 4     | 7     | Nothing. The fish and you have the hiccups     |
| Squeaky Duck    | 5     | 10    | Nothing. It squeaks                            |

The prices and strengths are proposed. By `pnpm pacing`, every bait costs a little more than it brings in at Lanternquay, so bait is chosen for the fish, the coat or the XP, never as a way to make coins. The most any adds to XP is about 15%, with Dancing Midge.

**Eight for the levels 45 to 270 (task 5.32, built, proposed; `packages/content/src/lateGear.ts`).** Every tackle shop has them.

| Bait            | Level | Price | What it does                                                           |
| --------------- | ----- | ----- | ---------------------------------------------------------------------- |
| Hour Biscuit    | 48    | 14    | Fish out of their hour or season bite 60% more often                   |
| Long Noodle     | 70    | 18    | Draws a whole family: every fish that is long and thin, in every water |
| Fog Dumpling    | 158   | 32    | Fish that wait for fog bite without it                                 |
| Second Helping  | 168   | 34    | Giants 2.2 times as often, Lure -14                                    |
| Saucer Crumb    | 208   | 36    | Draws the other family: every fish that is round and flat              |
| Ink Drop        | 228   | 38    | Luck +46, Lure -14                                                     |
| Blink Shrimp    | 255   | 40    | Lure +30, Control -8                                                   |
| Daylight Button | 265   | 42    | Fish of the day bite at any hour                                       |

By `pnpm pacing` (2026-12-25) each of them costs more than it brings in, as every bait should: with the Night Light among the Wayfarers an hour brings 33,490 coins on a bare hook and 23,600 to 30,840 with these. A bait for a family goes by the outline that anybody can see. The page shows of it, as of the others, only fish that the player has caught, and dark shapes for the rest.

**Two more (task 5.64, built, proposed; `packages/content/src/bandGear.ts`),** both sold at every tackle shop. **Treacle Toffee** (16 coins, level 58) helps at the reel: the reel begins 8% fuller and empties 15% slower off the fish, Lure -10. **Dinner Gong** (34 coins, level 128) calls: 12% of casts with it count as beside a great dark shape, and a fish landed on it counts twice towards a hunt that catches bring on, Lure -8. It promises no great fish.

**Five more are caught and never sold (task 4.3):** the Paper, Candle, Fern, Dusk and Cinder Moth of Mothwick Wood. Each makes the fish that like it bite twice as often.

### Bobbers

**Decided (task 2.5):** some are sold and some are earned, and an earned one is never sold. All are Blender models, and none changes a number.

| Bobber         | How to get it                                                      |
| -------------- | ------------------------------------------------------------------ |
| Red Cap        | Everyone starts with it                                            |
| Striped Quill  | 60 coins                                                           |
| Bath Duck      | 250 coins                                                          |
| Little Buoy    | 500 coins                                                          |
| Paper Boat     | 900 coins                                                          |
| Sleepy Turtle  | 2,000 coins                                                        |
| Quay Lantern   | Finish the Lanternquay page. It glows at night                     |
| Fallen Star    | A Shiny of 3 species                                               |
| Paint Pot      | Fish in 10 different coats                                         |
| Golden Float   | One species at the highest mastery tier                            |
| Little Whale   | Finish the Open Sea page. It spouts now and then                   |
| Bottled Ship   | By luck in a buried chest, certain by the 25th                     |
| Teacup Crab    | 3,500 coins, only at Coral Steps                                   |
| Pearl Clam     | 8,000 coins, only at Coral Steps. It glints                        |
| Dreaming God   | Finish the Coral Steps page. It opens its eyes and glows at a bite |
| Leftover Cup   | Finish The Cups That Went Under                                    |
| Lily Frog      | 12,000 coins, only in Mistmere Fen. It sits up at a bite           |
| Little Roof    | 18,000 coins, only in Mistmere Fen. Its chimney puffs at a bite    |
| Chipped Mask   | 28,000 coins, only in Mistmere Fen. It glints                      |
| Pickled Wisp   | 45,000 coins, only in Mistmere Fen. It gives off embers            |
| Swallowed Bell | Finish the Mistmere Fen page. It stands up at a bite and glints    |
| Buttered Toast | 60,000 coins, only at Emberjaw Caldera. A bite takes a bite of it  |
| Pot-belly      | 95,000 coins, only there. Its door opens at a bite, and it roars   |
| Hearth Cat     | 150,000 coins, only there. Asleep until a bite                     |
| Pocket Volcano | 240,000 coins, only there. Dormant until a bite                    |
| Counted Sheep  | Finish the Emberjaw Caldera page. At a bite it is over the gate    |
| Milk Tooth     | Under the Pillow, an errand for Tam                                |
| Smoked Tie     | Something Loud, an errand for Maud                                 |
| Folded Fish    | The Shy Pond, an errand for Pip                                    |
| Big Toe        | The Other Foot, an errand for Fig                                  |
| Humming Bowl   | The Jug's Song, a chain for Keeper Ilo. It gives off bubbles       |
| Bitten Apple   | What Fell Today, an errand in Windfall Orchard                     |
| Little Keg     | 1,400 coins, only at Long Legs                                     |
| Plumb Bell     | The Long Rope, an errand at Long Legs. It gives off bubbles        |
| Moth Lamp      | 15 of the 25 fish on the page of the Midway Isles                  |

**Decided (2026-12-22): bobbers get better-looking as they get dearer or harder to earn,** by effects and auras alone. The Fallen Star, Golden Float, Pearl Clam and Dreaming God give off a few sparks now, and throw a handful at a bite. Later ones give off more.

Each says a line about itself in the shop and the bag. More come with areas and bosses.

### Charms

**Decided (task 2.5):** six to begin with, a seventh with the open sea (task 2.9), an eighth with Coral Steps (task 2.10), a ninth from a quest (task 3.1) and a tenth with Mistmere Fen (task 3.3). One can be worn from level 10, two from 40 and three from 100. They are earned, never bought and never traded. Bosses and guilds add more later.

| Charm           | How to earn it                     | What it does                         |
| --------------- | ---------------------------------- | ------------------------------------ |
| Harbour Knot    | Finish the Lanternquay page        | Lure +6                              |
| Worn Cork       | Land 300 fish                      | Control +4                           |
| Moth Jar        | Catch a fish that is Epic or rarer | Luck +15 at dusk and night           |
| Smooth Stone    | 3 species at mastery tier 3        | Calm +6                              |
| Bait Tin        | A Giant of 4 species               | Keeps the bait a quarter of the time |
| Bright Scale    | A Shiny of any species             | Ordinary coats 20% more often        |
| Salt Compass    | Finish the Open Sea page           | Lure +12 in the open sea             |
| Keeper's Pebble | Finish the Coral Steps page        | Luck +20 at Coral Steps              |
| Owl Feather     | The Old Watchers, Morwen's chain   | Control +3 and Calm +6 at night      |
| Thimble Bell    | Finish the Mistmere Fen page       | Lure +6 and Luck +14 in Mistmere Fen |
| Warm Penny      | Finish the Emberjaw Caldera page   | Lure +8 and Luck +20 at the Caldera  |
| Loose Thread    | Something to Hold, Barnaby's tale  | Control +2 and Calm +7               |

Players who had already done these things were given the charm or bobber when they next joined. Once earned it is theirs for good, even if fish are added to the page later. The bag shows how near each one is.

### Rods

Five stats, each with one job and a stated limit. Four are percentages, where 0 is the starter rod; Strength is in kilograms.

| Stat     | Job                            | Limit                            |
| -------- | ------------------------------ | -------------------------------- |
| Lure     | Shortens the wait              | Wait never below 3 s             |
| Luck     | Shifts odds toward rarer fish  | Tier caps                        |
| Control  | Widens the bar                 | Bar never above 60% of the track |
| Calm     | Makes fish move less           | Never removes a behaviour        |
| Strength | Which species the rod can hook | Hard filter, by lightest weight  |

**Decided:** Strength is a hard filter, the same rule as Fisch. A rod never hooks a species whose lightest fish is heavier than its Strength. That species' chance goes to the other fish of its rarity in the water, or to all the rest if there are none. The rule looks only at the lightest of the species, so a species the rod can hook may still come up heavier than its Strength, and is fought like any other fish. The data checker makes sure the weakest rod can always hook something in every water.

**Decided:** about 25 rods at launch. **Proposed split:** 12 main-path rods, 6 sidegrades, 4 quest rods and 3 boss rods.

**The rods of the levels 90 to 300 (task 5.31, built, proposed).** The plan was 28, each with one job. 22 stood already; nine fill the gaps, in `packages/content/src/lateGear.ts`. None of the nine helps at the reel, for more than the four that were planned do so already.

| Rod            | Level | From                                | Its one job                                                                                         |
| -------------- | ----- | ----------------------------------- | --------------------------------------------------------------------------------------------------- |
| Same Old Stick | 100   | Level 100                           | A ring for each of eight areas with half of its page in the book: more of every stat                |
| Pinhook        | 108   | Frostspire Reach, 1,000,000         | Tiny ones 8 times as often                                                                          |
| Magpie Shelf   | 115   | Swelter, 1,250,000                  | Parts twice as often                                                                                |
| Errand Pole    | 120   | 60 fish brought to people who asked | Fish that somebody has asked for bite twice as often                                                |
| Good Company   | 160   | Stormcrown Isles, 2,200,000         | Bites come 4% sooner for each angler within 8 m, up to four, and for them as well                   |
| Two Waters     | 205   | Sunken Choir, 3,000,000             | Half the time a fish of the next water of the same place bites                                      |
| Whole Chord    | 218   | Sunken Choir, 3,800,000             | Eight clean catches, and the next fish is Bellcast                                                  |
| Any Old Rod    | 275   | 12 rods of one's own                | It does what any one of the player's other rods does, but for the one with rings                    |
| Bare Hook      | 300   | Level 300                           | A clean catch counts twice towards mastery, with little Control and Calm: for whoever wants a fight |

- **What they earn** (`pnpm places rods`, 2026-12-25: an hour in Mistmere Fen with nothing mastered, coins and XP): Same Old Stick without a ring 6,270 and 7,660, Pinhook 12,080 and 14,550, Magpie Shelf 11,530 and 14,000, Errand Pole 12,590 and 15,420, Good Company alone 13,220 and 16,270, Two Waters 13,370 and 16,280, Whole Chord 13,080 and 16,030, Any Old Rod with nothing borrowed 13,810 and 16,710, Bare Hook 7,660 and 7,690 with 14% clean. Say Again, the best of its age before them, has 13,460 and 16,460, so none of them makes an old rod worse. By `pnpm economy` the climb is as long as before: 309 hours for the collector and 361 for the fisher.
- **Instruments and warm rods (task 5.64, built, proposed; `packages/content/src/bandGear.ts`).** Six more, in two families. None multiplies luck.

| Rod               | Level | From                              | What it is for                                                                          |
| ----------------- | ----- | --------------------------------- | --------------------------------------------------------------------------------------- |
| Biscuit Tin Banjo | 98    | Swelter, 780,000                  | The kind landed last is 3 times as likely, beside the others of its rarity              |
| Soup Drum         | 143   | Stormcrown Isles, 1,700,000       | After every fourth clean catch the next bite takes a fifth of the time                  |
| Long Squeezebox   | 196   | The workbench, Sunken Choir       | Half of the fish that get away take the very next hook there                            |
| Bed Warmer        | 90    | Frostspire Reach, 540,000         | In the cold: Lure +14, and bites come 8% sooner for everybody within 7 m                |
| Toasting Fork     | 106   | The workbench, Frostspire Reach   | In the cold: bait works 30% better, and 35% of it comes back                            |
| Stovepipe         | 134   | 35 fish brought to Signe Askeland | In the cold: the reel empties 28% slower, and a clean catch forgives half as much again |

- **A band:** whoever fishes with an instrument has 3% more XP for each other player of one within 10 m, up to three. Older rods that make music play along, so nobody needs a new one to join in.
- **The cold** is Frostspire Reach at any time, and the whole sea in winter. Elsewhere a warm rod is a plain one of its level.
- **What they earn** (`pnpm places rods`, 2026-12-27: an hour in Mistmere Fen, not in the cold, alone, with nothing mastered; coins and XP): Bed Warmer 10,000 and 12,180, Biscuit Tin Banjo 10,770 and 13,000, Toasting Fork 10,650 and 12,980, Stovepipe 11,680 and 14,290, Soup Drum 11,480 and 14,020, Long Squeezebox 12,940 and 15,770. As with the other side rods, the main rod of the same level brings more (Hundredheat 18,560 and 15,270).

* **Three small jobs for every rod, all 76 (`rodJobs.ts`),** and then its owner may wear it gilded, for everybody to see: every colour gives way to the gold that is as light, and what glows keeps its glow. A job is an evening's worth with that rod in hand. None asks for one named fish, nor for one in a coat that luck alone brings. It pays nothing and changes no number.
* **Tackle drawers** at levels 20, 55, 118, 198 and 284: each remembers a rod with its bait, bobber and charms, and one press puts all of it to use. What is in one stays in the bag, so nothing is stored twice.
* **Marks of one's own on the sea chart** at levels 12, 65, 175 and 292, chosen from eight pictures. There is no text on them, so none to mind, and nobody else sees them.
* **The pocket almanac** at level 28: the forecast of the notice board anywhere, and one bell for an hour, a weather, any rare weather or a new season. The bell is kept by the browser and not by the game.
* **Something opens at least every 10 levels up to 300,** and a test holds it to that (`openings.test.ts`).

**A deed for every main rod (decided 2026-12-23, built in task 5.83).** From the Lamplighter on, each main rod asks for its coins and for a small adventure of its own, five to twenty-five minutes long, that suits the rod and is another thing to do each time. None is a list of fish, asks for a coat or hangs on luck. The rod stands beside whoever gives its deed until the player has their own, the shop says in lines of gold what is still to do and leads there by "Show me", and the quest book has the rest. The first is short, so that nobody new is held up. The halves of a page that three rods asked for already stay. Whoever owns a rod keeps it and uses it, whatever their level, and is not asked for its deed. The tales are proposals:

| Rod         | Level | Its deed                         | What one does                                                                                    |
| ----------- | ----- | -------------------------------- | ------------------------------------------------------------------------------------------------ |
| Lamplighter | 6     | A Lamp for the Late, with Amos   | Hangs three lamps by hand, for whoever comes home late                                           |
| Stairwright | 15    | How the Stair Is, with Corin     | Asks the people of five steps what each step is like, and stands on the third to find out        |
| Reefheart   | 24    | Its Face to the Wall, with Corin | Plants a tip of it, leaves it alone for a day of the game, and sees whom it turns to             |
| Ferrypole   | 38    | The Last Crossing, with Jory     | Finds who still waits on the pier while the bell rings, and sails her out to the ferryman's punt |
| Moonrake    | 60    | Raking for the Moon, with Jory   | Works out by night where the moon lies in the Fen, and what one has to do to be given it         |
| Cradlerail  | 78    | One Bar of a Cradle, with Ysolt  | Sits up with the giant, falls asleep, and shows Ysolt a fish that does the same                  |
| Hundredheat | 98    | The Last Three, with Ysolt       | Quenches it in water that boils, in water that freezes, and in the first water they ever fished  |
| Slowfrost   | 126   | Do Not Let Go, with Halvard      | Holds a splinter of the oldest ice in a bare hand until it stops melting, then a fish to the end |

**A level on nearly every rod (decided 2026-12-23, built in task 5.84; the numbers are proposals).** None on the first two. It is asked where the rod is come by, in the shop, at the bench or by whoever gives it, and never of somebody who has it. Side rods: Buttress 12, Derrick 14, Wishribbon and Spillway 16, Bogoak 32, Reedwhistle 34, Strayfire 35, Toothpick and Highflier 44, Quickmatch 50, Longstraw 54. Given: Mothwing, Windpipe and Slowcoach 15, Pothook and Contrary 20, Pendulum 26, the Tenth Lamp 45, Held Breath 52. Made and won ones keep theirs. Section 11 shows that nobody who fishes waits for one. A place still asks for no level.

**Heat-proof (decided 2026-12-23, built in task 4.2 as a mark):** a few rods are born heat-proof and nothing makes another so. The shop, the bag and the workbench say it in a line under the rod. One rule, `mayCastInto` in `packages/shared/src/liquid.ts`, says which rod may be cast into lava. The first is the **Pothook Rod** from Kettle Rock (proposed: Lure 22, Luck 28, Control 9, Calm 15, 850 kg, counted as worth 6,000 coins at the altar): behind the Stairwright Rod, which coins buy at that level, in everything but a little Calm.

Rules for the ladder:

- The first sidegrades each push one stat and give up another. This teaches the stats better than a tutorial. They arrive in milestone 2.
- Main-path rods are priced from 500 coins to 14 million (proposed; it was 60 before task 4.13), each 2 to 5 times the last, and none is worse at anything than the one before it. The data check enforces both. Together they cost about 40% of the coins a player earns from fish on the way to the cap.
- Stats flatten in the late game, so late rods are defined by a passive that changes how the reel plays.
- The kind of gate escalates: coins, then level, then an area's collection, then variant collection, then a boss.
- Bosses' rods are crafted from what only a win gives. Three more rods are made at the workbench, on a path of their own beside the ladder, and none is better than the best one sold at its level. Every recipe is visible from the start, so the player can choose one as a target.

**Decided:** milestone 1 has three rods in a plain ladder, each simply better than the last, with no choice to make. Names are placeholders.

| Rod             | Coins | Lure | Luck | Control | Calm | Strength |
| --------------- | ----- | ---- | ---- | ------- | ---- | -------- |
| Driftwood Rod   | Free  | 0    | 0    | 0       | 0    | 10 kg    |
| Quayside Rod    | 500   | 10   | 10   | 5       | 5    | 100 kg   |
| Lamplighter Rod | 2,500 | 20   | 25   | 10      | 10   | 600 kg   |

**Decided (2026-12-22, task 2.10): Coral Steps sells five more,** which brings the game to eight. Three are specialists, each good at one thing and poor at another, and two are all-round. Corin Vask sells them. Names and numbers are proposals.

| Rod             | Coins  | Lure | Luck | Control | Calm | Strength  | Kind                                              |
| --------------- | ------ | ---- | ---- | ------- | ---- | --------- | ------------------------------------------------- |
| Buttress Rod    | 7,000  | -20  | 25   | 20      | 25   | 10,000 kg | Steady and very strong, but slow to a bite        |
| Stairwright Rod | 10,000 | 30   | 35   | 14      | 14   | 900 kg    | All-round                                         |
| Wishribbon Rod  | 11,000 | 20   | 90   | -10     | 10   | 600 kg    | Lucky, with a small bar                           |
| Spillway Rod    | 12,000 | 55   | 25   | 10      | 5    | 120 kg    | Quick, but weak                                   |
| Reefheart Rod   | 30,000 | 42   | 60   | 20      | 20   | 2,500 kg  | The best all round. Needs 9 of the page's 17 fish |

The Reefheart also turns a fifth of plain fish Reefgrown: see Variants. Of those eight rods only the Buttress and the Reefheart can hook the Isleback.

**Built (2026-12-22, task 3.3): Mistmere Fen sells five more,** thirteen in all, in the same way: Jory Withy has three specialists and two on the main path. Names and numbers are proposals.

| Rod             | Coins   | Lure | Luck | Control | Calm | Strength  | Kind                                                                                      |
| --------------- | ------- | ---- | ---- | ------- | ---- | --------- | ----------------------------------------------------------------------------------------- |
| Bogoak Rod      | 45,000  | 10   | 80   | 32      | 34   | 30,000 kg | The steadiest and strongest, for serpents. Slow to a bite                                 |
| Reedwhistle Rod | 55,000  | 72   | 70   | 14      | 12   | 300 kg    | The quickest, but too weak for the Bourdon                                                |
| Strayfire Rod   | 60,000  | 42   | 200  | 4       | 18   | 2,500 kg  | The luckiest, with a small bar                                                            |
| Ferrypole Rod   | 75,000  | 50   | 100  | 24      | 24   | 4,000 kg  | All-round                                                                                 |
| Moonrake Rod    | 200,000 | 56   | 130  | 28      | 28   | 8,000 kg  | The best all round. Needs 9 of the page's 17 fish, and turns 16% of plain fish Bogwrapped |

**Built (task 4.10), proposed: Emberjaw Caldera sells five more,** by Ysolt Hammerlow. **Three are heat-proof and two are not,** and the two that are not are the quickest and the luckiest rods there are. So the choice is a real one: lava, or the best of one thing wherever there is water, until a player can pay for a rod that is good at everything.

| Rod             | Coins   | Lure | Luck | Control | Calm | Strength  | Heat-proof | Kind                                                                                                       |
| --------------- | ------- | ---- | ---- | ------- | ---- | --------- | ---------- | ---------------------------------------------------------------------------------------------------------- |
| Toothpick Rod   | 90,000  | 22   | 95   | 32      | 34   | 60,000 kg | Yes        | As steady as any and the strongest, but slow. The first good rod for lava                                  |
| Quickmatch Rod  | 130,000 | 88   | 95   | 14      | 12   | 400 kg    | No         | One long fuse: the quickest there is, and weak                                                             |
| Longstraw Rod   | 150,000 | 48   | 270  | 4       | 18   | 3,000 kg  | No         | The luckiest, with a small bar. Shiny and Blessed half as often again                                      |
| Cradlerail Rod  | 400,000 | 64   | 185  | 30      | 31   | 20,000 kg | Yes        | All-round. Turns 12% of plain fish Quenched, and a fish lies still for the first second and a half         |
| Hundredheat Rod | 800,000 | 70   | 215  | 32      | 32   | 60,000 kg | Yes        | The best all round. Needs 9 of the page's 17 fish, turns 20% of plain fish Quenched, and fish come heavier |

The two dear ones were planned at 600,000 and 1,500,000 coins. By `pnpm economy` a player who goes where it pays and buys the main path has the Cradlerail at about level 90 and the Hundredheat at about 113, in the 24th and 43rd hour (measured again on 2026-12-24). A quarter off both prices would bring it only some four levels sooner, so the price is not what holds it up: levels come about twice as fast as this section planned.

**Built (task 5.19), proposed: Frostspire Reach sells four,** by Halvard Brim, and a fifth is sawn out of its lake at the end of the main tale.

| Rod               | Coins     | Lure | Luck | Control | Calm | Strength   | Its one job                                                                                                                                                                   |
| ----------------- | --------- | ---- | ---- | ------- | ---- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sledge Runner Rod | 350,000   | 90   | 165  | 18      | 16   | 8,000 kg   | The quickest there is. The hole one fishes through on the lake never skins over                                                                                               |
| Shinbone Rod      | 420,000   | 46   | 160  | 32      | 34   | 150,000 kg | The steadiest and the strongest. A fish lies still for the first three seconds                                                                                                |
| Clearpane Rod     | 500,000   | 58   | 300  | 9       | 20   | 12,000 kg  | The luckiest, with a small bar. Fish out of their hour bite twice as often; Shiny and Blessed 60% more                                                                        |
| Slowfrost Rod     | 1,600,000 | 78   | 230  | 33      | 32   | 120,000 kg | The main path; needs half of the page. In the waters of the Reach frost creeps over what one holds, and then it is Rimeclad for certain. One plain fish in ten is so anywhere |
| Fortieth Step     | not sold  | 40   | 190  | 30      | 30   | 90,000 kg  | For one great fish: Giants 2.2 times as often, and all come heavier                                                                                                           |

The Slowfrost rests on the reel more than any rod before it: with the stand-in players of `pnpm pacing` more than half of all fish are frozen over, which brings 32,900 coins an hour on the Reach, against the 30,000 planned. If players do it more often, the seconds in `gives.frost` are the number to raise.

**For the owner to look at:** without the Slowfrost the Reach pays less than the Caldera does. With the Hundredheat Rod it brings about 11,000 coins and 15,000 XP an hour in all its waters alike, and about 9,300 to somebody who rubs and saws, where the same rod has some 18,000 in the Caldera, out of lava. So a player comes to the Reach for its page, its tales and its rod, and earns the 1,600,000 for it largely elsewhere. Prices follow rarity, not place, by an earlier decision, so this was left as it is. A sum of coins stuck to fish, as the gold out of lava is, would be the way to change it.

Whoever skips the Fen goes from the Reefheart or the Pothook to the Toothpick, and from there to the Cradlerail.

**Built (task 4.3), proposed: two rods of the Midway Isles,** each good at one thing that no other does. The **Derrick Rod** (9,500 coins from Una at Long Legs: Lure 18, Luck 28, Control 12, Calm 16, 3,000 kg) casts half as far again. The **Mothwing Rod** (for _Five Colours_ in Mothwick Wood: Lure 26, Luck 40, Control 12, Calm 10, 700 kg) brings back 30% of the bait and makes it work 30% better.

The Bogoak has less Control and Calm than first planned (40 and 40), so that enchants cannot make it land fish by itself. With nobody steering, the steadiest rods land up to about one easy Common fish in five, one Rare in ten at the most, and nothing rarer to speak of.

**Decided (2026-12-22): every rod is a Blender model, and rods look and do more the nearer they are to the end of the game.** Everyone sees the rod in another player's hand. The owner's pattern is Fisch's: early rods plain, late ones with effects, auras and mechanics of their own. The proposed steps:

| Step                     | Looks                                                         | Does                                                            |
| ------------------------ | ------------------------------------------------------------- | --------------------------------------------------------------- |
| First three rods         | Plain wood and brass                                          | Only its numbers                                                |
| Coral Steps' first two   | Its own shape and stones                                      | Only its numbers                                                |
| Coral Steps' other three | A few sparks: petals, drips or bubbles                        | One number far ahead; the Reefheart adds a coat of its own      |
| Mistmere Fen's five      | A glowing part each but the Bogoak, which is plain on purpose | One number far ahead; the Moonrake adds a stronger coat         |
| The middle areas         | Steady sparks, a part that glows, a longer burst at a bite    | A stronger coat, heavier fish or more XP                        |
| The late areas           | An aura round the whole rod                                   | Changes the reel: a head start, or a strike that stuns the fish |
| The last rods            | Moving parts, a large aura, a cast of its own                 | A mechanic nothing else has                                     |

At the coins an hour in section 7's table, the second rod is about 12 minutes away and the third about 55 minutes after it. **Decided (task 2.9):** Strength was raised, from 5, 15 and 40 kg, to steps like Fisch's, so that the sea's giants can be hooked. The starter rod can now hook the Tidewarden, which weighs 9 kg or more, though it is a long fight; the Quayside Rod reaches the barracuda, marlin and opah; and the Lamplighter Rod everything written so far but the Isleback.

**Decided (2026-12-23), built in task 5.89: a rod is known by its outline.** Each is one thing that its name, place and tale say, at least 6 by 5 pixels large and before the hand, best in its last half: a flight of stairs, a moon with teeth, a window with two of its lights gone, a sledge, a snail that set out some time ago. The first three stay sticks: one with a fork, one with nothing, one with a lantern. The whole rule is at the top of `tools/models/rods.py`. No two may be alike as black shapes at the size of the game, and a test holds that. What a rod does, costs and is called did not change. People who repaint a rod come with later places (`packages/content/src/rodPaints.ts`).

**Decided (2026-12-23), built in task 5.90: a reel bar comes with each rod,** free: its ends, frame, fill, a mark for the fish and a small ornament. **It changes looks only.** The bar is as wide, lies where it lay and moves as it did, and it is dark while it misses the fish and light while it has it, so that whoever does not see the colours can tell. A few ornaments move, and hold still for whoever chose Calm. In fights with bosses and hunts the rod gives frame, ends and ornament alone, so that whirlpools, beams and hands read the same on all. Whoever wants the plain bar has it in Settings.

**Decided (2026-12-23), built in task 5.91: the later rods, the grander boats and some clothes have an aura.** It is made of small pictures that belong to the thing's own tale: the moon that was raked out of the mere, the giant's lullaby and his sleep, a spark that runs up the Quickmatch, footprints that climb the Fortieth Step. **It grows with the climb:** the first four main rods have none, Reefheart and Ferrypole a little, Moonrake and Cradlerail more, Hundredheat and Slowfrost are a sight. They throw something of it along with a cast, and round the water as a fish comes up. Boats from the Ketch on have one, the Bathtub blows bubbles, and seven boats leave coloured water behind them. On clothes only what is earned has one, and of several things worn the greatest alone shows. It is looks only, others see it, and it is slow under Calm, thin in a crowd, and next to nothing in a boss's fight, where only marks may be seen on the ground.

**Decided (2026-12-23), built in task 5.92: some rods can do something of their own,** one thing each, said in a line and seen as it happens. All of it is help: no rod that players own got worse, none multiplies luck, and what helps in the fight counts only for a hand that works the reel.

| Rod         | What it does                                                                                                                                                                          | Where one sees it                                                           |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Cradlerail  | It rocks every 2.4 s. The second button at that moment, with the bar on the fish, pulls it in 0.6 s' worth. Too early costs that beat, too late nothing                               | Two marks close in on the fish; on a phone a button takes the stick's place |
| Hundredheat | Every 2 s that the bar stays on the fish it tires 5% faster, up to 20%. One slip and it is cold                                                                                       | Four flames under the bar                                                   |
| Manyhands   | A clean catch saves a heart, up to three. A fight all but lost takes one and goes on at 30%. It is not clean then                                                                     | Three hearts under the bar                                                  |
| Gullwake    | After eight clean catches a gull brings a second fish. With a full bag it waits                                                                                                       | Eight gulls under the bar, and a line on the card                           |
| Moonrake    | Every third clean catch leaves the moon in the water for 90 s, within 3.5 m: bites come 10% sooner for whoever fishes there, and 4% of plain fish are Bogwrapped. One for each player | Its light on the water, for everybody                                       |
| Reefheart   | It eats plain fish that are Reefgrown, and grows at 3, 10 and 25. In full flower it is about as good as the Ferrypole                                                                 | A Feed button in the bag, which names the fish                              |
| Mothwing    | Lucky bait brings heavier fish, quick bait XP, calm bait a head start, coat bait more coats, and any other comes back more often                                                      | In its lines in the bag                                                     |
| All Thumbs  | Each fish in a row that got away on it starts the next reel 10% fuller, up to 30%                                                                                                     | Three thumbs under the bar                                                  |

**All Thumbs is the rod for the clumsy:** nobody sells it, and it comes by itself with the 25th fish that gets away. What a rod remembers (hearts, meals, counts) is saved. The Slowfrost's frost (5.8) is the ninth of the kind.

What they are worth, by `pnpm reel` and `pnpm gear` before and after (2026-12-24), for a steady player who has mastered nothing:

| Rod                   | Fights                                                                | Coins and XP an hour                               |
| --------------------- | --------------------------------------------------------------------- | -------------------------------------------------- |
| Cradlerail            | 10.9 s to 9.1 s; a slow player 11.9 s to 10.6 s, and clean 78% to 83% | +8%                                                |
| Hundredheat           | 11.0 s to 10.5 s                                                      | +2%                                                |
| Moonrake              | the same                                                              | +8% coins, +4% XP                                  |
| Gullwake              | the same                                                              | +6% coins, +8% XP                                  |
| Mothwing              | the same                                                              | +7% coins with lucky bait, +10% XP with quick bait |
| Reefheart, full grown | the same                                                              | about +10%, for 25 Reefgrown fish                  |
| Manyhands             | the same for whoever never loses: a heart is for others               | none                                               |

Nobody lands more by not playing: a player who never touches the reel, or never lets go, lands as few as before. The middle of every enchant pool is in its band, and the whole climb is an hour shorter in 311 (`pnpm economy`).

**What each rod has landed (proposed, built in task 5.85)** is counted for each player: fish, how many of them special, and the heaviest. The bag says so in a line under each rod. It counts from 2026-12-23 on, and a book of rods can grow from it (task 5.62).

### Rods with a moment (decided 2026-12-29; the twelve and the four fourth rods of the first four islands are built)

The owner found our rods dull beside Fisch's. All 293 of theirs were read and looked at beside our 95: `docs/research/rods.md`. Ours have the ideas and hide them: a rod that pulls at the fish makes a small sound and little else, and 18 do nothing at all.

**Decided by the owner:**

- **A moment** is one thing that a rod does during the fight and that one sees and hears: on the bar, on the water and in the hand. Every new rod has one. Of the old rods 24 get one, and the others a small sign (changed by the owner, 2027-01-01: see "The old rods" below). No rod gets weaker.
- **Looks:** our own funny things stay, no swords in their place. The late ones become grand: larger, lit, and moving.
- **Three rods to each big island:** one in its shop, one from its tale or a puzzle, and one hard showpiece. **The showpiece is clearly the strongest rod of its level** (this changes "no better than others of its level").
- **Strikes come by themselves, but only while the bar is on the fish.** No rod wins a fight for whoever does nothing: `pnpm reel` holds that.
- **Stats:** the main rods stay all-round. New side rods may have one great strength and a real weakness.
- **All of these are to be had on some rod:** the hammer, waves and lightning, charge and burn, a fish stopped at the end; things that fall to be caught, meteors to dodge, whirlpools and traps, lamps to light; two fish at once, a creature that hunts, something huge called up by clean catches, a pool left for everybody; two forms, a risk that grows, a rod of rhythm, numbers rolled at each cast.
- **Ways to a rod:** sealed doors with an offering, which stand open a minute for everybody near; a rod that opens something further; puzzles and hidden places; bosses and rare fish.
- **Others see it all, in full.** What the quality levels thin out for every effect, they thin out here too.
- **No skins for now.** The gilding stays.
- **Order:** the rods of the four finished islands, then the fifth island. The later islands bring their three with them.

**Proposed:** a showpiece is as strong as a shop rod about fifteen levels above it, and stays behind the next area's main rod, so that no bought rod loses its worth. Luck and sale keep their ceilings. What brings more fish is counted in coins an hour with the rest.

**The first twelve (proposed, names too):**

| Island     | Rod                  | Level | Way to it                                            | Its moment                                                                                                          |
| ---------- | -------------------- | ----- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Hollowkeel | Compromise (stands)  | 14    | The tale                                             | A wave runs over the track, from port and from starboard in turn, and pushes the fish toward the bar                |
| Hollowkeel | Last Round           | 22    | Shop                                                 | A small cannon. Its fuse burns while the fish is held; pressed at the end, it fires, and the fish smoulders, slowed |
| Hollowkeel | Old Hand             | 40    | A sealed door in the broken galleon, for an offering | A ghostly hand swims round the bobber and fishes for itself. Three clean catches, and its whole ship comes up       |
| Simmerdown | Long Dipper (stands) | 18    | The tale                                             | Dumplings drop on the track. Each one caught brings the fish nearer                                                 |
| Simmerdown | Nine Lanterns        | 26    | Shop                                                 | Lanterns along the track light one by one while the fish is held. All nine lit: a burst                             |
| Simmerdown | The Lid              | 45    | A puzzle of the pipes under the kettle               | Hold the fish five seconds and the kettle's lid slams down on it. A clean catch leaves a warm pool for everybody    |
| Crookgable | Softshoe (stands)    | 75    | The tale                                             | The last third of the catch goes on tiptoe: the fish does not hear it and stands still                              |
| Crookgable | Second Pocket        | 85    | The Blind Market                                     | Two fish on one cast, both on one track                                                                             |
| Crookgable | Day Job              | 100   | A lock on the roofs that asks for fish of the night  | Two forms: by day a plain cane, steady; by night a grapnel whose bar shrinks and whose prizes grow, clean by clean  |
| Owlight    | Sit-Up-Late (stands) | 35    | The tale                                             | It dreams: at each cast its numbers are others, and a small dream over the bobber shows which                       |
| Owlight    | Crumbs of the Sun    | 28    | Shop                                                 | Crumbs of light fall to be caught, conkers fall to be dodged                                                        |
| Owlight    | Lullaby              | 50    | The five wooden owls, once they have slept           | The whole fight is a small tune: notes to hit in time until the fish is asleep                                      |

**Built, the first six** (task 5.136; names and numbers proposed). Coins an hour are those of a steady stand-in on the Near Isles who has mastered nothing, beside the same rod without its gift:

| Rod           | Luck / lure / Control / Calm / kg | Coins an hour (without) | What it does in numbers                                                                                                         |
| ------------- | --------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Compromise    | 24 / 18 / 12 / 12 / 700           | 4,710 (4,630)           | A wave every 4 s                                                                                                                |
| Long Dipper   | 34 / 29 / 14 / 15 / 900           | 5,400 (5,310)           | A dumpling every 3 s, which lies there for 2 s                                                                                  |
| Last Round    | 58 / 34 / 6 / 18 / 3,200          | 6,640 (6,150)           | 3.5 s on the fish to fill; the shot is worth 2 s and the fish goes at half its speed for 3 s. 22,000 coins                      |
| Nine Lanterns | 78 / 32 / 30 / 22 / 2,600         | 7,060 (6,840)           | A lantern for every 0.6 s on the fish. 32,000 coins                                                                             |
| Old Hand      | 110 / 52 / 26 / 26 / 6,000        | 11,570 (8,760)          | One fight in ten leaves a fish in the hand, at most three, one given with each catch. The ship brings the rarer of two fish     |
| The Lid       | 200 / 67 / 28 / 30 / 7,500        | 11,820                  | 5 s on the fish without a slip, then a stun of 2 s. The pool lies for 45 s and fish bite 15% sooner in it for everybody near it |

Beside them: The Tenth Lamp of level 45 brings 10,890, the Quickmatch Rod of level 50 brings 11,200 and the Moonrake Rod of level 60 brings 12,490.

- **The Old Hand's locker** (proposed) is an alcove in the hold of the galleon, with a stone finger for each of five fish of Hollowkeel's own waters. What one has given stays given. With the fifth the door stands open for a minute for everybody near, and in it the rod is for sale for 120,000 coins. It takes no list of the area's fish to be finished, as Fisch's door does.
- **The Lid's way** (proposed) is a small tale, Under Pressure, from level 45 and after Simmerdown's own: turn five steam pipes until they meet, and bring a Copperbottom.
- **The rule for the size of a rod in the hand was not changed** (within half a metre of its axis). What is grand about the two showpieces is on the water, where a ship of 8 m and a lid of 2.6 m come up.

**Built, the second six** (task 5.136; names and numbers proposed), in the same coins an hour. The three of Owlight are measured on the Near Isles, the three of Crookgable on the Midway Isles:

| Rod               | Luck / lure / Control / Calm / kg | Coins an hour | What it does in numbers                                                                                                                                                                               |
| ----------------- | --------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Crumbs of the Sun | 82 / 40 / 18 / 16 / 2,800         | 7,510         | A crumb every 2.8 s is worth 1.5 s on the fish, a conker every 4.6 s costs 0.9 s if the bar is under it. 36,000 coins                                                                                 |
| Sit-Up-Late       | 78 / 40 / 18 / 28 / 3,500         | 7,900         | One of six dreams at each cast: lure +26, fish 45% heavier, Control +12, Calm +18, 1.45 times the luck, or half as much XP again. It brought 7,230 before                                             |
| Lullaby           | 196 / 67 / 28 / 30 / 9,000        | 12,270        | Two notes a second at most, five in every four seconds, with 0.17 s to be early or late. A note is worth 0.45 s, a missed one costs nothing, and with the ninth the fish sleeps                       |
| Softshoe          | 158 / 56 / 27 / 31 / 22,000       | 10,040        | From two thirds of the way the fish stands still. It brought 9,910 before                                                                                                                             |
| Second Pocket     | 96 / 12 / 24 / 24 / 40,000        | 12,260        | The second fish has to be under the bar for 0.6 of the time that the first needs. It comes only if the first is landed too. Bites are slow, which is its weakness. 460,000 coins                      |
| Day Job           | 218 / 80 / 30 / 30 / 55,000       | 19,930        | The cane: Control +6, Calm +4, fish tire 20% faster and are half as heavy again. The grapnel: a pull worth 1.8 s for every 3.2 s without a slip, and one coat in five is Nightsilver. 1,100,000 coins |

Beside them on the Near Isles: Nine Lanterns 7,060, the Pendulum Rod 7,300, Quickmatch 11,200, Moonrake 12,490. On the Midway Isles: Clearpane 11,680, Hundredheat 17,750, Slowfrost 19,010, Jury-Rig 19,410. At home the main rods of the next areas stay ahead: Hundredheat brings 22,770 in the Caldera, where Day Job brings 17,890, and Slowfrost 35,490 on Frostspire Reach, where it brings 15,450.

- **Day Job's risk** (proposed): in the evening and at night each clean catch takes 5 off its Control and adds 12 luck and 8% weight, at most five times over. A slip or a lost fish at night puts it back to the start. By day it rests, and is still there in the evening. No coins are staked, and nothing is left to a box.
- **Day Job's lock** (proposed) is a skylight on the Slates with five keyholes, one for each of five fish of the night. It stands open for a minute for everybody near once all five have turned. The rod in the hand can open another lock like it at once; no such door is built.
- **Two fish on one track:** the page is told that a second fish is there and where it swims, never which it is, until both are on the card. If only the shadow was held and the first fish was lost, nothing comes.
- **Lullaby on a phone:** one thumb holds the reel and the other plucks, with the notes sliding to the fish from both sides of the track. It asks for no sound. Its way (proposed) is a tale, Hum It Back, from level 50 and after the five owls sleep: listen to them, then hum from the largest to the smallest.

Lightning, whirlpools and traps wait for the volcano and the water city. Day Job is the key to one more door, on an island still to come.

**Everything else the owner chose (2026-12-29),** after a second look through all of Fisch's. The ideas are decided. Which island has which, and every name, is proposed and is asked about with its island. **Each of the thirteen islands gets a fourth rod** for the last of these ideas; the four finished ones too.

| Island               | Showpiece                                                             | Shop                                            | Tale or puzzle                                                    | Fourth                                                                     |
| -------------------- | --------------------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Hollowkeel           | in the table above                                                    | above                                           | above                                                             | A drink after the catch, with a small bonus for minutes                    |
| Simmerdown           | above                                                                 | above                                           | above                                                             | Tap in time: each press and release on the fish brings it nearer           |
| Crookgable           | above                                                                 | above                                           | above                                                             | The copycat: copies a neighbour's catch, who loses nothing                 |
| Owlight              | above                                                                 | above                                           | above                                                             | One half of a pair, the night: stronger beside a friend with the other     |
| The water city       | A whirlpool on the track that draws the fish in                       | Treasure: maps, crates and chests, poor in fish | A gift: now and then all who fish near get a copy of the catch    | Fire a fish: small ones from the bag are shot at the big one               |
| The machine harbour  | A tank that catches fill, let go when one likes for a minute of power | It breaks after three blows and is gathered up  | A ring closes: hits in a row are worth more, up to seven          | Parry: knock back what flies at a marked spot                              |
| The windy heights    | A small storm of one's own, good for all under it                     | All its power is in the perfect cast            | A ball that bounces on the bar                                    | The other half of the pair, the day                                        |
| The ruined palace    | The stabber, behind a sealed door with an offering                    | The brick: an enormous bar and very slow        | Two shadows rise, and one picks by size and way of moving         | The false fish: a light one to hold and a dark one to keep off             |
| The island of hours  | **Dark at Noon,** the eclipse rod                                     | Four seasons, another strength in each          | Parcels that land on the shore near by                            | Signs to touch in their order                                              |
| Fire and lightning   | Lightning, more often in a storm                                      | Bombs laid on the track                         | For experts: the smallest bar, the wildest fish, a very fine coat | The golden middle: only the bar's middle counts, and it grows              |
| The scholars' island | Falling stars, and now and then a relic                               | XP: much of it, and few coins                   | It remembers: now and then a rare fish caught before comes back   | Three places flash, and one is safe                                        |
| The high cliffs      | The northern lights                                                   | A trap that bars the fish's way                 | Good spells and cursed ones                                       | Second wind: a slip makes it angry, with a smaller bar and faster progress |
| The late island      | A black hole that pulls the fish                                      | The joke: rocks, hats and fish upside down      | Seams that burst and are sewn up, and a rag doll made of them     | The rainbow: seven colours, seven small bonuses                            |

**Built, the four fourth rods** (task 5.136; names, levels, ways and numbers proposed), in coins an hour of the same stand-in, the first, second and fourth on the Near Isles and Likewise on the Midway Isles:

| Rod                                 | Level | Luck / lure / Control / Calm / kg | Coins an hour                                                     | Its way                                                                             |
| ----------------------------------- | ----- | --------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| The Last Straw (Hollowkeel)         | 30    | 78 / 44 / 24 / 20 / 3,000         | 7,470 dry, 7,580 to 8,200 with a drink                            | A rare fish brings it: the third Grogbelly, at level 30 or later                    |
| Elbow Grease (Simmerdown)           | 34    | 82 / 30 / 20 / 26 / 3,600         | 7,350 (6,780 without its taps)                                    | Up and Down, an errand of Gerda Wringe's: three clean Scrubstone Puffers            |
| Likewise (Crookgable)               | 92    | 150 / 48 / 27 / 27 / 48,000       | 9,220 alone, about 10,400 beside somebody, never more than 12,000 | The Same, in Grey, an errand of Isaura Madder's: show her three fish, and keep them |
| Curtains Drawn, the night (Owlight) | 42    | 124 / 52 / 24 / 28 / 6,000        | 9,720 alone, 10,190 beside anybody, 11,330 beside its other half  | One of Two: a pole deep in the wood that shows itself at dusk and by night          |

- **The drinks:** one catch in seven brings one of four for three minutes: Foghorn Float (bites an eighth sooner), Barnacle Fizz (a fifth more luck), Kraken Cocoa (giants two fifths more often), Sour Seaweed Shake (a little of the first two). A new one takes the place of the last. Beside a poured drink of the same help only the better one counts, and all of it stays inside the ceiling of 2 times. They cannot be ordered at a bar.
- **Taps:** a press or a release on the fish is worth 0.15 s, and only one in every 0.4 s counts, so no more than two and a half a second. Steady steering gets most of it by itself. The twelfth wrings the fish out: it stops for 0.8 s. The room counts them from the presses it is sent anyway.
- **Copies:** after five catches of its own it copies the next fish that somebody lands within 25 m in the same water, up to rare. Its player must have landed one there in the last two minutes. Left out: a first catch or a record, one of a kind, what an errand of either asks for, what came back or was let go, anything heavier than the rod holds, and whoever is blocked. The copy is plain, goes into the bag alone (no XP, book, record, errand or guild point) and is never landed, so nothing can copy it.
- **Two accounts of one person** side by side: Likewise makes at most some 37 copies an hour. Of ordinary catches that is about 1,200 coins. If the other lets all but rares go it is about 2,800, 12,000 in all, less than Second Pocket of level 85 brings alone (12,260). Up to epic it would have been 13,600, so rare is the limit. The other account earns no more than anywhere else.
- **The other half,** the day, is only waited for: a rod with `half: { pair: 'curtains', of: 'day' }` on the windy heights is all that is needed.

**Built, the four of Rosewater** (task 5.137; names, levels, ways and numbers proposed), in coins an hour of the same stand-in on the Midway Isles, where Second Pocket (level 85) brings 12,220 and Day Job 19,830:

| Rod                         | Level | Luck / lure / Control / Calm / kg | Coins an hour                                  | Its way                                                      |
| --------------------------- | ----- | --------------------------------- | ---------------------------------------------- | ------------------------------------------------------------ |
| The Slow Waltz, showpiece   | 78    | 80 / 222 / 30 / 32 / 30,000       | 16,270                                         | The Other Ball, a riddle of Coralie Ripple's after her first |
| Finders Keepers, shop       | 55    | 58 / 70 / 26 / 24 / 11,000        | 8,320 of fish and about 3,600 of what it finds | 210,000 coins under the arcade                               |
| One for Each, tale          | 60    | 68 / 156 / 27 / 30 / 14,000       | 10,990, and the gifts are for others           | A Light for the Canals                                       |
| The Evening Gun, the fourth | 70    | 69 / 184 / 27 / 28 / 22,000       | 13,670 (11,190 without its shots)              | The Evening Gun, an errand of Hector Boom's                  |

**Built, the four of Burnishaw** (task 5.138; names, levels, ways and numbers proposed), measured in the same way, where the Slow Waltz brings 16,070 and Day Job 19,610:

| Rod                          | Level | Lure / luck / Control / Calm / kg | Coins an hour                                                    | Its way                                      |
| ---------------------------- | ----- | --------------------------------- | ---------------------------------------------------------------- | -------------------------------------------- |
| Head of Steam, showpiece     | 86    | 86 / 266 / 31 / 33 / 38,000       | 13,810, and 20,660 while it blows off: about 17,000 on the whole | A Full Head, a riddle of Thaddeus Ratchet's  |
| Some Assembly, shop          | 62    | 64 / 142 / 28 / 26 / 16,000       | 12,520                                                           | 240,000 coins on Brass Row                   |
| On the Dot, tale             | 66    | 69 / 172 / 28 / 29 / 18,000       | 11,680                                                           | One Tooth Short                              |
| Return to Sender, the fourth | 74    | 74 / 198 / 29 / 29 / 25,000       | 13,020                                                           | Not Known Here, an errand of Goodwin Latch's |

- **Head of Steam** takes ten catches to fill, and keeps what it has. Let go with the second button, it blows off for a minute: every second on the fish counts 2.2 times, bites come in half the time, and fish are 35% heavier.
- **Some Assembly** strikes three great blows by itself, breaks into four pieces that lie on the track, and is whole again once the bar has been over them all.
- **On the Dot** and **Return to Sender** want the second button at the right moment. A ring that is missed, or a parcel that lands, costs a little of the row or of the track, and never the fish.

**Built, the four of Highlorn** (task 5.139; names, levels, ways and numbers proposed), measured in the same way, where the Slow Waltz brings 16,175, Head of Steam about 17,000 on the whole and Day Job 19,750:

| Rod                           | Level | Lure / luck / Control / Calm / kg | Coins an hour                                              | Its way                                              |
| ----------------------------- | ----- | --------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------- |
| Weather Permitting, showpiece | 90    | 87 / 268 / 33 / 32 / 44,000       | 17,180                                                     | Something Small and Grey, a riddle after the tale    |
| Stone's Throw, shop           | 71    | 74 / 196 / 30 / 27 / 22,000       | 12,130                                                     | 320,000 coins at Rurik Stane's in Stillsteps         |
| Far Answer, tale              | 58    | 54 / 122 / 27 / 29 / 14,000       | 13,040 with every cast perfect, 9,290 with none            | An Answer                                            |
| Wide Awake, the fourth        | 42    | 56 / 118 / 26 / 24 / 6,400        | 10,160 alone, 10,710 beside its pair, 12,000 with it whole | Gone Ahead, an errand that ends at Mungo Eiderdown's |

- **Weather Permitting** has a small storm of its own over the bar. Its lightning strikes where the bar has been held, and brings 2.1 seconds on the fish. After six clean catches the storm stays over the water for a minute and a half: whoever fishes within 14 metres of it waits a quarter less and has 1.25 times the luck, inside the limit of 2 times.
- **Stone's Throw** has a round stone that bounces on the bar. Each time that the bar is under it, it brings a little and flies again, up to six times in a row.
- **Far Answer** is a poor rod but for the perfect cast: then a bell answers over the water, and that cast has 26 more lure, 74 more luck and a fish 15% heavier.
- **Wide Awake** is the day half of the pair with Curtains Drawn, and opens its curtains where the other shuts them.

**Built, the four of Gracefall** (task 5.140; the four kinds decided, names, levels, ways and numbers proposed), measured in the same way, where Weather Permitting brings 17,180, the Slowfrost Rod of level 126 18,800 and Day Job 19,750:

| Rod                       | Level | Lure / luck / Control / Calm / kg | Coins an hour                            | Its way                                                         |
| ------------------------- | ----- | --------------------------------- | ---------------------------------------- | --------------------------------------------------------------- |
| A Fine Point, showpiece   | 118   | 88 / 285 / 33 / 33 / 120,000      | 19,880                                   | 1,900,000 coins in the Cloakroom, whose door asks for five fish |
| The Cornerstone, shop     | 84    | 66 / 214 / 4 / 34 / 58,000        | 12,420                                   | 460,000 coins at Mags Trowel's                                  |
| Shall We, tale            | 108   | 74 / 232 / 33 / 34 / 66,000       | 15,520 for whoever takes the bigger one  | Regrets Only                                                    |
| The Pretender, the fourth | 96    | 80 / 246 / 31 / 32 / 52,000       | 12,060 for the stand-in, more for people | One Too Many, an errand of Isolde Varnish's                     |

- **A Fine Point** is a duelling foil. After 2.6 seconds on the fish it lunges three times, 0.3 seconds apart. Each lunge that finds the fish on the bar brings 0.72 seconds, and the last one pins it for 1.2.
- **The Cornerstone** has a bar 35% wider that starts and stops 38% slower. Its Control is only 4: with that of its level, the bar would be so wide that it lands nearly every fish by itself, and a test watches for it. Four seconds on the fish without a slip bring a dressed stone down on it: 2.4 seconds, and the fish stops for one.
- **Shall We** brings up two shadows five seconds before the bite. The second button says which of them is to have the bait. The page is told what any bite tells, how big and how it moves, and never which fish. Whoever pulls in the line after looking waits longer for the next bite, so nobody looks at pair after pair for nothing.
- **The Pretender** has a dark fish swimming round the light one. 1.4 seconds on the light one and clear of the dark one bring 1.4 more; 1.1 seconds over the dark one cost 0.7 and it goes off to the other side. It swims the same dance on every cast, so it tells nothing.

**Built, the four of Longwhile** (task 5.141; the four kinds decided, names, levels, ways and numbers proposed), measured in the same way, where Slowfrost brings 22,920 and A Fine Point 25,160:

| Rod                               | Level | Lure / luck / Control / Calm / kg | Coins an hour | Its way                             |
| --------------------------------- | ----- | --------------------------------- | ------------- | ----------------------------------- |
| Dark at Noon, showpiece           | 128   | 90 / 320 / 32 / 34 / 150,000      | 26,590        | 2,600,000 coins in the Spare Hour   |
| All Year Round, shop              | 73    | 66 / 170 / 27 / 27 / 30,000       | 15,040        | 340,000 coins at Barley Latterday's |
| In That Order, tale               | 104   | 84 / 252 / 32 / 33 / 72,000       | 18,570        | The Hour Nobody Had                 |
| Left With a Neighbour, the fourth | 92    | 80 / 232 / 31 / 31 / 50,000       | 16,060        | To Whoever Is In, an errand         |

- **Dark at Noon** is a flat stone sundial until an eclipse, natural or wished for, opens it. Then Lure rises by 45, Control falls by 14, fish are heavier, the chance of a second fish is 15 points higher and 12% of catches wear its solar coat. The numbers above are an average over all weathers.
- **All Year Round** is another rod in each season: more Lure and falling petals in spring, heavier fish in summer, more luck and a wave of leaves in autumn, more Calm and Control in winter.
- **In That Order** has three lamps on the track, to be touched in their order: 2.2 seconds of progress, and the fish stops for 1.2.
- **Left With a Neighbour** drops parcels on the track, 1.8 seconds each. After every ninth catch a real one, with 260 to 700 coins, lands on the shore near by for four minutes.

**Built, the four of Thunderhearth** (task 5.142; the four kinds decided, names, levels, ways and numbers proposed), on the Midway Isles again, where the Slowfrost Rod brings 18,800, Dark at Noon 21,040 and Day Job 19,750:

| Rod                           | Level | Lure / luck / Control / Calm / kg | Coins an hour             | Its way                               |
| ----------------------------- | ----- | --------------------------------- | ------------------------- | ------------------------------------- |
| Twice in One Place, showpiece | 136   | 90 / 326 / 33 / 34 / 175,000      | 22,170, in a storm 23,320 | 3,000,000 coins in the Ringing Room   |
| Stand Back, shop              | 82    | 80 / 226 / 30 / 31 / 36,000       | 14,400                    | 430,000 coins at Garnet Bellweather's |
| Touch and Go, tale            | 112   | 90 / 290 / -12 / 8 / 110,000      | 19,380                    | Answer by Return, the tale            |
| Happy Medium, the fourth      | 98    | 80 / 244 / 34 / 33 / 60,000       | 14,920                    | Neither Hot Nor Cold, an errand       |

- **Twice in One Place** strikes for every 1.5 seconds that the fish is held, each time with one fork more, up to four; the last one stops the fish, and it begins anew. In a storm it is awake: 40 more luck, heavier fish, more second fish, and a bolt every second.
- **Stand Back** lays a bomb where the bar is, with the second key. It goes off 1.1 seconds later, and a fish near it is stopped and 1.6 seconds of progress are won. One that hits nothing costs nothing.
- **Touch and Go** has hardly any bar, and its fish kicks aside; whoever still has it when it comes back wins 1.7 seconds. A stand-in lands only 23% of its catches clean and so has little XP by it. It pays in coins, heavy fish, second fish and a coat of its own, struck glass.
- **Happy Medium** counts only the middle of its bar, which grows from 30% to 92% of it for as long as the fish is minded.

**Built, the four of Glowering** (task 5.143; the four kinds decided, names, levels, ways and numbers proposed), an hour in Mistmere Fen by `pnpm places rods`, where Twice in One Place brings 28,150 coins and 27,320 XP, the Slowfrost Rod 22,920 and 18,600:

| Rod                        | Level | Lure / luck / Control / Calm / kg | Coins / XP an hour | Its way                           |
| -------------------------- | ----- | --------------------------------- | ------------------ | --------------------------------- |
| Up All Night, showpiece    | 146   | 88 / 340 / 34 / 34 / 200,000      | 31,190 / 28,430    | 3,400,000 coins in the Last Light |
| Not That Way, shop         | 68    | 72 / 178 / 28 / 29 / 24,000       | 15,570 / 19,240    | 290,000 coins at Wendeline Murk's |
| For Better or Worse, tale  | 108   | 86 / 258 / 30 / 31 / 92,000       | 21,930 / 21,900    | For Better or Worse, the tale     |
| On Second Thoughts, errand | 90    | 80 / 236 / 31 / 32 / 48,000       | 17,610 / 20,120    | On Second Thoughts, an errand     |

- **Up All Night** hangs a curtain of northern lights over the water for every 1.6 seconds that the fish is held, up to three. Each has every second on the fish count for a quarter more, and a slip puts one out. With all three the sky is full: the fish stops for a second, and for four seconds none goes out.
- **Not That Way** shuts two gates on either side of a fish that has been held for 3.4 seconds. It cannot get out for two seconds, which are worth one more.
- **For Better or Worse** lays a spell on the track every 2.6 seconds. A round, green one is worth a second on the fish and stops it for half a second; a thorny one costs 0.8 seconds and is let go by. They differ in shape and not by colour alone.
- **On Second Thoughts** is cross for four seconds after a slip: its bar is a quarter narrower, and every second counts 1.75 times.

**Built, the four of Duskquill** (task 5.143; the four kinds decided, names, levels, ways and numbers proposed), on the Midway Isles again, where the Slowfrost Rod brings 18,800 and Dark at Noon 21,040:

| Rod                         | Level | Lure / luck / Control / Calm / kg | Coins an hour         | Its way                               |
| --------------------------- | ----- | --------------------------------- | --------------------- | ------------------------------------- |
| Wishful Thinking, showpiece | 124   | 90 / 312 / 33 / 34 / 145,000      | 20,080                | 2,400,000 coins in the Place Left Out |
| Eternal Student, shop       | 84    | 84 / 190 / 31 / 32 / 38,000       | 12,440, and 39,300 XP | 440,000 coins in the castle           |
| As I Recall, tale           | 84    | 80 / 236 / 31 / 32 / 50,000       | 15,300                | A Place Is Kept, the tale             |
| One of Three, the fourth    | 106   | 82 / 254 / 33 / 33 / 76,000       | 14,600                | Two of Them Are Lying, an errand      |

- **Wishful Thinking** brings a star down beside the fish for every 1.4 seconds that it is held. With the bar over the star, 0.65 seconds of progress are won. The third brings the rest: twice that, and the fish stops. It brings relics half as often again.
- **Eternal Student** writes one more line on a page for every 0.9 seconds on the fish. Four fill it: 1.5 seconds won, and the fish stops. Off the fish for 0.8 seconds, the last line is wiped away. It pays in XP and not in coins. A rod and its enchants together at most double the XP (proposed), so an XP enchant adds little to it; charms and the like come on top.
- **As I Recall** has a pale fish swim where the real one was 0.8 seconds ago; with the bar over both, every second counts 1.45 times. In 12% of bites a Rare or Epic fish that its player has caught in this water before comes in place of a Common one.
- **One of Three** lights three places on the track every 4.4 seconds. Two strike, and one is safe. The fish knows which: whoever goes there with it wins 2 seconds.
- **What rods do at the reel is as bright by day as at night** (lightning, stars, sparks). Before, it took the dull colour of lamp glass by day.

**Built, the four of Nodaway** (task 5.144; the four kinds decided, names, levels, ways and numbers proposed), by `pnpm places`, in Hush and then in the Moon Basin. In the same waters Not Today (235) brings 14,280 and 15,450, Rose Window 26,510 and 28,760, and Night Light (245) 29,960 and 32,490:

| Rod                       | Level | Lure / luck / Control / Calm / kg | Coins an hour     | Its way                      |
| ------------------------- | ----- | --------------------------------- | ----------------- | ---------------------------- |
| Heavy Hint, showpiece     | 230   | 88 / 340 / 34 / 34 / 395,000      | 28,270 and 30,280 | 12,500,000 coins, the Hollow |
| Some of Each, the rainbow | 215   | 86 / 286 / 32 / 32 / 340,000      | 19,440 and 21,140 | 3,700,000 coins              |
| This Way Up, shop         | 208   | 84 / 272 / 31 / 32 / 300,000      | 14,920 and 16,340 | 2,900,000 coins, Forty Winks |
| Loose Ends, tale          | 205   | 82 / 300 / 32 / 34 / 320,000      | 15,750 and 16,800 | Do Not Wake It, the tale     |

- **Heavy Hint** opens a hole after 2.8 seconds on the fish. For 2.2 seconds it pulls the fish to it; then it swallows, which wins 1.8 seconds, and the fish stops. Fish weigh 2.3 times as much, and a quarter of them come up twice. So it lies between Rose Window (190) and Night Light (245): 4 to 13% over the first in these waters, and about level with it once everything is mastered.
- **This Way Up** turns the reel, the fish and every hat over for a while, and pays a quarter more XP. The steering never turns over.
- **Loose Ends** has seams burst beside the fish. Four stitches sew one up; the third makes a rag doll, which helps.
- **Some of Each** wakes a colour for every 1.1 seconds on the fish, seven in all, each with a small bonus of its own.
- **What its waters pay:** Heavy Hint brings 34,620 in the Bay of Stars, 15,470 from the hung water and 35,750 in the Hollow, the best on the island, beside 39,750 by the Upright Fleet.

- **The whirlpool:** 3.6 seconds on the fish open it where the bar is. For 3.2 seconds it draws the fish to its eye, up to a third of the track from its way. With the bar on the fish as it closes, 1.7 seconds of progress are won. One catch in four brings a second fish.
- **Finds:** after eight clean catches something comes up with the ninth: a crate (90 to 240 coins), one time in five a bottle with a map, one in ten a chest (1,100 to 2,600). They count towards the same twelve an hour as what floats by a boat, so it is no second purse beside it.
- **Gifts:** after six catches the next plain one, up to rare, goes to as many as four who fish within 25 m, by the bounds of Likewise: plain, no XP, book or record, never copied again, never a first catch or what an errand asks for, and nothing between two who have blocked each other. Nobody is given more than one in two minutes, whoever gives it, so at most 30 an hour or about 1,200 coins.
- **Shots:** up to three small fish of the bag, under 2.5 kg, are loaded at the bite, and the page says which. With 1.6 seconds on the fish the second button fires one: the big fish is stopped for 0.8 seconds and 1.8 seconds of progress are won. What is fired is gone. Never loaded: a favourite, what an errand wants, rare or better, or one of a kind. One that is marked or sold meanwhile is spared.

- **Dark at Noon (idea decided, the rest proposed):** a dull old sundial on a stick. In an eclipse it opens into a black sun with a ring of fire and is awake for about twelve minutes, also if the eclipse was wished for at a shrine: bites come much sooner, fish are heavier, it gives a coat of its own and now and then a second fish, and its bar is very small.
- **Not on an island:** the boss rod and the crown. Both are described under "The old rods" below.
- **Bounds:** what copies, gives or doubles fish is counted in coins an hour, copies cannot be copied again, and whoever has blocked somebody gives them nothing. The drink is no alcohol. Temporary luck, from a sky or a drink, stays inside the ceiling of 2 times.
- **Left out on purpose:** controls turned round, gambles with coins, fish that come to whoever does nothing, scares, and a pet that drags its owner about.

### The old rods, the boss rod and the crown (decided by the owner, 2027-01-01; tasks 5.145 and 5.146)

As in Fisch, about a third of the rods put on a show and the rest have a quiet gift. 24 old rods get a moment, which makes 67 of 144 with those of the islands. The first three stay plain.

- **They work by themselves** while the bar is on the fish. None of the 24 asks for aim or timing, and none wins a fight for whoever does nothing.
- **A little stronger:** up to about 10% more coins an hour with its moment than today. Newer and dearer rods stay better.
- **The other 74** keep their gift as it is and show it: a small flash, a mark and a sound as it works.
- **Looks:** the main-path and boss rods, about 15, get new, grander models that are lit and move. The others get light and particles on the model they have.

| Rod               | Level | Its moment (ideas decided, numbers proposed)                                    |
| ----------------- | ----- | ------------------------------------------------------------------------------- |
| Buttress          | 12    | Blocks of stone close in from the ends of the track, and the fish has less room |
| Stairwright       | 15    | The catch climbs stairs, and never slips below the last one                     |
| Wishribbon        | 16    | A loose ribbon floats by, and as the bar meets it a small wish comes true       |
| Spillway          | 16    | The first three seconds pour like a waterfall, very fast                        |
| Pothook           | 20    | A ladle fills while the fish is held, then pours, and the fish is slowed        |
| Reefheart         | 24    | Coral grows along the track, then blooms all at once                            |
| Bogoak            | 32    | Bog water stains the fish, stronger with each second                            |
| Strayfire         | 35    | Little lights gather with clean catches, and flee at a slip                     |
| Ferrypole         | 38    | Every few seconds the pole pushes the bar to the fish                           |
| Toothpick         | 44    | Pricks the fish as it turns, and it stops                                       |
| Tenth Lamp        | 45    | Near the end a lamp shows where the fish goes next                              |
| Ithmere           | 45    | Three masks take turns: calm, quick, golden                                     |
| Quickmatch        | 50    | The fish leaves a burning trail, and the bar on it goes faster                  |
| Moonrake          | 60    | Rakes the moon's reflection out of the water                                    |
| Cradlerail        | 78    | The whole track rocks, and the fish nods off                                    |
| Hundredheat       | 98    | The bar heats to white, then hisses into the sea                                |
| Orrowen           | 100   | The great one stands still and listens, and so does the fish                    |
| Slowfrost         | 126   | Ice creeps over the track until the fish is caught in it                        |
| Weatherback       | 145   | Its own weather breaks over the fish                                            |
| Crown Prong       | 150   | A ring of storm closes, and lightning ends it                                   |
| Clamorne          | 188   | A bell rings, and its echo pulls a second time                                  |
| Rose Window       | 190   | Panes light up one by one into a whole window                                   |
| Still on the Line | 240   | Something huge below pulls on the player's side                                 |
| Night Light       | 245   | The sea goes dark but for the lamp, and sleepers come to it                     |

**Built** (task 5.145; the ideas are the owner's, all numbers proposed). Coins an hour without and with the moment, in waters of the rod's level, for a player who has mastered nothing, sure to about 1.5%:

| Rod               | Where measured   | Before | With it | Coins | XP    |
| ----------------- | ---------------- | ------ | ------- | ----- | ----- |
| Buttress          | Coral Steps      | 3,010  | 3,150   | 4.5%  | 7.8%  |
| Stairwright       | Coral Steps      | 4,250  | 4,560   | 7.4%  | 11.5% |
| Wishribbon        | Coral Steps      | 4,740  | 5,130   | 8.4%  | 11.6% |
| Spillway          | Coral Steps      | 4,820  | 5,140   | 6.5%  | 10.0% |
| Pothook           | Coral Steps      | 3,840  | 4,020   | 4.7%  | 10.0% |
| Reefheart         | Mistmere Fen     | 8,960  | 9,510   | 6.1%  | 10.3% |
| Bogoak            | Mistmere Fen     | 7,170  | 7,690   | 7.2%  | 8.1%  |
| Strayfire         | Mistmere Fen     | 10,230 | 10,820  | 5.7%  | 8.6%  |
| Ferrypole         | Mistmere Fen     | 9,940  | 10,660  | 7.2%  | 10.2% |
| Toothpick         | Mistmere Fen     | 8,170  | 8,660   | 6.1%  | 7.3%  |
| Tenth Lamp        | Mistmere Fen     | 12,910 | 13,830  | 7.1%  | 11.8% |
| Ithmere           | Mistmere Fen     | 11,800 | 12,570  | 6.5%  | 8.1%  |
| Quickmatch        | Mistmere Fen     | 12,010 | 12,650  | 5.3%  | 12.3% |
| Moonrake          | Mistmere Fen     | 15,060 | 15,550  | 3.2%  | 4.9%  |
| Cradlerail        | Emberjaw Caldera | 19,070 | 20,690  | 8.5%  | 9.0%  |
| Hundredheat       | Emberjaw Caldera | 22,680 | 24,990  | 10.2% | 11.8% |
| Orrowen           | Emberjaw Caldera | 7,620  | 8,130   | 6.6%  | 11.1% |
| Slowfrost         | Frostspire Reach | 35,620 | 39,390  | 10.6% | 2.9%  |
| Weatherback       | Stormcrown Isles | 11,610 | 12,790  | 10.1% | 11.4% |
| Crown Prong       | Stormcrown Isles | 39,000 | 42,890  | 10.0% | 11.1% |
| Clamorne          | Sunken Choir     | 15,480 | 16,010  | 3.4%  | 3.8%  |
| Rose Window       | Sunken Choir     | 55,510 | 58,880  | 6.1%  | 6.3%  |
| Still on the Line | Godsdeep         | 25,770 | 28,340  | 10.0% | 10.0% |
| Night Light       | Godsdeep         | 88,890 | 97,950  | 10.2% | 10.3% |

- **Kept small on purpose:** Moonrake, Clamorne and Rose Window. With a full tenth they would have passed newer rods that cost more (Not That Way, Some of Each, Heavy Hint). All Year Round (73), which was level with Moonrake in the fen, is now 3% behind it there, averaged over its seasons. Side rods with another use than coins, such as the Pinhook or the Magpie Shelf, were behind before and stay so.
- **Nobody wins by doing nothing:** every moment counts only while the bar is on the fish, and a test plays all 24 with a hand that never steers.
- **Signs (proposed):** each quiet gift has a mark, a colour, a sound and a time of its own in one table: at the cast, the bite, the hook, in the fight, when the fish gets away, or when it is landed. One sign at a time, over the tip of the rod, and only its own player sees it. A gift for heavier fish or more XP says nothing at the landing if something was told at the cast. No sign shows before the landing what is on the hook.
- **Grander models:** the nine main-path rods from Reefheart to Night Light and the five boss rods have larger shapes with lit parts that sway or breathe, and ten of them one more layer of light and particles. None has more than 600 triangles.

**Five Kings, the boss rod** (name decided). Level 245, made at the workbench of 6 pieces from each of the five great bosses and 1,000,000 coins. The five boss rods are kept. In each fight one of the five comes up as a huge shadow and helps in its own way, and nobody knows which: Ithmere's masks calm the fish, Orrowen has it stand still, the Weatherback's wind pushes it to the player, each toll of Clamorne is worth seconds, and the last one pulls the line once, enormously.

**The Crown, the best rod of the game** (name decided). For level 300, nine tenths of the book without the secret and the rarest fish, every main-path rod and Five Kings: meant for 400 to 500 hours (changed from a whole book and every rod, which would take well over 1,000). About 15% over Night Light. **The sea bows:** in every fight the water round the bobber goes gold and a few fish bow. For a Legendary or rarer the whole sea goes flat and gold, every fish near rises and bows, and everybody near sees it. Which rarities are left out of the nine tenths is proposed: Secret, Exotic, Prismatic and Divine. Whoever has to come back for a festival's fish has the last tenth for it.

### Collection book

One page per area. **Decided:** information is revealed as the player masters each fish. An uncaught fish shows a silhouette and a hint. The book records the heaviest catch, Shiny, Blessed, Giant, Tiny and each coat for every species, and can show the fish again in any look it was caught in. Completing a page gives a cosmetic and is often a key: several rods and areas require a finished page. This sends players back through old areas.

**Decided (task 2.2):**

- **A book button and a grid of portraits.** A book icon sits beside the bag, chat and settings. Each area's page is a grid of fish portraits; choosing one opens its full entry. The same on a phone and a computer.
- **An uncaught fish is its own dark silhouette,** drawn from its model in one dark colour, with its hint underneath. The shape is a clue; the name stays hidden.
- **A finished page is marked and rewarded.** It gets a gold stamp and a banner when finished, and a charm and a bobber of its own (task 2.5): the Harbour Knot and the Quay Lantern for Lanternquay, the Salt Compass and the Little Whale for the open sea, and the Keeper's Pebble and the Dreaming God for Coral Steps.
- **A new species lands a stamp.** The catch card shows a "New to your book" stamp that lands with a small burst of sparks, a jolt and a sound of its own.

### Species mastery

Every species gains mastery as it is caught.

| Tier | Catches | Reward                                                                          |
| ---- | ------- | ------------------------------------------------------------------------------- |
| 1    | 10      | The book has told its bait, hour and weather by now (since task 5.96)           |
| 2    | 50      | The book has told its season too, at 25                                         |
| 3    | 200     | The book shows exact odds. Quick-reel (Common and Uncommon). 5% more sale value |
| 4    | 750     | Higher aquarium income for this species                                         |
| 5    | 2,500   | Golden book entry, a title, and an aquarium ornament                            |

Tier 3 on every launch species is about 30,000 catches, roughly 190 hours, and is reached naturally during the main climb. Tier 5 on everything is 380,000 catches, more than 2,000 hours. That is the completionist goal and nothing requires it.

Odds behind any guarantee, such as the Shiny counter, are always shown, whatever the mastery tier.

**Decided (task 2.3):**

- **The bite never says which fish it is.** An earlier plan made the bite of a well-known fish clearer at tier 2. It was dropped: any mark for a known fish hints at the species before the reveal.
- **A new tier is a stamp on the catch card,** such as "Mastery 3", with the same sparks and thump as a new species. No banner. The highest tier adds a gold flash.
- **The highest tier gives a title now,** such as "Kelp Wrasse Master". The player chooses in the book which title to wear, or none, and everyone nearby sees it in gold under their name. The entry turns gold. The aquarium ornament, a statue in gold, and tier 4's income came with the aquarium.
- The better price counts for every fish of that species sold from then on, including those already in the bag.

A player who has mastered all of Lanternquay's fish earns about a quarter more XP and coins an hour there than one who has mastered none, by `pnpm pacing`: most of it is the time the fights took.

### Enchanting and crafting

- An enchant is a random bonus on a rod, rolled at an altar from a relic. Relics are caught while fishing or bought.
- **Decided:** each rod has one enchant slot. A late-game relic opens a second.
- **Decided (2026-12-22):** the set of enchants follows Fisch's: about 29 plain ones from a common relic, 8 stronger ones from a rare relic, 8 small ones for the second slot from a very rare relic, and 7 with a price attached from a strange relic. Their names are Fishly's own. Their luck is set to Fishly's own scale when they are built.
- **Decided (2026-12-22, later the same day):**
  - One relic gives one enchant. The new one takes the place of the last for good: a rod does not remember what it had, and nothing is carried to the next rod.
  - The altar is made in the manner of Fisch's two altars, the Keepers' Altar and the Statue of Sovereignty, with Fishly's own names, looks and place. The first enchant is at level 30.
  - The climb to level 300 may get shorter by what gear, traps, weekly tasks and enchants add. What XP the levels ask for stayed as it was until the owner eased the first 80 on 2027-01-01.
  - Crafting and crab traps take over every idea on Fisch's own pages about them that fits, with names of our own: crafted rods too, none better than the best rod sold at its level; traps are made once and kept, and can hold a Shiny at the plain odds. Nets cannot.
- An enchant that has been rolled leaves the pool until the pool is empty, so a full cycle guarantees every enchant. This comes from Fisch and is its best anti-frustration rule.
- Crafting parts drop alongside fish. Parts needed for progression have a visible guarantee at three times the average number of catches.

**Built (tasks 3.9 and 3.10, first part).** Numbers are proposals; the lists are `packages/content/src/parts.ts` and `recipes.ts`.

- **Parts** come up beside fish landed on the line from level 7: five to an area, two from any fish there (1 in 18), two from fish the book names (1 in 2 to 4) and one rare one (1 in 150). Each is certain by three times its average, and the bag's Parts tab says how many fish that still is. **Relics** come the same way, much more seldom, from level 20. Both live in a pouch of 999 of each, take no room in the bag and are never sold. A buried chest holds two plain parts of the sea, and every tenth a Clay Relic.
- **The workbench** stands before Gideon's cottage, past Corin's stall on Coral Steps, and is Linnet's own in the Fen. Every recipe can be read from the first day, with what is short and how soon it is certain. Its pages go by the kind of thing: rods, bait, bobbers, charms, relics, traps and nets, things for a tank, key things (decided by the owner, 2026-12-28; until then a page for each area, which now stands beside the thing). Making takes no time and never fails. The coins are a small fee. One recipe, or one quest, is followed on the goal line.
- **What it makes now** (30 recipes): four traps and three nets; the Bollard Rod (level 14, fights start with the reel a tenth fuller), the Mosaic Rod (30, coats half as often again), the Gullwake Rod (33, bites sooner still in a shoal) and the Fourwater Rod (60, one fight in four starts with the fish standing still for a moment); five charms; four bobbers; four decorations; three kinds of bait; and relics of clay, silver and star. A charm's recipe also asks for something done, as charms are earned. Two more wait for the Fen's boss and his Mask Shards (`fenGear.ts`). **Decided (2026-12-23):** nothing made at a workbench lets a rod fish in lava; only rods born heat-proof do.
- **Taken over from Fisch's page on crafting:** a few recipes ask for a fish out of the bag, of one kind or in one coat, never a favourite or one more special than asked; and the first of anything that is made once gives XP.
- **Help at the reel needs a hand.** What gear wins there counts only for a second and a half after a press or a release, so no rod fishes by itself.

**Built (task 3.9): the altar.** Everything here is Proposed but for what is marked Decided above. The numbers and lists are `packages/content/src/altar.ts` and `enchants.ts`.

- **How it follows Fisch's altar.** Both pages the owner named describe one place today: an altar deep under a great landmark, reached for a small price each trip or a large one for good, where a relic is held up to put a random enchant on the rod in use, at night only. Taken over: the place under a landmark, the price of a trip and of all trips, the relic in hand, the rod in hand, the night, and the four kinds of enchant with a second slot for the rarest. Left out: enchants that run down and must be fed with relics, which would be upkeep, and the paid way to enchant from anywhere.
- **Where: a grotto under the shrine on Tidelight Knoll.** An arch in the side of the shrine's foot leads down. The shrine's flame never goes out and is seen from far at night, which is when the altar is awake, so the landmark says where to go and when; the islet is close to Lanternquay, so nobody of level 30 is far from it; and it had no use of its own yet. Below is one candlelit cave with a pool, a shelf of old clay fish and a flat stone with a hollow in the shape of a fish, which glows while the stone is awake. Everybody down there sees each other.
- **Who: Enid Tallow,** who stands by the arch and keeps the grotto. She sells relics and light.
- **The way down** opens at level 30. A trip takes a candle, 100 coins; the first is free and comes with a Clay Relic. The Snuffless Lantern, 25,000 coins, pays for every trip from then on. By day the page says that the stone sleeps, and for how long, before a candle is bought.
- **The stone is awake from dusk to dawn,** 18:00 to 5:00: 11 of the day's 24 minutes, with 13 to wait at most.
- **Giving a relic.** The panel shows the rod in hand, each relic, and how many of its enchants are still to come. Before a relic goes, the page says that one of so many will come, each as likely as the next, and what the rod wears that will be gone for good. The relic sinks, and after a second one plain line says what came. Nothing spins and no names run past.
- **The pool is the player's, not the rod's.** A rod remembers nothing, so what has been drawn counts across all rods: nothing comes twice before all of it has come, whichever rods it went on. What the rod in hand wears never comes again for it.
- **Five relics:** Clay (29 plain enchants, about 1 in 350 fish from level 20, 2,500 coins from level 30), Silver (8 strong ones, 1 in 2,000 from level 45, 40,000 coins from level 60), Two-Faced (7 with a price attached, 1 in 1,200 from level 45, never sold) and Star (8 small ones for the second slot, 1 in 10,000, from level 100, never sold), and the Unwritten Relic of Duskquill (8 that fill both slots, 1 in 10,000, from level 120, never sold, and only at the castle's table: see "Duskquill, the castle school"). Each is certain by three times its average.
- **What they are worth.** A middling plain enchant adds about 10% to coins or XP an hour, a strong one about 25%, one with a price about 20% one for the second slot about 8% and an unwritten one, which takes the place of two, about 40%, measured by `pnpm gear`, which stops when a pool leaves its band. None changes a sale price but by a coat, and none is temporary luck, so both caps hold. Two coats come only from enchants: Ropebound and Forgemarked.
- **A strong enchant shows:** the rod gives off sparks of its own colour that others see too.

### Quests and tasks

**Decided (2026-12-22):** the shape follows Fisch's (`docs/research/bosses-quests-places.md`), and the stories are light flavour only.

| Kind                | About how many now | What it is                                                                                                                                 |
| ------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Errand              | 14 and more        | One step, one small favour from a townsperson                                                                                              |
| Chain               | 6                  | 3 to 5 steps from one character, for a tool, a place, a bobber or a charm                                                                  |
| Area main quest     | 1, in the Fen      | Several characters share one line that ends at the boss's lair and opens it for good                                                       |
| Long chain          | 1                  | About 10 steps of riddles across every island and the sea. It ends in a rod nothing else gives, a secret pool, a title and an outfit piece |
| Repeatable requests | No end             | Townsfolk ask for a specific fish and pay more than a merchant. What they ask for gets rarer as the player completes more                  |

- **Each quest is a small tale of its own.** None needs another to be understood. **Decided (2026-12-23), in place of "no plot runs through the areas":** one quiet thread does, and gates nothing. The giants whose things lie about the sea were a family on a fishing trip who nodded off one evening. A player finds it out from things, with about three spoken lines an area (`docs/research/m5-hunts.md`, part 2). Their names are Lucere, Lavere, Silere, Ardere, Algere, Fulgere, Canere and Manere, one for each big area in order; townsfolk say "the eight" or "the sleepers", and nobody says the last name until the player has been down there.
- **A quest book** lists what is under way, with what to do, how far along, and who to go back to. The prize of a chain is shown when it is taken.
- **Quest prizes never weaken the rods sold in shops.**
- **An errand, a chain or a deed can be given up (proposed, built in task 5.85)** in the quest book, asked once more and answered by its giver, and taken again from its beginning. Not the main quest of a place, which only waits, nor the long riddle. Nor once a step has taken fish: The Long Rope, One Fish Short, Something Loud and Three Kettles from their second step, Three Warm Things from its third and Something to Hold from its seventh. A Light That Answers and A Can of Oil are kept from their last step, for they have given a light by then.
- **A step mixes the kinds:** talk, find, catch, solve, visit. No step asks for a particular coat without a sure way to get it, and no quest fragment that is fished up has odds without an end.
- **Puzzles (decided):** mechanisms (pillars, mirrors, levers), riddles that turn on the hour or the weather, and hidden places with a small tell. The room decides what is solved, and a way once opened stays open for that player.
- **Built (task 3.1).** Names, lines and numbers are proposals, in `packages/content/src/quests.ts`:
  - **Twelve quests to begin with:** ten errands and two chains of three steps, given by the townsfolk of Lanternquay and Coral Steps, two of them ending out at sea. They pay between 60 and 900 coins, at most a few times what fishing for as long would bring at that stage, and some pay bait, a bobber or a charm. Those of Coral Steps open at level 10, and the jug's song at 15, once the player has landed there. What people say is there to see really is: small lights go round over Pip's pond by night, and once every owl looks at the lamp, it bursts with light for whoever comes to stand by it after dark.
  - **A mark over somebody's head** says that they have a quest to offer, that they are waiting for the player, or that they want a fish the player carries. A new player sees none until the guided first catch has nothing left but saving for a rod.
  - **The quest book** (`Z`, or its button) has what is under way, what people want, and what is done. One quest is followed: its goal stands under the player panel, and a marker leads to where it goes. A step whose point is to look has a goal line and no marker, and the person who asked has a second hint.
  - **Two puzzles.** Five stone owls stand about Lanternquay, each turned the wrong way: an owl's eyes light up when it looks at the lighthouse. Five bronze bowls on Coral Steps play the jug's song when struck in the right order. Every player has their own owls and bowls, so nobody undoes another's, and a half-solved one is as it was left on the next visit.
  - **Requests (changed 2026-12-24, task 5.115.1).** Petra, Tamsin, Marisol and one person in most other areas each show three fish they would like, and have whichever one a player brings. Nothing counts down and there is no rest between two. Only a fish landed since they asked will do, so nobody can save them up. They pay three times what a stall would and three times the XP of the catch, and never less than 45 coins for a Common fish or 90 for an Uncommon one. After 5 and after 15 brought, what they ask for gets rarer; every fifth comes with bait. Whoever a town's angler is gives things that no money buys at 10, 25 and 50: Petra a bobber, a stall for an aquarium and her hat. `pnpm anglers` prints what it is worth beside plain fishing.
  - **Special fish are safe.** Nobody is handed a favourite, a Shiny, a Blessed or a coated fish, and the lightest of the rest goes first.
- **Proposed, built (task 5.76): eight townsfolk who are not people,** each in a place that had none: Ferdinand Satchel, a pelican on Coral Steps; a Reed, a heron, in Mistmere Fen; Auntie Singe, a salamander at the Caldera; Verso, a bat in Candlemouth; Mr Stickley, a limpet at the Snuffed Light; a woodpecker in Copperwood; Juniper Skerry, an otter at the Pedlar's Stack; and a mole on the Half-Made Island. They talk and notice as everybody does.
- **Built (task 5.43): people who notice.** The owner chose it on 2026-12-23. All words and numbers are proposals; how to write more is in `packages/content/README.md`, "Writing for people".
  - **Everybody says other things at other times.** Their usual lines are for a first talk. After it they begin with what they notice: the hour, the weather, the season, the rod, a fish held up or in the bag, a page or a quest done, a number of one's own, a hunt going by, a friend beside one, a week's absence. The most particular thing is said, and nothing twice running. Nothing of value hangs on a line, and none gives away what the book is there to find out.
  - **They know each other.** Petra and Una are sisters with the same prices. Corin paints rods and Jory grows them. Ilo's god left and Amity's snores, and they write. Six children on six islands have a club for people who are not allowed.
  - **Answers.** At some moments there are two or three to choose from, one of them rude or tired, and an answer to each. One may say no, or walk off and have something called after one. It never costs anything.
  - **New kinds of step:** to show a fish and keep it, to let some of the game's days go by (here or away, with no deadline), to do several things in any order, to use an emote somewhere, to keep still for a moment, and to catch on a named rod.
  - **Three errands** use them: Still Wet (Corin, level 10), Nobody in Particular (Ida, level 8) and The Old Stick (Old Bascombe, level 6). Each pays 260 to 500 coins and a title to wear.
  - **Poses.** Some sit, lean, look down at their work or have their back turned, and three sleep at their hours until somebody talks to them. Nobody walks and nobody has moved.
  - **What is kept:** whom a player has talked to and on which day, and how many fish have got away, as one more line among their quests.
- **Built (task 5.104): people know who stands there.** All words and numbers are proposals.
  - **What they notice besides:** the name one goes by, its length or the name itself, the title worn, a purse nearly empty (up to 40 coins) or very full, the boat one came in, and what one holds up. 74 more lines for 62 people, in all twelve large towns. What is held up is said first.
  - **Topics.** Thirteen people have a button "Ask something" with two to four questions, 41 in all; some come only with something that makes sense of them, such as a galleon of one's own. The answers help with what the game does and give no hidden thing away.
  - **Three hints, each plainer than the last,** for 22 steps of ten quests in which players get lost. They are asked of whoever gave the quest, cost nothing, and the third says it plainly.
  - **Answers** to the askings of twelve older quests: words only, as before.
  - **Gifts that come once:** one in each large town, from somebody one has done something for, or who sees that one has come far. A handful of bait, and in one case 25 coins; none is worth more than 150 coins. The room pays each a single time for a player, for good.
  - **Six older quests have a new kind of step.** Out of Blue, Thirty Teeth and Three Warm Things ask to be shown a fish, which one now keeps; A Good Axe has one stand still as a tree, Hands in Your Pockets a bow to the water, and Three Cuttings a day to wait. Whoever is in the middle of one keeps their place; whoever has ended one has ended it.
- **Weekly pool.** A set of tasks that can be finished at any time during the week, with a few rerolls. There is no login streak and no daily reset, so missing a day costs nothing.
- **Built (task 5.107): a mailbox in every large town,** in place of codes. **Decided:** letters and presents from the maker of the game, for events, gifts and apologies, kept until they are opened. Players do not write to each other. Built so: the same post waits in every mailbox; a flag stands up on each and an envelope shows on the player panel while something waits; a letter is opened at a mailbox and emptied there, once, all of it or nothing, with a line in the ledger for each thing, so that a full bag loses nothing. The owner writes with `pnpm post` (`docs/hosting.md`). One letter to everybody is one row, and a player has a row only for what they have opened. A new player finds one that says welcome, with ten worms and 60 coins. A postal cap comes only with a letter.
- **Built (task 5.118.1): a board of odd jobs in every large town,** where one comes ashore. **Decided:** eight tags hang there, new ones each day (UTC) and the same for everybody; five may be in hand, with no clock on them; any board pays, in any town. Proposed, in `packages/content/src/jobTags.ts` and `jobs.ts`:
  - 84 tags, twelve a town, each written by somebody of the town: fish from one water, of one kind, at night or cleanly landed; fish to bring or to show; something to take to a neighbour; a parcel for one of the three nearest towns; lamps, moths, traps, crates, cups, a lullaby.
  - At least five of the eight can be done by whoever stands there, with the first rod and no boat. A tag that asks for more says for what, and cannot be taken. No board has two that one fish counts for twice, but for one water, one kind and one that is for the whole place.
  - **A job pays a little more than fishing for the same time and no more:** 20% on top where one fishes for it and has the fish as well, 115% where it keeps one from fishing, and fish handed over as at a stall besides. `pnpm jobs` plays them. A job brings 73 coins and 102 XP on Lanternquay, 101 and 141 on Coral Steps, 83 and 122 at Lashings, and about 250 and 340 in the four others; all eight are about half an hour's work.
  - The notice board on Lanternquay stays for reading, with the Tide Table of the week; the odd jobs hang apart from it, before the post office. From level 3. The quest book has them on a page of their own.
- **Built (task 5.118.1): favours.** **Decided:** three small things a day from people one has met, and up to nine that wait, so that nobody loses anything by three days away. No streaks. Proposed: 39 of them in `favours.ts`, each a minute or two: wave to somebody, tell somebody something, stand by somebody and say nothing, two or three fish. They come once one knows three people, pay the moment they are done, and one may say no.
- **Built (task 5.118.2, first version): trials at the reel.** Somebody in each large town pulls a paper fish along the reel, always the same way, and it is brought in under one rule. All hold the same lent rod, so gear and level decide nothing. It is tried again as often as one likes, costs nothing, pays once, and may be played again afterwards for nothing. The room judges it from its own replay of the presses. Proposed, in `packages/content/src/trials.ts`: Bascombe (no press for five seconds), Corin (stay in the left half), Wick (the bar shows every other second), Ysolt (let go as the hammer falls), Dagny (a slow bar), Nettie (touch neither end, or the plates go), Calliope (hold still while it drums, as the first step of Let It Drum).
- **Built (task 5.117.1, first version): three town tales.** Each has a cause in its own town and none has a letter of Wakeling's in it (decided 2026-12-24). Proposed: One Notch (Morwen, level 9: 900 coins, 1,100 XP, Latelight), It Rolls to the Left (Corin, level 19: 1,500 and 1,700, Eighth Cup), The Tick (Barnaby, level 80: 12,000 and 12,000, Snooze). Each leaves something in the town that only its finisher sees: the long beam, the folded list under the stair, the great clock on the hill.
- **Built (task 5.117.5, first version): the parcel nobody can deliver.** To Whoever Is Still Up, from Linus at level 20: eight stamps, one from each of the seven large towns and one from Nib on Seven Alone, for 6,000 coins and 6,500 XP. It ends with Linus until there is somebody at the bottom of the sea to send it down to.
- **Built (task 5.117.5, first version): the parcel round.** From level 9, at the mailboxes of the seven large towns, since Lashings and Swelter have a mailbox and nobody who minds it: five parcels a week, the same for everybody, three to a player, each for a town they have been to. No clock runs on one, and each pays once, by how far it goes. Proposed, in `packages/content/src/round.ts`.
- **Built (task 5.118.2, first version): an exam for each main rod.** Two small things on the water with that rod and a trial with it in hand, as the shop sells it. **Proposed: an exam is an extra honour.** It is offered only to whoever has the rod, locks nothing, pays a little and is written beside the rod in the bag (what gilds a rod since task 5.31 are its three small jobs, below). Whether an exam should ever stand before a rod is for the owner to say; nothing does now.
- **Built (task 3.12): the Tide Table.** Numbers and jobs are proposals, in `packages/content/src/week.ts`.
  - **Nine jobs a week from level 13,** all there at once: three on the line, three about where and when, three of anything else, out of 29 kinds. Whatever the player does counts by itself, and a job pays the moment it is done. It hangs on the notice board and is a tab of the quest book.
  - **Three swaps** put another job of the same group in place of one that is not done.
  - **A new table comes on Monday at 00:00 UTC.** The panel counts in days, and in hours on the last day. What was paid stays, and a week that is missed costs nothing.
  - **Nobody is dealt what they cannot do:** jobs at sea only with a boat, traps and nets only with one, the altar only from level 30 with a boat, other players' halls only while five are open. A fish is asked for by name only if the player has caught it before, and never one that bites only while the bell rings.
  - **Each job pays by the farthest area the player fishes in,** from 75 coins and 130 XP on Lanternquay to 450 and 330 in the Fen: nine come to about 5% of what seven hours of fishing bring there.
  - **At three, six and nine done:** bait for 60 coins; five plain parts and, from level 30, a Clay Relic; three of the part the player has fewest of, and a card.
  - **Cards never run out and need not be in a row.** They earn looks only: the Sand Glass for a tank (1), the Tide Dial bobber (3), a rolled chart for the back (6), the Moon hood (10) and the Tide coat (15).

### Bad-luck protection

| Reward                       | Rule                               |
| ---------------------------- | ---------------------------------- |
| Ordinary rare fish           | Plain odds                         |
| Shiny of a species           | Guaranteed by 300 catches          |
| Parts needed for progression | Guaranteed at 3 times the average  |
| Enchants                     | No repeats until the pool is empty |
| Cosmetic-only ultra-rares    | No guarantee; rarity is the point  |

### Not at launch

Prestige. If added later, it must never remove collections, rods or cosmetics.

## 8. World

**Setting:** a sea left behind by sleeping gods. Their bones, stairs, storms and temples are the islands. Each area has a patron god and a shrine.

One continuous sea that players sail. **Decided:** these eight areas, in this order, each with a different kind of gate. The gates themselves are proposed.

**Decided (2026-12-23):** the order is loosened from milestone 4 on. The sea gets many more places, large and small, and at most levels a player can choose between several. Emberjaw Caldera opens without Mistmere Fen: anybody may land there, and its lava asks for a heat-proof rod. The table below is brought up to date when the places are chosen.

| #   | Area             | What it is                                    | Gate type | Gate                                                                                 |
| --- | ---------------- | --------------------------------------------- | --------- | ------------------------------------------------------------------------------------ |
| 1   | Lanternquay      | Harbour town; every player's aquarium is here | Start     | None                                                                                 |
| 2   | Coral Steps      | Sunlit terraces of a giant's fallen stair     | Coins     | Buy a first boat                                                                     |
| 3   | Mistmere Fen     | Spirit marsh with a drowned village           | Quest     | A short tale that gives a spirit lantern (decided)                                   |
| 4   | Emberjaw Caldera | A forge town in a giant's jaw; lava fishing   | Gear      | None to land; its lava asks for a heat-proof rod                                     |
| 5   | Frostspire Reach | Frozen titan bones, ice fishing               | Boat      | An ice-breaking hull, plus warm clothing                                             |
| 6   | Stormcrown Isles | Islands inside a permanent storm              | Gear      | None to land. Oilskins and glass clogs to go further (decided 2026-12-23)            |
| 7   | The Sunken Choir | Drowned temple city                           | Gear      | A whirlpool takes a ship down; a diving suit to live through it (decided 2026-12-23) |
| 8   | The Godsdeep     | Trench where a sea god sleeps                 | Gear      | None to the town above. A suit for the depth to go down (decided 2026-12-23)         |

The Sunken Choir is reached by diving, and fishing there is done with a rod from flooded halls and air pockets. Diving is a way to travel, not a way to catch.

**People who are taken along by boat (task 5.117.6), built on 2026-12-25.** They wait at a landing, sit on the deck of whatever boat the player has, say a few lines on the way and get out by themselves. They cost no place in the boat, nothing can happen to them, and there is no hurry: going fast only gets a remark. If the boat is called away, they wait at the landing again. Others see them, too. **Mr Boat** learns by the days since his quest, not by releases. **The quiet story** (task 5.29) has a page of its own in the quest book, The Eight: it says what was found, in any order, and never where to look. Whoever finds all eight may wear the title The Last One Up.

**The Lie-Down (task 5.52), built on 2026-12-28. All of it is Proposed.** A shed in the west wood of Lanternquay, kept by Clementine Doss, with twenty beds. From every hunt that a player has a part in, one tired sea animal follows them home and lies there for good; hunts from before count. Being there and helping is enough, landing is not asked for. Each player sees their own animals, each says one line, and an empty bed has a label that hints at who is missing without naming the hunt. The animals give nothing: no luck, no coins, no strength.

- **What it changes for good:** a bowl on the step after the first (level 5: 300 coins, 400 XP), a lit stove in the room after seven (level 20: 1,200 and 1,500), lamps along the roof after all twenty (level 100: 12,000 and 14,000), with a title for the last.
- **Something small walked home:** a painted crab whose house is not dry yet (level 5: 260 and 320). It walks behind the player, and the one rule is that it must not touch water. If it does, it goes back to where it waited and costs nothing but the way. No clock, and nothing can happen to it.
- **Somebody taken home by boat:** Jasper Lately, who came to Lanternquay for one evening nine years ago, goes home to Coral Steps, with an errand of his own on the way: a lemon from Pedlar's Stack (level 14: 800 and 900). Afterwards he lives there.

**One plan for all places, people and quests (task 5.114),** in `docs/research/m5-world.md`, **decided by the owner on 2026-12-24:** twelve large towns with about twenty people and one worry each, every town with a story of its own and no villain behind them all; background folk who walk, while whoever speaks stays in one place; five caves under the five old islands, whose pieces right the family's upturned boat, Turnturtle; the four festivals at home, as dresses of Lanternquay; the Half-Made Island as what everybody builds, each work staying for good; about 855 fish; casting into sand at the Upturned Glass alone; and the last of the eight giants, who stays awake. The open beta comes when all of it is done. The quiet story of the eight still gates nothing.

### Lanternquay

**Decided (task 1.12):**

- **Close-packed (decided 2026-12-21).** The owner first chose a large island of about 150 m and it was built at 135 m, but it felt too spread out. The owner chose something to look at every few steps instead, on about 80 m. Since 2026-12-28 it is 103 m by 80 m and packed the same.
- **Where players can walk.** Buildings, fences and large props block. A player can wade into the shallows up to the knees but stops before deep water and at the edges of docks and piers. The room checks the same map, so nobody stands on the sea or inside a wall.
- **The waters follow how the water looks.** The harbour is around the docks and boats, the rocks under the lighthouse and on the reefs, and the shallows off the beaches. The map of waters is game data that the room and the page share.
- **The work is split into four pull requests (task 1.12):** the walk map; the island and town; the aquarium hall, harbourmaster, boat dock and notice board; and the townsfolk.
- **Laid out anew as a whole (decided and built 2026-12-28, task 5.131).** Much had been added that the first plan did not know of. Everything that was on the island is still there. The owner chose: a bit bigger, everything from the start (the old quay too), and clear districts, each with a look of its own; and accepted the plan from a drawing. From the pier one sees straight down the market street to the aquarium's doors. Two rings of paths join the districts: street, harbour, quiet quarter and back; street, wild side and back.

  | District      | Where               | What stands there                                                                                                                                               | Its look                                         |
  | ------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
  | Arrival quay  | North coast, middle | The pier where Old Bascombe is and players arrive, the well, the fish stall, the tackle shop on its terrace, the notice board                                   | Cut stone, blue roof, nets and barrels           |
  | Market street | South from the quay | The Last Peg, the clothes shop; four stalls; Undersold's old boat                                                                                               | Red setts, awnings, strings of lanterns          |
  | Guild square  | The street's end    | Ida Fairlead and the four statues; behind them the aquarium hall closes the street                                                                              | Pale slabs with a blue lozenge, clipped hedges   |
  | Harbour       | North-east          | Two docks with berths, the shipwright and her slipway, the harbourmaster, the warehouse with Lost Property, the guest berth                                     | Planks, slate roofs, heaps of goods              |
  | Cliff         | East                | The lighthouse, stairs, benches, a kitchen garden at its foot                                                                                                   | Rock and pines                                   |
  | Quiet quarter | South-east          | The Spare Blanket, the inn; the post office with mailbox and job board; the bakery; homes; draughts on the green                                                | Roofs grown over with moss, garden beds, washing |
  | Wild side     | West                | The workshop yard, Gideon's cottage, the footbridge, the door to the First Rods, the pond with its one red tree, the wood with the Lie-Down and a stone watcher | Thatch, stepping stones in moss, low lamps       |
  | South beach   | The whole south     | Old boats, nets, traps, and room for the festivals                                                                                                              | Sand                                             |

  An arch with a sign and no words stands over the way into the harbour, the quiet quarter, the wild side and the beach. The stream runs from the pond north to the sea; only the pond is fished. The north water before the docks is harbour, the water round the cliff and down the east coast rocks, and the rest shallows. Every place has its position once, in `packages/content/src/maps/quayPlaces.ts`, and what stands by it is measured from there.
- **The clothes shop is a tiny crammed boutique (decided 2026-12-28, built),** narrow and full of hats up to the ceiling, with a very proud owner and a dressing room far bigger than it could possibly be. It takes the place of the wardrobe.
- **What one goes into (built, task 5.131; names, price and lines proposed).**
  - **The Last Peg,** the clothes shop, kept by Odette Selvedge. The shop is one crammed room; the fitting room behind its curtain is far larger than the house it is in. Before the great glass one sees oneself large, tries on everything, buys and changes; what is owned is changed for free. The glass does not really mirror: the camera comes close instead.
  - **The tackle shop is a showroom,** kept by Corliss Ferrule. Rods that are sold stand on plinths; walking up to one shows its name and price, and a press opens the shop on it. Six rods of other islands hang on the racks, not for sale, with the place that sells them. A button at the counter opens the whole shop, so it is one door farther away than before. Fish are sold at the fish stall, as ever.
  - **The workshop yard,** west of the tackle shop, open to the road: Gideon Burr keeps it and works there, with a forge, an anvil, timber and half-built rods. His cottage stands behind it.
  - **The House Wardrobe,** a furnishing for one's own hall, 9,000 coins. It shows only what its owner has and sells nothing, and only the owner can change at it.
- **Townsfolk (decided 2026-12-21, task 1.12, part 4):** about eight, each standing in one spot like the quest givers of classic role-playing games, with no walking. Each has a model of their own built in Blender, not the players' parts. A short speech bubble shows when a player comes near; Talk (E, or a button on a phone) opens a panel with a few lines. Their places and lines are game data. One is the shipwright, by the boat dock: when boats come (milestone 2), players talk to the shipwright to bring out their boat. Built as: Hattie Oakum, shipwright, at the root of the boat dock; Old Bascombe, an old fisher, on the old quay's pier, who greets players as they arrive; Petra Sallow, stallholder, on the market street; Ambrose Tenley, who is to keep the aquarium, by its shut doors; Morwen Hale, lighthouse keeper, on the cliff; Gideon Burr, woodcutter, by his cottage; Nell Tidewell, beachcomber, on the south beach; and Pip, a child fishing the pond. Names and lines are proposals the owner can change. The head turns to look at a player within 6 m; the greeting shows for 8 seconds. Every line must be true of the game as it is, so their lines give tips and say what is coming, and their quests come in milestone 3. **Since 2026-12-23** somebody may also sit on a player's deck to be taken home, be walked home, or stand elsewhere once a quest is done, as Fisch does (tasks 5.43 and 5.52).
- **People who go about their day (decided 2026-12-24, built for Lanternquay with task 5.115.1):** only those walk. Whoever speaks stays in one place. Walkers follow the clock, say nothing, nod to whoever comes close, block nobody and go home at dusk; on low quality two of the eight stay in. A baker, a sweeper whom the leaves follow, two who mend one net from both ends, a child who runs after a gull and is run after by it at noon, a porter, a laundress, and one who fishes all night. With them the town has about twenty people.
- **Coral Steps has its people (built 2026-12-24, task 5.115.2):** twelve who speak and eight who go about their day. All of them know that things roll to the left there, each has another reason for it, and none is right until the tale of the town is told (5.117.1). Marisol gives a bobber, a decoration and a hat for 10, 25 and 50 fish, as Petra does.
- **The three far towns have their people (built 2026-12-24, task 5.115.3).** In the Fen everybody is polite about the dead, who go along beside the living while the bell rings. In the Caldera everybody has a way of living with the snoring, and one holds that it is a hill. On the Frostspire nobody admits to being cold. Three errands to each, paid once; nothing in them gives away the tales of the towns (5.117). Aunt Posset, Maud and Signe give a bobber, a decoration and a hat for 10, 25 and 50 fish.
- **Lally (built 2026-12-24, task 5.116.1)** is there at dusk and in fog, and for one player at a time: she thinks that the player is the ghost. If another player comes within 12 m she is gone.
- **Built (task 1.12, part 1):** the map of where players may walk and which water is where is game data that the page, the room and the Blender ground script all read. Players wade up to 1.2 m past the edge of the land and keep 20 cm back from the edge of a dock. The room allows 15 cm more than the page, so a rounding difference never stops anyone, and a cast must start within 1.5 m of where the room has the player.

### Inside Lanternquay

**Proposed (task 5.8), and built as a first version.** Nothing of this is said to a new player before Old Bascombe has done with them: both errands begin at level 4.

- **The lamplighter's round: what one does there again and again.** Nine old lamps stand about the island and want a flame carried to them. Whoever takes the pole off Amos Gutteridge's barrow has 24 seconds to the next lamp, 17 in rain, and each lamp gives the flame its breath back. In any order, at any hour, with an arrow to the nearest. A whole round pays 90 coins and 70 XP, at most once in 20 minutes; it can be walked in about 77 seconds, and one within 90 gives (75 before the island grew) the title Quick Flame. Everybody sees the flame and the lamps. A lamp burns for ten minutes for all, and while all nine burn together waits in the island's own waters are 12% shorter for everybody.
- **The lighthouse,** open from the first minute. Morwen's room, white and warm, with a red iron stair; the works that turn the lamp, in dark stone; and the gallery, which has no roof: it stands under the sky as it is at that hour, and the whole island lies far below it, drawn small, with a light in every window after dark. A spyglass on three legs looks out over the real harbour, wherever one turns it.
- **What the story of the eight shows here:** the frame that the tower was built round is older than the tower and far too large. KEEP IT BURNING is cut into it, higher than any ladder reaches, and under it, small and in another hand, "We will." Nobody says more.
- **Lost Property,** in the warehouse. All that the sea mislays, on shelves, with a blue label on everything, and Cordelia Trove behind a counter. The errand Unclaimed takes three things home, and they stay where they are taken: Pip's boat on the pond, a tin cock on the woodcutter's roof, a parasol on Nell's beach.
- **The low door,** for a late player. An iron door in a stone hood on the way from the market street to the harbour, three dark lamps over it, warm light under it; and gratings in the street that glow after dark. Everybody walks past it from the first day. From level 60, and once they have been to the Caldera, Amos tells what opens it: a light from the great stair, one from the marsh and one from the mountain. They hang there from then on.
- **The low harbour** below is what the town was built on. All the light that its lamps ever let fall on the water has run down there: a deep green hall round one basin of gold, with lamp posts that stand in it, still lit. Up its steps is a room where everybody who ever lit the town has hung their lamp on the last evening. The player hangs up theirs, and all of them take light, for good.
- **Undersold** (first version, tasks 5.72.1 and 5.105; the idea and the password decided, values proposed) is a market below the harbour that is there only by night. The way down is under an old boat on the market street, lit round its edge from dusk to dawn. It asks for a word of two halves, such as "Reluctant Soup", which is chalked on one of seven walls in town, another each night, and is the same for everybody in one sea: so one finds it, or a friend tells one and one picks it from two lists. The notice board says on which wall it is. Whoever is below at dawn may stay. Its two rows are lit by what they sell and by a pool. Over each stall hangs a great thing in place of words: a hook, a candle, a hat, a worm, a jar, a float, a fish's bones. Its keepers are four people, a moth in a waistcoat, a toad and a cormorant, and each wants one odd thing. **Half of the goods change with every night** and come back the night after; three rods and two relics are always there. All of it is for coins at one price, for looks, or a small joke; nothing is random, sold out or gone, and nobody needs to come. Prices run from 1 to 120,000 coins, the Two-Faced Relic at 30,000 and the Star Relic at 600,000. The three rods stand behind the main rods that cost as much: _Nightjar_ (120,000, level 50; from dusk to dawn fish bite a fifth sooner), _Second Knock_ (400,000, level 80; let a bite go by, and the next fish is a Giant three times as often) and _Say Again_ (1,750,000, level 130; a fifth of catches come up twice). The last two were 2 and 12 million in the study, and came down by the measure of `docs/research/m5-more-places.md`, with their levels. Four fish live in the pool and nowhere else, on a page of their own; one in five has swallowed 5 to 40 coins, paid on the card, and by `pnpm places` an hour there brings about what the other places of its levels do. No relic copies an enchant, by the owner's choice. One stall is shut and kept for a haggler.
- **The Unlanded** (first version, task 5.72.2; the idea, the halls and the way in decided, everything with a number proposed) are a secret order below the Weighhouse. Its members are all who ever lost a great fish, and they meet by candlelight to say how big it was. **The only way in is to lose one.** Then a card lies at the player's feet the next time they stand about on land, "Was it THIS big?", and gives the emote This big; done before the leaning stone of the Weighhouse, it opens the way down. Five halls: the Gate, the Hall of Measures, the Telling, the Snapped Lines and the Other Shore; five members in hoods and a pike in one; two quests, _This Big_ and _A Very Thin Line_; six fish on a page of their own, Hearsay, that counts for no other page or total. What it gives is a robe, a hat for over the hood, a bobber, four titles and an emote, and nothing that anybody needs.
  - **What counts as lost.** A fish of Rare or above that slips the hook, or that nobody struck in time. A lost connection, a cast called off and the trial of a quest do not count, and nothing in the halls is a new loss. Fish that come once in a life, a hunt's great fish and a great boss that got away bring the card, but do not wait in the pool: each has a way back of its own.
  - **What is told, and when.** The page learns how rare a lost fish was, how large its splash, the water, the day, and whether it slipped or was never struck. It never learns the species before the player has landed it after all: not on the card, not in the frame, not in the Telling, where it is called "Epic fish". Nobody else is sent any of it.
  - **The telling.** From the chair one says one to three of nine things of it, such as "It looked at me". Each makes the outline a tenth larger. It is told once, and from then on that very fish waits in the pale water for that player alone, and bites before any other. If it slips again it leaves one cast alone, and then it is there again.
  - **Losing on purpose does not pay (changed from the first idea, proposed).** The research note had the fish come at the weight of the tale. It comes at the weight it had when it got away, and the card says beside it "You said 4.58 kg". It has no coat, no second fish and nothing else that a cast may bring, and pays the plain XP of the water where it was lost. So a lost fish costs a second cast and gives no more than the first would have. `pnpm unlanded`: whoever loses every such fish on purpose, and needs no time at all for losing or for the way there, has 4.5% to 14.2% less an hour, coins and XP alike.
  - **Its own six fish** pay about what the best water of the same level does (`pnpm places`: coins 15% less to 7% more, XP the same by reckoning after its base was lowered to 22), so that nobody has to fish there.
  - **How many are kept.** Twelve that wait, for as long as it takes, and the last twelve landed, for the wall. When a thirteenth comes, the least rare one that has not been told makes room, the oldest first, and never for a less rare one. What was told always stays. Twelve fish saved up for an hour of double XP are the most that anybody can gain by this.
  - **Whether nearly everybody comes there.** `pnpm unlanded` goes up the levels with the stand-ins, who see the fish 0.25 and 0.4 seconds late and never tire. **They land practically every one: by slips alone about one in a thousand would ever have a card.** So it rests on bites that nobody struck. By level 100 a player has had about 2,900 bites of Rare or above; one missed in 1,266 gives nine in ten a card. Whoever looks away from one in a hundred has it by level 35 (90%) or 42 (98%). That people miss so many is taken for granted and not measured: the first test with players has to show it. Hunts and bosses come on top.
  - **The great one that comes back (5.61, first version; values proposed).** A fish of Epic or above that got away takes the hook again by itself, once, 5 to 30 casts later into the same water, at the weight it had. The page says only that something great is still about, and at the bite "You know this pull." It pays the plain XP, has no coat, leaves the bait alone, and never comes to a rod too weak for it or beside a hunt. If it slips again, only the Unlanded have it. What was lost before this was built counts too.
- **Six hidden places:** the frame; the long rail, which is the quick way down; the harbourmaster, whose card says BACK IN FIVE and who is, at five; a shelf for what is not lost yet; a tenth lamp, to be counted from the gallery; and what one sees looking up through a grating. All six give a title.
- **Firsts** (5.54, first version; values proposed) are 108 small things a player has seen, done, met or been daft enough for, on a page at the back of the book: those one has, each with its day, and up to three hints for each kind. They pay nothing. Ten, thirty and sixty give a title. The page never says how many there are, so that it does not become a list to get through, and nobody is told who was first in the world. What a save tells already counts at once, without a day. **The day of each first catch** stands in the book. **A pennant** flies on the water for everybody where somebody landed a Legendary (gold), a Mythic (violet) or something rarer (all colours), until the next dawn or dusk: one for each player, sixteen in a sea. It obeys blocking and the setting "Others see my pennant", and is never stored.
- **Bait for one fish** (5.61, first version; values proposed): Round Pebble for the Loosestone Octopus (Marisol Quill, level 16), Crumb for the Road for the Pilgrim Snail (Linnet Kilner, 34) and End of Wool for the Muffler Shark (Sunniva Prill, 82), a tin of twenty each, once, by errand and in no shop. With it that fish bites at any hour, and as often as the ceiling its rarity has for all luck (6% for an Epic: about 70% for at least one in a tin). It is no bait anywhere else.
- **The Cinder Cutting** (5.61, first version; values proposed) is a vine of the Night Bed that never flowered, tied to a line by Fennimore Tilth: a rod for level 92, by his errand Wants Ashes after The Three Callers. It takes one flower at a time, chosen in the bag, and is another rod with each: Sootpoppy (Lure +14, fish lie still for 1.5 s), Wickbell (Control +4, fish of the night at any hour), Cinderposy (Calm +4, 6% bring a second fish), Kindlecrown (Luck +22, heavier fish). A flower is open to whoever has landed the fish that comes to it, before or after. Nothing is used up, and no rod that borrows can borrow it.
- **A reel bar of one's own and voices for bobbers** (5.61, first version): the bar of any rod one owns can be kept on the reel for every rod, by a button beside the rod in the bag. Bars made only to be sold are left for when the shop has been before a lawyer. Each bobber says a word of two or three notes as it lands, and again higher at the bite, after its make and its own id, softer than the bite itself.
- **The Swallow** (first version, tasks 5.70.1 and 5.70.2; the idea decided, values proposed) is an inn inside a whale. She lies three minutes with her mouth open at one of five spots, far out in every direction, then swims seven minutes under water to the next, the same for everybody. One sails in at her mouth to one of four berths behind the baleen (a fifth boat and more she keeps in her cheek), or climbs onto her back and goes down the hatch; whoever stands on her back as she goes under finds themselves in the parlour. Twenty may be aboard. **She is a living whale before she is an inn:** walls of ribs that breathe, a heart one can sit by, and nothing gory. **Her five rooms:** the porch, the parlour with the Sills who were swallowed thirty years ago, the belly, the heart, and the hatch. **The rope** in the belly fills the pool for 90 seconds, once in 120, with the sea outside, for everybody aboard, and its fish bite there; the gauge of painted tiles says which sea that is. While she breathes it is always the deep. Between times the pool has eight of its own: Lint Loach and Slipper Sole (Common), Backstairs Eel and Doily Skate (Uncommon), Mantel Carp and Wicksup (Rare), Gampfish (Epic) and the Long Stay (Legendary). **The way out** is by the mouth while it is open, or by pepper from the counter: ten seconds later she sneezes one out beside her, boat and all; without a boat one is set down at the nearest landing one knows. Whoever loses the connection aboard is back in the parlour within five minutes, and later wakes in their own bed with the boat at its dock. Coins and XP lie beside those of the other places of levels 10 to 45, a little above them for the first rods (`pnpm places`). The travelling whales are to pass her when they are built (5.77).
- **The travelling whales** (first version, task 5.77; values proposed) are the Nieces, four whales on their way to see their aunt, the Swallow. Once an hour they rise far out, pass beside her, go on to her next place and sink; it takes half an hour, and everybody sees them at the same spot. They push no boat, and their road keeps clear of land and harbours. Behind them, for a minute, everything bites a fifth sooner, and four fish live there and nowhere else (two Rare, one Epic, one Legendary), by the odds of a stray. Each whole minute beside them by boat is kept; ten earn the Little Niece.
- **The Half-Pint** (first version of two layers, tasks 5.71.1 and 5.71.2; the idea decided, values proposed) is a brass boat the size of a bath that is meant to sink. **She is lent for good** to whoever does the errand of her yard at level 50 (three knocks on her plates, six fish out of the water there, 1,800 coins); one goes in at the yard's slip or at a buoy in the south or the north, where one's own boat waits. Everybody has a hull of their own, up to four sit in one, and twenty hulls may be out. **Her owner steers, and whoever got in first after them turns the lamp.** One sees the deep only through a round window, eight metres wide, then twelve, then sixteen. **She grows by six parts that are found, never sold:** the lamp (a fish it falls on stops for nine seconds, and bites in about half the time), the second pane, the stove (the way into the second layer), the hand (lifts, knocks, turns), the ear (rings at the edge of the window where something large is) and the bigger pane. What is found is one's own in whoever's boat one sits. **Layers:** the Green, green water and kelp, meant for level 50, and the Snow, blue, with flakes that have never stopped, meant for level 90; the level keeps nobody out, the stove does. A pale chain leads through each. Down in the Snow four whales go by on their road every 150 seconds, by the room's clock and so for everybody at once; seeing them gives XP once. Behind a grate is **the hall of small change**, with a crab at a desk, 4,000 coins once and the bigger pane; the whole crew goes in and she waits in the pool. The **wrong pipe** of the Green comes out in the Scullery. **Fish:** Napkin Goby and Kelp Footman (Common), Gravy Boat (Uncommon), Undersider (Rare), Candelabream (Epic), Ninth Guest (Legendary); First Flake (Common), Mothball and Tinselback (Uncommon), Counterpane Ray (Rare), Paperweight Puffer (Epic), Old Wintering (Legendary). Whoever loses the connection under water and is back within two minutes sits where they sat. Coins and XP lie among those of the other places of their levels, with more XP and in the Snow about the coins of the Huff (`pnpm places`). Not built: the crab as a banker, and the rod _Plumb Deep_.
- **The Half-Pint, the lower two layers** (first version, tasks 5.71.3 and 5.71.4; values proposed). **The Lamps**, meant for level 140 and opened by the bigger pane, is dark. Five light-buoys have sunk there and gone out, and one flame still burns where one comes down. Her lamp takes it, keeps it for 22 seconds (it burns down round the rim of the window) and gives it to whichever buoy she reaches in time; a buoy that burns gives it back. Everybody in that water sees the light come on and has lit it too, for 3,500 XP each. In a layer burns whatever anybody who is there has lit, and fish bite in about three fifths of the time within its light. **The great jelly**, 24 metres across and clear as glass, goes over every 170 seconds, for 9,000 XP once to whoever it passes over. By a lit rose of the Sunken Choir one looks in, is told how many are in that room, and they are told that a light went by. **The green lake** has a shore with air: Millicent Snuff, keeper of the five lights, sits there in a blanket, has an errand, and gives up her bell once all five burn. **The bell** opens **the Road**, meant for level 210: paved, with lamp posts and milestones that count down from nine. Only whoever passes them in their order finds the stop at nought, and after that it is always there. Percival Tarry waits at it for something that comes every nine hundred years, or thereabouts. He is the relief she has waited for, and the bobber _The Sixth Light_ is his thanks. Among the lost property lies the glass nose, with which one sees twenty metres. **Fish:** Matchstick Minnow (Common), Stubbed Toadfish and Blackout Blenny (Uncommon), Bump-in-the-Night (Rare), Fusebox Grouper (Epic), Lights Out (Legendary); Catseye Tetra (Common), Pothole Puffer and Kerbstone Loach (Uncommon), Turnpike (Rare), Double-Decker (Epic), The One Before (Legendary). Coins and XP are about those of the best waters of their levels, and not above them (`pnpm places`). Simpler than designed: the shore and the stop have air, so that no suit is needed, and neither layer has a Mythic. A find or a light brings one level at most (2026-12-26, proposed): a guest far below the layer went from level 1 to 17 in three minutes before that, and at the levels a layer is meant for nothing changes. After many levels at once the banner names five things and says how many more there are.
- **The Half-Pint, the Corks and the wrong turn** (first version, task 5.123.4; values proposed). **The Corks** lie between the Green and the Snow, meant for level 70 and opened by the stove: over the edge of the Green one now comes down there, and through a hole in the net into the Snow. They are no mines. They are the floats of a giants' net, as big as carts, straining upward on their ropes. Nudge one and it nods and bumps the next, and the bump goes through the whole field; whoever is under way as it passes is carried along by about 22 metres, and whoever lies still, or has a line out, is left where they are, so that nobody's fishing is spoilt. One bump goes at a time, the same for everybody there. Three finds. **Fish:** Bung Goby and Stopper Perch (Common), Bobbing Toby (Uncommon), Corkscrew Pipefish (Rare), Cellarman (Epic), The Magnum (Legendary); on the beach Shutter Dab (Common), Off-Season Sole (Uncommon), Windbreak Wrasse (Rare), Wish You Were Here (Epic), The One Good Day (Legendary). Effie Gasket's errand Pass It On pays 5,000 coins. **The wrong turn:** a side tunnel of the Snow marked NOT THIS WAY comes up on a sunny beach out of season. Shutters down, forty-one deck-chairs stacked, and one attendant, Desmond Flagg, who says that it is shut till June and leaves one chair out. His errand, Shut Till June (level 75, 8,000 coins), has one read three notices, land three fish and sit down after all. A patch behind the huts where it is already June is hidden. The beach has no water of the open sea and no door: one goes back into her in the shallows. Its huts, stall, chairs and boats have a look for each season (`summerBeach.ts`), for the summer festival to lay over Lanternquay (5.124.2).

Rules:

- New areas never reset progress, add a second currency, or weaken old rods. Fisch's Second Sea did all three; 76% of about 45,000 poll votes backed removing it, and it was deleted after five months.
- Shoals drift about the open sea (task 2.9). Proposed: a spot that is fished hard slowly gives less until it recovers. This spreads players out and makes standing still for hours pay less.

### Under the old islands

**Decided (2026-12-24):** a cave under each old island, with one root growing through all of them. No letters, no villain, no boss. **Proposed (task 5.117.2), and built as a first version** for the four oldest; the Ice Larder under Frostspire Reach and Turnturtle, where the pieces go, followed in task 5.117.3 (proposed, built).

- **What all have in common.** One hue, one pool, a page shared by all. The door asks to see a rod made on its island, looks it over and hands it back, so an old rod opens something for good. The root comes in, passes the water and goes out again towards the next cave, with pale shoots on it that stand closer the nearer it is to the way out; whoever follows it with a hand reads where it goes. In its grip is a piece of a great boat. The root lets go once the player has done what is done in that cave and nowhere else, and the piece floats off. It is each player's own, pays once, and is kept.
- **The First Rods, under Lanternquay.** Everybody who ever fished from the old quay has laid their first rod here. Candle yellow, and one blue flame in the stern lamp of the boat. Only a Driftwood Rod works, for everybody alike. The lamp comes free after five fish.
- **The Borrowed Light, under Coral Steps.** Dull rock, and every colour low round one pool. Touch one of four corals, and it lends its light to the bobber for ten minutes, for all to see; each colour brings two fish of its own. The bung comes free for a fish in each colour.
- **The Cuttings, under Mistmere Fen.** Peat drinks light: one sees as far as a lamp reaches. On nine hooks anybody may leave a lamp, which burns for everybody until dawn, and with every one of them fish bite sooner in the heart, up to 30%. The way on is always the lighter one, by foxfire that shines from the next turn. The rope is made fast in three corners where it is darkest.
- **The Springs, under Emberjaw Caldera.** The mattress he lies on, from within: rust red, coils as high as towers, and two turquoise pools. Every three minutes the iron groans and he turns over; one pool sinks as the other fills, and everybody moves across. The rudder iron lies at the bottom of one, to be hauled out by its chain while that is dry: 12 seconds alone, 6 for two.
- **The Ice Larder, under Frostspire Reach.** A hatch in the snow by the Shin Road, for whoever owns any gear against the cold. Night blue, and one ember in the grip of a rod that stands frozen in a block. Seven warm things thaw it: a kettle lid, wax, the cushion of the cat of Long Legs, a coal, a clinker, soup out of the giant's dream of supper, and an orange from beside the heart of the Reach. Each is taken at its own place once the larder has been seen, is held to the ice for 10 seconds (5 with somebody beside), and is never used up. With the ice gone the rod is theirs, the Long Thaw, and the bow of the boat floats out of the Shin Road, for them alone.

**The Long Thaw (proposed, built).** A quest rod of level 96, worth 420,000. For each minute out in the cold, up to five, it gains 8 lure, 16 luck and 1 calm; out of the cold that goes as slowly as it came, and indoors at once. The larder counts as the cold. Five flakes under the reel bar say how far it is, and so does the bag. Fresh from indoors it brings about half of what a Hundredheat Rod does at the Reach; after five minutes as much XP, and seven tenths of the coins.

**Rods that stand in the world (proposed, built, task 5.46).** Eight rods lean where they belong, for everybody to see long before they can have them: Same Old Stick and the Errand Pole on Lanternquay, Bare Hook, Mothwing, Contrary, Held Breath, Count of Seven and Elder further out. A tag tells the name and what the rod wants, never a secret of a fish. A rod is gone from its place for whoever owns it.

**Three gifts on the track (proposed, built, task 5.46).** None makes its rod worse than it was.

| Rod          | Gift                                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------------------- |
| Held Breath  | The bar starts 30% wider, narrows to its own width in 1.5 seconds on the fish, and swells again slowly off it       |
| Magpie Shelf | Every 3 seconds something bright lies on the track for 2.2 seconds. Fetched with the bar, it is worth 0.6 s of reel |
| Bollard      | A post stands in the middle. A fish that darts into it is stopped for 1.2 seconds, up to three times a fight        |

Balance (2026-12-28), an hour in coins and XP, without the gift and with it: Bollard in the Fen 4,320 and 7,170, now 4,400 and 7,590. Magpie Shelf in the Fen 11,580 and 14,090, now 12,340 and 15,220, still behind the Errand Pole. Held Breath in lava 9,670 and 10,180, now 9,720 and 10,380, still a little behind the Toothpick (9,730 and 10,870), and behind it in clean catches too (76% beside 96%). A longer breath (4 seconds) put it ahead, so it was shortened.

**The rods of the four old towns (proposed, built, task 5.119.1).** Each is given by a tale of its town, once its trial is passed (changed with task 5.117.1): One Notch, It Rolls to the Left, Lally's The One Who Is Not There, and The Tick. Whoever passed a trial before keeps the rod it gave. An offer that goes on from a finished quest is brought up before other offers. All are sidegrades: with `pnpm gear`'s stand-in none beats the main rod next above it.

- **Latelight** (level 9, Lanternquay): each clean catch leaves its light in the water for a minute, and in it fish bite sooner for everybody.
- **Eighth Cup** (level 19, Coral Steps): fed eight plain fish, it brings the next one up 2.6 times as heavy, and is empty again.
- **Borrowed Reed** (level 42, Mistmere): weak alone, it takes its strength from the bait. Lucky bait brings heavy fish, quick bait Lure, calm bait Control and Calm.
- **Snooze** (level 80, the Caldera): once in a fight a hammer comes down. The second key pressed as it strikes puts the fish to sleep for 2.5 seconds.

**Turnturtle (proposed, built).** A hill with grass on it west of Lanternquay, which Blythe Shush has kept asleep for forty years. It is a rowing boat, bottom up, and the root holds her by the bow. Whoever has all five pieces sets them in, and may then turn her over once in each of the game's days (24 minutes), from any of eight oars. Everybody may pull along: 24 seconds alone, 12 for two. She creaks for 4 seconds, goes over in 3 with everybody on her, and is up for ten minutes for the whole sea; nobody falls or is shut in, and who stood where the well is stands beside it. Up, she has a well full of fish, her name to be read the right way round, and the eighth bench, under which whoever has set her right finds the coat Homeward and a lamp for the stern of their own boats. She says so 20 seconds before she goes back, and a line in the well comes in with its bait. The page shows how long she is still up. All six ends of the root give the title Root and All.

### The open sea

**Decided (2026-12-22, task 2.9),** after a look at how Fisch fills its sea (`docs/research/fisch-sea.md`). It is delivered in two parts: first the sea itself, its islets and finding the way; then the fish, shoals and things afloat.

- **Distance:** about 400 m from one big island to the next. A Rowboat takes about a minute and forty seconds, a Racing Cutter thirty-five seconds.
- **Coral Steps** stands about 400 m from Lanternquay, in the place the sea kept clear for it: see below.
- **Four islets**, each with one clear reason to stop. The owner chose what they are; their names and places are proposals, in `packages/content/src/sea.ts`.

| Islet           | What it is                                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------- |
| Pedlar's Stack  | The trader's rock: Tamsin Rook buys fish and sells bait                                                             |
| Brokenback Reef | A wreck on a reef, to climb about on. Its rocky water is good for particular fish                                   |
| Tidelight Knoll | A shrine on a green knoll whose flame never goes out. Since task 5.133 a district of Simmerdown                     |
| Gullwing Bar    | A long bare sandbar, far out at the edge of the deep, with driftwood and shells. The last landing before deep water |

- **Finding the way (decided):** aboard a boat, arrows at the edge of the screen name the places near and say how far they are. The way home is always among them. A computer shows four and a phone two, and they are put away alongside a place. The **sea chart** (`M`, or its button) is only the map, by the owner's choice (2026-12-23, task 5.87): the sea in its depths, each place landed on as it is, and one not landed on yet as a dark shape. Small places are drawn larger than they are, so that each keeps an outline of its own. Signs stand for the player, their boat, home, their traps, and where the followed quest and a map lead. It is dragged about and has three steps of nearness, and a press says the name of what is there and how far it is, at the place itself. The room keeps which places have been landed on.
- **Landings (proposed):** a boat can be called at every islet's landing. A player who came aboard someone else's boat and owns none is offered a ride home there, so nobody is stranded.
- **The minimap (decided by the owner, 2026-12-28):** always on the screen, ashore and at sea: a square under the buttons at the top right, small on a phone, where a press opens the large map. It turns with the camera, and a setting keeps north at the top instead; another puts it away. Aboard it shows more than twice as far. It is away in a fight, behind a window and in a room. It shows the player, their boat, the followed quest, shops and services, friends and crew, people with a new quest, and those shoals, hunts and events that everybody is shown already. Strangers are not on it.
- **The large map on `M` (decided by the owner, 2026-12-28, from drawings; the signs of shops and services smaller than drawn there):** it opens on the island the player is on, with its paths, houses and woods, and goes out from there into the sea chart. Kinds of marks can be switched on and off, for both maps. Its buttons are icons on the map itself, with no row of them under it. Every island is drawn from its own data, so a new one needs no map made by hand. An island not landed on is its dark outline from near by too, with no shop or person on it, and one not heard of is mist. A press on a mark says its name and how far it is, and a second press follows it: the goal line names it and the arrow leads there until the player arrives or presses it again. At sea the map opens on the sea.
- **Windows shut by an X at the top right (decided by the owner, 2026-12-28),** in place of a Close button at their foot. Escape shuts them as before.
- **Fish of the open sea (decided):** 12, on an Open Sea page of their own in the book, beside the eight areas' pages. Within 115 m of the middle the water is Lanternquay's own. Beyond it are the **channels**; the **reef** round Brokenback Reef; and the **deep**, 380 m or more from the middle and clear of every islet, darker on the chart, with the biggest and rarest. A boat's player is told when they come over the deep. Lanternquay's page does not open again.
- **Shoals (decided):** circling gulls and splashes mark a shoal that drifts, seen by everyone in the room. A bite takes 40% less time there. Proposed numbers: three at once, one always over the deep; each 13 m from middle to edge, lasting 6 to 10 minutes, with another soon after somewhere else. Aboard, "Gulls" joins the arrows within 180 m of one.
- **Things afloat (decided):** each player sees and takes their own, by sailing up to it. Finds come only while the boat is under way, and at most 12 an hour. A **crate** holds 6 to 24 coins and a little bait. About one find in seven is a **bottle** with a map: a red cross on the sea chart and on the ground of one islet. Digging there brings up a **chest** with 120 to 320 coins and good bait, and the Bottled Ship bobber: 4% in each chest, certain by the 25th, with the count shown in the bag. One map at a time, kept until it is dug. An hour of finds is worth about a quarter of an hour's fishing.

**The pond at home (built, task 5.100; proposed).** The pond in the middle of the island is a water of its own, under the one red tree of the island. Four fish live only there: Samaret (Common), Puddle Tench by day and Serenade Goby by night (Uncommon), and Second Moon on clear nights (Rare). With the Lamplighter Rod an hour there brings 2,920 coins and 4,850 XP, beside 2,970 and 4,850 in the shallows (`pnpm places waters`). The stream is still only looked at.

**Fish that come later (proposed).** A fish that is added to an old page is marked so: the book shows it under the page, and it does not count towards finishing it. Otherwise a new fish would take back a title, a charm or a bobber that somebody had earned.

### Coral Steps

**Decided (2026-12-22, task 2.10),** after research into real terraces and reefs, level art and Fisch's places (`docs/research/coral-steps.md`). The owner asked for a place that looks beautiful, with a lot of detail.

- **What it is:** a stair made for a sleeping god, fallen against the sea. Colossal steps of pale stone climb from a coral lagoon to a top terrace, about 100 m across in all. Pools lie on the steps and spill from one to the next; coral and flowers have grown over the stone.
- **Its people:** a small village in the stair, homes with doors and lit windows cut into the giant risers, a landing with stalls, and about six people with things to say.
- **Three waters:** the **pools** up on the terraces, the **lagoon** at the foot, and the **drop-off** where the lowest step falls away. Pools are fished like any other water.
- **17 fish that live nowhere else,** each with an outline of its own. The fish drawing learns spines, horns, streamers, curved bodies, a ray's wings and an octopus's arms for them. Here the touch of the god is cut stone and stored sunlight: from Rare up, a fish shows stepped edges, marble and gold.
- **Five rods,** after the way Fisch's ladder widens on its second island: see Rods in section 7.
- **Gate:** a boat to get there, from level 5. Nothing else stops a player.
- **Made in three parts:** the island and its people; the fish and their waters; the rods, the shop and what its page earns.
- **As built in part one (proposed):**
  - The beach has the dock, the god's bronze buckle to walk through, a lost marble, coral nurseries and the lagoon. A narrow wading ledge under the lowest falls leads to a small cove.
  - The first step, 2.2 m up, is the village, with a footprint full of rain and, to the far side, the broken edge over the drop-off. The second and third, 4.8 and 7.4 m up, are homes, gardens, a painter and a warm orange pool.
  - The top, at 10 m, has the jug the stream runs from, the keeper's shrine and a stone pillow.
  - One stream runs down the middle. Each step is crossed by a little bridge, and the stairs lie to either side, so the way up winds back and forth past everything.
  - The six people are Marisol Quill, who buys fish; Corin Vask, who makes and sells rods; Odalys Fenn, who grows coral; Keeper Ilo at the shrine; Tobias Wren, a painter; and Fig, a child who knows about puddles. Names are placeholders.
- **As built in part two (proposed):**
  - A pool is fished from its own step or a higher one. A line can be let down to a lower pool, the lagoon or the sea, but never thrown up to a higher step.
  - The bobber floats, splashes and rings at the pool's own height. In a small pool a hooked fish pulls it less far to each side, so that it stays in the water.
  - All eight pools have the same five fish.
- **As built in part three.** The owner decided the shop's wares, the charm and the bobber; the numbers are proposed.
  - Corin's stall sells the five rods, the usual bait and two bobbers found nowhere else. It sells no bags. Each tackle shop sells only the rods and bobbers of its own place, and the one at home says that Corin makes others.
  - Finishing the page earns the Keeper's Pebble, a charm of +20 Luck that works only here, and the Dreaming God, a bobber that opens its eyes at a bite.
  - The island's own coat is Reefgrown: see Variants in section 6.
- **Proposed look:** warm ivory stone with lilac shade, turquoise water that darkens in clear bands, and an accent of its own for each height: pink coral at the lagoon, orange and yellow on the middle steps, green and blossom at the top. One main sight to a terrace, then plain stone to rest the eye. The size of the stair is shown by small things against it: stairs for people cut into the giant ones, ladders, washing lines, little doors.

### Inside Coral Steps

**Proposed (task 5.7), and built as a first version.** The owner decided that every old island gets insides, secrets, something to do there again and again and things that stay changed (milestone 5). Coral Steps came first, for it had none of them.

- **Cups on the stream: what one does there again and again.** The village floats cups. Take one from the rack at the top spring, set it on the water and run: it drifts down through five waters in about three minutes, over every fall, and whoever casts beside it fishes in its wake, which has fish of its own that are quick to bite. The goal line counts the seconds until it goes over the next edge. A line can be let down to it from the step above. Everybody sees everybody's cup and may fish beside it. A fish on all five waters of one cup earns the title Cupbearer. Nobody pays for a cup, nobody waits for one, and nothing is lost if it gets away.
- **The cup maker's house,** on the first step, with a cup for a sign: a brown room with a kiln alight in it and a wall of blue cups. Clemency Glazebrook makes them. Behind torn paper is a door that her grandmother papered over.
- **The papered stair,** plain on purpose: a brown passage of nine steps with cold bright water-light at its foot.
- **The Scullery.** What the great stair stands on is the scullery of whoever slept on it. A sink as wide as a pond, and the brightest thing in a dark blue room; a tap as tall as a house, running; plates stood up to dry; a spoon for a bridge; a bar of soap that looks like a stone. Only the people are a person's size.
- **The high shelf** over it, ridden up to in a cup on a chain. Nearly bare: one long pale board, one lamp that somebody has kept lit, and the rings of eight cups. Seven are thick with dust. The eighth has been wiped. This is all that the quiet story of the giants shows here.
- **The painter's room** on the second step, white with one red chair, and what he keeps behind a picture that hangs crooked: a small island he has painted nine times, never in the same place. It is on no chart yet.
- **The Cups That Went Under,** a chain of five steps. Septimus Rill sits by a crack in the second step and listens: forty cups have gone in and none has broken. It leads through all of this, and what it leaves stays so for that player: the back door open, three lamps lit and the Scullery lighter for it, the strainer lifted, the cups stood up to dry and some of them home again. From then on a cup may be sent under the stair as well, and comes out of the great tap.
- **Six hidden places:** the quiet fall in the cove, which is a second way in for whoever has not taken the quest; the pale stone; the eight rings; behind the picture; nobody at home; and the lost marble. Three are jokes, and two give a title.

**A fish for each step (built, task 5.100; proposed).** Bootscrape Sole on the first step, Handrail Pipefish on the second, Landing Grouper on the third and Topstair Lanternfish on the last live in the pools of their own step alone; the older pool fish live in all. With the Stairwright Rod an hour brings 3,000, 3,030, 3,260 and 3,280 coins from the first step to the last, less than the lagoon's 4,410. After dark the pools shine, green at the shore, then blue, violet and gold.

### Mistmere Fen

**Decided (2026-12-22):**

- **A drowned village in a spirit marsh,** eerie and beautiful: teal water, violet mist at dusk, warm paper lamps, leaning shrines, half-sunk roofs, giant roots and glowing reeds. Haunting, never gory. Every model is built through the Blender MCP server, as many as it needs.
- **The spirit bell** is what the place is remembered by. Ringing the old bell shows the village as it was for a minute or two: ghostly houses and townsfolk, bridges that can be walked on, and fish that bite only then. Its puzzles and quests are built round it.
- **Decided (2026-12-22), after seeing the first pictures:** the look, which the rest is built in: dark teal water, violet mist lying on it at dusk, warm paper lamps, and pale blue for whatever is of the past.
  - **The water always shows the old houses,** whole and lit, under what is left of their roofs. Ringing the bell makes them stand up.
  - **The past lasts two minutes and rests two minutes.** It stands for everybody in the room at once.
  - **One lantern aboard lets the whole boat in.** A guest is told where to earn one of their own.
  - **The three fish that bite only while the bell rings count for the page.**
  - **A fight with the great boss lasts 5 to 8 minutes.**
  - **Dusk holds from 17:30 to about 21:00 in the Fen, in its light only.** The clock, and what bites when, are the same as everywhere.
- **The way in is a quest.** A short tale gives a spirit lantern that leads a boat through the mist. Without it the mist gently turns the boat round. No level or book page is asked for; the tale says plainly which levels the place is made for (35 to 60).
- **Built (2026-12-22):** the place, the bell and the shrine. An empty boat is put away after two minutes at its dock. At the shrine a weather, dawn or dusk costs 5,000 coins and a rare weather, which the player chooses, 40,000; a fish in the bowl counts twice what a stall pays. Each wish rests 24 minutes for the whole server, and nobody can cut short a sky that somebody else has paid for. The first hazard is a blue light that leads whoever follows it to the shrine, and costs nothing.
- **Built (2026-12-22, task 3.3): the fishing,** in section 6 and section 7: 17 fish, a coat, five rods, five bobbers, a charm, an ornament and a habitat for the aquarium, and the drifting light. **The tale, A Light That Answers,** is Morwen Hale's, for whoever has set foot on Coral Steps. Keeper Ilo gives a paper lantern, the lamp on Tidelight Knoll lights it, and from that moment the mist lets the player by, for the tale ends inside it, beside Wick. It pays 2,500 coins and 1,800 XP.
- **Built (2026-12-22, task 3.8, first part): the quests of the Fen.** _The Second Bell_, the main quest from Emlyn Toll, goes by way of a bow at the gate, a card at a supper long over, a fish with a white face, five sunk lamps and a bell's tongue. It pays 9,000 coins and 6,000 XP, and the gate of the lair stays open for whoever finishes it. _Good Night, Mistmere_ gives three more bell ropes and Wick's hat with a light in it. _One Fish Short_ gives a chair at supper, _What Grandmother Hid_ a bobber, and _A New Doormat_ leaves a fish at Dorrit's stall. Aunt Posset asks for one fish after another. All need the lantern tale and no level. A step may count only while the bell rings, and the goal's marker then leads to the bell first.
- **Two puzzles.** The five sunk lamps throw stripes of light the way they once faced while the bell rings, each at the next, and none shows that it is right before all five are, so that looking beats trying. The old street and Shrine Way then stay for that player. The five door-bells are pulled in the order in which the old houses put out their windows.
- **The long riddle, A Step Down.** One light has left the others at the pond on Lanternquay and waits by the footbridge after dark, for whoever has the lantern of the Fen and has played the song of Coral Steps. Ten lamps went out, and its nine steps look for them: the lighthouse in fog, the far bar at dawn, half a name on the wreck, a coin on Pedlar's Stack, the Knoll in a storm, the bowls played from end to start, the highest pool under falling stars or northern lights, a house that is there only while the bell rings, and the pond again. Nothing marks the places, but Morwen has a word on each. Every sky it waits for can be had at the Fen's shrine. It ends in **the Room Below**, a round pool under the pond, with four fish of its own: Wick Minnow, Stair Loach, Roofslater and Longvigil. It pays 25,000 coins, 12,000 XP and The Tenth Lamp, the quickest strong rod there is.
- **Seven hidden places,** which nothing on the chart or the goal line leads to. The quest book has a page that lists them by their hints until they are found. They give a mask to wear, an ornament, 3,000 coins and bait, a short way by a chimney, and two titles: Sooty, and for all seven Knows the Way.
- **Its boss** is Ithmere, below.

### The Near Isles

**Proposed (task 4.2), and built as a first version.** Four small places in reach of a Rowboat, for levels 1 to 25, none of them locked. They share a page of the book, and each is one idea that can be said in a sentence. All four were left lying about by something very large: a hand, a kettle, a candle, and a cloud that was forgotten.

- **The Open Palm,** nearest to home, to the east. A giant's stone hand lies open on the sea with clear water in its hollow. Its fingers close from 18:00 to 19:00 and open from 5:00 to 6:00, for everybody alike, and other fish rise in the closed hand. The fingers pass over people's heads and never touch the ground, so nothing of where one may walk changes with them: nobody is shut in, moved or loses a line. The side of the wrist is always open. The lines of the palm glow after dark, and whoever reads the life line to its end finds something.
- **Drizzle End,** to the west, a soggy islet under one small grey cloud. It rains there whatever the sky does elsewhere, from 14 m off its shore. Its fish wish for rain and have it lent (0.7 of their chance under real rain, and no coat of the rain). Win Puddock is sure that it is about to stop. Alder Gamp chalks up the days. One can fish in the puddle.
- **Kettle Rock,** to the north (since task 5.133 the summit of Simmerdown), a black stone kettle as wide as a house. At every third hour it whistles for 12 seconds and then boils for 40, and only other fish bite in the boil, in half the usual time. **Decided: its retired smith, Berrin Hobday, gives the first heat-proof rod,** free, at level 20, for one fish out of the boil. That fish is 96 in 100 of what bites there.
- **The Snuffed Light,** to the south, a lighthouse burnt down like a candle, with the snuffer that put it out beside it, in a ring of rocks one wades between. Morwen Hale has a can of oil for its lamp. Whoever has poured it can light the lamp on any evening, for everybody in the room, and it burns until dawn. The beam goes round once in four minutes and lies half a minute over a spot, and fish in it bite after 0.6 of the wait. It never adds up with a shoal or another light.

A player without a boat cannot sail there alone, as the sea is crossed by sailing only (decided). Two lines on the notice board name the four and say to hop aboard with somebody; the landing bell of each takes a player without a boat home for nothing.

### The Midway Isles

**Decided (2026-12-23):** three places for levels 10 to 38, beside the Dawdler and the Arches. **Built (task 4.3), names, people and numbers proposed.** Each has one thing that can be done nowhere else, and the room decides it.

- **Windfall Orchard.** Crooked trees over a slow stream that falls into the sea beside the dock. Shake one of eight trees and its fruit drops in the water, for everybody: for a minute the fish that come up for that fruit bite within 2.4 m of it, a quarter sooner than elsewhere, and the tree bears again after two and a half minutes. Without fruit only two small fish are about. The oldest tree bears a bit of everything, and by the seventh shake at the latest it drops gold, which brings them all with twice the luck. The fruit in the water is eaten one by one, which shows how much of the minute is left. Damaris Pomeroy keeps the place and Tib finds windfalls. _What Fell Today_ asks for one fish of each fruit and gives a bobber, the Bitten Apple. A cup at the spring is hidden.
- **Long Legs.** A village on crossed stilts with no ground under it: a floor, a yard and homes 3.4 m up, a top deck and a lookout at 5.8 m, two flights and three bridges, so that one can walk a round. One can fish through the hole in its floor. **Traps are hauled by winch:** each of four winches has a rope with three hooks. The first hangs in the water a line reaches; the half rope and the long rope hang deeper, among creatures of their own. A trap on a hook is one of the player's own four and fills by the clock as any other. Abel Creel gives a first Wicker Pot to whoever has none (_Something to Put in It_, level 10), Ottoline Strake wants to show off what lives down there (_The Long Rope_), Una Halyard buys fish and sells bait and a rod, and Midge looks after the hole.
- **Mothwick Wood.** Birches with paper lamps, two dark pools and a house that is a lamp itself. **Bait is caught here and not bought:** Eudora Wane lends a hand net, for good, to whoever takes _A Borrowed Net_. Moths of five colours go round the lamps, ten at night and three by day, when only the two palest are up; the rarer ones come after dark. A ring shows which one the net would go for and grows when it would reach it. The body turns to the moth by itself, so that one thumb is enough. A miss sends those nearby to another lamp. Each caught is one piece of a bait that no shop sells, and each colour is the favourite of one fish. They bring no coins, and a trade counts one at 3 to 9. _Five Colours_ gives the Mothwing Rod, and one lamp is left dark for somebody to find.

What an hour brings at each is in section 7. A moth on the hook adds nothing to that once it is counted at its worth in a trade; it chooses the fish.

### Hollowkeel, the shipwreck coast

**Decided (2026-12-29):** a haunted pirate cove, with a galleon as large as a hill broken in two as its landmark, out of Brokenback Reef, the Snuffed Light, Drizzle End and Gullwing Bar. **Proposed, and built as a first version (task 5.133):** all the rest here, its name too.

**The idea.** Ninety years ago the captain of the galleon Compromise said port and her mate said starboard. The helmsman was a peaceable man and steered between them, onto the reef. Both have held one half of the ship ever since and have not spoken. Lashings is a town of living pirates who will not pay; this is an island of drowned ones who will not say sorry. It is spooky and kind: nobody chases anybody, and the dead are mostly lonely.

North is up. About 200 m across, for levels 5 to 28, close to home in the south-west.

```text
                          ..........
                   ........,,,,,,,,......          D
               .....,,,,,,,,,,,,,,,,,,,,...
             ....,,,,,,,,,,,,,,,,,,,,,,,,..      oooooo
           ...,,^^^^^^^^,,,,,,,,,,,,,,,,,...    ooo3oooo
         ....,^^^^^^^^^^^^,,,,,,,,,,,,,,,,..    oooooooo
        ...,,,^^^^2^^^^^^^,,,,,,,,,,,,,,,,...    ooooo
       ...,,,,^^^^^^^^^^^^,,,,,,,,,,,,,,,,,....    ..
      ...,,,,,,^^^^^^^^^^,,,,,,,,,,,,,,,,,,,,,...............
      ..,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,...
     ...,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,...
     ...,,,,,,,,,,,############....############...,,,,,,,,,......
     ..,,,,,,,,,,,,######1#####.  .######1#####..................
    ...,,,,,,,,,,,..............   ..............................
    ...,,,,,,,,,,,.............    ..............................
    ..,,,,4,,,,,,,............b    ..............................
    ...,,,,,,,,,,,............      ......................6......
  D ...,,,,,,,,,,....                          .................
    ...,,,,,,,,,...                              ..............
    ...,,,,,,,,,...                               .............
    ...,,,,,,,,,...                                 ..........
     ..,,,,,,,,,,...                                 ........
     ...,,,5,,,,,,...                                ........
      ...,,,,,,,,,....                                .....
       ...,,,,,,,,.... D                             .....
         ...,,,,,,....                            ........
           ...........                 .......7..........
             .......                    .      .......
                                                D

1 Brokenback Reef and the Compromise   2 Sexton's Hill   3 The Snuffed Light   4 Drizzle End
5 Flotsam Row   6 The Diggings   7 Gullwing Bar   b the ship's bell   D a landing
# the ship   ^ the hill   , turf   . sand   o the ring of rocks round the light
```

- **The Compromise.** One walks into either half between her ribs, and over her fallen mainmast from one to the other. In the stern is a tavern, **the Last Orders,** with a bar in two colours and a table laid for two. Up the foremast is the **crow's nest,** from which the whole island lies below, small.
- **The old places are whole.** The reef keeps its hatch and its Low Hold, the light its lamp and its beam, Drizzle End its cloud, the bar its door without a house. Each keeps its landing.
- **New places.** Flotsam Row, houses that were boats, for the few who are alive. Sexton's Hill, with thirteen graves and nobody in them. The Diggings, where eleven people dig with the same map.
- **Between them, small scenes** (proposed, 2026-12-29): on the hill, older graves in rows, from before Moll Harrow's time, a ruined gate and a church that fell down, and a table for tea beside the open grave; under it dead trees in stands, and stumps of masts that somebody planted like an orchard. The figureheads of seven ships stand in a ring under a lantern, holding the inquiry into the wreck. On the sands, holes that found nothing, each fenced off, half-sunk hulls to walk between, and a battery of guns by the way to the lighthouse. Along the shore lie tide pools, bones and anchors.
- **The light** is grey-green by day with mist on the ground, and by night her lanterns throw green light. They are green by day too.
- **People:** Captain Marguerite Stroud and mate Ignatius Crake; Nessa Grout, landlady; Wilmot Peek, lookout, who has been fifteen for ninety years; Moll Harrow, sexton; Dabney Wrackley, outfitter; Jonty Spile, who has a map. Win Puddock, Alder Gamp, Mr Stickley and Nan Loomey came along with their places.
- **The tale, _Port or Starboard_** (level 14, eight steps): a page of a log on Gullwing Bar says that there was no light on the rock. The boy up the mast saw it go out, and shouted, and nobody looked up. So neither way was right. It ends with three fish out of the rain for a supper, and the ship's bell rung for "after you".
- **Three errands:** _Nobody's In_ (8), _Eleven Maps_ (10), _Navigation by Fish_ (12). **A secret,** _The Thirteenth Grave,_ begins by itself at night on the hill, once Moll Harrow's errand is done, and gives a hat, Gravelight.
- **Four hidden things:** two logs that disagree, a slate and a spyglass.
- **Five fish** in the cove: Bilgewink, Dead Reckoner, Boarding Pike, Grogbelly and, very rare, Skelecanth. At level 10 an hour in the cove brings 4,210 coins and 5,010 XP with the Lamplighter Rod, 3% over the middle place and 7% under it; at level 20 with the Stairwright Rod 4,910 and 5,710, as much as the middle place and 12% under it.
- **The Compromise Rod** (level 14, from the tale): lure 18, luck 24, control 12, calm 12, strength 700. Less luck and lure than the Mothwing Rod of level 15, the same control and strength, and a little more calm.
- **Dabney's shop** buys fish and sells looks that no other wardrobe has: a drowned tricorn (4,000), Old Bones, a whole skull (14,000), and a sunk lantern (6,500). They give no power. A coffin settee (6,000) is with the other furniture.

**Open for the owner:** the name; whether two skeletons and two ghosts are the right measure of spooky for 13; whether Dabney's wares should stay his alone.

### The Whistling Arches

**Proposed values (task 4.4),** for levels 15 to 45, 340 m out to the east. The rule and the course are in `packages/content/src/arches.ts`, the place in `places/whistlingArches.ts`.

- **What it is:** three arches of banded stone in a row, tall enough for the Old Galleon's masts, each with a line of holes through its top like a flute, and a spit of the same stone where people land.
- **The one that hums.** The wind of the day plays one arch: still weather and clear nights the small one, a breeze the middle one, wind and storm the great one. Under it fish bite 20% sooner, and two of the four fish live only there. A brass fish on the weather vane swims towards it, and air and rings on the water show it. It hums in gusts, never as a drone.
- **The course.** North under the small arch, south under the middle, north under the great one, and back the same way. It begins whenever a boat goes in by the small arch: a line at the top gives the seconds and the next arch, and the marker stands in it. The room times it. The player's last run goes with them as a pale boat that only they see, kept in the browser.
- **Each boat has its own times,** a fair and a swift one, set from a stand-in who steers well (`pnpm arches`), so no boat is better placed than another. The slate shows them with the player's best.
- **Bryony Fetch,** the timekeeper, gives two errands: a fair time brings the Weathercock bobber, and a swift one the **Windpipe Rod**, plain on a still day and the best of its worth in wind and storm. Any boat will do for both.

- **Races side by side (task 5.50, built, proposed).** At the helm by the arches a button says "Race somebody". Once two boats are ready there is a call twelve seconds later; up to six may race. **The slower boat starts sooner,** by the difference of their swift times, so a bathtub may beat a cutter; whoever goes under the first arch too soon goes round again. Each has one gust, 1.6 m/s more for 3 seconds. A race costs nothing and pays nothing, neither coins nor XP: the first home is named, and one's races sailed and won are counted. The best times of the course are not touched. `RACES` in `packages/content/src/boatActs.ts`, `packages/shared/src/boatPlay.ts`.

### The Dawdler

**Proposed values (task 4.4),** for levels 12 to 40. The place that walks: `packages/content/src/dawdler.ts`, the rule in `packages/shared/src/dawdler.ts`.

- **What it is:** a hermit crab as big as a house, with a garden, a bench and a pond on its shell, that wades once round the whole sea in 48 minutes, which is two days of the game. Where it is follows from the time alone, so it is in the same spot on every server. It keeps 34 m or more clear of every place, those planned included, of the mist and of the edge.
- **Finding it.** Until a player has been on it the chart says nothing of it, and from a boat within 170 m the arrows say "Gulls": five of them go about with it. A tip on the notice board, a line of Tamsin Rook's and its tracks across Gullwing Bar speak of it too. After that the chart shows where it is, and an arrow names it within 320 m.
- **Climbing on.** Sail within 3 m of its side, under way or not, and climb. The boat is tied up beside it and comes along, with whoever is still aboard. From either ledge a player steps down into their boat, and it casts off as they steer.
- **Nobody is ever stranded.** The bell in the garden calls a player's boat to it wherever it is, and takes home a player who owns none. If a boat goes with its owner, its guests are put on the shell.
- **A boat in its way** is moved along its side, slowly, and lines stay out.
- **Two waters go where it goes:** the pond on its shell, which only those on it can reach, and the sea its feet stir up, 19 m from its middle, for boats alongside as well, where fish bite a quarter sooner. A line that is out goes along with it.
- **Perpetua Loam,** who lives on it, asks to have her Crumbchasers looked at (the Little Dawdler bobber), then sends a letter to Bryony Fetch, and by the time the answer is back the Dawdler has gone on. For that the **Slowcoach Rod**: slow to a bite, and the fish are slow too. She also asks for one fish after another from the Midway Isles' page.
- **It is alive:** eyes that turn to whoever is near, blink, and droop at night; a claw that snaps; a groan every half minute or so; feet that come down in a few poses, the shell heaving by whole pixels.

### The fish of the Midway Isles

One page for the middle places. Task 4.4 writes nine of them (proposed): at the arches the Fippleback, Lintel Bream, Tuning Gar and Diapason; with the Dawdler the Crumbchaser, Saucer Loach, Barnacle Porter, Potted Newt and Upstairs Lodger. Prices follow rarity as everywhere.

### Landings

**Proposed (task 5.10).** What one steps out onto belongs to the place: cut stone, basalt, tiles, logs, bleached boards, iron plates, boards with lamps, a striped bathing jetty, wet boards, turf or snow, and five bells. All are as wide, as long and as high as the plain pier. Lanternquay, and what its carpenters built, keep the plain one.

### Quarterholm

**Proposed values (task 4.7),** for levels 30 to 60, far out to the north-west. The rule is in `packages/content/src/quarterholm.ts`, the place in `places/quarterholm.ts`.

- **What it is:** a round island cut like a cake. Two lines of worn kerb stones cross in its middle, and each quarter keeps one season for ever: summer to the right of the pier with wheat, hives and a hay-cock, autumn to its left, winter beyond with an ice shelf and floes, and spring with cherry trees. **Here the ground itself differs,** besides the light, the grass, the shore and what drifts in the air; everywhere else a season stays a tint and things in the air, as decided.
- **Stepping over a line.** The light and the snow belong to their quarter and end at the stones, so both sides are in the picture at once and nothing jumps; only the wash of the whole picture turns over a few steps. Each season gives a note of its own as a line is crossed, and the icon beside the time shows the season one stands in.
- **The season on demand is a lent sky.** Fish that wish for a season have 0.7 of their chance in its quarter, and all of it only while that season is really on. So one quarter is always the strong one: a brass hare on a vane in the middle runs towards it. Coats of a season come only from the real one.
- **The odd day.** Four quarters of ninety-one days leave one day over, and it is kept in a basin where the lines cross, under a lid of four stones. **Land a fish in each season, in the order of the year, standing in that season,** beginning with any of them. Each stone lights, and after the fourth the lid goes down for three minutes. Three fish live only there, among them the Yearwheel, and they bite after 0.85 of the wait. A fish out of turn costs nothing. The lid is each player's own, lasts as long as they stay in the game, and no new round begins while it is open.
- **Hills (task 5.10, proposed).** Winter, spring and autumn each have a hill at their far edge, 1.75, 1.05 and 0.7 m high, with a stair and a lamp in the colour of the season. Summer stays flat, since it lies nearest to the camera.
- **Who is there:** Hesper Lammas, who rakes the leaves back over the line (_Once Round_, which teaches the round, for the Shaken Globe bobber), Tobit Candlemas on the ice, who buys fish, and **the Odd Gate,** a gate with no wall on either side, which asks four riddles, one to a season, and then a fifth (_Five Good Questions_). For those it gives the **Contrary Rod** (Lure 34, Luck 48, Control 15, Calm 16, 2,400 kg): behind what coins buy at its level, and fish out of their hour, weather or season bite half as often again on it. Between winter and spring lies the week of mud, which is a hidden place.

### The fish of the Far Isles

One page for the far places. Task 4.7 writes twelve of them (proposed), all on Quarterholm. Base XP is 28.

| Fish           | Tier      | Weight, kg  | Coins per kg | Water           | Prefers             | Fights as                  |
| -------------- | --------- | ----------- | ------------ | --------------- | ------------------- | -------------------------- |
| Workaday Roach | Common    | 0.08 to 0.6 | 28.5         | All four ponds  |                     | Drifter                    |
| Catkin Catfish | Uncommon  | 0.3 to 1.8  | 23           | Blossom Pond    | Spring              | Sulker, drifter            |
| Petalskirt     | Rare      | 0.3 to 1.9  | 77           | Blossom Pond    | Spring              | Circler, drifter           |
| Dogday Bream   | Uncommon  | 0.4 to 2.2  | 18           | Midsummer Pool  | Summer              | Sulker                     |
| Haymaker       | Epic      | 2 to 9      | 48           | Midsummer Pool  | Summer, dawn, day   | Thrasher, darter           |
| Conkerhead     | Uncommon  | 0.4 to 2.2  | 18           | Leaffall Tarn   | Autumn              | Diver, sulker              |
| Stagleaf       | Rare      | 1 to 5      | 29           | Leaffall Tarn   | Autumn              | Leaper, diver              |
| Bobble Cod     | Uncommon  | 0.3 to 1.6  | 26           | The Ice Hole    | Winter              | Drifter, diver             |
| Solstice Pike  | Epic      | 3 to 11     | 37           | The Ice Hole    | Winter, dusk, night | Feinter, darter, sulker    |
| Leapling       | Common    | 0.04 to 0.3 | 56           | **The Odd Day** |                     | Darter                     |
| Yesterfin      | Rare      | 0.5 to 3    | 49           | **The Odd Day** |                     | Feinter, circler           |
| Yearwheel      | Legendary | 12 to 48    | 31           | **The Odd Day** |                     | Circler, thrasher, drifter |

What an hour on the round brings is in section 7: about what the Fen does. The Odd Day pays three times what a pond does, and nobody earns more by standing still.

### The Near Isles

### Stopclock

**Proposed values (task 4.6),** for levels 40 to 75, 500 m out to the east. The rule is in `packages/content/src/stopclock.ts` and `packages/shared/src/stopclock.ts`, the place in `places/stopclock.ts`.

- **What it is:** a clock tower that lay down in the sea to look at the sky. Its face is a ring of white enamel to walk on, and the middle of it is still water with the wheels in it. It reads upright in the first picture.
- **Set the hands and it is that hour, there and for that player alone.** At the setting wheel the hands on the great face and the sky over the place turn as the player turns them, and stay as they are left, also after a break, until they are set again or let go with the sun. The hour is lent to the water in the face and to nothing else: a fish that wishes for it keeps 0.7 of its chance, as under any borrowed sky.
- **Three lost parts open it:** Ottilie Tarry, the clockminder, asks for the short hand from Gullwing Bar, the long one from Kettle Rock and the key from Tidelight Knoll (the Cuckoo bobber). Until then its water has the real hour, like any other.
- **Six fish:** the Tickfin and the Second Hand mind no hour; the Cockcrow wants dawn, the Gnomon Bream the day, the Dimmet Ray dusk and the Mainspring night.
- **The Pendulum Rod,** for three Cockcrows: twice as good as another rod at bringing up fish outside their hour, weather or season, and otherwise ordinary for its worth.

### The Weighhouse

**Proposed values (task 4.6),** for levels 40 and up, 530 m out to the west. The rule is in `packages/content/src/weighhouse.ts` and `packages/shared/src/scales.ts`.

- **What it is:** a stone figure on one knee, its eyes shut, holding a beam over its head with a bowl as wide as a boat at either end.
- **Balance the scales.** A player lays fish from their bag into the empty bowl until it weighs what the stone in the other does, to within 5 in 100. The beam outside leans as they choose. It asks first; then the fish are gone, the basin before the figure fills, and for ten minutes that player can fish it. Favourites and special fish cannot be laid in.
- **The stone is each player's own** and grows slowly with the heaviest fish they ever caught: 4 kg for a best of 1 kg, 22 kg for one of 100 kg. The heavy and cheap fish of any bag will do, which gives old fish a use at every level. The basin and its time are saved with the fish that paid for them, in one write.
- **The small scales** weigh any one fish for nothing: against its kind, the player's own best, and the first on that species' board. They read the boards of the book and nothing else, so names are hidden there as they are on the boards.
- **Four fish** live only in the basin: Makeweight, Pennyweight, Avoirdupois and Equipoise. Hester Scruple, the weighmaster, asks for two Makeweights (the Pocket Scales bobber).

### Raftmarket

**Proposed values (task 4.6),** for levels 25 to 90. `packages/content/src/raftmarket.ts` holds its berths, stalls and people, `packages/shared/src/raftmarket.ts` its rule.

- **What it is:** nine rafts lashed into one, with three striped stalls, strings of lanterns, a well in the middle, and a cat.
- **It lies somewhere else every day of the game.** Eleven berths, each off a place that is there already, one after another. Which one follows from the time alone, so it is the same on every server and needs no more than a number sent. The notice board on Lanternquay says where it is, for how long, and where it goes next; the chart shows it to everybody, and an arrow points to it from 260 m.
- **Whoever is on it goes along.** The rafts cast off, the screen is dark for a moment, and everybody on them stands where they stood, at the next berth. Boats tied up to them go too, with whoever is in them, and so does a line that is out. It is said 45 seconds before. A boat that only lies near stays where it is, and one that lies where the rafts tie up is moved aside. The bell calls a player's boat from any berth, and takes home a player who owns none. So nobody is ever stranded, and nobody loses anything.
- **No coins are taken, and none are given.** Each stall wants a certain fish for each thing, and another at every berth: Dilly Haggerty gives bait, Juno Truck bobbers no shop has, Osric Lash things for tanks. Bait costs fish worth about what the bait costs in coins (a test holds it between 0.95 and 1.35 times), so nothing is made by going round in circles. Favourites, special fish and fish that somebody else caught are never taken, and it asks first.
- **Four fish** live in its shade and go where it goes: Fenderfish, Awningfin, Haggler and Strungalong. Juno asks for four Fenderfish for Ballast, the cat (the Stowaway bobber).

It was planned for two evenings of each season. A berth for each day of the game was chosen instead: a season is nearly ten hours, and hardly anybody would ever have met it.

### The fish of the Far Isles

One page for the far places, with base XP 28. Task 4.6 writes fourteen of them, in three waters. Prices follow rarity as everywhere. **The Weighhouse's stone is a price anybody can pay (looked at in task 4.13):** a bag of thirty everyday fish hangs level nine times in ten, however heavy the player's best fish, with three or four fish worth 40 to 130 coins, for ten minutes in which the basin brings 1,200 to 2,800.

A player without a boat cannot sail there alone, as the sea is crossed by sailing only (decided). Two lines on the notice board name the four and say to hop aboard with somebody; the landing bell of each takes a player without a boat home for nothing.

**Proposed (task 5.9), and built as a first version: heights, insides and somebody to see home.**

- **The High Moss,** a raised bog north-west of the Elder's Foot: the one bit of Mistmere that never went under. Three broad steps of cut peat, 2.1, 4 and 5.9 m high, in red, orange and acid green moss, with a black pool at the top. Agnes Turbary cuts peat there. While the bell rings the village climbs it with its lamps.
- **Seeing somebody home: what one does there again and again.** While the bell rings somebody stands lost, at one of eight spots. Take their hand and they say what their house is like, never which it is: a net on the roof, a chimney that leaks. Lead them to a door and knock. A wrong door only makes them say something more. At the right one they go in, the window stays lit for nearly three minutes after the past has gone, and beside it four fish bite that bite nowhere else, after half the wait. Each player has a stray and a lit window of their own; others see only who walks beside them. For each of the eight houses a lamp on the High Moss burns from then on for that player; all eight give a title and a bobber. The answer is never sent to the page.
- **The house under the kettle.** Down the chimney that Aunt Posset's kettle stands on: a kitchen under water, lit by a fire that has kept burning under it. Pull the chain, and it is dry, warm and laid for supper, with stairs down to the floor and a front door that leads out onto the old street. When the bell stops, whoever is on the floor is put back on the landing.
- **The second bell,** upside down in a tower under the tower, to be entered by whoever has finished the main quest. **The cold larder** in the peat holds butter, boots and a wedding cake.
- **Three quests:** _Under the Kettle_, in which a toy boat is put on a shelf three hundred years ago and is there today; _See Them Home_; and _Put By_, a slice of cake for the guest who does not dance.
- **Four more hidden places,** apart from the seven, so that nobody loses Knows the Way. One is the only word on the quiet story here: a voice under the bell that counts to seven and waits, and SILERE over eight pegs.

### Emberjaw Caldera

**Decided (2026-12-23):** a forge town in a sleeping fire giant's open jaw. Anybody may land and see the town, and nothing of it waits for Mistmere Fen. Lava is fished as any water is, but only with a rod that was born heat-proof; the first is the free one of Kettle Rock.

**Proposed (tasks 4.8 and 4.9), and built as a first version.** It lies far out to the north-east. He sleeps on his back in the sea, and the first camera sees his face upright: chin, mouth, nose, two shut eyes, and hair of basalt. He has pulled the beach up to his chin like a blanket: whoever comes by boat sees his fingers over its hem first.

- **Four heights.** A shore of black sand under his chin, with the dock (0.5 m); the ring of his jaw, up the chin stair, with a way behind the teeth (2.2 m); his tongue, over a chain bridge from the gap of a missing tooth, which is the town's square (1.7 m); and his face, up the stairs by the corners of the mouth (4.8 m), with the ridge of the nose to walk up (8 m) and look down on the town from.
- **The town.** People live in his back teeth. On the tongue are the forge, which has no fire of its own but a door at the back, a fish buyer, four anvils, and Ysolt's stall, where her five rods hang. Two houses stand on the jaw and two on the cheeks.
- **Its people:** Tam Wicket on the dock, who has lost a rod and a tooth, and says what lava asks for; Maud Kippering, who smokes fish in his breath and buys them; Ysolt Hammerlow, the smith, whom Berrin Hobday taught; Barnaby Thrum, who keeps the lullaby; Posy Brushett, who brushes the teeth; and Keeper Amity at the shrine. Names were looked up; the lines are proposals.
- **The lullaby, which belongs to nowhere else.** At four, at noon and at eight he stirs for a minute: an eye opens, the ground shakes a little, the lava runs hot. The four anvils have to sing him down in eight strokes, always the same tune, and the next anvil glows. Whoever is there strikes it, one player alone or many together. Played to its end he sighs, and for three minutes fish bite after 0.65 of the wait in his lava and off his shore, for everybody; it never adds up with a shoal or a light. If nobody plays it, Barnaby hushes him, and nothing is lost. The room decides every stroke. The numbers are in `packages/content/src/caldera.ts`.
- **The shrine** lies between his brows, a pillow under a nightcap. It takes the same offerings as the Fen's, at the same prices and with the same rest: one list of wishes for the whole server.
- **Light and sound of its own:** clear and dusty by day, lit red from below after dark; embers, steam from his pores, smoke from his nostrils in time with the lava's glow. A breath is heard about twice a minute and a hammer now and then by day. Nothing sounds without a pause, by the owner's rule.

**What there is to do (task 4.10, proposed):**

- **Four errands.** _Under the Pillow_: Tam's tooth goes under the giant's pillow at night, and in the morning a coin as wide as a dinner plate lies there. _Something Loud_: a Kippertie, smoked, for Maud's brother Ambrose at Lanternquay, who has worn the same grey one for thirty years. _He Said Hm_: Ysolt's best hook goes to Berrin Hobday, who taught her. _Thirty Teeth_: the six that Posy never reaches. They pay 2,400 to 7,000 coins and two bobbers.
- **A tale, Something to Hold,** in which no two steps are done in the same way. The lullaby has a second half that nobody plays any more. The player sings him down with the anvils, listens at his ear from a boat at night (a visit that counts only aboard one), hums it to the stone hand of the Open Palm, and plays what it taps on five iron chimes on his cheek. The words end in a worn-away "here is your", for he has lost what he held. Nell Tidewell has the pattern for it. It ends with a knitted whale in his hand on the beach, which stays there for that player, and pays 18,000 coins, 14,000 XP and the Loose Thread. Nothing says outright who sang to him.
- **Four hidden places,** each with a small tell: a blue thread under one of his hands, a ladder to the nostril that is not corked, which sneezes one out onto the beach, a very small door behind the last tooth, and the corner of his eye. They give coins, bait and two titles, Bless You and Light Sleeper.
- **Maud asks for one fish after another,** and never for one out of lava from somebody whose rods would burn. The Tide Table has two jobs of the place, 30 fish out of lava and singing him to sleep, for whoever fishes there. Two of the guilds' bounty fish live off its shore, where any rod will do.
- **Hints elsewhere:** a tip on the notice board, a red light that breathes in Morwen's words, an island that snores in Tamsin's, and Berrin, whose pupil Ysolt is.

**Lava (task 4.9, proposed where not decided above):**

- **Two waters of it,** the Slowfire round the tongue and the Throat under the upper teeth, and the Warm Shore, which is sea and takes any rod.
- **The wrong rod costs nothing.** While the cast is charging, the mark over the lava is crossed out and a line says that this rod would burn; let go, and the rod is lowered. The room refuses such a cast by the same rule before anything is rolled. No bait, wait or run of clean catches is lost.
- **Gold in the slag.** One fish in five out of lava has gold stuck to it, 40 to 160 coins, about 20 coins a cast, paid at once (one in eight and 30 to 100 before task 4.13). No rod, bait or luck changes that. The room decides it, and it has a line of its own in the coin ledger.
- **Nobody is ever in it.** No player can stand in lava, whatever else the walk map says of the spot, and a trap let down there is refused.
- **To be seen by anybody:** a bobber lies in a dark patch with a pale rim that it has cooled, the mark of the bite stands on a dark plate, and the mark of a cast that cannot go there is crossed out, so that nothing hangs on telling orange from red.

**Proposed (task 5.9), and built as a first version: inside his head.**

- **Whispering him a dream: what one does there again and again.** A plank leads into his ear, a pink shell of a room with warm water in it, kept by Winifred Lobb. Whisper the sea, snow or supper into the horn, and his eyelid glows in that colour; for five minutes one can slip under it into the dream, with a pool and three fish of its own. He has the sea in wool, snow that is warm and falls upward because somebody told him badly, and soup with peas as tall as a player. In the last minute and a half fish bite after 0.55 of the wait. What one whispers only oneself sees. A dream that a fish was landed in hangs over his eye ever after, as a mobile; all four give a title and a bobber.
- **The smallest forge,** behind the eardrum: hammer, anvil and stirrup, in bone.
- **The Night Exchange,** behind the very small door, by night, for whoever has found the door: where teeth go. A wall of drawers, and one of them has the player's name on it.
- **Two quests:** _In One Ear_, three dreams, a knock on the drum and the last thing he heard, which is his name, Ardere, and a good night. From then on he can be told good night, which is the fourth dream: eight beds, seven of them slept in. That is all the quiet story shows here. _One Giant, Lower, Front_ is about where his front tooth went.
- **Three hidden places** and two titles. Shouting in his ear is a mistake that pays.

### Frostspire Reach

Proposed (task 5.19): the first of the four late areas, and the example for the other three. Every name is a placeholder.

**What it is.** A titan, Algere, who climbed out of the sea to hang a lantern in the sky, got cold, and thought that he would rest his arm. One climbs him from his boot to his hand. No one page tells this. It is in the label in his cuff, the watch that they are digging out, the bow of his boat in the ice, and what his people assume.

**Five parts,** 320 m by 200 m in all, each with its own light at every hour:

| Part          | Rules                | Breaks it             | What it is                                                                                                                                    |
| ------------- | -------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| The Boot      | snow and leather     | yellow lamps          | A town in and on his boot, with round doors in the eyelets, a dock, shops, a workbench, a shrine and a notice board. Nobody needs a coat here |
| The Shin Road | old bone             | green water far below | Two bones over a crevasse with a pillar half way, three climbers' huts, his oar, and the bow of his boat in the wall. Cold, grade 1           |
| The Ribs      | blue ice             | orange tents          | A frozen lake under a cage of ribs, and the Rib Hall behind the breastbone. Cold, grade 1                                                     |
| The Arm       | violet snow          | pale blue marrow      | Three shelves one climbs from side to side, his arm in three lengths, his sleeve, his watch and his scarf. Cold, grade 2                      |
| The Hand      | ice as dark as night | gold                  | Always an hour after sunset. A pool of melted sky under bent fingers, and the lantern. Cold, grade 2                                          |

**The deed that is only there: rub, look, saw, wait.** The lake is under snow. Whoever walks and rubs clears a window, which everybody sees, and which snows over after about three minutes. Under it swim outlines: slivers, broad ones, and now and then a pane that goes dark. One saws a hole near what one would like, in two seconds, and the light that falls through it draws what is nearest. A hole is good for six fish. Nobody can cast without one. No fish is rolled for an outline before the bite, so there is none to leak. In the middle of the lake lies something with antlers that never comes to a hole: Orrowen, the boss of the Reach (after Ithmere, under Bosses). While it is awake the middle of the lake is its own, and nobody fishes there as usual.

**What everybody does together.** Every fish landed anywhere on him is a drop of oil in the lantern, from 140 for one player alone to 700 for a full sea. When it is full anybody may climb up and light it. For five minutes there are lights over all of him, the snow on the lake lets everything through, fish bite in 72% of the time, and the pool in his hand holds other fish.

**What changes by the hour.** At five and eleven, morning and evening, the snow comes down the Arm in its own bed: it shifts a stone that nothing else can, and leaves something at its foot, once for each player. At two in the night and half past one by day there is a blizzard of two hours; then a hatch opens at a hut where nobody has seen anybody, and sells a glass ball.

**Inside him,** eight rooms: the cobbler's shop in the heel and a room behind its smallest door; the Rib Hall, a bare stair, and his heart, warm and full of oranges; and in his arm the market of the carvers, a bath and a black well, both fished in. A lift goes from the well to his hand, for whoever plays it its tune, which is another one for each player.

**Tales:** The Last Forty Steps (main), in which five climbers each wait for the next, and somebody is frozen in a block of ice who thaws while one keeps still beside him; and nine smaller ones. One teaches the cold, by a climber who knows it. What stays changed for a player: the lace of the Boot, three kettles, a brazier, the climber's rod gone from the ice, a lamp and a chair in the Hand, a stone, a chalk line, flowers, and ways by dog sledge, slide and lift. Seven hidden places.

**The second ways to the coats.** The Felted Coat is sewn from forty tufts of down, which come up with the fish that anybody can catch from the shelf. The Down Suit is a tale of three warm things from three other islands.

**Its rods** (section 7): the Sledge Runner keeps a hole open for good; the Shinbone is the steadiest, for the heaviest; the Clearpane minds the hour less; the **Slowfrost**, on the main path at 1,600,000 for half the page, lets frost creep over the fish's marker while the bar is on it and melt while it is off, and after seven seconds the Rimeclad coat, worth five times, is certain. It does so in the waters of the Reach alone, as gold is in lava alone: everywhere else it has to be worth its price without. The Fortieth Step is not sold. It lies in the ice of the lake by the doors, for everybody to walk over, until one is asked to saw it out.

### Seven Alone, Toadstools and the sea marks

Proposed (tasks 5.73.1, 5.73.2 and the marks of 5.73.7). Every name is a placeholder. Both places are near home and ask for no level, and their fish are on the page of the Midway Isles.

- **Seven Alone.** Seven rocks of sand in a ring, a palm and a castaway to each. Each is sure to be the only one, and too polite to say otherwise. A letter goes from rock to rock by rod: a cast that comes down in the net beside the next rock delivers it, and the player turns towards the net by themselves as they wind up. Whoever has had a letter lays a plank back, so the way round opens with the post. After the seventh there is a raft in the middle, a table and strings of lights, and all seven stand round it. Planks and supper are each player's own and stay for good. From the first letter on the quest cannot be given up, as one may be standing behind a plank. The secret is behind the captain's leaves: a sound boat with seven seats.
- **Toadstools.** A ring of eight caps over a bog that is lit from below, let by toads. Six of them go down by 10 cm every 4 seconds under whoever keeps still, 14 steps in all, and up again at 0.8 seconds a step while nobody does. One bog is three waters by how far down one is: the shade of the caps, the half-light from the fifth step, and down by the light from the twelfth, where bites come after 75% of the wait. The room keeps the caps, the same for everybody, and says only which has turned and when. The secret, a door, shows only from the lowest steps of one cap.
- **The sea marks.** A post, a doorframe, a stone nose, a chain that goes up, a chair on a rock, six steps down, a signpost and a tap that has been left running. Within 14 m of one its fish is 14 times likelier beside the others of its rarity, that rarity at most 1.4 times likelier and never past its ceiling, and bites come after 85% of the wait. What is said of a mark hints at its fish and never names it. They are on no chart. On nights of fog somebody sits on the chair with a light, and is gone once a boat is within 11 m.

### Upper Crust, the Lowering and the Rest of Winter

Proposed (tasks 5.73.3 to 5.73.5). Every name is a placeholder. Each has six fish, two people and one errand, and one idea found nowhere else.

- **Upper Crust** (levels 10 to 30, a way down from Windfall Orchard). Three warm rooms of crumb in a loaf as big as a hill, with windows of sugar and a pool of marmalade that is the light of all of it. Clementine Cobb bakes in it and will not have a certain word said; the errand is about that word. The secret is a soft spot in a wall. Its fish are on the page of the Midway Isles.
- **The Lowering** (30 to 70, an isle of its own at 72, -656). A square quarry, full to the brim at dawn. **Every fish that anybody lands there lowers the water by one finger, for everybody.** After 8, 15 and 23 fingers a ledge comes out, after 31 the floor, and there are 32. One patient player alone is at the floor well within a day, and several are sooner. Between four and five in the morning it fills again, and whoever stands where it rises is set down at the head of the next stair, so that nobody is trapped. It is three waters, by how far it has gone down. The errand goes down it ledge by ledge, to what the masons found at the bottom. On the third ledge is the Snap House, with a hole in its floor to fish through; whoever has been in it can go in by a hatch on the rim from then on.
- **The Rest of Winter** (92 to 115, behind Quarterholm's snowbank). A hollow where it has been the same evening since November: firs, a cabin, a frozen pool and lights over it. **The fire in the cabin thaws the pool, for everybody.** An armful of wood burns four minutes and the stove holds two and a half; three and a half minutes of fire take the pool from all ice to none, and eight without fire bring all of it back. Black water opens at about a third, and the water under the lights near the end. The secret is a small door with summer behind it.

The database keeps nothing of the water or the fire: both begin anew when a room does.

### Candlemouth, and the Comb

Proposed (tasks 5.13 and 5.73.8). Every name is a placeholder.

- **Candlemouth** (levels 35 to 60, at -598, -74). A cliff that the wax of ages of candles has run down, with a slit just wide enough for a boat. One sails indoors with one's own boat and fishes from the deck. Boats up to 11.5 metres long and 4 broad fit, 31 of the 40; the others are told so kindly 20 metres off, and at the landing beside the slit another can be called.
- **The lamp decides the fish.** On the bow hangs a lamp: Tallow, which every boat has, Brine, Moss or Madder, for 150 coins each, once, from the blue shelf in the first hall. Each has a mark as well as a colour: a ring, a drop, a leaf, a star. The same water has other fish under each, and nobody says which. Everybody aboard fishes by the owner's lamp; on a ledge it is always Tallow. An hour is worth about the same under any of them, from 7,500 to 9,700 coins by hall and lamp (`pnpm places waters`, Ferrypole Rod); the best are Brine in the Runs and Madder in the Long Burn.
- **Four halls in a ring, each with one thing to do.** In the Drip lamps are sold. In the Stubs six stubs are lit from the deck, by anybody: each burns 150 seconds, and once all six burn at the same time fish bite 25% sooner there for 5 minutes. In the Runs the wax rings, in an order that one listens for. In the Long Burn a great candle stands in the water, and sailors press their seal into the wall; the newest eight are seen.
- **The Comb.** Behind a wall of warm wax in the last hall, all gold and six-sided, still at work. The errand A Warm Wall opens it for good. Four fish live only there, under any lamp. Of its six cells another is warm every hour of the day, and by that one fish bite 30% sooner.
- **Ways in and out.** Without a boat one goes in by a small blue door and from ledge to ledge by crawls. Whoever leaves the game aboard in a hall comes back there at the helm; whoever stood on a ledge comes back before the door. A landing in the Drip calls a boat that fits.
- **The errand** pays 1,200 coins, 1,500 XP, 15 Glow Grubs and a bobber, the Warm Cell.

### Three places that carry one about

Proposed (task 5.17). Every name and number is a placeholder.

- **The Overlock** (levels 75 to 110, an isle of its own at 672, -120, on the page of the Far Isles). A green shelf in the sea with a lake on it. **A wooden tub on four ropes lifts a player's own boat to the lake, with whoever is aboard:** one puts the bow into it, and it takes 17 seconds up or down. It has one boat at a time and comes for whoever waits at the other end; nobody pays, and any of the boats fits. One fishes on the lake from the deck, and looks over the brink at the sea twelve metres below. While somebody aboard has a fish on, the tub waits. A stair inside the rock is for those without a boat. Whose boat goes away from under them up there stands on the ledge by the lake.
- **Its people** are Patience and Constance Sill, twins, one at each end of the ropes. Each says that it is the other who does the work. The errand Halfway takes one up, to the fish of the lake, and to the post on which both have marked where halfway is.
- **The Ninepenny Line** (40 to 75, a rock at 60, 584, on the page of the Midway Isles). Paint was dug here, a colour to a level. **A small railway goes round and through it:** out on a trestle over the sea, through the Blue, the Yellow and the Red Level, and back. A car takes four, leaves nine seconds after the first has got in, and is back in about two minutes. It stands still by itself while somebody aboard has a fish on, and anybody may pull the brake for a minute, so one can fish in each level. **In passing one may snatch a pot of paint from a hook,** one in each level and one outside; it counts only from a moving car. The errand Four Pots is about them: Bernard Points paints one wheel of each car in each colour.
- **The Long Way Down** (15 to 45, first an isle of its own and since task 5.133 a district of Simmerdown, on the page of the Near Isles). A river begins in a wood on a small isle and is much longer than the isle. One steps onto a raft and is carried down it in about three minutes, through six pieces of country. **At two places it parts, and the raft goes where its riders lean:** reeds or stones, then a hill with a dark in it or a meadow. It comes out of a gap in the rock on the same isle, twenty steps from where it began, so the way back is a short walk. The errand Who Brings Them Up asks how the rafts get back to the top.
- **The old pike of the Long Way Down** (task 5.123.4, proposed). When the river is high, in rain and for a while after it, a raft that sets out is a race. An old pike who has never once been first at the sea comes round the bend, and everything flees ahead of him. At each stone in the river one leans to the side where the small fish go: quick water puts him back, a stone lets him come nearer. Whoever is first is paid ten minutes of earning once a day, and one and a half after that. If he passes, he tips his fin, and one is only wet. The room decides by the leans; a page that stood still for three seconds loses nothing by it. Two titles go with it, and an errand of Winnow Reed's asks one to let him win, once, for a third.
- **Nobody is stuck on a ride.** Whoever is carried can get off at any moment, and stands at the landing they set out from. A lost connection does the same. A car or raft goes on for whoever is still on it. A rider who is halfway up in somebody's boat when its owner leaves is set down on land.
- **Saved** are only the errands, the fish and what was found.
- **Measured** with `pnpm places` against the places of the same levels, coins and XP an hour: the Long Way Down -5% and +2% with the Stairwright Rod, the Ninepenny Line +4% and +8% with the Ferrypole Rod, the Overlock +9% and +10% with the Moonrake Rod and level with the others with the Cradlerail Rod. The seconds in which a car waits or the tub is on its way are not counted.

### Ebb Street and the Unmoved

Proposed (task 5.15). That there is a street which is there only while the tide is out, and a garden whose statues move only while nobody looks, was decided by the owner; every name and number here is a placeholder.

- **Ebb Street** (levels 30 to 55, an isle of its own at 330, 510, on the page of the Midway Isles). An old sea wall with one street of a town in it, five lamps that burn under water, and roofs that stand out of it. **The sea goes out of the gate twice a day,** from 6 and from 18, and comes back from 11 and from 23; each takes an hour, so the stairs are clear from about 7 to 11 and from 19 to 23. That is eight minutes of every twenty-four. The hour alone decides it, so everybody sees the same and nothing is sent for it. A dial on the wall says how long it is until the stairs open or shut, the bell rings an hour and a quarter of an hour before the sea comes back, and the water is seen to rise. Whoever is in the street then is set down at the head of the nearer stair. They lose nothing, and a fish on the line may be landed first. Inside the inn one may stay, and come out at the head of a stair.
- **Its waters** are five: over the street while the sea is in, the turn of the tide (an hour at each end, with two fish that come only then), the pool by the gate, the cellar of the inn, and **ten stone tubs, each of which keeps one fish for each player on each tide.** An empty one is no water for that player until the sea has been over it.
- **Its people:** Flora Frank, a postwoman with three letters that are forty years late, and Maggie Sounder, who keeps the inn at number seven. Two errands: the post, and the five lamps in the order in which the lamplighter went home. Two things to find.
- **The Unmoved** (levels 100 to 140, an isle of its own at -230, -520, on the page of the Far Isles). A formal garden with a long water, and twelve statues on plinths. **From nine in the evening until five they walk while nobody looks at them.** A player sees what is before them, within 10 m and not through a hedge. Each night has one of seven plans, never the same twice running: which hedges are open, and where everybody goes.
- **The small game of it.** A lady with a lantern goes to a court at the back, and only with company within 6 m of her. A gentleman with a snuffer follows her, and faster. Where he reaches her there is a click, and both go back to where she last rested, which is never more than 12 m. So one looks at him and not at her. Alone one does it by turns; two share it. When she arrives, the court opens for everybody until five, with a pool in it that is not there by day. Whoever is in the court at five is handed out through the hedge. An eye over a statue shows that somebody sees it. No statue does anything to a player.
- **Its people:** Rosamund Box, the gardener, who is certain that nothing moves, and Edgar Nodd, the night watchman, who has seen nothing for thirty years by looking away. Two errands: to go with the lantern, and to stand still by an empty plinth. Two things to find.
- **Saved** are only the errands and what was found. The tubs and the night are the room's, and begin anew with it.
- **Measured** with `pnpm places` against the places of the same levels, coins and XP an hour: Ebb Street -8% and +4% with the Reefheart Rod, -6% and 0% with the Ferrypole Rod; the Unmoved +11% and +14% with the Hundredheat Rod, +3% and +11% with the Slowfrost Rod.

### Copperwood and Lodestone Rock

Proposed (task 5.23). That there is a wood of copper trees which lightning goes round in, and a rock that draws iron, was decided by the owner; every name and number here is a placeholder.

- **Copperwood** (levels 130 to 180, an isle of its own at 820, -150, on the page of the Far Isles). Trees of green copper with glass fruit, and six great ones among them, each with a pool before it. **Lightning strikes one of the six every 80 seconds, in a round that stays the same until midnight.** Which round it is, nobody is told. With an ear at a trunk one hears a note, and fruit lights up for whoever does not: three for one of the next two, two for the two after, one for later. Then one may say "this one is next", and change it until the tree hums, about ten seconds before.
- **What it brings.** The pool under the struck tree is awake for a minute for everybody. For whoever said it rightly it stays awake until the next strike, and holds better fish. A wrong guess costs nothing. Lightning hurts nobody, and with "less flashing" there is no bolt.
- **Its people:** Ottoline Pitch, who came nine years ago to tune one tree, and Humphrey Stook, who moved in because lightning never strikes twice. Two errands: to hear the round, and to stand by a tree as it is struck. Two things to find.
- **Lodestone Rock** (levels 105 to 175, an isle of its own at 820, -560, on the same page). A ring of rock about a round pool with a black stone in it that all iron leans to. **No bobber stays put: it slides to the stone at 0.4 m a second,** and where it is when a fish comes decides which fish: open water, two shoals of nails, two anchors, or the foot of the stone. So one picks a line and a distance, and walks round until both are right. Everybody sees every bobber slide.
- **Its people:** Sir Tancred Tinn, who is resting and by no means stuck, and Dorrit Hasp, who makes shoes without a nail. Two errands: the cutlery on his back and shoes for him, and the buttons of her best coat. Two things to find.
- **Saved** are only the errands and what was found.
- **Measured** with `pnpm places` against the places of the same levels, coins and XP an hour: Copperwood +11% and +16 to +24% with the Slowfrost Rod, for somebody who says every other strike rightly, and without the walking about; Lodestone Rock 0% and +5% with the Hundredheat Rod and the Slowfrost Rod.

### Simmerdown, the kettle hill (task 5.133, built 2026-12-29; everything below the theme is proposed)

The second of the big islands, for levels 5 to 45: middle at 90, -240, a radius of 119 m, north of home. Its theme and its landmark are the owner's (section 2); the name, the districts, the people and the tale are proposed. **Where Lanternquay is a town at a feast, this is a village after a bath:** steam, wet dark stone, dark wood, red maples, and people in robes who are in no hurry.

From above it is a teapot: the spout is the headland of the shrine in the north-east, the handle bends round the bay of the forts in the west, and the kettle itself stands on the summit.

```
                      N       the Back Step (cold tub, landing)
                 . - ~~~ - .
             .~   staff bath   ~.          Tidelight Knoll
   river  .~   \   ( KETTLE )     ~. _ _ _ (shrine, altar, landing)
  enters  | o   \__/ (summit)  high   . - '
  the     |  thicket  | embers  bath  |
  wood   /            v spout         |___ the gap: rafts come out
 forts  ( strait )  rafts   Maple Walk  \   the Long Way's landing
 landing \_   _.   plum bath  great bath  \__
           `-'  \    stairs    |            Sand Beds (landing)
        Drying   \   Slipper Street       _ /
         Green     ~.  bath house, shop .~
                       ~ - landing - ~
                              S
```

- **Heights:** sand 0.5, village 0.95, the garden shelf 4.05, the upper shelf and the knoll 7.15, the summit 10.25 m, joined by stone stairs. The kettle is 22 m wide with a rim one walks on, and its handle goes over all of it. It boils every third hour as Kettle Rock always did, for everybody to see from the sea.
- **Nine districts:** Kettle Rock (the summit and its smith), Fort Pretend, Tidelight Knoll and The Long Way Down keep their names, their play, their fish and their landings. New are Slipper Street (bath house, shop, houses), the Maple Walk (the great bath, which one may walk into), the Sand Beds (people buried to the chin, eggs), the Drying Green (eleven hundred towels) and the Back Step (the cold tub). Nothing is more than 43 seconds from the landing on foot, and there are five landings.
- **The river of the Long Way Down begins where the kettle boils over.** The spout pours into it, the rafts set off under the spout, go into the thicket, and come out of a gap in the east, by the sea.
- **New water, the Steeping Pools:** every bath but the great one. Five fish: the Slipper Loach, the Scrubstone Puffer, the Teabag Tench, the Towelback and, very rare, Old Lukewarm. They are `later`, so that nobody's finished page opens again.
- **New people:** Bettina Dunk, who keeps the baths; Sidony Clogg, who sells robes, tubs and slippers and buys fish; Gerda Wringe, who has eleven hundred towels; and Wendell Tarry, who has been leaving tomorrow for eleven years.
- **The tale, "Off the Boil"** (level 18, eight steps): the baths have gone lukewarm, because the kettle's cosy went down the river years ago. It leads past the smith, the raft keeper, both forts, the laundry and the flame on the knoll, and back up to the rim. It gives **the Long Dipper**, a rod of level 18 like others of its level.
- **Three errands, three things to find, and one secret,** which begins at night by itself after the tale, and gives a wooden duck for the head.
- **For coins at Sidony's mirror and nowhere else:** a folded towel for the head, a bath towel, a wash tub for the back and a paper lamp for the belt. A steaming tub for one's own house is sold with the other furniture.
- **Measured.** The Steeping Pools beside the middle place of the same level (`pnpm places`), coins and XP an hour: +5% and -5% with the Lamplighter, +2% and -9% with the Stairwright. The Long Dipper brings 1 to 2% less than the Stairwright, a rod of level 15, in each of the three waters it was tried in.
- **Left out on purpose:** the bath house has no inside. The island has two insides already, the Cloakroom and the seven rooms of the river.

### Fort Pretend, Everybody's Evening and Brushwork Cove

Proposed (tasks 5.18 and 5.16; first version built, the owner has yet to play it). Three places to play together, none of which has a loser.

- **Fort Pretend** (levels 8 to 30, since task 5.133 a district of Simmerdown, on the page of the Near Isles). Two forts of children at war over a kettle, and three rings that drift between them. Whoever stands by a cannon sees a mark go round on the water by itself, and presses as it comes to a ring: no aiming, so it plays the same with a thumb. A hit dazes the fish under the ring, which is a water of its own for 26 seconds, and warms the kettle. **A hit from each fort within 40 seconds counts double,** so the enemies are best off together. At eight it boils: tea for both sides, 70 seconds in which the whole strait has other fish and nobody shoots. The children shoot too, so one alone gets there as well.
- **Everybody's Evening** (any level, at -2, 304, on the page of the Midway Isles). A round pier with eight coloured stones, each a part of one tune for as long as somebody stands on it; one can cast from it. From dusk until an hour past midnight townsfolk get up, one every eight seconds, and take the stones that are free, so nobody needs a crowd; by day there are only the players. One part, four parts and all eight each bring other fish to listen. It reads without sound: a stone lights up on each of its notes, a note in its colour flies up from it, and heads come out of the water. One of three guests is there by the calendar, for a third of each month.
- **Brushwork Cove** (levels 55 to 90, at -500, 400, on the page of the Far Isles). Three strokes in a square of string free a bone, which counts for everybody who brushed there. On a long table lies one animal of four parts, and at each part one lays the next bone that has been found: four animals, 256 ways. **At night what lies there swims in the cove, right or wrong.** Laid anew by night, it goes under and comes up changed; for a minute after it came up nobody can do so while somebody else fishes there. A right one and a wrong one bring other fish, and neither brings better ones. The table is the same for everybody in the room, and in the morning it lies mixed again.
- **What an hour there brings**, beside the middle place of the same level (`pnpm places`). Fort Pretend: coins from 7% under to level, XP from 5% under to 10% over. Brushwork Cove: coins 3 to 16% under, XP 1 to 9% over. Everybody's Evening, for somebody who comes at dusk: coins within 8% and XP 10 to 27% over up to level 45; at 110 to 165 coins are 21% over, at less XP than the middle; from 200 on it falls behind, to 29% under.
- Fisch has none of the three. Nothing that one makes or hits there is worth anything by itself: only the fish are.

### What is not always there

Proposed (tasks 5.14 and 5.55). That there is an isle that comes and goes, a wood that everybody grows and places that weather opens was decided by the owner; every name and number here is a placeholder. All of them say when they come: by the hour, the weather, a board or an arrow. **Nobody loses anything because one went,** and a fish on the line may be landed first.

- **The Overnight Wood** (on Owlight since task 5.135, on the page of the Midway Isles). Seven trees round one pond. It is seed, spring, summer, windfall, winter, and seed again, and its pond has other fish in each age. **Its own fish, let go at the root, make it grow:** 9 XP a stroke, one stroke for a Common and more for rarer ones. It is one wood for every server. An age lasts an hour at least and thirty at most, for it also grows by itself, and the next one needs more after a quick one, so that many players do not run through a year in an evening. The board says how many strokes or hours are left and how many were one's own. Thanks at 10, 40 and 120 strokes.
- **Its wicked nights** (task 5.123.4, proposed). From its summer on, in three ages of five, the wood is another one from nine in the evening until five: bare violet trunks with faces, all turned to the pond, and giggling. The pond has the fish of its age still and three that come only then (Thumbnip, Fingerthief, What Hollis Heard), and pays half as much XP again (36 where it is 24).
- **Its fish bite back.** A fish outside the bar for half a second takes a piece out of it, a sixth of its width, and another every 1.1 seconds, three at most. Kept inside for 1.6 seconds without a slip, the bar is whole again. The bar shows marks of teeth and a thin rail as far as it reached, and a line under it says what to do. Nothing of it stays after the fight.
- **Somebody small has a hat.** He stands beside one of the seven trees with the hat of Hollis Tally, runs to another tree twice when one comes near, and is then out of breath: the hat can be taken off him. Later in the same night he takes the player's own hat, once, for looks only and on their own page only, and it comes back when he is caught, when one leaves or at five. Hollis Tally will not hear of any of it. His second errand, _Nothing Happens at Night_, asks for a Thumbnip and for his hat: 2,200 coins, 2,600 XP and bait.
- **Doubtful Isle.** On nights of fog, and on nights without a moon, from 18 to 6, at a spot that changes by the day. Fog hides the house but not its window, an arrow points to it within 320 m, and the chart shows it. Who sails within 10 m is in; who sails out of its water is back in the sea. Nobody is ever at home. **A fish left on the plate one night is answered on another,** with a line and a small gift. An hour before it goes the kettle is heard; then boats are carried out with everybody aboard, and whoever has no boat walks out by the gate to Drizzle End.
- **Rain bowls,** three old stone bowls, at Tidelight Knoll, Windfall Orchard and Mothwick Wood. Half an hour of rain fills one, and it is dry three hours after. **Whoever puts the stopper in keeps it full eight hours for everybody.**
- **Brightfoot.** While there is a rainbow it stands on the grass behind the houses of Lanternquay, said to everybody, and one goes up it. The pool there is warm, green or cold light by turns, two hours each, with fish for each. When the rainbow fades everybody is set down on the beach.
- **Something odd before each late area:** five more sea marks, each with its one likely fish: a hole in the ice (Frostspire Reach), a weathercock (Stormcrown), a tuning fork (the Sunken Choir), an egg and a flowerpot.
- **Its people:** Hollis Tally, Fenella Gage, Nan Loomey and Orrin Skein, with one errand each.
- **Saved** are what one gave to the wood, the state of one's plate, errands and finds; the age of the wood is a table with nothing of a player in it. The bowls are the room's.
- **Measured** with `pnpm places` against the places of the same levels, coins and XP an hour: with the Reefheart Rod the Overnight Wood -3% and +1%, Doubtful Isle +25% and +26%, Brightfoot +12% and +30%; the rain bowls +8% and 0% with the Lamplighter Rod. A wicked night of the wood brings +10% coins and +48% XP over the same wood by day, with the bar bitten. The two that are seldom there are richer on purpose.

### The Half-Made Island: what everybody builds

Proposed, and built as a first version (task 5.117.4). An isle at -330, -440, on the page of the Midway Isles, for levels 22 to 50. Its west is only drawn, in pencil on squared paper; its middle is nailed; its east is painted, on the side that one sees. Each third has its own water, with twelve fish in all. In the middle stands a slip, and on it whatever all seas together are building.

- **One number for every server,** kept as the age of the Overnight Wood is (`wood_stages`, which now holds more than one count). Whoever comes lays something down: a Sea Oak on the stack or a Tarred Twine on the post, two strokes each, or a small fish of any kind into the cook's pot, one to three. The page offers the most ordinary fish of the bag by name, and the room takes no favourite and nothing special or rarer than Rare.
- **Nothing is ever sold, and nothing given is lost.** No coins go into it and no money. A stroke is 9 XP at once. **Nobody is asked for more than twelve strokes a day;** the twelfth brings a bowl from the cook (450 coins, 350 XP, bait), and there are thanks at 24, 96 and 240 strokes in all. Whoever stays away misses nothing: it goes on by itself.
- **How long a work takes:** two days at least and two weeks at most, by the clock on the wall. What it needs follows how much was given to the one before, so it fits ten players or ten thousand. Four pictures on the slip show how far it is, and the plan on the nail says how many strokes or hours are left and which of them were one's own.
- **What is finished stays for good, at its own place, in every sea.** Everybody hears of it at once, and for an hour fish come sooner at the island (three quarters of the wait). Whoever comes to a finished work for the first time, on that day or a year later, goes through a ribbon: 800 coins, 800 XP, bait, once for each work.
- **The first work is the Far Light,** by the tap at -600, 860, the mark that is farthest from anywhere. From 18 to 6 its beam goes round, and fish bite sooner within 26 m of it (0.6 of the wait). Until it is there four floats keep its room.
- **The second is the Long Bench:** eighty metres in thirty-two pieces along the far shore of Skyglass Flats, with 64 seats to sit on and look at the sky in the salt. By it the wait is three quarters. Until then pegs and a string stand there.
- **When no plan is left** everybody builds "the other half of the island", again and again, so that a gift always has somewhere to go. A work that a later version adds begins on the day it comes.
- **Its people:** Lavinia Almost, the surveyor, with the errand Many Hands and the title Anybody; Otis Dumpling, the cook. Hidden: a door that is only drawn, on which one can knock.
- **Left:** the bandstand, first on the list of works, was not built, since a pier for music is being made for Everybody's Evening. A third work needs a line in `packages/content/src/halfMade.ts`, its pictures and what it does.
- **Measured** with `pnpm places`: at its levels (22 to 50) it pays 7,800 coins and 9,100 to 10,300 XP an hour, 8% and 6% above the middle place of those levels at most.

### Dullstone, and gems

Proposed (task 5.73.6, and the first half of 5.80). Every name is a placeholder.

- **Dullstone** (levels 105 to 150, an isle of its own at -360, -615). The least interesting rock in the sea, on the list of a Society for Plain Stones, with a crack in it. Inside it is violet from floor to roof, and rings. **Six crystals pass a light on:** whoever taps one sends a light to the crystal that it looks at, and so on to one of three points over the pool, and every crystal that it went by looks the other way afterwards. Marks on the floor show which way each looks now, so the way can be worked out beforehand. Violet, amber and green light are each a water of their own, for everybody. A light lasts 45 seconds for each crystal it came by, so the long way pays. Only whoever sent it may send another while it lies; anybody may once it is out, or once they have left. The database keeps nothing of it.
- **Clams and pearls (built, task 5.121; numbers proposed).** Seven clams lie in the pools of Coral Steps and yawn in turn, 18 seconds out of 40. Whoever stands by an open one may take a pearl, one a day from each. The seven pearls come 30, 24, 18, 12, 9, 4.5 and 2.5 times in 100, and the best, the Moon Pearl, is certain by the 35th; the odds are told in the bag. Pearls are parts, sold by nobody and never a coin: they make the bobber Tide Lantern and three pieces for the aquarium, and go into glass at the kiln.
- **Gems.** Plum Quartz, Honey Agate and Pond Beryl, chipped from seams in cave walls: three in Dullstone and one in each of four caves under the old islands. Each seam gives each player one a day, always of the same kind, without dice. It needs the hammer that the errand of Dullstone ends with. They make three ornaments and a bobber, sell for nothing better than other parts, and nothing that anybody needs is made of them.

### What a place can do

Proposed (task 5.103, and the sand of 5.123.4). Every name and number is a placeholder. Seven things that a place can do; three of them stood before this task.

- **The charged catch,** at the pool on the Kiln Isle (Stormcrown). Eight beads of glass lie round it, and each player sees their own. A fish landed there gives a point and lightning gives five to whoever stands by; at 40 all beads are lit, and that player's next fish out of the pool surely wears the coat Thunderlit. The database keeps the points. A coat that a boss owes comes first, and then the pool stays full. Orla Cullet says so too.
- **A night gone wild,** at Windfall Orchard from nine in the evening until four. The stream is another water: the same fish and three that come only then, a third more XP (32 where it is 24), and the reel begins with 8% of the bar gone. Eyes in the trees show it, words say it, and Damaris and Tib each have a line about it. By day nothing changes. The Overnight Wood has a night of its own, with another rule (5.123.4).
- **Sand to fish in: the Upturned Glass** (levels 70 to 100, an isle of its own at 640, 420). A god's hourglass on its side, with a desert in it. The sand runs in the west half from six to six by day and in the east half by night, and one casts where it runs; where it lies still the cast is refused with words, and old things lie bare. Between the two is a pool of real water. Any rod and any bait will do.
- **A door for two that opens for one:** the slab under the neck of the glass. A wheel stands on either side, too far apart for one pair of hands. One alone holds a wheel for 24 seconds; somebody at both has it up in six. It stays up for two minutes for everybody and always opens from inside. Behind it is a room with a pool, the errand _The Other Wheel_ and a drawer of tea.
- **Measured** with `pnpm places` against the places of the same levels, coins and XP an hour: the orchard gone wild +12% and +39% with the Lamplighter Rod, the Upturned Glass -11% and -1% with the Moonrake Rod, the charged pool -10% and about 0% with the Slowfrost Rod. Level 300 comes after 287 hours of `pnpm economy` (286 before).
- **Before this:** old rods that open a way and are kept (the four caves), waters that take turns (the two pools of the Springs, the Nave of the Sunken Choir), and doors that ask to see a thing (the Strongroom of Lashings).

### Things to find on known land, and bones

Proposed (tasks 5.102 and 5.80). Every name is a placeholder.

- **Crabs in hats.** Twelve, one up on something in each large town, each in a hat of its own. Whoever nods to one gets 100 coins and 150 XP, once, and it lifts its hat to them from then on. The quest book has a list of the twelve with the towns still missing and a hint for each town one has landed in. All twelve bring the title On Nodding Terms and an ornament, Crab in a Hat.
- **The giant's button.** One in the whole sea, on one of sixteen spots on the four oldest islands; everybody is told which island it fell on. Whoever picks it up gets 120 coins and 160 XP, and for five minutes fish bite 10% sooner for everybody. It is no luck, and it never adds up with anything else that brings a bite sooner: the best one counts. The next comes off 20 minutes later.
- **The first bottle.** On the sand behind the first pier, for everybody once. The letter in it is from Corin Vask and leads to a cup on the beach of Coral Steps, and past the boat dock on the way. 250 coins, 200 XP and 15 Shore Shrimp.
- **Bones.** Three pits on Old Daylight, each with a bone of its own kind for each player once a day. Where it lies nobody is told, but every hole says how near it came. The seventh hole always finds it; in three holes or fewer there are two. They make three ornaments and a bobber at the workbench, and nothing that anybody needs. On a slab by the camp one old beast is laid out in six pieces, for twelve bones: once, for 6,000 coins, 5,000 XP and an ornament, Doorstep.
- **The Furled Ray** lives in the tray of the umbrella stand behind the door on Gullwing Bar, and nowhere else.

### The Cloakroom, and visitors at the guest berth

Proposed (tasks 5.73.8 and 5.73.9). Every name is a placeholder.

- **The Cloakroom** (levels 30 and up). What a rod gives up at the altar has to go somewhere: it hangs as a small light on a peg, one peg for each enchant, in the colour of its kind. Everybody sees only their own, and it fills for the first time after the second enchant on a rod. Whoever rings the bell has theirs swim in the pool for four minutes. For that player it is another water then, with two fish that come at no other time, and every fish out of it brings one of the whispers up, first those not met yet. The first meeting with each pays 250 coins and 250 XP, once; the eighth brings a keepsake, an ornament. **No enchant ever comes back,** and nothing here changes what the altar gives. What was drawn before this was built counts too, as far as the altar still knows of it.
- **Visitors at the guest berth.** Beside Mr Boat, three weeks at a time and twice a year: Waldemar Suds with a bath on a barge (January, October), Zinnia Sorrel with a ship of seeds (March, September), Rosalba Arc who chases rainbows (April, July). The beach steward Lionel Lull is there with the summer festival. Each of the three wants to be shown a fish, for a small prize; an errand not finished waits until they are back. Nothing of theirs is to be had only in those weeks but the errand itself.

### Swelter

Proposed (task 5.66.1): the jungle island, the first step of four. Every name is a placeholder.

**What it is.** A dry island on which a careful people built a temple to ask for rain. It was well built, and has worked for nine hundred years. No one page tells this: it is in the five stone umbrellas of a stand made for six, a clock that knows only when it will rain, gutters better made than the walls, and one round of ground where it has never rained.

**Seven parts,** about 200 by 230 m in all, eight heights, each part with a light of its own at every hour:

| Part           | Rules      | Breaks it         | What it is                                                                                                                  |
| -------------- | ---------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Under the Leaf | deep green | umbrella red      | The town: six houses, four stalls and a square under one leaf 48 m wide, propped on poles, with lamps hung from its veins   |
| The Tangle     | emerald    | one blue flower   | Paths between walls of leaves, ten small clearings with something in each, and a giant tree that fell over the river        |
| The Pitchers   | lime       | crimson lips      | Four shelves of old stone, 1.6 m each, climbed from side to side, and thirty plants like jugs                               |
| The Asking     | rust stone | turquoise water   | A wide wet court, a pool as clear as glass, five doors, and for a roof      a bowl of stone 19 m wide, turned up to the sky |
| The Night Bed  | violet     | white, gold moths | A garden shut up tight by day. After dusk it opens, bank after bank, and is the only light for 60 m                         |
| The Dry Yard   | chalk      | one green shoot   | A round of white dust. A bench, a cracked jar, and nothing else                                                             |
| The Huff       | plum       | gold eyes         | A grove that is offended, about a pool that has nothing to say. Behind the Night Bed                                        |

At every parting in the Tangle a **blue flower** stands on the side of the temple, and nobody has to know the way.

**Pouring** (task 5.66.2) is what one does there and nowhere else. The thirty jugs stand on five brinks, six to each, closer together from shelf to shelf, and the lowest six stand over **the Basin**, a trough of old stone in six stretches. A jug that is tipped pours in one leap of water into one of the two nearest below; on which side one stands decides which, white dots show it beforehand, and a second button is the other way. The water waits a minute and a half in the next jug, and whoever tips that adds its own to it. What comes down at the bottom turns the stretch below that jug into another water, amber, mint, rose, milk, plum or ink, for a minute a jug and eight minutes at the most. One player carries five jugs down in about a minute; the way they turn decides where it ends, and from the middle of the court every road can be reached.

- **In company** it goes quicker and further: pours that meet run together, and friends and guild mates send each other's on at once.
- **Nobody can take anything from anybody.** Each jug gives each player one tip between two rains, whatever others do. A pour is its pourer's own for 15 seconds in every jug, and whoever adds to it does not become its owner. What comes down in the Basin only ever adds to what runs there: nothing shortens it.
- The room decides all of it, and everybody on the island sees the same water run.

**The Huff** (task 5.123.1) is a grove behind the Night Bed, by a gap beside the wall with the vine. Its trees have been offended for nine hundred years, since their cousins became a temple: they stand with their arms folded and their backs to the path, look at a pool, and breathe out violet. It is a hazard by the same rule as cold and storm: 15 seconds, and one wakes by the bench in the Night Bed with everything. Against it no gear is sold. **Sweet-nod** grows at three spots in the Night Bed and can be picked from seven in the evening on; a sprig behind the ear, over one's own clothes and seen by all, makes one of the family until it wilts at five in the morning.

**What an hour there is worth** (`pnpm places`, level 110 with the Hundredheat Rod): the river and the pads 8,760 coins and 14,710 XP; the Basin, for somebody who carries every pour down alone, 12,190 and 13,610; the Huff 13,640 and 14,840, for the third of the day that it can be fished. Frostspire Reach beside them brings 9,300 and 13,620.

**The rain goes by the clock:** at three and at nine, by day and by night, for an hour and a half. Ten seconds before, the leaves roll all the way down the hill. The bowl runs over between its petals, the roof, all five steps and the edge of the court become one waterfall, the jugs light from the top shelf down, and the river comes up 34 cm, over its banks, three times as quick. It takes an hour to run off, while the ground steams. A post on the square with a float in it tells how long it is until the next. It all follows from the hour and the weather, so nothing is sent (`packages/content/src/swelterRain.ts`, `packages/shared/src/rain.ts`). **With the weather of the sea:** in rain the river never quite goes down between two rains, and in a storm one follows another every two hours and it stays up. Under the leaf and in the Dry Yard no rain falls, whosever it is. It is a borrowed sky, as everywhere: fish that wish for rain come sooner, and the coats of the rain do not.

**The first four of its people:** Henna Gusset, who has mended the same umbrella for thirty years and is the first whom one meets; Mayor Tuppence, a toucan, who repeats the last words of everything and is thought very wise; Leopold Sodden, who buys fish, weighs them wet and says so; and Cosima Recto, who has read four of the temple's five signs. One errand, _How Was It Up There?_, leads whoever has just landed up to the temple and has them fish in the risen river. Four hidden places.

**The temple from inside** (task 5.66.3). Its doors were never locked: in nine years of knocking nobody had pushed. Behind each lies a room with one colour and one trick, in any order and from the first day on, with 2,500 coins and 3,000 XP once in each. What it asks is drawn for each player by who they are, and a page is told only what can be seen or heard.

| Room     | Colour    | The trick                                                                                                                                                      |
| -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Drizzle  | pale blue | Drops fall on thirty floor stones. Some ring gold: walk only on those that do not. One that rings sets one back at the door                                    |
| Downpour | deep blue | One stands on a raft. A chain lets water in: the walls sink past, and at each of four heights a figure can be read. Touch them on the raft, from the lowest up |
| Steam    | rose      | Four vents, four plates, four dials. A plate can be read while steam from one of its two vents lies on it, not from both                                       |
| Dew      | lime      | Five threads that hang one from another. Tilting one takes the next along. All right, and the drops run together into a bowl                                   |
| Dry      | chalk     | Nothing happens. Whoever stands still for a minute, while a damp spot grows between their feet, hears the first drop                                           |

None hurts, none has a clock, and the way out is always open. **Each rain that is back** runs over a stone cup at its door outside, for that player and for good. Behind the rooms lies **the round hall**. With all five its wheel turns, for oneself alone, and says what falls into **the cistern behind the fall**, another water for each rain. The **gardener's house**, under a root that has come in and sat down, opens as well.

**Ten people more** (tasks 5.66.4 and 5.116.4): the One Asked, a stone idol that has been asked for rain and never how it is, and says one line a day; Keeper Placid, who is thinking; Madam Corolla, Mr Sepal and Bud, who are flowers and agree on no colour; Basil and Cyprian Frond, who mind a leaf, but not the same one; Hortensia Brew, who would like to serve one thing hot; Calliope Rattan, who makes rods; and Tuck, who is eight and has never seen dust.

**The tale, _One Moment, Please_** (from level 95, nine steps): the five signs are no weathers but words, and the town has read them in the wrong order for nine hundred years. A bowl from Coral Steps, a dry stone from the Caldera and a word from Win Puddock are gathered, somebody asks the idol how it is, and all five are asked in the right order. It stops for a minute. Then they ask for it back, politely. The chain is _Offended_, about what was said to the trees of the Huff; the errands are _Do Not Wake Placid_, _A Jar of Dust_, _While It Is Hot_, a supper to be run up between two rains, and _Good Evening, Roots_; _Let It Drum_ is the trial at the reel. **What stays changed:** the cups at the doors, a bowl before the idol, an umbrella over the keeper, Tuck's jar, a flower beside the stumps, and the shoot in the Dry Yard, which grows a leaf for each rain and each of four quests, nine in all, and then blooms.

**Its rods** (section 7): the **Rainstick**, 1,600,000 from level 126 for half of the page, is the twin of the Slowfrost: the same price and level, a deed of its own (_What Falls Out Last_, one pour from the highest shelf to the Basin by one hand), and nobody needs both. It lends rain to any water its line is in, and on Swelter whatever it holds for five seconds is Pitcherlit for certain. **Sprig** comes from the tale and grows a leaf, for Lure, with each new kind landed in a row; a kind that has just been takes them all off. The **Brolly Rod** (380,000, level 80) has a bite wait 60% longer for slow hands. **Nectar Drop** is a bait that has fish of the night bite by day.

**What an hour is worth with them** (`pnpm places`): the Rainstick brings 20,450 coins on the river, 28,320 in the Basin, 34,750 in the Huff while it can be fished, 20,010 behind the fall and 9,610 on the Reach; the Slowfrost 27,520 on the Reach and 9,600 to 14,900 here. In Mistmere Fen the two are level. So each is best at home.

**What hides a player turns see-through** (decided 2026-12-31; built, for the owner's judgement). A house that covers two thirds of the player from the camera fades as a whole, in four flat steps, with all that hangs on it; it is solid again once less than two fifths is covered. At most two houses do so at once, those that hide the most. Trees, great roofs, the shell of the dome, a hung ship and a cloud do it too, more faintly, and do not count among the two. The hedges of the Turnabout stay solid. The character, their rod, the line and the bobber are drawn clear of it in their own colours, and a hidden bobber is found again in the same way. Plants within a step are brushed aside.

### Old Daylight

Proposed (tasks 5.69.1 to 5.69.5): the prehistoric island at 600, 820. Every name is a placeholder.

**What it is.** When the old world went out, its last daylight lay down in a lake, and the great beasts round it to keep it warm. Everything of that world lasts exactly as far as the light reaches: within a line on the ground it is green, and past it all is ash and stone. The line lies about 50 m from the lake by day, comes in to its bank as the light sinks in the evening, and lies nearly 20 m further out until dawn after a night on which the ring was full. All of this is by the clock.

| Part           | What it is                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------------ |
| The Cold Rim   | Shore and a wood of ferns turned to stone, with those who came too late lying in it, their heads towards the light |
| Survey Camp    | Tents of people who came to draw a map and stayed. The only fire on the grey side, and it has colours of its own   |
| Fern Deep      | Tree ferns, two pools, nests, roads trodden by feet as broad as a table                                            |
| The Pans       | Three sheets of tar with a skin that shines, and what sank in them                                                 |
| The High Shelf | A ledge over the lake with one way up, the back of a flyer, and one way down, the roots of a tree                  |
| The lake       | Forty-four metres of light, the brightest thing in the game                                                        |

**The twelve** are Old Gable, Chimney and Banister (long necks), Dormer (crested), Cellar and Flagstone (armoured), Picket (plated), Weathervane (sailed), Lintel and Porch (horned), Awning and Shutter (flyers). Each goes its own round between places by the clock, never faster than it walks, and no more than five are near one another by day. They mind nobody and hurt nobody.

**Being lifted.** Whoever stands still beside one that stands: it bows, waits ten seconds, and one climbs up (E). It takes four. Those with long necks hold one over the water by it, and one may fish from there while it stands; the horned and armoured carry one on their back; a flyer takes one up to the High Shelf. After five minutes, or before the evening, it puts everybody down on firm ground. Whoever asks is put down sooner. While it walks nobody casts. **This takes the calmer of the variants of the test 5.65.3:** a neck that stands still while one fishes from it. Its numbers are `lift` and `kinds` in `packages/content/src/daylight.ts`, until the owner has judged the test.

**The evening,** from six to nine by the game's clock: the light sinks until only the edge of the lake shows, the ground shakes, and they come from all sides to a ring of twelve places. Then they breathe on it together, and it comes up again. **The thirteenth place** is a hollow in the south bank. Whoever stands in it for 14 seconds while they breathe has filled the ring: the light reaches further that night for everybody, and three dry hollows in the stone wood hold water. Each player's evenings are counted, without a streak: after three, a fern past the line stays green for them, and one more with each further evening up to twelve; after thirteen, the title Thirteenth.

**Its tale, _The Thirteenth Place_** (from Hannibal Chayne). Whoever fills the ring asks whose place that was. In the last wall of the Honey Mine stands the one it belonged to, who had gone out to fetch those that came late, with a cold egg at her feet. The egg is laid beside the hollow and breathed on for three evenings. The oldest looks the other way at every ring: it wants to see whether there is still a world. With a lamp of the lake's light one walks beside it to the sea by night, and what it treads on turns green. Then the egg opens, and the twelve are thirteen again. It gives 70,000 coins, 60,000 XP and the rod Elder. Nobody in it is wicked. What a player has done stays to be seen by them alone: the egg, and then the small one that stands there.

**Its people:** Honor Hush, who sweeps the ring; Osgood Brimley, who takes hats; Lavinia Shin, who has drawn one knee twelve hundred times; Gwendolen Down, nurse of eggs; Cornelius Setting, who sells amber and rods; and Her Greatness, a flyer as long as a hand. Their errands are _One Leg More_, _A Quieter Kettle_, _Three Hats_, _And One More_ and _Of This Year_, in which a tooth that somebody has just lost is taken to Sedgewick Thrimble of Brushwork Cove, who has only ever known them as bones; he comes along by boat for one evening, says nothing, goes home and moves one bone (6,000 coins, 8,000 XP and 8 Amber Flies, proposed).

**The Honey Mine** is a door in the cliff behind the lake: a gallery, a pool of light that has nearly set, and the last wall. Six hidden places are about the island and in it.

**Its rods** (section 7): **Stand Still** (850,000, level 130), whose bar stays where it is let go for 3 seconds, each press taking it the other way than the last; **Elder**, from the tale, which forgives the first slip of each fight: for two seconds nothing is lost; and **Amberline** (3,500,000, level 150, for half of the page and the deed _The Last Piece_), the twin of the Crown Prong: the same price and level, and nobody needs both. A quarter of what it hooks holds still for a moment, all of it comes heavier, and the island's own coat, Ambered, comes more often. The bait **Amber Fly** (38 coins) brings Ambered to 2 bites in a hundred.

**What an hour is worth with them** (the stand-ins of `tools/balance/play.mjs`, nothing mastered): on Old Daylight Amberline brings 30,700 coins, the Crown Prong 11,130, the Slowfrost 10,290, Elder 6,180 and Stand Still 5,970. At Stormcrown the Crown Prong brings 33,720 and Amberline 10,600: each is best at home, and no older rod has lost anything. Half of what Amberline lands at home is Ambered, which sells for 7 times as much where the Crown Prong's Thunderlit sells for 8. Stand Still and Elder are rods for the hand and not for the purse.

**By night** a road of gold lies on the sea towards the island, seen from up to 300 m off. A beast turns away from somebody who runs at it, and bows only once they stand still.

### Stormcrown Isles

Proposed (task 5.22, first version). Every name is a placeholder.

**What it is.** A golden crown as wide as a town, fallen into the sea a long time ago, with a storm that has gone round in it ever since like water in a bowl. No one page tells whose it is: it is a child's size, it is not on the list of lost things, and in the middle, where the weather is fine, stands a bench for two of which one half is worn.

**Its parts.** Lee Harbour, dry behind its wall, where one lands without any gear; the Terraces, steps of slate with seventeen basins; the Market, on three decks up among the points; the Kiln Isle, with a wood of glass trees; and the Eye, a round of calm sea with a green island, which is reached by boat from the east.

**The seventh wave** (`packages/shared/src/storm.ts`, decided by the room). Fourteen times a day, every 103 seconds, the seventh of a set goes over the Terraces. It fills the basins for 50 seconds, in which fish bite sooner, and four of them turn bright. Whoever stands there without oilskins is put down at the harbour stairs with everything they had. In storm it reaches the upper steps too, and fills the great basins. Half way between two sevenths lightning finds one of five glass trees, which spark first; that wakes the pool for a minute and leaves one splinter for each player. The page shows it in flat steps: no flash fills the picture, and with less motion there is none.

**Its gear.** Oilskins, 80,000 coins, or the bell of the harbour wall rung with twenty sevenths. Glass Clogs, 150,000 coins, or twelve splinters. Both as in section 7.

**Its rods.** The **Crown Prong**, 3,500,000 from level 150 for half of the page and one deed (_Hold It Up_: stand by the tree that is struck), leaves more than a third of fish Thunderlit at home and one in twenty elsewhere. The **Mooring Line**, 900,000 from level 138, holds 200 tons and brings heavier fish. **Weatherwise** comes of asking a cat, and has a gift for each weather. **Count of Seven** ends the tale: every seventh fish landed on it counts as a clean catch.

**What an hour is worth** (`pnpm places`, nothing mastered / everything): with the Crown Prong 27,160 / 51,250 coins on the Terraces, 31,910 / 53,700 in Glass Clogs and 35,670 / 61,850 where the best of the harbour, the open sea and the Eye are taken in turn, round the target of 42,000. With the Slowfrost, which one has on coming here, 10,340 to 12,710, about what the late places before it pay. The other three rods bring 6,000 to 8,000 with nothing mastered: they are for what they do, not for coins. The Terraces ask for walking and a clock and pay a little less than casting from one spot; the fish of the wave were raised by a third for that (from 18,280), and the Eye was given harbour fish so that it does not pay twice as much as the storm.

**Its boss and its hunt** are the Weatherback and the Stray Point: see Bosses and Hunts. While the Weatherback is up there are no waves and no lightning on the Isles.

**Its town.** Fifteen people talk and four only walk about, one of them after his hat and one holding a door that has lost its house. _The Battened Hatch_ has beds that are screwed down; Dilys Gust throws the post upwind; Ivo Eddy cannot stand up straight without a wind to lean on. The town has a board of jobs of its own, but no part in the parcel round yet: every road of the round is walked, and this one would go over the Terraces.

**The trial, _Lean On It_** (Ivo Eddy, in two parts). Every few seconds a gust blows the bar to the left for as long as it lasts, and only holding on stands against it. Letting go in a gust costs some of the catch.

**The Wall Watch** (Hepzibah, at the watch book on the harbour wall) is the fourth crew with five ranks, from Splashed to Dry, by the rules of those of Lashings: it asks for sevenths stood through, the bell, forks and fish of these waters, and gives a hat, a way of ringing a bell without a clapper and a flag. It has no boat.

**The great jar** in Lee Harbour. At 5, 13 and 21 o'clock lightning runs round the crown. Whoever has set a copper fork at one of five posts by then leads it into the jar, and until the next run the lee of the harbour glows and fish bite there sooner, for everybody: by 5% with one fork, by 15% with all five. One fork for each player and each post. It pays no coins.

**Against the Letter**, the round of the crown by boat (`packages/content/src/ring.ts`): eight pairs of buoys on the outside, with the storm, gold ones towards the crown and red ones towards the sea. As at the Whistling Arches a time is the room's, and is set against the fair and the swift time of the boat it is sailed in (`pnpm ring`). A round takes two to six minutes and pays nothing by itself; two tales of Dilys Gust ask for a fair and a swift one, and each pays once.

**Its insides:** the Candle Room, where Osanna has not gone out for eleven years; the parlour of the inn; and Under the Wall, behind a door that the sea stands in. The seventh sucks it dry for six seconds (three were planned, and proved too few on a phone), and from within it always opens.

**The rest of its tale.** In _One in Five_ Rolf, the dishonest twin, says five sentences of which one is true, and which it is can be worked out. In _Frills_ Tabitha wants to sew something that is of no use, for somebody who has no weather. In _The Finger_ it turns out that the crown is not closing: somebody has taken it in by a finger, as one does for a child, and left room to let it out again.

### The Dangles

Proposed (task 5.68, for levels 185 to 260). Somebody above the clouds is fishing, and nobody has ever seen who. All that the sea has of the place is a float with a red and white bobber as large as a house, lines that come down out of nowhere, dark shadows of isles with nothing over them, and water that falls though it does not rain.

**The ride.** Inside the bobber hangs a rope: Ring for a Bite. It twitches, twitches again and goes under, and after twelve seconds everybody who is in it stands on a stage among the clouds. Nobody pays, nobody needs a level, and a second pull starts nothing anew. The door is shut while the bobber is under water. Whoever is out on the sea sees it twitch and go.

**Five isles** hang on lines from the clouds, with the whole sea small below them:

| Isle           | What it is                                                                           | Hangs |
| -------------- | ------------------------------------------------------------------------------------ | ----- |
| First Bite     | A little town round the mast, with the stage, the pond and the slide back to the sea | Fast  |
| The Drippings  | Moss and boats, where everything is wet                                              | Rises |
| Askew          | Houses, doors and lamps that lean                                                    | Rises |
| The Sunny Side | Sand, a parasol and a pie that nobody has cut                                        | Rises |
| The Loose End  | A bare rock with a jetty out into a cloud, which one fishes in                       | Fast  |

**The sea of clouds** (first version, task 5.123.4; values proposed). The floor of cloud between the isles can be sailed, in six punts that lie at the jetty of the Loose End and that anybody may take, two to a punt. As one gets in the cloud comes up from below until the isles stand in it as islands, and behind a punt it opens and shuts again without a sound. A punt belongs to nobody: with nobody in it, it is back at the jetty at once; whoever is in one can always let the cloud take them back, and it does so by itself after four minutes without a hand on the pole or twenty seconds without a connection. Whoever came first has the pole, and nobody is moved while something is on a line. Four fish live out there: Woolgatherer (Common), Castle in the Air (Uncommon), Silver Lining (Rare), Cloud Nine (Epic). Four Sheets to the Wind, the errand of Cassius Hammock at level 185, has one find four white sheets on a white cloud, one after another, for 10,000 coins; a chimney with one warm pot is hidden. It costs nothing and wants no level.

**An isle that rises.** At its post a weight swings on the line and meets a gold plate once every 2.4 seconds. A tug counts if it comes then, 0.34 seconds early or late, by the room's clock. Four good ones lift the isle by one height (4 m), and two people who tug need half as many swings. A tug out of time takes one away, and nine seconds without any take them all. There are three heights, told by the colour of every rim: violet, yellow, white. The isle says so 3 seconds before it goes up, hangs there for 3 minutes, and says so 10 seconds before it comes down. It never sets out while somebody on it has a fish on the line, and lines that only lie in its pond are brought in.

**A bridge holds only between two rims of one colour.** Otherwise its two halves hang down and a barrier stands across. An isle waits a while for whoever is on its bridge, and whoever stays there is set down on firm ground. Nobody can fall. Nobody is stranded either: from each isle that rises a rope goes down to the Loose End, and from there a stair that always holds leads to First Bite.

**One isle's fall in another's pond.** Water runs from the gutters of an isle in an arc into the pond of the next if that hangs lower, and off into the cloud if it does not. Four in ten bites there are of the Met Waters, whose fish come nowhere else; the rest are shared evenly between the fish of the ponds that meet. Nothing bites in a pond that is on its way.

**Whoever loses the connection** up there finds the isles as they left them if they are back in time, and otherwise begins on the float, with all they had.

**First fish:** Plumpdrop and Eaves Dace (common), Windsock Eel and Parasole (uncommon), Gadabout and Betwixt (rare), and in the cloud the Fogling (common) and the Long Overcast (epic).

**The other twelve:** Glassfall Bream, Guttersnipe, Slantwise, Both Ways and Mare's Tail (uncommon), Anchor Snail and Deckchair Ray (rare), Wrong Way Up, Old Downpour and Anvilhead (epic), Three Falls (legendary) and Titbit (mythic). Their coat is Cloudlit, which comes only by Skyhook or its bait.

**The long fall.** With the Sunny Side over Askew and Askew over the Drippings, one fall runs through all three, and a part of what bites in the wet pond then is of a water of its own, where the Three Falls lives. One player alone can hang them so and still has over a minute to fish.

**People:** Aloysius Tether, Hubert Barb and thirteen more: Gethin Slack at the Loose End, Florian Tugg who sells rods, Prudence with the weights, Cassius Hammock of the inn, the Knotted Nap, the post by Evander Drop, a goose that is only passing through, a bride who weighs too little, and two rooms with somebody in them: the great hook from within, and the house of Horace and Harriet Level, which lies on its side.

**The tale: Let Go** (from level 190). The line of Gethin's isle came up slack one evening, and all he would like to know is whether he left the gate open. One learns how things fall, finds his garden as a ring of reef that is on no chart, and hangs a sign that says FULL on the slack line for a cloud to bite on: it twitches, that is only a nibble, and when it goes down one pulls. The garden comes back, with the gate open, and so the hens got out. It pays 145,000 coins, 115,000 XP and the rod Second Bite. One player alone can do every step.

| Rod           | Level | Price     | What it does                                                                                             |
| ------------- | ----- | --------- | -------------------------------------------------------------------------------------------------------- |
| Counterweight | 186   | 2,200,000 | Within a quarter of either end of the track the bar loses only 40% of what it would                      |
| Second Bite   | 190   | The tale  | A clean catch brings a second fish one time in five                                                      |
| Skyhook       | 190   | 7,000,000 | The twin of the Rose Window: at home in the Dangles, where 27% of its fish are Cloudlit. Asks for a deed |

**The deed for Skyhook, One Fall Through Three:** land one fish that fell through three isles. The first idea was three of them; one is enough, since a deed takes no more, and to hang the isles is the work.

**What it pays** (`pnpm places`, with the best rod of the level): in coins 15% over the middle place at 200, 30% under it at 230 and 11% under at 260. With Skyhook an hour there brings 48,600 coins, as much as its twin brings in the Choir (49,200).

**Its hunt** is the Small Tug: see Hunts. **Left out:** a sea of clouds to sail on, which would need boats, waters and a chart of its own.

### The Sunken Choir

Proposed (task 5.25, first version). Every name is a placeholder.

**Its boss and its hunt** are Clamorne and the Empty Robes: see Bosses and Hunts.

**What it is.** A white temple city that went down in the middle of a song, and has not stopped singing. Only the tip of one tower stands out of the sea: the Spire, with a quay, a shrine, a stall of suits and four people. The city lies under it, off the chart, as seven rooms full of air.

**The way down is a whirlpool** (decided), one on either hand of the Spire, a little apart from its home as it wanders. Three rings: in the outer one every boat gets away, in the middle one it is drawn in, and the black takes it. With a diving suit one lands in the Dry Dock, with the boat on a cradle beside; without, one wakes at the Spire. Nobody loses anything, boat, fish or coin. **Its strength is Proposed:** the middle one of the three of the rough test (task 5.24), which the owner has not played yet. One word changes it, `REAL_STRENGTH` in `packages/content/src/whirlpools.ts`. Once the tale has been begun a bell on a winch goes down and up as often as one likes.

**The song** (`packages/shared/src/choir.ts`) follows from the hour alone, so it is the same for everybody in a sea. Every fourth hour of the game, which is four minutes, the low song (0, 8, 16 o'clock) and the high one (4, 12, 20 o'clock) take turns, and in 20 seconds the water goes across. In the Nave the low song fills the pools of the tenors and basses in the west, the high one those of the trebles and altos in the east, and the side that is dry is a floor to walk on. In the Streets two lanes do the same. Whoever stands on a floor as its water comes is lifted to the step; a line in water that goes comes in with its bait. Every hour one of the four voices is the loudest: fish bite in its pool in 0.7 of the usual wait. Stands with one to four strokes tell the pools apart without the sound. While the water moves, a wall in the Nave gives way.

**Its rooms:** the Dry Dock, the Nave, the Streets, the Foundry, the Rose Room, a crypt under the tenors' floor and the Held Breath behind the wall. The Canvas Suit does for five of them, the Streets and the Rose Room ask for the Brass Suit.

**Its suits.** Canvas, 120,000 coins, or five parts from five harbours (_Five Parts of a Suit_). Brass, 240,000 coins, or two fish of each of the four voices for the bell-founder (_A Bell That Walks_). Both as in section 7.

**Its tale, _The Missing Note_:** the song goes flat by a hair each year. Ten steps lead to the ring where the greatest bell stood, to five sounds from five islands, to a stone singer who was once told that it was loud, and to an eighth verse. It pays 140,000 coins, 110,000 XP and the Spare Verse, and to whoever has finished it the Rose Room shows a chain as thick as a person that goes straight on down.

**Its rods.** The **Rose Window**, 7,000,000 from level 190 for half of the page and one deed (_Pane by Pane_: stand in the Nave as the song changes, twice), leaves more than a third of fish in Choirglass at home and one in twenty elsewhere, and brings up a second fish one time in four. The **Pitch Pipe**, 1,800,000 from level 183, leaves more time to hook. **One Bar Early**, 2,600,000 from level 188 (called The Upbeat until the place of that name), starts the reel with a part of it done. The **Spare Verse** ends the tale.

**What an hour is worth** (`pnpm places`, nothing mastered / everything): with the Rose Window 49,110 / 89,070 coins in the Nave, 44,180 / 82,730 in the rest of the city and 38,440 / 63,760 round the whirlpool, against a target of 58,000, which is as far under it as Stormcrown is under its own. With the Crown Prong, which one has on coming here, 12,480 to 16,240: that rod brings 35,670 at home, where its coat is common, so coming here pays in XP (24,340 against 20,900) until the Rose Window is bought. The prices of these fish were raised by 18%, and by 40% round the whirlpool.

**A town lives there (second round).** Five more people: Lambert Flask, who throws the post into the whirlpool and gets it back; Honora Cushing, who tucks in beds and lamps; Avis Treble, Peregrine, and Number Nine, a snail with a number on his house who hears a hum day and night, which is himself. Five walk about, one with a cat shark on a lead, all of them only where no song brings water. On the Spire hang a mailbox and a board of odd jobs, and a tag that takes a suit says so before it is taken. **The Captains' Cabins** are an inn in the stern of a ship in the Dry Dock.

**Its later tales.** _Who Put Out the Lamps_ is a chain through all five quarters of the Streets: five people have each put out one lamp, for a kind reason or a shy one. Each lamp lit is seen burning by whoever lit it, and with all five the fish of the Streets bite after 0.85 of the wait, for that player. It pays 24,000 coins, 32,000 XP and a title. Four errands: _Just Leaving_, _Number Eight_ (in which one talks him round), _Autumn, Two Jars_ and _Both Ends of a Note_, for 10,000 to 12,000 coins each. The trial is Cecily's long note, in _The Missing Note_, and there is no other.

**On One Breath** is a race: once round a ring of eight gates of buoys with bells, by any boat, without a suit, by the rules of the round of Stormcrown and with times for each boat. Its gates lie outside the reach of both whirlpools, and a run is over as soon as a whirlpool draws the boat, or somebody tows it. Sailing it pays nothing; two quests do, each once, 9,000 coins for a fair time and 14,000 and a title for a swift one.

**The Second Row** (Cyril, at the row book in the Nave) is the fifth crew with five ranks, from Hum to Solo: it asks one to be there as the song changes, to dust the mouths of the stone singers, to stand beside the Third Voice. It gives a hat with a candle, a flag and a tuning fork to hum by, and has no boat. An hour of its work is worth 104 to 105% of one of fishing, and the last rank takes 59 jobs, 5.4 hours (`pnpm crews`).

**Three more crews (task 5.118.3), built on 2026-12-28, Proposed.** All by the rules of those of Lashings, with five ranks, a hat, a flag, something to do with one's hands and no boat; work pays 105 to 107% of fishing at that level, and the last rank takes 51 to 59 jobs, as its neighbours do (`pnpm crews`). **The Kettle Round** on Frostspire brings something hot from hut to hut, and gives a tea cosy and a kettle. **The Night Gardeners** are the plants of the Night Bed on Swelter, who believe that they look after the gardeners, and give a flowerpot and a watering can. **The Quiet Survey** on Old Daylight counts the beasts without their looking up, and gives a hat of ferns and a small flag.

**The draught** (task 5.123.4, proposed). Once a player has lit a lamp in that tale, a draught may put it out again, one at a time, while they are in the Streets. Whoever lights it is paid eight minutes of earning once a day and one minute after that, at most every four minutes, and for three minutes fish within 18 metres of it bite after 0.7 of the wait, for everybody.

**The Upbeat** (15 to 45, at 94, 703; task 5.123.4, proposed): three islets at the rim of the Choir's water under a black cloud that turns and never begins. It rains on them, and in the middle, on the podium, it does not. There the water hums for three hours of every four. Any rod will do, so a first boat has something here. Five fish of its own, and Ambrose Tacet, second cymbal, who has waited eleven years to be waved in. An hour there is worth -9% to +2% in coins and -2% to -14% in XP beside places of its levels (`pnpm places`). It has the same name as one of the rods above; either may be renamed.

**Calmer by lamplight** (task 5.123.4, proposed). Each water of the Streets belongs to the lamp nearest to it. Where a player has lit that lamp, and no draught has it out, fish settle on their line: every 2.5 seconds on the bar, with a hand at the reel, make it 7% wider, up to three times, and never wider than the widest bar there is. A slip only stops the count. The room says so before the fight, and both reckon it alike. With the Rose Window all five fish there are landed either way, as they were before; what grows is how many come in cleanly, and most for slow hands: Home-by-Dark Shark goes from 31% to 98%, the others by up to 6 points (200 fights each). With the Pitch Pipe it goes from 3% to 63%. No fight without a lit lamp has changed.

**The back way in** (task 5.123.4, proposed). In the Lamps under the _Half-Pint_ five small buoys that never went out lead from the Early Light past the rose to an arch. There one gets out into the high street, if everybody aboard has a Brass Suit. She does not wait there: one goes home by the bell in the Dry Dock.

**From the design, elsewhere:** The Plughole and the Rehearsal stand since task 5.26: see the Undertow below. Its boss and its hunts are tasks of their own.

### The Godsdeep

Proposed (task 5.27, first version). Every name is a placeholder.

**What it is.** The hole at the bottom of the sea, in which a great fisherman sat down one evening and nodded off. Above it floats **Soundings**, a town of rafts round a square of water with forty lines hanging into it; the ledges lie under it, off the chart, as six rooms.

**The way down is a cage** on a rope, for everybody. Without the Pressure Suit one has a breath of fifteen seconds to look about and wakes at the shrine of the town; nobody fishes on a held breath. With it one stays as long as one likes.

**A line is let down as deep as one likes** (`packages/shared/src/deep.ts`, and the room's `Deep.ts`, which decides). Over a lip the time a cast is held is no width but a depth, and a gauge beside the bobber shows the marks as they pass:

| From                  | Marks on its gauge                 | Waters                                      |
| --------------------- | ---------------------------------- | ------------------------------------------- |
| The hole in Soundings | Day 40 m, Dusk 100 m               | The First Rope, the Last Daylight           |
| The lip of the ledge  | Dusk 100 m, Table 300 m, Ink 900 m | The Last Daylight, the Table Water, the Ink |
| The brink in the Ink  | Ink 900 m, His 2,000 m             | The Ink, His Water                          |

Each mark further down takes a second to let out, has fish wait 12% longer and takes 4% from the start of the reel, so deep is a choice and not simply better.

**A light that answers.** In the Ink a light that is not one's own goes round six places by the clock of the world, and stays three quarters of an hour of the game at each. A line laid beside it waits 0.7 of the usual time.

**Its rooms:** the Lamp Ledge, the Long Table, the Ink, the Tackle Box, the Bedside and a fold in his coat. The Bedside lets in whoever has stood through a fight with the Weatherback, won or lost: such a door is data (`opens: { fought }`), so a later boss can be asked for in the same way.

**Its suit.** The Pressure Suit, 320,000 coins, or riveted at a workbench from three Star-Iron, twelve Old Ice, ten Tarred Twine and 30,000 coins. As in section 7.

**Its tale, _How Deep Is It_:** the clerk of depths wants five numbers and is given a wrong one each time. Ten steps lead to an old man who has been at the bottom, to eight little islands that rolled out of a tackle box, and to whoever owns it. It pays 190,000 coins, 150,000 XP and the rod Not Today.

**Its rods.** The **Night Light**, 14,000,000 from level 245 for half of the page and one deed (_A Light Left On_: stand still in the Ink for forty seconds, land one fish there by night), leaves 31 fish in a hundred in Nightlit at home and one in twenty elsewhere, brings up a second fish one time in four, and heavier ones. The **Dead Weight**, 3,400,000 from level 238. The **Wick**, 4,600,000 from level 244. **Not Today** ends the tale. No rod is steadier than Control 34: past that, easy fish land themselves too often (`reel.test.ts`).

**What an hour is worth** (`pnpm places`, nothing mastered / everything): with the Night Light 82,720 / 139,110 coins against a target of 80,000, and 37,470 XP. With the Rose Window, which one has on coming here, 28,980: that rod brings 44,000 to 49,000 at home, where its coat is common, so coming here pays in XP (34,090 against 28,460) until the Night Light is bought.

**What the climb pays for it** (`pnpm economy`, with this area in it): the collector is at level 300 after 309 hours and the fisher after 361, and **neither has the Night Light by then**. The collector buys the Rose Window at level 298, and the fisher puts the coins into tanks before it. Whoever wants the rod has to save for it past the last level, or leave other things out, so its 14 million, proposed long before, is a question for the owner. The tables of section 11 are from before this area. The script used to pay out every quest by level 95, which with the late tales lifted a player of level 20 to 95 in an hour; it now pays a late quest at its own level.

**The town whispers,** because somebody sleeps below. Wilhelmina Drop lets the post down on a line, Jot (nine) listens for a coin she dropped at five, Thomasina Berth keeps the Level Bunks, whose beds hang by one bolt, and Caspar Lull has fished for fourteen years without waking anything. Six more walk about in felt slippers. The crew of the town, the **Soft Soles**, see to it that nothing bangs: five ranks, all on deck and with no suit, for a title, a felt cap, a flag and an ear trumpet to listen at the deck with. **The round of the rope** goes once round the town, the shortest of the three rounds.

**Wakeling** is no villain: he is tired and polite. He has written forty letters about the breathing and means to cut the line. One looks into his four complaints and the line itself, and answers them in five rounds at the Bedside; then he holds the line himself, and falls asleep. _Kindly Disregard_ pays 38,000 coins, 46,000 XP and a title. The picture does not go dark in the talk, as first proposed: he says that hours go by.

**The Draught** lies behind the Long Table. Under the hem of the blanket it blows: fish there wait 0.8 of the time and luck is 1.25 times (within the cap), but 8% of the reel is gone at the start. Five pins tuck it in for the errand, and afterwards everybody chooses for themselves, with the corner. **The Dormitory** lies beyond the Ink: seven anglerfish snore for 4.4 seconds and hush for 2.8. Whoever walks in the hush is put back at the door and loses nothing else. The room decides it from the hour of the world, and hears nobody while its clock stands or runs fast. Behind it is Number Eight, Wakeling's room.

**What the town pays** is by the time it takes, at 29,000 coins and 34,000 XP an hour (`pnpm places`, `pnpm jobs`).

**The Paintbox (task 5.123.3, proposed, built)** lies between the Ink and the Dormitory: after the dark, and before the quiet, a rest. The smallest of the eight washed the brushes here. Six colours lie round a basin like slices of a cake, with the water they were rinsed in at the middle, and the colour under the bobber decides who bites. It has seven fish.

**Left:** Wakeling's flat and his passage on Long Legs (5.116.2).

### The Undertow: the Plughole, the Rehearsal and the Upright Fleet

Proposed, and built as a first version (task 5.26). What the sinking of the city left behind: three places for levels 170 to 260, one area in the book with 31 fish. They hold no rod and no bait. The room decides all of it.

- **The Plughole.** The sea runs down a tiled hole and never fills it. A stair goes down behind the water to three landings, and one casts into the falling wall itself; each landing has other fish. Every fish out of the wall, whoever lands it, brings up one link of a chain. At six links anybody on the middle landing may pull the plug. Then the last stair is dry for four minutes, with the best fish of the place at the bottom. When the water comes back, whoever is down there is set on the landing, damp and unharmed. The drain in the floor leads to the Upright Fleet, for whoever wears a suit. Odile Bung minds the plug and looks for the culprit.
- **The Rehearsal.** A practice room of the drowned city with three pipes over a humming pool. Strike one, and the pool plays four notes that begin with it, others each time; strike them back, and that voice is loud for 200 seconds, for this player alone. Each voice has its own fish. A tune of five notes, painted on the wall in small pictures, brings all three voices at once. A wrong note costs nothing: the pool plays the tune again. The pipes light as they sound and each is named on the button, so it plays the same without sound. Crispin Breve has rehearsed four bars for a long time.
- **The Upright Fleet.** Three ships hang on their anchor chains, bows up, with their lamps lit. A capstan each hauls them up by a deck: the galley, the cabins or the hold is at the water, and the windows that are there say who bites. With all three at the same deck the flags go up between them for three minutes, for everybody there, with fish of their own. A ship that was just hauled stays put for 20 seconds while somebody else fishes there, so that nobody's line is pulled in over and over. There are no ghosts, as decided: they belong to Lashings. One comes by the lift of the drowned city or by the drain of the Plughole, and always gets out by the lift.

**The Lantern Drift** (built 2026-12-27; all of it proposed until the owner has played it). Young jellies take themselves for the street lamps of the drowned city and go east every night to meet the sun. With them goes a raft of eleven front doors, and Lucan Tapers, who lit the lamps of one street of that city.

- **When and where.** It comes at 20:30 and goes at 5:30, and does a third of its way (`DRIFT_WAY`) in a night, so it crosses the sea in three nights: far in the west, south of home, far in the south-east. The notice board says which it is tonight, the chart has a sign for it while it is out, and arrows point to it at sea. Where it is follows from the hour and the night of the room, so two seas may have it in two places.
- **One casts onto something.** A bobber that comes down on a light lies in other water than one between the lights, with better fish. A light that gave a fish is dim for 40 seconds (60 for one set down), so one goes from light to light. No other place asks where exactly a bobber falls.
- **A light a night.** From the rack every player may set one light down on the water each night, for nothing. It burns until dawn, for everybody, and has the best water of the place. There is room for eight; when all are taken, the new one takes the place of the oldest.
- **At dawn.** A bell and words a minute before. It waits up to a minute for whoever has a fish on the line. Then whoever has a boat tied up sits in it, where it lay, and everybody else stands on a dock they know. Nothing is lost, and an errand keeps its count for another night. Whoever reloads or loses the connection comes back as from Raftmarket.
- **Fish:** seven, for levels 130 to 230: Gutter Gurnard and Lamplit Sprat (common), Unlit Eel, Night-shift Bream, Last Tram, Window Seat (epic) and the Early Sun (legendary).
- **Errand:** One Street Long: set a light down, land three fish from under the lights and one by a light that was set down. 9,000 coins, 9,500 XP, 16 Silver Minnow and the title Lit Till Dawn. **Hidden:** one of the doors underfoot has a slot for letters.
- **Measured** with `pnpm places`: at level 140 it pays 17,000 coins and 22,900 XP an hour, 30% above the middle place of that level, which is what being there for nine hours of the day may bring; at 200 as much as the middle place, and at 230 26% fewer coins and 2% less XP.

With it 5.26 is whole.

**Enough** (task 5.123.2, built 2026-12-27; all of it proposed until the owner has played it). An island where everything is gold: the grass, the crabs, the cow, the water. One man lives there, Lionel Plenty, forty years rich, who would give any of it for a potato. Only plain things are worth anything there.

- **The map has five corners,** each from another kind of play, and none before level 130: in the cheek of a rare fish or better of the Stormcrown Isles (6%, certain by the 25th), in the chest of an ordinary map (one in two, certain by the 2nd), in an emptied trap (3%, by the 50th), in the wrapping of a job's pay (one in five, by the 6th), and under the one chair on Skyglass Flats, for whoever looks. Tries are counted with the player and never told. With one corner in hand, the table of Lashings has a second half with the gold map on it, bent like a carpenter's square, and a clue to each corner that is missing. It is laid once and for good.
- **The haze** lies at 400, 1120, far to the south, and can be seen by everybody. It turns a boat round, 30 m off and pointing away. **One laid map aboard is enough for the whole boat:** the others come in as company, may do everything there, and get out by themselves, but not in again. It never acts while somebody aboard has a fish on. Whoever has no boat goes home by a gate to the Moon Basin.
- **The scales** go down for plain fish: a common one weighs 3, an uncommon 2, a rare 1, the island's own plain ones 4 to 12, and gold nothing: the pan goes up and the fish is handed back. 12 a day fill the pan, for about six minutes' worth of XP and 8 Silver Minnow. A full pan still takes what the errand asks for, and pays nothing for it. They never pay a coin, and nothing of gold can be carried off.
- **Fish:** ten, for levels 160 to 230. In the gold: Another Gold One, Eighteen Carp, Heavy Purse, The Golden Mean, Gilt Complex. Behind the island, where water is only water: Grey Comfort, Brown Study, Nothing Special, The Plain Truth, and Quite Enough, a small grey fish that is the rarest of them.
- **Errand:** One Potato: three plain fish on the scales, a potato from the cook of the Half-Made Island, half of it planted in the only earth there is, a plain fish for the other half, and supper. 10,000 coins, 12,000 XP, 20 Silver Minnow and the title Who Had a Potato. **Hidden:** the cow, the well, and what he keeps behind the house.
- **Measured** with `pnpm places`, coins and XP beside the middle place of the level: +47% and +28% at 165, +16% and +7% at 200, -5% and +2% at 230. It is the best place there is around level 165, as it takes the most to get to.

**What a sea shares now and then** (task 5.108, built 2026-12-27; all of it proposed until the owner has played it). Small things that come by the clock at the same time in every sea, while what is done in them belongs to one sea. One player alone can finish each. Whoever only stands by gets nothing but sooner bites. Every pay is a share of what a player of that level earns in an hour, once for each coming, in whichever sea. News of them waits until no fish is on the line.

- **The night of small lights:** one night in two hours. Every fish that anybody lands lets small lights up, in five steps. A step takes 2 fish for one who fishes and 1 more for each other, 12 at the most. Each step takes 3% off everybody's wait until dawn. At the last, whoever landed 4 or more has 6% of an hour, and less for fewer; at dawn it pays for the steps that were done.
- **The cake of many fish:** every two hours for 20 minutes, on a long table west on Lanternquay. It wants 8 different fish, common to rare. One player may put in 3, and one more each minute, so nobody fills it alone at once. Each who helped has 8% of an hour as it is done, or on coming back; whoever comes by has a slice for 2%.
- **Tiny festivals:** every half hour for 8 minutes, one of four in turn: the Feast of Small Fry (fish under 250 g), No Two Alike Day (three kinds), the Fair That Fell Over and the Festival of Dry Socks. Three fish of one's own within 24 m of the pole pay 3% of an hour. All catches together light its five lamps; the wait there is 12% shorter, and 20% with all lit.
- **The Fair That Fell Over** is found broken. Its four parts lie about the south of Lanternquay, one to a pair of hands, and each that is brought back counts as a fish. A part carried for a minute goes back, and does not come to the same hands for another.
- **The joke hour:** the owner calls it on the owner's page, for an hour in every sea: The fish have opinions, Everybody is enormous, or Everybody is little. Each has 1.25 times the luck, under the limit of 2 that all luck of the moment shares.
- **A sound for every rare sky,** once as it comes, with its words for whoever reads sounds.
- **Beside a friend:** 5% more XP for a fish while a friend within 14 m has landed one in the last two and a half minutes, and so has the player. No luck and no price.
- **All of it together** is some 13% of an hour's earnings for whoever goes to everything, and takes time from fishing.

**The Lending Rocks** (task 5.12, built 2026-12-27; all of it proposed until the owner has played it). A library in a sea stack that is itself a stack of books, at 560, 200, with a dock and a small house on top. Eugenia Vellum lends one book at a time. A book is taken from its shelf, laid on the lectern and stepped into, and brought back at the box by the door. A borrowed book stays out over a reload. Whoever is late is told by how many days, and pays nothing. The Swallow, whose road lay straight over the rocks, goes round them now.

**Cards without a heading, Nuisance, Posthaste and the window of the root** (tasks 5.105 and 5.51; all of it proposed until the owner has played it).

- **Twelve cards.** Eugenia Vellum has twelve cards of her index with no name on them. Each tells three to six true things of one fish (its hour, sky, place, size, look), and the fish is one the player has caught. A card is only drawn if its lines leave one fish of the player's book, and any fish of the book that no line speaks against is taken for right. Three cards a day, three names for each. A wrong name says which line it breaks and costs nothing more; the third sends the card back, says which fish it was, and uses up one of the day's three. With fewer than twelve kinds in the book the drawer stays shut, and she says how many are missing. All twelve bring the date stamp, a bobber.
- **Nuisance** turns up at one of eight spots every eight minutes and stays five. It wants two small things or five daft ones, each a gesture, a walk round it or standing still. It pays once each time it comes, and four times a day at most. A wrong or late answer only bores it.
- **Posthaste** is a snail and an explorer who left the well by the lawn eleven years ago and has got eight steps. The player takes him to Gullwing Bar by boat, stands guard while he crosses it, bows to his flag and brings him home, where he finds out what he has had on his back all along. From then on he is an animal of the player's.
- **What One Root gives.** The root lets go of a drop of glass wherever it is followed, six in all, also for those who followed it before. They go into a window on top of the lighthouse, in an order that is each player's own. Shutting it says how many sit right but not which, and after every fourth wrong try one pane sets itself. Once it is right, one player a night in each sea picks an ordinary sky with it, free, and never the same player twice running.

Open for the owner: whether a free sky a night is right beside the shrine, which sells the same skies.

Each book is a room of one colour with one large thing to look at, and its water has a rule of its own:

- **Forty Tunes for One Hand** (rose, one great stone hand over the water; levels 45 to 75): step on one of three stones, and the pool plays a tune of four notes. Played back, it halves the wait for a bite for 80 seconds.
- **A Short History of Bang** (night blue, a cloud on a pulley; 75 to 110): a flash every 24 seconds, its bang one to five seconds later. A count that is right adds 2 to the lamps of one's own pool and a fish adds 1; at 48 the next fish is surely Thunderlit, as the Kiln Isle does it.
- **Mind Your Fingers** (red, a book that is a mouth; 110 to 160): its fish bite pieces off the bar in the reel, three at the most, which heal.
- **Read by a Window** (amber, a window up to the roof; 160 to 230): the light of the window goes round the pool in two hours of the game. Fish bite only where it lies.
- **Errata** (grey and white with red, a table laid for tea on the ceiling; 230 to 300): the rings show where the fish are not. They are opposite, through the middle of the pool, and bite sooner for whoever casts there.

Tunes, counts and lamps are each player's own: nobody can spoil or use another's. **Fish:** 23, four or five to a book, none of them Mythic, since a Mythic needs a move of its own in the reel. **Errand:** Somebody Writes in Them: do as the pencil in the margins says in all five books, and find in the old register who wrote it. 4,000 coins, 4,400 XP, 14 Silver Minnow and the title Who Brings Them Back. **Hidden:** the top of the ladder, the stair to nowhere in Errata, and the trolley outside.

- **Measured** with `pnpm places`, coins and XP beside the middle place of the level: Forty Tunes +6 to +19% coins, Bang +4 to +15%, Mind Your Fingers +15% and +15 to +21% XP, the Window -7 to +6%, Errata -2 to +1% and up to +9% XP. Two stand higher at one level, beside the best that was there: Bang +45% at 110, where the Overlock has +38%, and the Window +39% at 165, where Enough has +43%.

What an hour brings (`pnpm places`, coins and XP, not mastered): at level 200 the Upright Fleet 28,170 and 30,990, the Rehearsal 25,410 and 26,830, the Plughole 23,690 and 28,760, beside Hush's 19,640 and 26,910 and the Choir's 14,310 and 23,250; with the Rose Window the Choir's 44,550 and 27,710 beside the Fleet's 33,260 and 36,560.

### The Late Isles: Hush, the Moon Basin, the Toll Rock and the Toe

Proposed, and built as a first version (task 5.28). Four small places at sea for levels 200 to 300, one area in the book, each with one idea, its own fish and a reason to come back. They hold no rod and no bait. The room decides all of it.

Since 2026-12-31 all four lie on one island, **Nodaway** (see there): Hush, the Moon Basin and the Toll Rock as its districts, and a fallen asteroid in the Toe's place, where one knocks and no longer tickles. What follows is otherwise as it was.

- **Hush.** A white islet with one bare tree. Within its ring nothing is heard, so a bite is a white mark that hops over the bobber, with rings that go on for as long as it bites, and it waits 1.3 times as long: it plays the same with the sound off. Whoever keeps still for 20 seconds fishes the Dead Quiet, with other fish. Perpetua Mumm talks in cards.
- **The Moon Basin.** A silver bowl on a dark hill, dry by day. From 18:00 to 6:00 there is water in it, and tonight's moon lies in the water: eight nights, eight moons, a fish to each. Another day begins at noon, and rooms that open together have the same moon. The board says in how many nights each comes, which is the visible guarantee: never more than eight nights, or 3.2 hours. On the night without a moon the round door is bare, and under it seven moons hang on hooks. One of them may be hung in the basin until the next noon, for oneself alone, so any moon can be had on that night.
- **The Toll Rock.** A rock with a troll's face and five round doors in the ground. For each door it names a common or uncommon fish of another sea, another one each noon. The fish is given up for good, never a favourite, and that door is down for ten minutes for whoever paid, also over a new connection. One door at a time. Behind them is a water of Emberjaw, Lashings, Coral Steps, the Fen or Frostspire, where bites take 0.65 of the wait and Giants are 4 times as likely, up to the cap that holds everywhere. Its fish count for their own area and pay what they pay there.
- **The Toe.** At the other end of the sea from the sleeper of the Godsdeep, one toe sticks out of the blanket, and the Hampers picnic beside it. Whoever tickles it is set down on the jetty. The water round it is odd for two minutes, with fish that come for nothing else, and in the Godsdeep the wait is 0.85 for as long. Then it sleeps for two minutes more.

What an hour brings (`pnpm places`, coins and XP, not mastered): at level 200 Hush 18,830 and 26,050 beside the Choir's 14,180 and 23,010; at 260 the Toe 25,250 and 31,310, the Moon Basin 24,470 and 31,540, Hush 22,260 and 30,770, beside the Godsdeep's 29,220 and 34,460; at 285, with the Night Light, the Paintbox 66,530 and 38,380 beside the Godsdeep's 82,810 and 37,500.

### Lashings

Proposed (tasks 5.67.1, 5.67.3 and 5.116.3): the first of the four large places that are no great area, and the only one that is open from the first boat on. Every name is a placeholder. Its whole design is section 2.2 of `docs/research/m5-more-places.md`. All of it stands in a first version: the ground, the people, the waters, the three crews, hauling (5.67.2), the tavern, the hold and the tale (5.67.4) and the gear (5.67.5).

**What it is.** A town of old pirates who hid everything so well that they have been looking for it ever since, on eleven wrecks tied in a ring, because none of them floats by herself. Where the twelfth should lie is a quay with a sign that points up. She kept sinking, so they hung her over the lagoon, and she drips.

| Part               | Rules             | Breaks it              | What it is                                                                                                                                                               |
| ------------------ | ----------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The Empty Berth    | sunny planks      | flags                  | Where one lands: a pier for boats of every size, a quay round a berth with nothing in it, and Wren, who says what this is                                                |
| The ring           | a hull of its own | lamps in many colours  | Eleven decks joined by bridges: soup, pumps, maps, washing, the fish buyer, rope, the damp one, cranes, a square, a garden, the sleepers. Up a ramp, once round and down |
| The Low Row        | tarred wood       | lit wallpaper, washing | A street of planks at the height of the sea, along sterns that are sawn open, so that one looks into twelve rooms                                                        |
| The Drop           | bottle green      | yellow lamps in it     | The lagoon, with the ship over it. After dark its light comes from lamps under the water                                                                                 |
| The lookout        | open sea          | one bed                | On four masts behind the square, the highest one can stand. Nearly bare                                                                                                  |
| The Dregs, on foot | grey wood         | weed and a green bell  | Over a sunken deck and along a plank, down the keel of a thirteenth ship, whom nobody has ever spoken of. Nearly bare                                                    |

**The first ten minutes.** Masts stand in the sea like the lamps of a lane, and no hazard lies on the way. The camera flies over the ring at the first landing. Wren tells a visitor to go once round and to fish off any edge. Orlo Brack, who is deaf, whispers at the top of his voice about three leaks: three corks, three fish out of the Dregs, 260 coins. The Purser buys fish.

**The people** are ten, old, polite and sorry, and each has one odd thing that they never explain: Wren Orlop has never stood on anything that keeps still; Captain Brack of the Bailers hears no answer; Captain Maybury of the Searchers holds her map upside down; Mercy Windlass pours two cups every evening; Tully Splice will not have the word "nail" said; Nettie Broadbowl cooks for the living and the dead out of one pot; and the Purser, a parrot, keeps his captain's cabin quiet, who has been dead for nine years. Nobody has told him. Dot Lately, who is late, stands at the third gangway; Jethro Knockdown suffers behind his barrow; and Kek, a gull, is the customs.

**What moves:** the ship sways in steps, more in a wind, and thins out to a scatter of pixels when somebody walks behind her; a candle goes from window to window in her; she drips; smoke, steam, gulls, a pump, washing and a bell. Nothing of this decides anything, so the room is never asked.

**The three crews (built, task 5.67.3; the owner chose crews in the manner of Fisch's pirates, open from the start).** The Bailers keep the town up, the Searchers look for what they hid, and the Overdue died owing. Each has five ranks with a title: Damp, Bailer, Stopper, Plank, Never Sunk; Blinker, Digger, Cornered, Getting Warmer, Found It; Late, Later, Long Overdue, Written Off, Quits. **Trust only grows,** nothing is bought with it, and work for one crew takes nothing away with another, so all three can be finished. The first two have work for anybody from the first landing. The third gangway is let down only for whoever has the last rank with both.

Three jobs lie open with each crew, drawn from 11 to 20 that suit the rank, and one a day may be changed. A job done is paid at once, wherever it ends, and another lies in its place, also after the last rank. What the ranks give, beside the title: a hat, the crew's flag for one's boats, a tool of no power (a bucket, the map, a mug, as emotes that everybody sees) and a ship: the Patch, which is driven by what she pumps out; Eleven Paces, with a crane in the bow; and the Late Arrival, which one sees through and which leaves no wake. None is the fastest of her size.

A job pays what fishing would have brought in the time it takes away from it, in the farthest area the player fishes in, and a fifth of that for the fishing in it (`pnpm crews`, with minutes that are guesses from the distances):

| Crew      | Beside an hour of fishing | Jobs and hours of work to the last rank |
| --------- | ------------------------- | --------------------------------------- |
| Bailers   | 105 to 108%               | 44 jobs, 4 hours                        |
| Searchers | 103 to 108%               | 60 jobs, 9 hours                        |
| Overdue   | 104 to 108%               | 53 jobs, 11 hours                       |

The design said 25, 35 and 35 jobs in 6, 15 and 25 hours. Jobs came out shorter than that, so there are more of them and fewer hours.

**Hauling (built, task 5.67.2, Proposed).** What only this town has to do. Mercy Windlass lets anybody work the small grab, and whoever holds a rod of 1,500 kg the great one; any boat may let a grab down at four spots round the town, where the water rings. The grab takes hold of four to six things, and the tray they lie on is wound up by one hand: **winding brings it up and makes it swing, waiting calms it, and what slides off is lost.** What is still on it at the top is kept: scrap for coins and XP by what an hour of fishing brings that player, biscuit, a plain part, a teapot with a fish of the Drop in it, or the corner of a map. Whoever only winds keeps about a third.

A corner is in every third haul or sooner, and certain after two without one, until all four are there. They are laid together on Captain Maybury's table: a touch takes one up, another turns it. The map has its cross on one of seven islands the player has been on, where one digs, or in open water, where the chest comes up on a tray from the boat. A chest holds what twelve minutes of fishing bring, three plain parts and 15 biscuits, and the grab finds no corners for 20 hours after one. Nothing of it is ever sold for money, and the room alone decides what is in it.

The owner has not played the three trays of 5.65.3 yet. This one is the second of them, winding, as the nearest to what Fisch has a player do with a rod; `way` in `packages/content/src/grab.ts` changes it.

**Its gear (task 5.67.5, Proposed).** Tully Splice sells it from a chalk mat, on the ship with no nails.

| Rod         | How it is had                                                      | What only it does                                                                                                                                                         |
| ----------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Long Splice | The end of the tale Owing                                          | Once for each fish, one that got away may be taken up again within 8 seconds, with the reel 15% fuller                                                                    |
| Grabble     | 440,000 coins, level 84                                            | Holds 160 tonnes, and at the grabs all but corners and chests counts twice                                                                                                |
| Jury Rig    | 800,000 coins, level 98, half the page, the deed Seven of Anything | Seven things tied together, each with a gift of its own; every fish hands on to the next. Barnacled for 20% of plain fish. The twin of the Hundredheat: nobody needs both |

The Ship's Biscuit (8 coins, level 20) brings some luck, and half the bites leave it on the hook.

An hour with the Jury Rig in Mistmere Fen, over all seven of its pieces, brings 18,100 coins and 16,600 XP beside the Hundredheat's 18,500 and 15,300. The Grabble and the Long Splice stay under the main rods of their levels, 10,300 and 7,500 coins there; the second try of the Long Splice is not in that number. No older rod changed.

**Jethro Knockdown (task 5.116.3).** Three things lie on his barrow for eight hours, bait and crafting parts, each player's own. He looks into one's purse first: his price is 1.4 times what a thing is worth for an empty one and 2.2 times for a full one. One offers less, politely, cheekily or rudely; the lower, the more he gives way and the less he can bear, and one word too many has him cover the barrow until the next. Whoever turns to go is called back once, for less. The least he takes does not go by the purse, and his face says how near he is to the end. All of it is drawn once and saved, so coming back changes nothing, and nothing he sells can be sold on for coins. Paying what he asks costs 140 to 220% of the usual price; four polite offers bring it to 92% for a poor player and 143% for a rich one. Ten bargains earn his gold tooth as a bobber.

**The Purser** is told at last, in a tale that Wren begins, and it turns out that he knew. He comes along on a shoulder to four places his captain liked, and after that for twenty minutes whenever he is asked, with remarks.

**What an hour there is worth** (`pnpm places`): fishing alone, a sixth to a fifth under the middle of the places for the same levels. The grabs come on top of it, and what a haul brings follows the best water its player fishes in, not this one.

### The Ember Isles

**Proposed (task 4.11), and built as a first version.** Two places that belong to the giant of Emberjaw: one is his drool and the other his lungs.

- **Slagwater Cut,** in the sea to the west of him, for levels 60 to 85. A path of black stone with lava on one side and sea on the other, each a step away, so that one picture is red above and blue below. **The crust opens and closes.** The lava lies under set slag with eight small cracks in it. A crack glows for a quarter of a minute, parts, stays open for 72 seconds, goes dull and creeps shut for the last quarter of a minute, and one opens as another shuts, so that from anywhere on the path there is one within a few steps. A cast has to land in an open one; on the crust it is refused, with a line that says why, and costs nothing. If a crack shuts on a line that is waiting, the line comes in with its bait; with a fish on it stays open until that is over. **The Grin,** a long crack in the middle that smiles, opens at two and at eight, morning and evening, for a minute and a half, and two fish come to nothing else.
  - **For whoever has no rod for lava:** the slag runs under the path in four gutters and drips into the sea, at one spot after another. The water there is warm for three quarters of a minute, with a column of steam over it, and fish bite after 0.65 of the wait. Crispin Scaldwell, who reads the crust, asks first for three fish out of the sea, with any rod, and gives the bobber Slag Cork; only his second errand asks for a fish from the Grin.
  - One drip that never fell stands at the end of the path, and is a hidden place.
- **The Bellows,** the inside of his chest, off every chart, for levels 70 to 95. The way in is a hatch by the town's forge, which opens to whoever has half of the Caldera's page and then stays open to them for good, however long the page grows. **He breathes, once in three minutes.** Breathing in, the lava sinks for 78 seconds and uncovers ledges, out to his breastbone and on to a shelf under his heart. A deep sound warns a quarter of a minute before he breathes out. Then the lava rises, and the great fish come with it, one of them only under the heart. Whoever is still on a ledge is set back at the door by a hot gust, and that is the worst that can happen; with a fish on, the ledge holds until it is over. The breastbone and the shelf are never covered, so a breath can be sat out on either. The ladder by the door is always there, and whoever loses the connection for good starts at the quay.
  - Beside the door lies a pool of what he breathes out, clear water for any rod, with two fish of its own.
  - Phyllida Rales, who looks after his chest, asks to have it listened to from the front, and for two fish of the risen fire. She gives the rod **Held Breath,** heat-proof (Lure 28, Luck 86, Control 20, Calm 22, 6,000 kg, counted as worth 70,000 coins): a fish that is let slip gets away from it four tenths slower, which no other rod does, and in the rest it stays behind the Ferrypole Rod. A rowing boat that he once swallowed is a hidden place.

All of it follows from the hour of the day, so it is the same for everybody and nothing is sent.

### The Far Isles

**Proposed (task 4.5), and built as a first version.** Farther out, for levels 22 to 50 or so, none of them locked by level.

- **Skyglass Flats,** far out to the south-east. A white salt pan with a hand of water on it, so still that it holds the sky: clouds by day, the colours of dusk, stars and the moon by night, and everybody in it the wrong way up. **Fish are seen before the cast,** as shadows on the salt. There are three kinds, which say how big a fish is and how it swims, and several fish share each. Which one it is, nobody knows until it is landed, not even the room: it is rolled by the rod, bait and luck of whoever the shadow turned to. Somebody running sends shadows off, walking softly (Shift, or a small push of the stick) keeps them at a distance, and standing still is forgotten. A bobber put down ahead of a shadow has it, and it bites after about a quarter of the usual wait; one dropped on it frightens it; one that none turns to waits a third longer than elsewhere. A shadow belongs to one line at a time. All three kinds bring much the same coins, so the choice is of a fish and not of a price. Holding to charge turns the player with the shadow before them, and the mark on the water grows when one would turn to it. Sorrel Panning, who rakes the salt, asks for one of each shadow and gives a bobber, the Drop of Sky.
- **The Low Hold,** inside the wreck at Brokenback Reef, off every chart. The hatch in its deck is locked, and the key lies in the first, second or third buried chest a player digs up, by who they are and never later. **Light your lamp or put it out:** two fish come only to a lit one and two only to the dark. The lamp is each player's own, so nobody spoils another's fishing; others see it burn. The ladder is always there, and a player who loses the connection for good starts at the quay again like everybody.

### The Ember Isles

**Proposed (task 4.12), and built as a first version.** The small places round Emberjaw Caldera, for levels 45 to 115, none of them locked. What ties them to the Caldera is one more reason to go there and never the only way.

- **Glasswrack.** Black sand where lightning left trees of green glass, and a bowl of it, thrown up like a splash, that holds water. **Blow your own bobber** at Lettice Gaffer's kiln: a fish gives the glass its colour (12), a crafting part the shape (8) and a bait what sits in the bubble inside (7), so 672 in all. Nothing about it is luck. What will come out is drawn at the top of the panel before anything is paid, and the room works it out again by the same rule. It costs the three and 2,400 coins. With a live coal of one's own in the fire, for good, it costs 800 (_A Coal That Kept_). Favourites, Shiny and Blessed fish and those in a coat are never melted. A blown bobber is only a look, others see it, and it cannot be traded.
- **Cinderbloom Beds.** A walled garden in warm grey ash with flowers that are half ember, and beside its pool **a bed for each player.** Everybody sees their own there. Any fish in the bag gives a loose scale and is none the worse. How rare it is decides the flower: a Sootpoppy from a Common or Uncommon one in an hour and a half, a Wickbell from a Rare one in 4, a Cinderposy from an Epic one in 8, a Kindlecrown from a Legendary or Mythic one in 16. The petals take the fish's colours. It grows by the real clock, also while its player is away, waits for ever once it is out, and nothing makes it faster. While it is out the pool brings its one visitor, for certain, to its owner alone; once that is landed the bed is free. One that gets away comes back. Fennimore Tilth asks to have the bed cleared first (_Room for One More_), then who the first three callers are (_Three Callers_, the Late Bloom bobber).
- **Kitehook Bluff.** A headland with a sea of cloud at its foot, washing and kites on lines, and a horn of rock they are tied to. **The bait hangs from a kite.** The same button as everywhere: hold, and string runs out and the kite climbs through three layers; let go, and it stays. Hold on, and it comes down and goes up again. Low on the cloud, over it and high over it are waters of their own. A gauge by the player's side shows the layer, and the bait's shadow lies on the cloud. The player turns to the cloud by themselves, so one thumb does all of it. After that the wait, the bite and the reel are as anywhere. A strong wind takes the string out faster; nothing else about the wind matters, on purpose: steering as well was one thing too many for a phone. Swithin Spool lends the kite, and _Three Heights_ makes it the player's own, with a face, and gives the Runaway Kite bobber. He sells the **Highflier Rod** (90,000): each clean catch in a row brings the next bite sooner. Dorcas Mangle buys fish and has lost some washing.

Each has something hidden.

### Hazards

**Decided:** mild, with a small setback. Cold, heat, deep water and storms can knock a player out. They wake at the nearest shrine and keep everything. A fish on the line at that moment is lost. Gear such as warm clothing and diving equipment removes the hazard, which is what makes gear gates matter.

**One rule for cold, storm and depth (task 5.4).** Decided 2026-12-23: anybody may sail to a late area and see its shore and town; gear bought for coins, in grades, opens the rest; a diving suit reaches a depth for good, with no bar of air; whoever goes on without it wakes at the nearest shrine with everything. Built as a first version, and proposed where not decided:

- **With the gear the hazard is not there.** Nothing runs down, wears out or has to be put on. It goes on by itself where it is needed, over whatever is worn, and others see it. "Wear" in the bag keeps it on everywhere.
- **Without it, lines and no clocks.** At the line a sentence says what is missing, where it is sold and for how much. The player's own figure shows it, to others too: shivering and smoking breath, staggering bent into the wind, or a held nose and bubbles. The edge of the picture closes in three plain steps over 15 seconds. Turning back undoes all of it in three. So one can run in for 12 seconds and see what is there.
- **What the room makes of odd cases.** A deck is shelter, unless a zone says that it reaches the sea. Whoever was put there by the room, or dropped out while standing there, has the same seconds; dropping out does not start them afresh. Nobody can cast there, so no fish is lost to the cold. A trade ends as it does when two walk apart. In the lair of a boss only the boss counts.
- **The gear and its prices,** a proposal, by the targets of an hour's fishing in section 7. The study that they come from had 150,000 to 3 million, from targets that no rod could have reached; the hours are about the same:

| Gear          | Against, grade | Where            | Coins   | Fishing there | The other way                                       |
| ------------- | -------------- | ---------------- | ------- | ------------- | --------------------------------------------------- |
| Felted Coat   | Cold, 1        | Frostspire Reach | 40,000  | 1.3 h         | Sewn at the workbench from down, and 5,000 coins    |
| Down Suit     | Cold, 2        | Frostspire Reach | 70,000  | 2.3 h         | A quest of the bone-carver                          |
| Oilskins      | Storm, 1       | Stormcrown Isles | 80,000  | 1.9 h         | A quest: ring the bell for 20 seventh waves         |
| Glass Clogs   | Storm, 2       | Stormcrown Isles | 150,000 | 3.6 h         | Blown from glass that lightning leaves in the sand  |
| Canvas Suit   | Depth, 1       | The Sunken Choir | 120,000 | 2.1 h         | Five parts of an old suit, never later than a third |
| Brass Suit    | Depth, 2       | The Sunken Choir | 240,000 | 4.1 h         | A quest of the bell-founder                         |
| Pressure Suit | Depth, 3       | The Godsdeep     | 320,000 | 4 h           | Riveted from rare parts, and 30,000 coins           |

Together about a million: a toll, and rods stay the goal, at 1.6 to 14 million each. No level is asked. The other ways can be written as data, and come with the parts and people of each area.

- **Three more pieces** of the study, an Iron Nose for thin ice, Fins, and a Sounding Lamp for the dark ledge, guard against nothing and come with the areas that need them.

### Time, weather and seasons

**Decided** by the owner in task 2.7.

| Clock         | Length                                                                                           | Scope                |
| ------------- | ------------------------------------------------------------------------------------------------ | -------------------- |
| Day and night | 24 minutes                                                                                       | Per server           |
| Weather       | Changes at dawn (5:00) and dusk (18:00), about every 12 minutes                                  | Per server           |
| Season        | 9 hours 40 minutes, so someone who plays at the same hour every day meets all four within 5 days | Same on every server |

**Every weather does something,** to the whole island alike. Numbers are proposed.

| Weather         | How often                       | What it does                                            |
| --------------- | ------------------------------- | ------------------------------------------------------- |
| Clear           | About a third of the time       | Fish fight a little calmer                              |
| Rain            | A fifth                         | Bites come 10% sooner                                   |
| Fog             | A sixth                         | Coats a quarter likelier                                |
| Wind            | A sixth                         | Giants twice as likely                                  |
| Storm           | A tenth                         | Luck 1.25 times, but fish fight harder                  |
| Rainbow         | Some days after rain or a storm | Luck 1.5 times, Shiny twice as likely, the Rainbow coat |
| Eclipse         | A rare day                      | Luck 1.5 times, Solar 20 times as likely                |
| Falling stars   | A rare night                    | Luck 1.5 times, the Stardust coat                       |
| Northern lights | A rare night                    | Luck 1.5 times, Aurora 10 times as likely               |

- The four rare ones come once in two to three hours of play between them, last one day or one night, and are told to the island in chat and by a banner. They were chosen after Fisch's weathers; its luck of 7 to 9 times is above our limit of 2 and was not copied, nor was its rainbow making fish sell for more, because every merchant pays the same fixed price and players would hoard for it.
- **Weather's luck is inside the 2 times limit** on temporary luck that offerings and events will share.
- **Decided:** a rainbow is seen as light shafts in its colours, and the northern lights as their reflection in the sea. Nothing in the sky is drawn as a picture that follows the player.
- **Forecast.** The player panel shows the weather and season beside the time. The notice board shows the next three changes, what each does, and when the season turns. A rare weather is never forecast.
- **Sound.** Soft rain while it rains and thunder a few times in a storm, under the ambience volume. Fog and wind make no sound.
- **Decided: seasons are a light touch.** Petals drift in spring, seeds in summer, leaves in autumn and snow in winter, with a faint tint to the light. The island is not recoloured and gets no seasonal props: each area to come has a theme of its own that such dressing could fight with, and the big dressing-up is kept for events of the real year (below).

### Festivals

**Decided:** yearly events that return every year. **Proposed:** four festivals a year, each about two weeks, with their own fish and cosmetics. Anything missed can be earned the next year. The first festival comes after launch.

**Built (task 5.53), Proposed in all its particulars: Shut Till June,** 12 to 27 June, two weekends and the days about them. The south beach of Lanternquay was shut till June; it is June, and nobody knows what one does on a beach. Its rules, which hold for every festival after it:

- **Dates alone begin and end it,** the same everywhere in the world (UTC), worked out alike by room and page. A week before, whoever comes is told that somebody is dusting the beach.
- **No money of its own and no random box.** Its stall sells a bobber (1,200 coins), a decoration (2,400) and a hat (3,000) for ordinary coins.
- **One thing built together:** each fish landed at home brings up a load of sand, at most six in one's hands. The Long Castle takes 10 loads for one player and 6 more for each other, at most 60, stands four minutes and is begun again. Whoever helped with one has 12 shrimp, once a day; the second, fourth and sixth day of help, counted over all years, bring a small castle for a tank, a bobber and a rubber ring to wear. Six of sixteen days are enough, so nobody has to come daily.
- **Five fish** that bite only then, in the waters of the town. They have a page of their own that no other page, rod or level asks for, and they add no luck.
- **What is had is kept.** The game says nothing of a next year, as nobody is promised one (section 2); its dates do return each year.
- **The dress covers nothing** that a new player needs. A test walks to everybody and everything with it laid out.

**Built (task 5.124.2), Proposed in all their particulars: the other three of the year,** sixteen days each, under the same rules and at the same prices as June, and clear of one another. None is named after a holiday anybody keeps. Each has one small thing to do that the others do not have, paid in bait alone:

- **Who's There,** 18 October to 2 November, in the west wood. Doors stand there with no houses, and whatever is behind them is very polite. **Knock, Knock:** one knocks at any of six doors, it knocks back two to five times, and whoever answers with as many has it opened, once a day each, for three shrimp. The knocks are written as well as heard. A ghost who has come as a ghost keeps the stall, Not a Disguise. Built together: the Long Simmer. Fish: Knocking Gurnard, Somebody in a Sheet, Pumpkin Lumpsucker, Creaking Hinge, Nobody There.
- **Seconds,** 14 to 29 November, the long supper. The table begins in the harbour lane, goes round the corner and has an empty chair beside every full one. **Pass the Salt:** six guests from other towns are not speaking to each other, so somebody has to carry it from one to the next, in their order, once a day, for twelve shrimp at the end. Stall: the Sideboard. Built together: the Deep Dish. Fish: Offered Again, Gravy Goby, Crusted Turbot, Reach-Across Eel, The Late Guest.
- **Little Muffling,** 20 December to 4 January, on the south lawn. Snow on the roofs and the grass, and everybody has knitted for everybody without measuring. **The Twenty-Four Doors:** a cupboard with a door for each day so far, in any order, each with a line and a little bait. There are sixteen days; the joiner was paid by the door. A day missed is not lost while it lasts. A train of toys goes round the muffler. Stall: Wool, Mostly. Built together: the Long Muffler. Fish: Muffled Ling, Itchy Jumper, Snowed Under, One-Size Wrasse, The Twenty-Fifth Door.

**Proposed:** the game's own season goes on as ever. While one of the three lasts, only the air over Lanternquay has the leaves or the snow of its season; what bites follows the season that the room keeps.

**Decided:** there will be events that follow the real year, Christmas among them, and they are where the island is dressed up. The game's own season turns every 9 hours 40 minutes and would often disagree with one, so each such event may need to hold the season while it lasts; that is to be chosen when the first is built.

### Offerings

**Decided:** players can change the world for everyone on their server.

**Decided (2026-12-22):** offerings at the Fen's shrine also fill the meter that wakes its boss.

**Proposed form:** each area's shrine accepts an offering of coins or specific fish. An offering can set the weather, skip to night or day, call a rare weather, or raise the boss meter. Each effect has a cooldown shared by the server, and the same effect cannot be stacked. The server announces who made the offering. Offerings are a main coin sink, and the buyer is seen as generous.

**Proposed (task 5.85), and built:** a rare sky is everybody's until it is over. While a rainbow, an eclipse, falling stars or the northern lights last, whether they came by themselves or were wished for, no other weather, no dawn and no dusk can be bought; the shrine says so and for how many minutes. Another rare sky can still be paid for, and comes after.

Prices must be set against real income data. Fisch cut some of its equivalent prices by about 97% after a year.

### Boats and gear

- **Decided:** a boat is bought once, kept for good, and summoned at any dock. It cannot be damaged or lost.
- Boats are a second progression path, by owning better ones. **Decided (2026-12-22):** no upgrades for now, more boats instead; upgrades can come with crafting in milestone 3. A boat has no hold and adds no bag space.
- **The fleet (decided 2026-12-22, task 2.8):** four groups of three, every one a Blender model of Fishly's own. Their names, prices and numbers are proposals, in `packages/content/src/boats.ts`.

| Boat            | Group   | How to get it                          | Speed   | Aboard |
| --------------- | ------- | -------------------------------------- | ------- | ------ |
| Rowboat         | Working | 1,500 coins, level 5                   | 4 m/s   | 2      |
| Sailing Skiff   | Working | 8,000 coins, level 12                  | 6 m/s   | 2      |
| Outrigger Canoe | Fast    | 25,000 coins, level 20                 | 7.5 m/s | 2      |
| Fishing Boat    | Working | 40,000 coins, level 30                 | 6.5 m/s | 4      |
| Catamaran       | Fast    | 120,000 coins, level 45                | 9 m/s   | 3      |
| Ketch           | Deck    | 200,000 coins, level 60                | 6 m/s   | 6      |
| Racing Cutter   | Fast    | 500,000 coins, level 90                | 11 m/s  | 3      |
| Paddle Steamer  | Deck    | 900,000 coins, level 130               | 6.5 m/s | 8      |
| Old Galleon     | Deck    | 3,000,000 coins, level 180             | 5.5 m/s | 10     |
| Barrel Raft     | Odd     | Earned: 500 catches                    | 3.4 m/s | 2      |
| Bathtub         | Odd     | Earned: a giant of 8 different species | 4.2 m/s | 1      |
| Paper Ship      | Odd     | Earned: the Lanternquay page finished  | 5 m/s   | 2      |

- **Getting one (decided):** coins at a set level from Hattie Oakum, the shipwright by the boat dock; the odd ones by feats and never for sale. Boats are never sold for real money.
- **Joke boats (built, task 5.99; prices proposed):** a slice of melon, a sailing teapot, a four-poster bed and a grand piano, from Hattie for 28,000 to 550,000 coins. Each leaves a wake in its own colours, and none is as good as a usual boat of its price.
- **Twenty more (built as a first version, task 5.75; names, prices and numbers proposed).** _For coins,_ from Hattie: Swan Pedalo 16,000 (level 15), The Big Duck 62,000 (36), Narrow Boat 160,000 (52), Shed With a View 260,000 (68), Dragon Prow 700,000 (110) and Carousel 1,500,000 (150). _Earned by seven tenths of a page of the book:_ Scallop (Coral Steps), Lily Pad (Swelter), Fire Basket (Emberjaw Caldera), Borrowed Floe (Frostspire Reach), Blown Umbrella (Stormcrown Isles), Organ Barge (the Sunken Choir), Night Barge (the Godsdeep), Bare Bones (Old Daylight) and Lost Cloud (the Dangles). _Earned by a feat:_ Left Boot (100 fish lost), Big Mouth (8 kinds of great fish), Sea Chest (60 chests), Little Niece (10 minutes beside the travelling whales) and Many Happy Returns (80 firsts). They are for the look of it and for company: none is the fastest, and none sold makes an older one worthless. With 39 boats the lists stand under headings: for coins, to be earned (the nearest to done first) and yours at the boatyard; by how many they hold at a dock, once a player has more than eight.
- **Each does something that no other does (task 5.50, built, proposed; `packages/content/src/boatActs.ts`).** At the helm a second button (`C`) has each of the 40 do its act: the Sailing Teapot pours a cup, the Blown Umbrella turns inside out. Everybody near sees and hears it, and it can be done again after 6 seconds. Most are for fun. Six are of small use: with the Fishing Boat, the Bathtub, the Grand Piano, the Lily Pad, the Fire Basket and the Pipe Organ, fish within 12 m bite 6% sooner for a minute, for everybody. That help comes once in 150 seconds; the act itself is always there.
- **A sail in the colours of a fish (task 5.50, built, proposed).** Hold out a fish in a coat and the sails learn that coat for good; the fish stays in the bag. A boat without a sail flies a pennant in it. All 91 coats can be learnt. Looks only, never for money.
- **Calling one:** at the boat dock, the end of the old quay or the landing on any islet, which has a berth or two that takes each size. It comes up at the berth. A player has one boat out at a time.
- **Steering (decided):** like a car, from the boat's own point of view: W speeds up, A and D turn it to its left and right, S slows it down. On a phone the stick does the same with one thumb: up, sideways and down. (Pushing the way to go was tried first and felt odd to the owner.) Let go of, a boat runs on and slowly stops, each to its own weight. Slowed to a stop, it lies still a moment and then, if S is still held, backs slowly. It can turn where it lies, only slower. A boat lying against a dock with no room to turn is walked off it. How to steer is shown the first time a player takes the helm on a visit.
- **Aboard (decided):** the owner sails. Nearby players can hop on until it is full, and everyone walks about on deck, also while it sails. Anyone can fish from the deck once it lies still; a boat cannot set off while someone aboard has a fish on. Setting off pulls in every other line.
- **Leaving it (decided):** it stays where it was left until its owner comes back, calls it to a dock or leaves the game. Others see it but cannot take it. A player whose boat is put away while they are aboard stands at the nearest dock.
- A player who has blocked, or is blocked by, the owner cannot board.
- **Who may board (Decided by the owner 2026-12-28, issue #199):** each player chooses Everybody, Friends or Nobody in Settings. **Proposed:** it begins at Everybody; whoever is refused reads "Only their friends come aboard." or "They are sailing alone just now."; nobody who is aboard already is put off. The Dawdler and all else the game itself sails take everybody.
- **The edge of the sea** is 1,300 m from the middle of Lanternquay (task 5.2). Where every place of milestone 5 goes in it is in section 9 of the build plan.
- Fast travel returns to Lanternquay and to shrines already visited, for a fee. Sailing stays the way to reach somewhere new.
- Diving gear, warm clothing and a fish finder are gear gates and coin sinks. The fish finder names the species under a shadow.

### Bosses

**Decided:** three landmark bosses at launch. **Proposed placement:**

| Boss   | Area             | Role                                                                                    |
| ------ | ---------------- | --------------------------------------------------------------------------------------- |
| First  | Mistmere Fen     | Ithmere, the three-masked serpent. Teaches boss fights. Its mask shards make a boss rod |
| Second | Stormcrown Isles | The Weatherback, a giant ray fought from boats                                          |
| Third  | The Godsdeep     | The fish still on the sleeper's line, landed together and let go                        |

**Decided (2026-12-23):** bosses are of two kinds, as in Fisch. **Hunts** turn up in the sea by a clock, a call or a condition, at every level, and everybody near may join and is paid. **Staged encounters** belong to an area: one for each of the four late areas, and one for each area that comes after launch. A gauntlet of bosses comes too. The game keeps growing, so none is called the last.

**Bosses are mythical, strange and grand (decided 2026-12-22),** not big ordinary fish. Fisch's were studied for this (`docs/research/bosses-quests-places.md`).

**How a fight goes (decided 2026-12-22):**

- **Reel and dodge by turns.** While the boss is hooked, every player reels against it and all of them drain one stamina, dodging marked attacks on the reel bar. Then it breaks free and strikes at the walkways, and players step out of the marked places until it can be hooked again.
- **Every attack is marked before it lands,** for about a second or more, by its shape as well as its colour. No fast full-screen flashing, and the setting for less flashing covers the whole fight.
- **Knocked out, a player wakes at the shrine beside the arena** after a few seconds, loses nothing and runs back.
- **Out of time, the boss sinks.** Everyone who helped gets a small reward, and the meter starts again a third full.
- **It grows with the number of players fighting,** so one skilled player can win and twenty still have a fight.
- **It is woken by a meter everyone can see.** Every catch in the area adds to it and offerings add more. When it fills the whole server is told and has a few minutes to get there.

**Ithmere, the Three-Masked (decided; name proposed):** a colossal serpent of black water and moonlight that wears three porcelain masks. Each phase is a mask with a magic of its own: whirlpools, then beams of light, then spirit hands in the dark. Each mask shatters, and the bare face at the end uses all three.

**As built (proposed numbers, `packages/content/src/bosses.ts`):**

- **The Stir** needs 200 catches in the Fen for one player fishing there and 120 more for each other one of the last five minutes. Gifts at the shrine fill a third at most, and none is taken for 24 minutes after a fight.
- **The call** lasts four minutes, or 12 seconds once everybody on the server stands in the lair. The gate and the mist let everybody in, and the bell is silent.
- **On the line** (45 s at most) any throw at the serpent takes hold. The player keeps a grip instead of landing a fish. Control widens the bar and Calm takes movement out of the mark, so a steady rod helps.
- **Loose** it strikes in 4 to 5 waves and ends with a lunge. With four players or fewer only the side it faces and the two beside it are struck. A player is hit only if they stand in a mark as it lands and a quarter of a second later, reckoned by when their own screen showed it.
- **Three flames** are a player's life. A hit on foot or a snapped line puts one out, a broken mask lights one.
- **It lasts 6 to 8 minutes** with stand-in players and nine at most. A slow one alone wins in about 8.

| Stand-ins  | Wins | Minutes | Hits each |
| ---------- | ---- | ------- | --------- |
| One sharp  | 100% | 6.4     | 0 to 1    |
| One steady | 100% | 6.7     | 1 to 2    |
| One slow   | 100% | 8.0     | 5         |
| Two slow   | 100% | 8.3     | 5 to 6    |
| Five mixed | 100% | 6.2     | 1 to 2    |
| Twenty     | 100% | 6.0     | 1 to 2    |

- **Won:** 6,000 coins, 5,000 XP, 2 Mask Shards into the pouch, and the next fish landed wears Moonmasked. The workbench makes three things of shards: the rod (12, six wins), a Two-Faced Relic (4) and the Quiet Mask (3). Shards are never traded. The first win gives the statue, the page in the book, the title Saw Its Face and the Tide mane; the second the crescent; the third the Hollow Mask. The gold trophy is for one hit at most.
- **Its rod, Fourth Face,** has Control 30 and Calm 33, below the Bogoak Rod, so that with the best enchants it still lands nothing by itself. In coins and luck it stays behind the Moonrake Rod.
- **A trade ends** when the fight starts over one of the two, with nothing moved, and none can be begun in the lair while it lasts.
- **Got away:** 900 coins and 900 XP. Only who pulled for 12 seconds or stood there for a minute is paid.

**What a win gives (decided):** each player their own: mask shards every time, enough for Ithmere's rod after about 6 wins at most; its page in the book; a coat only it gives; an outfit piece for each mask; a statue for the aquarium; and a gold trophy for a win nearly unhurt.

**Orrowen, the Hart Under the Ice (proposed; built as a first version in task 5.20; name proposed):** the boss of Frostspire Reach. It has the head of a stag, under antlers as wide as a house, and a body that goes on as a fish's does, with one warm light in its chest. **The fight is about the floor:** the enemy is under one's feet, and one opens the ice to get at it, then has it opened by the enemy, and at last has hardly any of it left.

- **1. Under the Glass** (blue and hushed). A light and a long body pass under the floor, and the snow melts over it. Go to where its light lies still, saw a hole there in a second, and throw down it. Its tines stab up out of rounds, and out of a row of them. New on the bar is **rime:** over it the bar moves at a third of its speed.
- **2. The Winter Wood** (violet, with white trees of antler). Some rounds leave a tree standing, and round a tree every hole freezes shut. It looks at somebody along a strip of light and charges through them: stand so that it runs its own trees down. Each opens a hole and costs it 5%. New on the bar is a **tine:** a point that stands in the track and breaks once the bar has leant on it for 0.6 seconds.
- **3. The Thaw** (green, and black water with gold on it). It stands up through the middle. Plates of the floor crack and go under for 15 seconds, up to four in ten of them. What is left always hangs together, and nobody is ever on a piece with no way off. New on the bar is a **beat:** the whole track lights up, and whoever holds on just then loses grip.

What else belongs to it:

- **It is evening while it is up,** for whoever is in the fight, whatever the clock says, so that one sees by its light. The picture is the wide one of the boats.
- **How it wakes:** light draws it. The meter, Light Under the Ice, needs 270 catches on the Reach for each player fishing there. Sixty squares of snow rubbed off the lake count as one catch, at most every 20 seconds, and lighting the lantern in the hand fills 15%. One player alone wakes it in about 100 minutes, five in 90 and twenty in 75. It takes no gifts at the shrine.
- **The call** lasts four minutes, or 12 seconds once everybody on the server stands on the lake. As long as it is awake nobody needs a coat on the Shin Road or by the lake, so that whoever comes may stay, and the lake stays warm for two minutes after a fight.
- **The entrance:** its light runs once round under the floor and takes the snow with it. Then antlers come through the ice as trees do, with a face under them that looks at everybody, and go down again.
- **The end:** it is not killed. It gets dark, the lamps of everybody who fought go up into its antlers, it bows until its brow lies on the ice, and as it takes its light home the day breaks. Only then is the fish shown that comes with a win. The one sentence of truth in its page of the book: he who climbed asked it to keep a light on until he came back down.
- **Falling in** costs one flame, and one is lifted out on to whole ice. Whoever loses all three wakes by a brazier on the bank, a few steps away.
- **Marks** keep Ithmere's coral and its rule. Each kind has a shape and a pattern of its own, a plate that will go also cracks, and with less movement asked for there is no shaking and no flash.
- **It lasts** about six to eight minutes with stand-in players (`pnpm boss orrowen 40`, with Control 18 and Calm 16, the least of the rods sold there), and ten at most:

| Stand-ins    | Wins | Minutes | Hits each | Knocked out |
| ------------ | ---- | ------- | --------- | ----------- |
| One sharp    | 100% | 5.6     | 0.8       | 0.0         |
| One steady   | 100% | 5.9     | 2.5       | 0.2         |
| One slow     | 100% | 6.9     | 6.6       | 1.4         |
| One careless | 100% | 6.2     | 8.3       | 2.2         |
| Two slow     | 100% | 7.7     | 6.8       | 1.5         |
| Four mixed   | 100% | 6.0     | 2.9       | 0.4         |
| Five mixed   | 100% | 5.8     | 3.1       | 0.5         |
| Twenty       | 100% | 5.6     | 2.6       | 0.3         |

- **Won:** 900 coins and 6,000 XP, because it is still open whether Ithmere's 6,000 coins are too many; **two Hart Tines** into the pouch; and a **Lake Fawn,** an Epic fish on the page of the great ones that comes up only with a win. The first win gives the statue Hart Under Glass, its page in the book and the title Bowed To; the second the bobber Lit Antlers; one with a single hit at most the title Light of Foot. Nothing is by chance.
- **Got away:** 200 coins and 1,200 XP, and the meter starts a third full.
- **Of tines the bench in the Boot makes** its rod (12, six wins, with 8 Old Ice, 4 Warm Marrow and 30,000 coins), the decoration Winter Wood (3, with 6 Old Ice and 20,000 coins) and a Star Relic (4, with two silver ones, one Star Rime and 150,000 coins).
- **Its rod, the Listening Bough,** changes what the hand does: let go, and the bar stands still for 0.6 seconds before it falls, so one steps along the track instead of holding oneself up on it. Lure 62, Luck 180, Control 24, Calm 24, 60,000 kg, from level 100. In coins and luck it stays behind the rods sold on the Reach.

**The Weatherback (proposed; built as a first version in task 5.22; name proposed):** the boss of the Stormcrown Isles, a ray of rock and turf 33 m across that carries the storm on its back. **The fight is about the boat:** it tows whoever holds it.

- **How it wakes:** catches in the Isles wind the storm down. When the meter is full the storm stops, over all of the Isles, for the first time; that is the call. It lasts four minutes, or a few seconds once everybody on the server is there.
- **Where:** the sea off Lee Harbour, by boat, one's own or as a guest; or **from the harbour wall** without a boat, which counts the same.
- **1. The Calm, 2. The Front, 3. The Rain Upwards.** In each it is first **on the line** and then, half worn out, **loose.** On the line it tows every boat from a place of its own, up to six side by side and the rest behind, and the wheel only leans: to one side or the other, past splinters of the crown that come up out of marked water. In the third it flies, and rain falls up to it.
- **Loose:** lightning comes down in marked rounds, and a wall of foam goes through the whole fight. A boat with its bow to it, within about 50 degrees, rides over; the picture says when it lies right. On the wall there are two jobs: **hold up a fork** that sparks, and the bolt hurts it (5%), and **ring the bell** just before the wave, and a boat rides over it lying up to 80 degrees off.
- **On the bar** a **gust** pushes one way (arrowheads along the track), and a **patch of charge** has to be left before it goes off.
- **Flames:** three. A hit on a boat costs only the one at its wheel a flame; guests keep theirs. Whoever loses the last lies still for a moment and is up again.
- **The end:** it is let go, hangs there a moment, and flies off with the rain.
- **It lasts** about five to six minutes with stand-in players (`pnpm boss weatherback 24`), ten at most, and one player alone always has a chance:

| Stand-ins            | Wins | Minutes | Hits each |
| -------------------- | ---- | ------- | --------- |
| One steady           | 100% | 5.5     | 5.1       |
| One slow             | 100% | 6.3     | 11.1      |
| One steady, the wall | 100% | 5.2     | 1.7       |
| One slow, the wall   | 100% | 5.7     | 4.3       |

One sharp takes 5.3 minutes, one careless 5.7, five steady and twenty mixed 5.4, four on the wall 4.6; all of them win.

- **Won:** 1,800 coins and 9,000 XP; **two Weather Scales;** the next fish landed wears its coat, Overcast. The first win gives the statue Small Weatherback, its page in the book and the title Fair Weather Friend; the second a hat with its own rain; one with a single hit at most the title Not a Drop. Nothing is by chance.
- **Got away:** 360 coins and 1,800 XP, and the meter starts a third full.
- **Of scales the bench in the Boot makes** its rod (12, six wins, with 12 Torn Sailcloth, 3 Star Iron and 60,000 coins), the decoration Cloud on a String (3) and a Star Relic (4).
- **Its rod, Fair Wind Following:** in wind, rain and storm every fight begins with two seconds in which the fish swims to you. Level 145, 150,000 kg. In coins and luck it stays behind the Crown Prong.

**Clamorne, the Bell That Walks (first version; design and name decided by the owner, the numbers proposed):** the boss of the Sunken Choir, a shy hermit crab as high as a house that lives in the city's greatest bell. **The fight is about the water of the Nave:** at each stroke it changes floors.

- **How it wakes:** catches in the city and round the Spire, about 240 for one player and 140 for each other. The stone singers fall quieter as the meter fills. The call lasts four minutes, or a few seconds once everybody is there.
- **Where:** the half of the Nave that lies dry when it comes. **It takes that half only, and holds its water whatever the song does; in the other half everybody fishes on,** and is neither struck nor paid. The song goes on in the rest of the city. A line in water that goes is given back at once, with the bait.
- **1. The Bell That Walks.** Loose, it walks over the dry floor with four ropes trailing. Take one and carry it to a pier: once enough are tied (two for one player, three or four for more) it lies longer on the line. As it draws in its legs, get **behind a pier:** a ring of sound runs over the floor. Then the water comes, everybody is lifted on to the bank without harm, and it is **on the line.**
- **2. Muffled.** It sits under the bell, and a voice sounds in it, one to four strokes, also drawn as gold strokes over the bell. Answer at the stand with as many, two of them over on the other bank. One voice for one player, several for more. A wrong answer or none gives it strength back.
- **3. Nothing On.** It has run out of the bell and hides from whoever comes near. One holds the founder's new bell low by its rope, the others keep away, and it goes under.
- **Its line is sung, not reeled** (task 5.78; that there is a song is decided by the owner, how it goes is proposed). Under the grip lies a stave, and notes come along it to a gate:
  - **Full: press. With a tail: hold to its end. Hollow: an echo, let it pass.** Each is told by its shape, and how high it sounds by its place, so that it is played as well with the sound off. A press at the right time rings a bell; what was missed is a dull knock.
  - In tune, the grip fills and its strength goes down, as with the mark in the bar; out of tune it drains. A wrong press costs a little grip, one at an echo more. In a rest nothing is lost.
  - **Control makes the gate wider** (0.12 to 0.15 seconds to either side), **and Calm lets small notes fall away.**
  - Twelve lines of a tune of our own, four for each part: it walks, it hums under its bell, it runs. One line after another is drawn, never the same twice running.
  - One button, so one thumb. Whoever reels by taps only taps: the long notes hold themselves. Nothing flashes.
  - The room plays it again from the presses with their steps, as it does the reel. **A connection may take 0.85 seconds there and back** and every note still counts as it was pressed.
- **The end:** the new bell rings, and it walks home in it.
- **With stand-ins (`pnpm boss clamorne 60`, the others 16)** it is the first that careless play can lose. With the bar in place of the song they won 100, 95, 90 and 38% alone, in 6.3, 6.5, 7.0 and 8.4 minutes. How a stand-in sings is a guess: people have to try it.

| Stand-ins    | Clamorne         | Ithmere       | Orrowen       | The Weatherback |
| ------------ | ---------------- | ------------- | ------------- | --------------- |
| One sharp    | 100%, 6.0 min    | 100%, 6.4 min | 100%, 5.6 min | 100%, 5.3 min   |
| One steady   | 100%, 6.2 min    | 100%, 6.7 min | 100%, 5.9 min | 100%, 5.6 min   |
| One slow     | 98%, 6.5 min     | 100%, 8.0 min | 100%, 6.9 min | 100%, 6.3 min   |
| One careless | **28%**, 8.6 min | 100%, 6.5 min | 100%, 6.1 min | 100%, 5.8 min   |
| Two slow     | 100%, 6.1 min    | 94%, 8.4 min  | 100%, 7.7 min | 100%, 6.8 min   |
| Five mixed   | 100%, 4.9 min    | 100%, 6.3 min | 100%, 5.8 min | 100%, 5.5 min   |

- **Won:** 3,000 coins and 14,000 XP; **two Bell Shards;** the next fish landed wears its coat, Bellcast. The first win gives the statue Small Clamorne, its page in the book and the title Found It a House; the second the bell as a hat; one with a single hit at most the title Heard Nothing. Nothing is by chance.
- **Got away:** 600 coins and 2,800 XP, and the meter starts a third full.
- **Of shards the bench makes** its rod (12, six wins, with 24 Tarred Twine, 5 Star Iron and 90,000 coins), the decoration Bell with Legs (3) and a Star Relic (4).
- **Its rod, Said Twice:** 12% of catches come up twice. Level 188, 260,000 kg. In coins and luck it stays behind the Rose Window.

**The One Still on the Line (first version; that it is landed together, quietly, and let go is decided by the owner; name and numbers proposed):** the great boss of the Godsdeep, the fish that he had on when he dozed off. It is the greatest fight, but not an end: it is still down there afterwards, and nobody in it is a villain. **The fight is about quiet and depth.** Nothing in it shakes, flashes or roars, and whoever is loud makes it harder.

- **How it wakes:** catches in the waters of the Godsdeep. His rod dips a little lower as the meter fills.
- **Where:** the Bedside, round his pool. It asks for the Pressure Suit. By his chin everybody fishes on, and is neither struck nor paid.
- **The line goes down by depth:** hold, and let go at the mark where the fish lies. A gauge shows it. It comes up from mark to mark as it tires: His, Ink, Table, Dusk, Day.
- **Loose, it is held by the great line,** which runs through six loops round the pool. Pull at a loop **as he breathes in** (it is heard, six beads fill over one's head, and the loops light up). Pulled as he breathes out, it is heard. If all pull in one breath, it counts for more.
- **The meter of his sleep** lies under its strength. Pulls out of time and presses in a hush fill it, and it empties by itself. If it is full he half wakes and gives the fish some line back.
- **What he does in his sleep:** a finger feels for the edge of the blanket (step out of the ring); an eye opens a little, and then **everybody stands still.** On the bar that is a **hush:** the track is an eyelid that opens, the bar goes slowly, and each press is heard.
- **Four parts:** A Nibble; Up Through the Seas; Heavy; The Hook. In the last it lies with its chin on the bank, and enough hands on the hook at the same time take it out.
- **The end:** it looks at everybody, and goes down by itself. He smiles in his sleep.
- **With stand-ins (`pnpm boss still-on-line 40`; Clamorne 24, the others 10):**

| Stand-ins    | The One Still On | Clamorne | Ithmere | Orrowen | The Weatherback |
| ------------ | ---------------- | -------- | ------- | ------- | --------------- |
| One sharp    | 100%, 5.7 min    | 100%     | 100%    | 100%    | 100%            |
| One steady   | 100%, 6.0 min    | 92%      | 100%    | 100%    | 100%            |
| One slow     | 88%, 7.5 min     | 92%      | 100%    | 100%    | 100%            |
| One careless | **45%**, 8.0 min | 29%      | 100%    | 100%    | 100%            |
| Two slow     | 98%, 7.3 min     | 100%     | 100%    | 100%    | 100%            |
| Five slow    | 85%, 7.6 min     | 100%     | 100%    | 100%    | 100%            |
| Five mixed   | 100%, 6.8 min    | 100%     | 100%    | 100%    | 100%            |
| Twenty mixed | 100%, 6.5 min    | 100%     | 100%    | 100%    | 100%            |

- **Won:** 5,000 coins and 18,000 XP; two Splinters of his Rod; the next fish landed wears its coat, Lampless. **The fish is let go,** so it is not in the bag. The first win gives the hook that one took out, once, which is neither sold nor traded nor made; its page in the book; and the title Let It Go. The second gives a button of his as a hat; one with a single hit at most the title Woke Nobody. Nothing is by chance.
- **Got away:** 1,000 coins and 3,600 XP.
- **Of splinters the bench makes** its rod (12, six wins, with 30 Tarred Twine, 6 Star Iron and 120,000 coins), the decoration Somebody, Asleep (3) and a Star Relic (4).
- **Its rod, Let Go:** 35% of a fish's moves come 1.5 seconds late. Level 240, 390,000 kg. In luck it stays behind the Night Light.

### Hunts

**Decided (2026-12-23):** hunts are great fish that turn up by a clock, a full meter, a weather, a deed or a call, and never by a hidden chance. Everybody near may join, at every level. Everybody who lands their part has one of their own, which is kept, sold, traded, shown and mounted like any other fish; nobody can end it for others or take theirs. A rod too weak for one does not hook it, and says so before the throw; whoever has such a rod does the hunt's other work and is paid coins and XP for that. Hunts knock nobody out and give no luck. One fish is worth about 10 to 15 minutes of fishing.

**As built (proposed, `packages/content/src/hunts.ts`):**

| Hunt                 | Where                           | For level            | What only it does                                                                                                                                                                                                                                                                                                                                                     |
| -------------------- | ------------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The Long Lantern     | Round Lanternquay's shore       | 1                    | A chain of 26 to 44 paper-lantern fish passes every dock. Each player lifts one out on the usual reel, and the rest close up behind it                                                                                                                                                                                                                                |
| Yawnshell            | The lagoon of Coral Steps       | 15                   | A clam as big as a boat sleeps and can be held only while it yawns. Yawning is catching: yawn at it and it wakes sooner. All pull at one body                                                                                                                                                                                                                         |
| The Hum Below        | The open sea, south of home     | 10                   | A whale with three bells on its back, met three times along its way. Rings of its song go out, and whoever rings back as one reaches them keeps it up more                                                                                                                                                                                                            |
| The Bailiff          | Lashings, in the Empty Berth    | 20                   | A strongbox with fins that leans on the town every 27 seconds. If too few of four ropes are hauled at that moment it slips every line. One rope for one player, and one more for each five                                                                                                                                                                            |
| The House That Left  | Mistmere Fen, the lanes         | 35                   | A cottage on six legs walks up and down. Its windows light and go dark, one on each side at least, and only a lit one takes a hook, on the usual reel. A knock has another light up                                                                                                                                                                                   |
| Slowburn             | Emberjaw Caldera, his throat    | 60, a heat-proof rod | An eel of lava with a crust no hook goes through. Six strokes on two anvils by turns shake it off, and it glows for 24 seconds. For somebody alone a smith is at the other anvil                                                                                                                                                                                      |
| The Long Drink       | Swelter, the Steeped River      | 95                   | A neck 40 m long out of the trees. Lines take hold only where its mouthful is, which goes from the mouth to the trees. Whoever pours for it makes that larger, and slower                                                                                                                                                                                             |
| The Walking Light    | Frostspire Reach, the lake      | 95                   | Somebody with a candle goes round under the ice, and stops at every hole that players have sawn on its way. The usual reel, through a hole                                                                                                                                                                                                                            |
| The Stray Point      | East of the Stormcrown Isles    | 140                  | A crab that wears a point of the crown. Lightning takes it for the real one every 20 seconds and runs down every taut line: whoever lets go as it hums keeps theirs. A weak rod, or none, hums along                                                                                                                                                                  |
| The Empty Robes      | The Nave of the Sunken Choir    | 185                  | A row of robes with candles and nobody in them goes round the aisle to a drum. Walk beside them and step as it strikes (a ring closes round the feet, so it can be played without sound): after eight good steps a hood turns to the player, and the next cast hooks one, on the usual reel                                                                           |
| Old Douse            | Lanternquay, the old quay       | 5                    | A ray that cannot sleep by lamplight. In the dark it cannot be held at all. Light one of four old lamps and it comes, lies there for 17 seconds and blows it out; with two lit it cannot decide, and lies there for 10 more. The lamps are its own: no lamp of the town and none of the lamp round goes out                                                           |
| The Odd Guest        | Four small isles, by turns      | 8                    | It does as is done where it is. At Kettle Rock it is a lid that lifts now and then, in the Windfall Orchard it naps until somebody says good day, on Skyglass Flats one sees only its picture and casts where the rings go out, at Drizzle End it goes from puddle to puddle. The usual reel                                                                          |
| What Took the Sinker | The hole in Soundings           | 240                  | It lies at one of the five marks, and nobody sees which. Let the line down: one that finds nothing comes up trembling (deeper) or hanging dead (too deep), and that mark is crossed off for everybody. Whoever listens at the edge crosses one off too, and needs no rod. Every 32 seconds it sinks to another mark                                                   |
| The Stairgoer        | Coral Steps, its pools          | 12                   | An octopus on its way up. Tired in one pool it hauls itself into the next, and is landed in the fourth: run up beside it. Left alone for 90 seconds it slides down one step, never more than one. Cheering keeps it sitting for longer                                                                                                                                |
| Nobody's Ship        | The open sea, southeast of home | 22                   | A galleon in the fog that is a fish. A hook thrown at the ship goes through the man at the rail, and it dives and comes up farther on. Three bells, and the hull opens: that is its mouth, for 42 seconds. Ringing on keeps it open for longer                                                                                                                        |
| The Ash Flight       | The shore of Emberjaw Caldera   | 25                   | Rays of ash fly out of the giant and fall hissing along the shore. Each lies there glowing and cools: whoever hooks one has 25 seconds to land it on the usual reel, for a cold one is only ash. One for each player, and the rest for the others                                                                                                                     |
| The Quarrel          | The open sea, to the east       | 45                   | Two great eels tied into one knot, each sure that the other is in the way. Each has a strength of its own, and both must be tired alike: let one fall behind, and the other feeds it. Scold them and neither says a word for eight seconds, in which every pull counts                                                                                                |
| Bergback             | West of Frostspire Reach        | 105                  | It lay down one winter and has carried the ice ever since. Pulled at from one side it only goes round; it tires while lines or an anchor hold it from the other as well. An anchor thrown over its back counts as one line there, and comes off each time it rolls, every 26 seconds. Of four lines one has to be on the far side, so a crowd has to share itself out |
| The One Outside      | Southeast of Old Daylight       | 150                  | It came too late for the lake and was too large for the bay. Nobody lands it: it is led in, and at each of four points it wants a line on the other side, or the boat with the lamp                                                                                                                                                                                   |
| The Small Tug        | The Loose End, in the Dangles   | 210                  | The clouds let four lines down round the jetty. It twitches at one of them; whoever pulls when it goes down, and not before, holds it for everybody                                                                                                                                                                                                                   |

- **When:** two rotas, one for the four near home and one for the eight of the large places, half a turn after the other (task 5.30). Each has one every 12 minutes, in an order that is shuffled for every round, so one near home comes about every 48 minutes and one far out about every 96. Nobody is told of one advised for more than 15 levels above theirs, unless they are near it. It is the same on every server. The news comes two minutes ahead, from level 3, and says where but never what. The notice board says when the next three come. A setting keeps the news to those near by, or switches it off.
- **Three come by themselves (proposed, built 2026-12-24).** Old Douse and the Stairgoer are stirred up by fishing: 60 catches at Lanternquay and 80 at Coral Steps, 35 and 45 more for each further player there, and nothing is counted for 25 minutes after a visit. Only those within 130 and 170 m hear of them. Nobody's Ship comes with fog, at most once in 45 minutes, and waits until neither rota has news within 100 seconds. So the whole sea hears of ten great fish an hour as before, and of one more in fog.
- **The first quests stay undisturbed.** Below level 3 Old Douse and the Stairgoer say nothing, ask nothing and take no press of the button. From level 3 a throw is for them only if the player faces them: beside them everybody fishes as ever. Old Douse keeps to one side of the old quay and leaves its end and other side free. The button goes to the nearer of a lamp and a person, and cheering gives way to people within reach.
- **Three more come by themselves (proposed, built 2026-12-25, `packages/content/src/loudHunts.ts`).** The Ash Flight comes after the giant of Emberjaw has been sung to three times; the Quarrel out of 70 catches in the open sea, 40 more for each further player there; Bergback when the weather turns to wind. The last two rest for 45 minutes after a visit. A room test has each come by nothing but that.
- **The Small Tug (proposed, task 5.68.4, `packages/content/src/danglesHunt.ts`)** comes by the clock to the jetty of the Loose End, in the Dangles, where the clouds let down four lines. It plays with one of them: two to four twitches, never said beforehand how many, and then the line goes down for 1.4 seconds. Whoever pulls then holds it for 17 seconds, and longer the more of them pulled, up to 29; that is when lines can be thrown. Whoever pulls at a twitch has to wait until it is at another line. Then it slips off to the next. A pull counts for whoever has no rod for it. Its fish is the Smidgen, as long as a hand and over 1,800 kg. After three visits it gives the bobber Somebody's Hook and after seven the ornament Hardly Any Effort, so neither is left to luck. It is not dreamt of in the Unquiet Night.
- **The One Outside (proposed, task 5.69.5, `packages/content/src/daylightHunt.ts`)** calls off the southeast of Old Daylight after every third full ring there. Nobody lands it: it is led in. It goes where a line pulls it, and at each of four turns it shakes every line off and wants one on the other side, or the boat with the lamp, which anybody can send; without one it strays, but never back past the last turn. Once it lies in the bay each helper lands a Leeling, one of the fish that swam in its lee. If nobody leads it, it goes out again and pays a third.
- **Finding it:** a mark on the chart, an arrow at the helm, its light and its sound from far off. What it is called stands there only for players who have landed one.
- **All but the Long Lantern, the House That Left, the Walking Light and the Odd Guest are pulled at together** on the bar of the boss fights, made gentler. Somebody who pulled long enough lands one, whatever they are doing when it ends, and even if their bag has filled up.
- **Helpers** of those near home get 340 to 380 coins and 380 to 460 XP if it is landed (170 and 220 for Old Douse), and about a third of that if it gets away.
- **Keepsakes:** a bobber at the third landing of each, a decoration or a piece to wear on the back at the seventh, and the titles Was There for three different ones and Always Around for six. Great Fish is a page of its own in the book, which is never finished, because there will be more.

**What else had to be settled (proposed):**

| Where              | What happens                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------ |
| The Tide Table     | A great fish does not count for the job of so many kilos. Two jobs of its own: land one, or help |
| Guild points       | 20 for the first of each kind in a week, instead of points by price                              |
| The Weighhouse     | They do not make a player's stone heavier, and cannot be laid in the bowl                        |
| The aquarium       | One earns as an Epic fish does (240 coins' worth at most), so that no tank lives off the clock   |
| Requests           | Nobody asks for one                                                                              |
| Trades             | Nobody throws at one while they have a trade open. The fish itself is traded as any other is     |
| Boards and records | They have a board of the heaviest like any other species                                         |
| Bait               | A great fish takes any hook, and leaves the bait on it                                           |
| Ithmere's meter    | One landed counts as ten catches in its area                                                     |

**With stand-in players (`pnpm hunt`, 12 visits each):**

| Hunt                 | Alone, sharp / steady / slow          | Two slow            | Twenty              | Snapped lines                         |
| -------------------- | ------------------------------------- | ------------------- | ------------------- | ------------------------------------- |
| The Long Lantern     | all landed, 1.8 min                   | 2.1 min             | 1.7 min             | none                                  |
| Yawnshell            | all landed, 3.6 / 3.7 / 3.9           | 3.5 min             | 2.7 min             | none                                  |
| The Hum Below        | all landed, 3.6 / 3.8 / 4.2           | 5.2 min, 92% landed | 3.8 min             | none                                  |
| The Bailiff          | all landed, 2.3 / 2.4 / 2.5           | 2.7 min             | 2.2 min             | none                                  |
| The House That Left  | all landed, 0.8 / 0.8 / 0.9           | 0.8 min             | 0.9 min             | none                                  |
| Slowburn             | all landed, 2.3 / 2.5 / 2.9           | 2.9 min             | 2.2 min             | none                                  |
| The Long Drink       | all landed, 2.6 / 2.6 / 3.0           | 3.6 min             | 2.8 min             | none                                  |
| The Walking Light    | all landed, 1.2                       | 1.5 min             | 2.5 min             | none                                  |
| The Stray Point      | all landed, 1.9 / 1.9 / 2.0           | 2.3 min             | 2.0 min             | 0.0 / 0.2 / 0.7 alone, 0.5 for twenty |
| The Empty Robes      | all landed, 0.5 / 0.5 / 0.7           | 0.7 min             | 0.6 min, 92% landed | none                                  |
| Old Douse            | all landed, 1.2 / 1.2 / 1.3           | 1.4 min             | 1.2 min             | none                                  |
| The Odd Guest        | all landed, 0.4                       | 0.4 min             | 0.4 min             | none                                  |
| What Took the Sinker | all landed, 3.3 / 3.4 / 3.5           | 3.6 min             | 2.9 min             | none                                  |
| The Stairgoer        | all landed, 1.9 / 2.0 / 2.2           | 2.4 min             | 2.0 min             | none                                  |
| Nobody's Ship        | all landed, 2.1 / 2.2 / 2.3           | 2.3 min             | 1.8 min             | none                                  |
| The Ash Flight       | 0.5 / 0.6 / 0.6, a slow one lands 58% | 0.7 min, 63% landed | 0.7 min, 92% landed | none                                  |
| The Quarrel          | all landed, 2.0 / 2.2 / 2.5           | 2.5 min             | 2.3 min             | none                                  |
| Bergback             | all landed, 2.1                       | 2.1 min             | 2.1 min             | none                                  |
| The One Outside      | all led in, 2.1 / 2.1 / 2.2           | 2.3 min             | 2.0 min             | none                                  |
| The Small Tug        | all landed, 3.5 / 3.7 / 4.2           | 4.3 min             | 3.6 min             | none                                  |

| Hunt                 | One sells for, with looks | Minutes of fishing | XP             | Minutes of XP |
| -------------------- | ------------------------- | ------------------ | -------------- | ------------- |
| The Long Lantern     | 499                       | 15                 | 432 or 648     | 10            |
| Yawnshell            | 923                       | 12                 | 840            | 9             |
| The Hum Below        | 877                       | 14                 | 1,020          | 16            |
| The Bailiff          | 1,528                     | 12                 | 1,380          | 12            |
| The House That Left  | 2,402                     | 12                 | 1,410 or 2,115 | 13            |
| Slowburn             | 3,808                     | 11                 | 2,520          | 12            |
| The Long Drink       | 5,818                     | 12                 | 3,360          | 11            |
| The Walking Light    | 5,022                     | 10                 | 2,940 or 4,410 | 12            |
| The Stray Point      | 9,939                     | 14                 | 4,800          | 12            |
| The Empty Robes      | 11,872                    | 12                 | 5,100 or 7,650 | 12            |
| Old Douse            | 405                       | 12                 | 480            | 9             |
| The Odd Guest        | 524                       | 11                 | 390 or 585     | 7             |
| What Took the Sinker | 14,752                    | 11                 | 6,300          | 10            |
| The Stairgoer        | 933                       | 12                 | 840            | 9             |
| Nobody's Ship        | 873                       | 14                 | 1,050          | 16            |
| The Ash Flight       | 3,179                     | 10                 | 1,230 or 1,845 | 7             |
| The Quarrel          | 2,757                     | 14                 | 1,980          | 14            |
| Bergback             | 6,449                     | 13                 | 3,360          | 11            |
| The One Outside      | 10,147                    | 15                 | 4,950          | 12            |
| The Small Tug        | 12,338                    | 13                 | 5,850          | 11            |

The minutes of coins are against the target for the area; Lashings is measured by that of the far isles, and Swelter by that of Frostspire Reach. Stand-ins never look away, so the times are the least one needs. For the Hum Below and Nobody's Ship they are against what the Lamplighter Rod really makes at sea (3,713 coins an hour in `pnpm pacing open-sea`), because the sea's target is lower than any rod brings there.

### The Unquiet Night

**Proposed, built 2026-12-25** (`packages/content/src/unquietNight.ts`, the room's `Night.ts`): the gauntlet. On the highest of the Coral Steps lies a pillow of stone. Whoever lies down on it dreams of the great fish they have met, one after another, out of one round pool.

- **For whom:** from level 40, with five different great fish or bosses landed. One to four in one dream: whoever lies down within 15 seconds comes along. Five dreams at once, so twenty players; the rest are asked to come back.
- **What comes:** every great fish that all pull at together, in a short form with its own rule, 45 to 70 seconds each. Two watches of five, chosen for the week and the same for everybody, the easier ones first. Adding such a hunt means a line in `DREAMT`, or a reason in `UNDREAMT`: a test asks for one.
- **Three flames each.** One that gets away takes a flame from everybody and comes again. One that is landed takes a flame from whoever did nothing for it. Without a flame one wakes up. The window is the way out at any time, and what one has slept through stays.
- **What it pays:** each watch once a week, by level: 1,100 coins and 800 XP at the least, 3,000 and 1,900 at level 95, 8,000 and 4,200 from level 235. That is what the six minutes of a watch bring by fishing. The fish of a dream are not kept, bring no landing and count for no job.
- **To be seen by:** the Long cap for the first watch and the Longer cap for the second, with the title Slept Through It and a pillow for one's rooms.
- Any rod will do. Outside, everything goes on: a dream is no hunt of the sea's, and stops none.

| A watch of five            | Alone, sharp / steady / slow | Two | Four |
| -------------------------- | ---------------------------- | --- | ---- |
| Minutes (`hunt.mjs night`) | 4.9 / 5.0 / 5.4              | 5.4 | 5.1  |

**Other than in `docs/research/m5-hunts.md`:** it was to pay no coins and no XP. The four bosses, the hunts where everybody lands their own, the board of times, guild points and plaques are left out.

### Stray weathers

**Proposed, built 2026-12-25** (`packages/content/src/strays.ts`): a rain, a fog, a snow and one lost gust, forty metres across, wander over the open sea by the clock, 0.7 metres a second, the same on every server and always on the chart. Under one the fish bite as in its real weather or, in the snow, as in winter, and two bite that do so nowhere else: eight fish. They bring no luck, so the cap of 2 times is not touched.

## 9. The aquarium

**Decided:** the signature feature. It is the player's home, their offline income, and their visible collection. Income is collected in person.

**Decided (2026-12-22, before tasks 2.13 and 2.14):**

- **A grand hall that grows.** It starts as one lamplit room with one tank. Buying more opens new wings, so a room becomes a palace over time.
- **It opens at level 8, free,** with a small moment with the hall's keeper. The first tank is a gift.
- **Fish are shown at their real size,** and a tank must be big enough for the fish. The smallest are enlarged just enough to be seen.
- **Tanks, habitats and set places to decorate.** Each tank has a habitat and set spots for plants, ornaments and lights, which the player fills as they like. Everything costs coins.
- **Fish go from the bag into a tank and back.** Placing one frees its place in the bag, and taking it out needs a free one. There is no store room.
- **It earns as Fisch's personal aquarium does:** each fish brings in coins, XP and items by the hour, a second of the same species earns less than the first, and food raises it for a while. Unlike Fisch's, it earns the same whether the player is online or away. How much follows Fisch's page too (decided with task 2.14, after the owner was told that a higher rate would make staying away pay better than fishing).
- **Fish food is bought, in three kinds,** and the items fish bring in are bait.
- **Anyone can visit, even while the owner is offline,** by choosing a player or from a list of halls. The owner can shut the doors, and someone they have blocked can never enter.
- **The guest book takes stickers only,** one a day from each visitor, with their name and the date. Nothing is typed, so nothing needs moderating.

**Built (task 2.13):**

- **Five rooms and 13 tanks.** The Lamplit Room has First Light, the gift, and a second small tank. Behind its shut doors lie the Harbour Wing, the Reef Wing and the Long Gallery, and beyond that the Great Hall with a basin 19 m long. The first tank bought for a wing opens it. Tanks have level needs from 10 up, and prices from 2,000 to 5 million coins.
- **Eight habitats and 28 decorations,** with prices spread over the whole climb. Three of the decorations are earned, one for each finished page of the book so far. The 2,500th catch of a species gives its statue in gold.
- **Looking after a tank** brings the camera close to it. Its panel has the fish in it and in the bag, the places to decorate, each with two arrows that step through what the player has, and the habitat. All of it shows in the tank at once.
- **Fish keep the ways of their fight:** a darter waits and dashes, a sulker lies on the sand, a circler goes round. Crabs and octopuses walk the bed, jellyfish drift, rays glide low.
- **There is no weather indoors.** The light is the same at every hour, and only the sound of rain on the roof comes in.

**Built (task 2.14):**

- **The ten best fish in the hall earn,** and the rest are there to be seen. Each brings a quarter of its species' usual price an hour, a fifth of the XP of catching it, and one to four pieces of bait by its rarity. Each further fish of a species earns three quarters of the one before. A heavy fish earns a little more, a tank with the habitat of the fish's own area 10% more, and mastery tier 4 a quarter more coins.
- **Proposed: a special fish's price counts only in part.** A fish that sells for 5 times the price earns 2 times, a quarter of the extra. Counted in full, one Shiny Mythic would earn more by the hour than fishing does.
- **Earnings wait for the player:** 12 hours of them, and 3 more for every wing opened, up to 24. They are collected in person from Ambrose, the hall's keeper, and nothing more is earned once they are full.
- **Fish food:** Quay Flakes, Kelp Cakes and Keeper's Supper, for 300, 2,500 and 12,000 coins, raise coins, XP and bait by 15, 30 and 50% for 12 hours. A dearer one pays only in a better hall.
- **What it comes to** (`pnpm pacing` prints it): Lanternquay's best ten earn about 390 coins an hour without its Mythic and 1,660 with it; the best ten of every place of milestone 4 about 2,150, and 9,500 with all seven Mythics, more than half of what the best rod brings by fishing, and around the clock. This is more than the first proposal below. Section 11 has what it does to the whole climb; the owner saw that and kept the rates.
- **Visiting:** the aquarium's doors have a second button, "Visit others", with a list of open halls and a search by name. A visitor walks about, looks, and may leave one of ten stickers a day in the guest book by the door, with their name and the date. The book also shows the owner's title, their rarest catch and how much of the collection book is filled. Shutting the doors, a setting, sends any visitor back outside.

**Proposed design:**

- Each player owns an aquarium hall, entered from Lanternquay. It is a separate small space, so it loads quickly and can be drawn at full quality on phones.
- Fish that are kept instead of sold can be placed in tanks. A placed fish swims with its species behaviour and shows its real size and variant.
- **Income:** built as above. The first target, a full cap worth 60 to 90 minutes of active fishing, gave way to Fisch's rates.
- **Growth:** the hall starts with one tank of 6 fish. Players buy more tanks, larger tanks, and habitats themed on each area. A habitat raises income for fish from its area. This is the largest coin sink in the game.
- **Decoration:** ornaments, plants, lighting and backdrops. Mastery, book pages and bosses award some. Cosmetics sold for real money mostly live here.
- **Furniture (built, task 5.98; the numbers are proposed):** 14 pieces for 400 to 60,000 coins, set down freely, turned in eighths and painted for nothing. 60 at most for each player and 24 in a room, and none is bought back. Visitors see them and may sit on them. The room refuses a piece that would shut a way or anybody in. Guild halls have none yet.
- **Trophies on the wall (built, task 5.122; prices proposed):** a plaque, a board and a great shield for 6,000, 18,000 and 60,000 coins, bought as furniture and hung on any wall clear of the doors. Each shows a cast of the owner's heaviest of a species, chosen from their own book; the fish itself is not used up.
- **The prize for the whole book (built, task 5.122; proposed):** whoever has every fish of every page, but for the great fish and the wayfarers, may take The Last Page (a gold frame with room for one more fish) for nothing, wear the gold laurel and be called Who Read It All. No rod, no luck and no coins. A new page asks for more before it can be earned; what was taken stays.
- **Visiting:** any player on the server can walk in. Visitors can leave a sticker in a guest book. The hall shows the owner's title, rarest catch and book completion.
- A fish in a tank cannot be traded or sold until it is taken out.
- **Callers (built, task 5.57):** one of ten townsfolk a day comes to look, chosen by the day and the player, walks up and down before a tank and has a word for a fish that is really in it. Two of them come only for a fish of their own waters. They bring nothing.
- **Best earners (built, task 5.57):** one press puts the fish that earn the most into the tanks, by the same sum that the room pays by, and says what an hour brought before and brings after. A favourite is never moved, in or out: the window says how many in the bag would have earned more.
- **A prize to choose (built, task 5.57; prices proposed):** The Curator's Eye, What the Tide Took and Nine Lamps each let the player choose one of two ornaments for nothing. The other costs 1,500, 1,000 or 3,000 coins after that. Whoever did the quest before may still choose.
- **Photo mode** works here and in the world: pause, frame, and save a picture (section on photo mode under Interface; built with task 5.36).

Why this fits: every fish has a reason to be kept, variants have somewhere to be seen, coins have somewhere to go, and the player's hundreds of hours become a place others can walk through.

## 10. Online play

- **Servers:** about 20 players. New players are placed on servers that already have people.
- **Decided:** idle players are not removed.
- **Shared by everyone:** weather, time of day, shoals, boss meter, offerings.
- **Proximity bonus (proposed):** fishing near others shortens waits slightly, with a grace period after walking away. Palia does this well. Guild Wars 2's version vanished within seconds and players resented it.
- **Announcements:** very rare catches are announced to the server. Long fights are visible to bystanders.

### In the room

**Decided (task 1.5):** others see a player walk, cast, wait, get a bite, and fight; a landed fish is held up over the catcher's head for 4 seconds with its name and weight, and only after the catcher's own reveal. Players pass through each other. Names are made up from two word lists until accounts exist.

**Proposed numbers:**

- A browser tells the room where its player is up to 10 times a second while it moves. Others are drawn 0.2 seconds in the past, between two known places, so a walk looks even.
- The room accepts a move if walking could have made it, with 25% to spare and 0.3 seconds for a late message, of which at most three seconds of walking are saved up (task 5.38). A farther move stops where walking would have got to, and the browser is told.
- The room keeps the clock and writes the hour once a second; browsers run it between writes and set it right when it drifts by more than 3 minutes of game time.
- A room holds 20 players; the 21st opens a new room.

**Decided (task 1.6):**

- **A dropped connection loses whatever is on the line.** The fight does not pause and does not carry on without the player. The player's place, name and look are held for 20 seconds, and a browser that gets back in that time carries on as the same player.
- **Reel presses may arrive up to 2 seconds late.** Later than that, the fish gets away and the player is told the connection fell behind. This covers ordinary phone connections; it also means a page that freezes for more than 2 seconds mid-fight, or is put in the background, loses the fish.

**Proposed (task 5.85), and built:**

- **Whoever comes back within a quarter of an hour is where they were,** after a new version of the server as after a closed page: on their feet where they stood, or at the helm of their boat as it lay. From a room or a hall they come out before its door, and off somebody else's boat, the Dawdler or the rafts, out of a fight or a trade, they stand at the nearest landing they know. After longer than that they start in their bed, if they have slept in one, and else on the old quay.
- **A bed in every large town (built 2026-12-24, tasks 5.60 and 5.115.1).** Each has an inn and somebody who keeps it: a room with four beds on Lanternquay, a dry bath tub on Coral Steps, the one dry roof in the Fen, a tooth, a slipper, a hammock and a bed with a bucket. It is free, and one has one at a time. Nobody is brought by it to where they could not land: into the mist without a lantern, or into the cold without a coat. The bed waits until they can.
- **Small comforts (first version, task 5.60).** A star falls on some nights and lies on one island until dawn; everybody who gets there breaks off one piece, and the pieces earn a decoration. Three finds a day, a few coins and some bait each, lie on a shore the player knows. Three small common fish of a kind, thrown in, call a shoal for two and a half minutes, at most every eight. One goal a week is shared by every sea; once it is reached stars fall every night for 24 hours, and whoever helped has bait and parts. Those nights are the falling stars there always were, with the luck of that weather and inside the cap of 2 in total; nothing else here adds luck.
- **Comforts for the hand (first version, task 5.62; numbers proposed).** On computers every key of play can be changed in Settings, no two things on one key (a taken key changes places), with all put back by one press; every hint that names a key shows the chosen one. **"I am stuck"** puts a player at the nearest landing of the place they stand on (else the nearest they know), from a room out by a door that is open to them, from a hall back to its door; once in 5 minutes, and never with a fish on, in a trade or a fight, aboard, or inside the whale or the Half-Pint. The book has every rod as a shape until owned, with where it comes from and what it has landed, and a page of one's own numbers that nobody else sees. Rods in the bag can be searched, ordered and starred. Other players' sparks can be all, one in three or none, and their sounds have a volume of their own. Titles for levels (every ten, task 5.84) and the prize for the whole book (a title and a framed piece for the hall) stood already.
- **A bunk in every camp (built 2026-12-24, task 5.115.3).** The three huts of the Frostspire and the camp in the hand each have one, with a keeper and stores: coats at the first and third, bait at the second and last. A bunk is a bed like the others, so one has either an inn or a camp, and nobody wakes there without a coat.
- **It is no short cut.** The mist, the cold and a shut door are to them what they are to anybody. Closing the page is no longer a free way home either: that is by boat, or "Ride home" at a landing.
- **What a sea has filled together outlives a restart** for as long: Ithmere's meter, the lantern of Frostspire Reach and the lamps of Lanternquay. Of a full meter 98% are handed on, so that nothing wakes before anybody is there.

**Decided (task 1.7):**

- **In development, progress is saved before sign-in exists.** Each browser keeps a random key, and the development server saves that player's XP, rod, species book and every fish caught under it, so a reload or a restarted server carries on where the player was. The key says nothing about the person. It works only on a development server, and stand-in progress is not carried over to a signed-in player. This does not change "No guest play": the public game still needs sign-in first. Since task 1.8, stand-ins get a new made-up name on each visit.
- **The development database runs inside the game server**, with no install: PGlite, a build of PostgreSQL that runs in Node, keeping its files in `apps/server/.data`. The public game uses a managed PostgreSQL server with the same tables (task 1.16).

**Decided (task 1.8):**

- **Signing in.** An emailed six-digit code, which lasts 10 minutes and allows 5 tries; no passwords. Google and Discord sign-in are built and switch on when their keys are added. Other providers that use the OAuth standard can be added later as settings, without new screens. A session lasts 30 days. Signing in with Google and then with an emailed code to the same address is the same player.
- **What is kept.** The email address, which providers were used, and the date the age check passed. Not the birth date, the name or picture from Google or Discord, their access tokens, IP addresses or browser details.
- **The age check.** After the first sign-in the player gives a date of birth, before anything else. Anyone under 13 is told Fishly is for players aged 13 and over and that nothing they entered was kept; their sign-in is deleted. Nothing stops them trying again. The legal review (open question 1) may change this before the open beta.
- **Display names.** Chosen at sign-up: 3 to 16 letters, numbers or underscores, unique ignoring capitals, through the same word filter chat will use, and not passing for staff or the game (no "admin", "moderator", "fishly" and the like). The first change is free; after that, one change every 30 days.
- **One page per player.** Opening the game in a second window or browser moves the player there; the first page stops and says so, with a button to play there again.
- **Development stand-ins.** On a development server, "Play without signing in" or `?player=` in the address plays as a saved stand-in with a made-up name, for testing. The public server has neither.

### Friends, guilds and leaderboards

**Decided:** friends with join-a-friend, guilds and leaderboards at launch. No private servers.

- **Friends (built, task 3.13):** at most 100, by asking somebody nearby or by their exact name; both have to say yes. An ask lapses after 14 days, and after a no or an ending the same one cannot ask again for 30 days. Whoever asks is told "Sent" whatever stands in the way, so that nobody learns they were blocked or refused. A friend's row says here, in another sea, or offline, and never when they were last seen. **Find** leads the way to a friend in the same sea, and **Join** moves the player to a friend's sea at their nearest landing, free, once in 10 seconds, if it has room; two of a sea's 20 places are kept for friends. Each player chooses who may ask, who may trade, whether friends may join or find them, and whether friends see them online. A block ends everything between two players.
- **Bring a friend by a link (Decided by the owner 2026-12-28, issue #207):** a player makes a link under Friends in People and sends it. Whoever opens it, signs in and makes their character if they are new, is their friend at once and lands in their sea, if they are playing, let friends join and have room. Making the link is the one yes and opening it the other. No reward. **Proposed:** it works for 7 days and for up to 20 friends, each player has one, and it can be taken back; a player opens at most 10 links an hour. A link that lapsed, was taken back or never was, and one with a block or a recent no or end between the two, all give the same answer, so nobody learns they were blocked.
- **Guilds (decided 2026-12-22; built, tasks 3.15 to 3.17):** after Fisch's crews, with the goals and hall already decided. The numbers are in `packages/content/src/guilds.ts` and can change.
  - **Ida Fairlead**, the guild clerk, stands on a small square between the market and the harbour lane. Founding one is done with her, from level 50 for 50,000 coins; joining works anywhere from level 15, in the Guild tab of People, a day after leaving another by choice and at once after being put out.
  - It has a name, a tag of 2 to 4 letters shown in gold before each member's name, a crest (6 shapes, 24 symbols, 2 of 12 colours), up to three phrases chosen from a list, and a chat that reaches members in every sea. It is open, by request or closed. Nobody types a description.
  - **Ranks:** founder, up to five officers, members. No officer can put out another. A founder's choice of who follows them waits 7 days in the open; a founder gone for 30 days is followed by the longest officer.
  - It starts with room for 10 and grows to 20, 30, 40 and 50, each step for the rating of its best month so far and coins that members pay in together, 8.6 million in all.
  - **Rating** is what its members of now brought in this calendar month: 5, 40 and 250 points for an Epic, a Legendary and a Mythic, 50 for the prize of the week's goal, 100 for a job of the Tide Table, 50 for a beaten boss, and more for the bounty. Fish out of traps and nets bring nothing. A member brings at most 2,000 a week. It leaves with a member who leaves.
  - **Rating unlocks** a bobber, a lamp and a flag in the guild's colours and a rod, to buy with coins, and gifts for each member at set marks: bait, two Clay Relics, and at the most a cape with the crest. The rod is a match for others of its price, never better: `pnpm pacing` prints it beside them.
  - **Ranking:** four statues, for rating, catches, rarest catch and heaviest fish, wear the crests of last month's first. The first 50 guilds of a month get trophies for their members' own aquariums, with the place and the month on them: looks only. A month is closed a day after it ends, so that a person can look first.
  - **Bounty:** one fish a day is worth many times the rating for one hour in every four, and that hour moves on by one each day. A fish the player has not caught has no name there. `pnpm bounty` prints what an hour brings.
  - **Weekly goals** everyone adds to, sized by who has played lately, with a prize for each who did a fifth of a share; and a **shared aquarium hall**, with the tanks its size opens, where each member keeps up to three fish. They stay their owner's, come back at any press, and earn nothing there.
- **Leaderboards (built, task 3.18):** the heaviest of each species, in the book under Records; the fullest books, on every page of the book; and the four of the guilds, at their statues. Fifty rows, and one's own place with the two on either side. Records come from the server's own catch log, off the player's own line: nothing traded, trapped or netted counts. Players can take their name off, accounts limited for cheating are left out while the limit lasts, and the rarest catch is shown as a fish and never as a number, which would tell the odds.

### Social actions

**Decided:** emotes and sitting, showing off a catch, and titles with name badges. **Changed 2026-12-23:** one fish or bait a day may be given to a friend of at least a week; no coins, no relics, on record as trades are (task 5.81). Before that there was no gifting at all.

**Built (task 5.81), Proposed in its numbers.** _Seven gifts,_ one for each day a player comes: 10 lugworm; 20 coins and 4 a level; 12 shrimp; twine and glass; 30 and 6; 12 glow grubs; 60 and 12 with a star iron; then from the first again. A level counts to 150. A day away is not counted and nothing is lost by it. All seven bring 3,410 coins at level 150 and above, a few minutes of fishing there; `pnpm economy` leaves them out. _For a friend:_ one fish or up to 10 pieces of one bait a day, to a friend of a week who is in the same sea, wherever in it they stand. It passes every rule of trades but the one that something goes each way (level, age of the account, blocks, what a new trader may give away in a day), counts among the trades of the day, and lies in the same log. _For two:_ three benches, on the cliff, in Mothwick Wood and in Windfall Orchard, give each of two who stand there five shrimp once a day.

- **Built (task 3.13):** nine emotes: wave, cheer, clap, bow, point, laugh, shrug, dance and sit. A player sits on a bench, on a dock's edge with their legs over the water, or on the ground or a deck, and can fish from there; walking ends it.
- **Built (task 5.59), numbers proposed:** ten more emotes, seven of them for half a page of the book of a far place and three for landing a great fish of a hunt; cross legs, lie back and doze beside sitting; a fish held up high, at arm's length, in the arms or, from 25 kg, over the head. The number keys pick from the open page of the tray.
- **For two or more (task 5.59), numbers proposed:** the late bench on the headland, both seats taken for 40 seconds between 20 and 5 (the title Room for Two); two errands for two friends, a rope held at both ends for 10 seconds and a wave from quay to dock (together: the glider Two hands); four people resting within 4 metres for 60 seconds in all (the Bench Raft, a very slow boat). Each player is paid once, with looks, a title or a slow boat: never coins or XP, so that two windows gain nothing of worth. A ball that nobody may hit twice running, and a castle of six towers built from memory, pay nothing. A board on the south beach says how many each needs.
- **Clothes with small powers (task 5.110), numbers proposed:** nineteen pieces, fifteen that players knew and four new (Fly hat, Hot bottle, Tin whistle, Umbrella). **Two help at a time, underneath as well as on show,** so nobody has to look like their numbers; what is seen is chosen at a wardrobe. Putting on a piece that helps takes a free place by itself. The data checker holds the most that a piece may do: Lure +6, Calm +2, XP +3%, a second fish 1%, a bite that waits 15% longer, the reel emptying 5% slower, and never Luck, Control or prices. Every one is had from the start or earned by play: nothing from a crate or for money may ever have a power. `packages/content/src/clothesPowers.ts`.
- **What comes by itself (task 5.110), numbers proposed:** from level 12 a second rod can be propped up at the water. It brings a Common or Uncommon fish every 75 to 135 seconds, at half the XP, never Shiny or in a coat, nothing heavier than the rod holds, and is brought after a player who goes 30 m from it. The animal at one's heel finds a Common fish or a piece of cheap bait every 7 to 12 minutes. Both only within five minutes of a fish the player landed with their own hands, and never for somebody whom the watch for scripts has limited. `packages/content/src/aside.ts`. One window has all of this, opened from the traps in the bag.
- **Gliders (task 5.111), numbers proposed:** seven boards on high ground, each with one fixed way down of 12 to 24 seconds to a mat on the same island. It is a short cut down, not travel: board and mat can both be walked to with every way shut, and nobody sets off in a fight or a trade. Eight gliders, looks only: a bed sheet for everybody, the others by ways flown, fish landed, pages, chests and the errands for two. None is for sale. Fisch has gliders as gear one owns and flies freely; ours keep to a course, so that no wall, price or ticket is flown over.
- **Fireworks and toys (built, task 5.49), numbers proposed:** five fireworks for 40 to 150 coins, each gone when lit, at most 20 of one kind; four toys for 600 to 2,500 that last. Petra and Nell sell them, and they wait in the toy box beside the emotes. Everybody within 70 metres sees them. One every 3 seconds and 6 in 30 seconds for a player, 12 in 30 seconds within 30 metres for all. They bring nothing and no fish minds them. Settings shows other people's whole, dim or not at all.
- **Draughts (built, task 5.49), numbers proposed:** a table on the green by the quay. Whoever waits there plays whoever comes next; Old Bascombe plays if nobody does. Jumps are forced, chains are played out, a player has 45 seconds for a move (300 against Bascombe), and 80 moves in which nothing happens are a draw. Walking away does not end a game; the clock does. Nothing is staked or won, but for one First.
- A player can hold up any fish in their bag for 8 seconds, once in 10, so others nearby see its size and variant.
- Titles are earned from mastery (built, task 2.3), bosses and collection milestones and appear under the player's name.

### Boss events

**Decided:** everyone's fishing summons the boss, and everyone who helped is rewarded.

**Proposed form:**

1. Each catch in an area adds to that area's **Stir** meter, visible to all.
2. When it fills, the boss surfaces at a marked place for a fixed time.
3. The boss has one shared stamina pool. Every player reeling against it drains it.
4. When the pool is empty, each player who contributed above a small threshold gets their own reward roll and their own book entry.

There is no race for a single catch. Fisch ends many hunts on one catch, so most players leave with nothing.

### Trading

**Decided:** at launch, level-gated, no tax, items only.

**Built (task 3.14); the numbers can change:**

- Both players at level 20 or above with accounts at least 3 days old, within 4 m of each other. Six slots a side, 30 trades a day.
- In a player's first 7 days of trading: 5 trades a day, and at most 900 coins' worth a day given away beyond what comes back. A stolen or bought account cannot be emptied at once.
- What was traded rests with its new owner for 24 hours before it can be traded on.
- Nothing can be readied within 3 seconds of a change, and the review stands for 5 seconds before Trade can be pressed. It says every item in words, and warns when one side gives four times the other or both give the same kind of fish. Any change takes both back.
- A trade is for good, and says so. Each player can read their trades of the last 30 days and report one.
- Trading can be turned off for everybody within half a minute (`pnpm switch trading off`).
- **Decided (2026-12-22):** a traded fish keeps the name of who caught it. Its new owner can show it in an aquarium, where it earns, and sell it, but it does not count for the book, mastery, quests or leaderboards. It earns whether or not they have ever caught its kind: asked twice, the owner chose so knowing that a rich friend's fish can out-earn fishing.
- **Decided (2026-12-22):** guilds have a chat of their own, with the filter, limits, blocks and reports of open chat, and nothing kept but reports; it goes to the lawyer's review before the open beta. The last ten reel fights of a player flagged for playing by script are kept for up to 30 days, for the person who judges them, and the privacy notice says so.
- Tradeable: fish, bait, bobbers from a shop, and crafting parts but for a boss's. Not tradeable: coins, relics, traps, nets, rods, enchants, charms, clothes, boats, offerings.
- The server performs each trade as one indivisible database operation and writes it to a permanent log. Once a day it looks for anything that cannot be, such as one fish with two owners.

**Stalls with prices in coins (decided 2026-12-23,** against the earlier word that coins cannot be traded). A fee of 10% leaves the game with every sale. The owner was offered three more protections and chose the fee alone: a level of 30 with an account of seven days, a range of prices for each thing, and fish and looks only. So a stall is open from the level of trading, 20, sells what may be traded now, and shows what a thing usually goes for. Sales are in the ledger, the watch for scripts looks at them, and `pnpm switch trading off` shuts them all, since people who sell coins for money will try them. If they do harm, the three are the first things to add.

**Built (task 5.58; what the owner had not decided is proposed).** Two rafts more at the front of Raftmarket carry four stalls. Whoever is in the sea has theirs on show there first, and the rest take turns; the window lists everybody's.

- **Proposed:** six things on a stall, prices from 10 to 10,000,000 coins, 30 sales and 30 purchases a day, and the usual price is what at least five buyers paid in the last 30 days, or else what the thing counts as in a trade. From three times that the buyer is asked again, with the number.
- **Proposed:** a thing hangs for 30 days. After that only its owner sees it, and takes it back. That works from anywhere, and also with every stall shut.
- **Proposed:** a new trader's limit on what they give away in a day counts trades and stalls together, so a silly price is no way round it. After those first days only the owner's page stands against gifts of coins by price: it lists sales at ten times or a tenth of the worth, and pairs who deal together again and again.
- The seller is paid as soon as they are in any sea, and told what was sold, to whom, and what they got.
- Blocked players do not see each other's stalls. Whoever deletes their account takes their things along; coins not yet collected go with them.

### Accounts, chat and safety

**Decided:** sign in first; 13 and over only; typed chat for every player.

- Sign-up asks for a birth date in a neutral way and turns away anyone under 13. The date itself is not kept; only the fact that the check passed.
- Display names pass the same filter as chat.

Minimum to ship with chat:

- A word filter, and blocking of links and things that look like phone numbers or addresses.
- Rate limits, mute, block and report, with reports stored for review.
- A moderation screen for the owner: view reports, mute, suspend, ban.
- Written rules shown at sign-up.

**Decided (task 1.11):**

- **Where chat shows.** A message shows as a bubble over the speaker's head for a few seconds, and in a log in a corner of the screen. On a phone the log stays closed until tapped.
- **The filter hides words.** A word the filter catches is shown as `####` and the rest of the message is sent. A message with a link, an email address, or something that looks like a phone number or street address is stopped whole, and only the sender is told why.
- **Mute and block.** Mute hides a player's chat until you leave the island. Block hides their chat and bubbles for good: it is saved to your account, works both ways (neither sees the other's chat), and can be undone from a list.
- **Chat is not saved.** The server keeps the last few minutes of each island's chat in memory only. A report saves the reported message, the lines around it, the reason and both players, for the moderation screen to come.
- **News in the chat (Decided by the owner 2026-12-28, issue #204):** catches and events can be kept out of the talk. **Proposed:** a choice in Settings, "In the talk" as it begins or "Its own tab", which puts a third tab beside Sea and Guild. That tab counts nothing unread and has no field to write in.

**Built (task 1.11):** `/` or `Enter` opens the box to type in on a computer, and the Chat button on a phone, where it counts unread lines. Choosing another player's line offers Mute, Block and Report, and Report asks for a reason. The Blocked list in the chat panel undoes a block. The word list is the same one display names pass. The moderation screen that reads reports comes with the closed test (milestone 4).

**Proposed (task 1.11), limits the owner can change:** a message is at most 120 characters; at most 4 messages in 10 seconds, and the same message is not sent twice within 30 seconds; the server keeps 5 minutes of chat, at most 200 lines; a report keeps up to 15 lines before the message and 5 after; a report gives one of four reasons (rude, asking for or sharing personal details, spam, other); a player can report a message once, and at most 10 times an hour.

**Built (tasks 4.14 and 4.15, 2026-12-23):**

- **The owner's page** has six tabs: reports, players, notes, numbers, the joke hour (task 5.108) and the record of everything done there. Reports stand together by player, the most urgent first (personal details before everything, then what several players reported), with the chat round them and the step the table below comes to next as the main button. A player's page shows what they were given before, the reports, trades, coins by day and what the watch noticed.
- **What the player reads** is shown to the owner before it is sent: what happened, for how long, why, and where to say that it is wrong. A warning, a mute or a thing taken back comes up in the game once and stays until it is read. Somebody suspended or banned sees only that, and can sign out.
- **A mute** stops the chat of the sea and of the guild. All else goes on.
- **A bad name** becomes a plain one, such as Angler_48213, seen by everybody at once, and the player may choose another straight away. A guild's name, tag and crest become plain ones as with `pnpm guild`.
- **The rules** are eight lines (`packages/content/src/rules.ts`), agreed to at sign-up and always in Settings. Their wording is Proposed.
- **Notes:** "Send a note" at the top of Settings. The page says what goes with it: the place, the level and the kind of device, and no name.

**Built (task 5.39, 2026-12-23), leaving for good and getting one's data. Proposed: the owner and the legal review have the last word on it.**

- **Get my data,** under Account in Settings: a file of text that a person can read, with a part for everything that is held about them. It leaves out what would harm somebody else or the game, and says so: reports about them, who has blocked them, what the watch over scripts made of them, and the seeds of their traps. Six times a day at the most.
- **Delete my account,** beside it, says what goes and what stays, asks once, and then has the player type the name of any of their characters. All of them go, and they are signed out everywhere at once.
- **Seven days with a way back.** Until then signing in shows nothing but the day, "Keep my account", "Get my data" and "Sign out". To others the player is away, and their aquarium is shut; their name still stands with friends, in their guild and on the boards. After it everything goes in one step, and nobody can bring it back.
- **What stays, without anybody's name:** a trade, for the other player keeps what they got and the record of it, under an id that is nobody's; a fish they caught that somebody else has, as caught by "another angler"; their guild, which passes to its longest officer or member, or ends if nobody is left; places on closed boards of guilds; and reports they sent about others, without who sent them and without their own lines.
- **A ban is not washed off.** If the player is banned, suspended or muted when they go, a hash of the address and of the Google or Discord id they signed in with is kept, made with a key that is not in the database. Whoever signs up the same way has the same word standing against them, is told so, and can write about it. A ban is remembered for a year, the others until they would have ended.
- Somebody who is banned can do both as well, from the screen that tells them.

**This needs a lawyer's review before the open beta.** A cute fishing game will attract children whatever the stated age. In the United States the amended COPPA rule has been in full effect since April 2026. Other countries have their own rules.

### Enforcement

**Decided:** warnings, then escalating penalties.

| Offence                | First                          | Second     | Repeated             |
| ---------------------- | ------------------------------ | ---------- | -------------------- |
| Chat rules             | Warning                        | Mute       | Suspension, then ban |
| Cheating or automation | Gains removed, leaderboard ban | Suspension | Account ban          |

Appeals go by email. Bans for cheating are reviewed by a person and issued in batches.

**Proposed (task 4.14), limits the owner can change:** the page offers a mute of a day, a suspension of 3 days for chat and of 7 for cheating, and the owner may choose others up to 30 days. The two rows are counted apart, and what was undone does not count. "Leaderboard ban" has no end until it is undone.

**What "gains removed" takes (task 4.14):** from a day the owner chooses, the coins got for fish since then, as far as the player still has them, and the fish they caught since and still have. A fish that was ever traded is left where it is, and so is what others got for theirs, because nobody else's things may be touched. XP and the book stay, as they are not written down by day, and so do things already bought. All of it can be undone, and the very same comes back.

### Cheating and macros

There is no official idle fishing and no idle kick, so macros will be tempting. Accepted, with these defences:

- The server decides every catch. The client is never told the species before the reveal.
- Quick-reel removes the most repetitive catches for honest players. It also leaves a macro only the bite to press on those fish, so the scoring of unnatural input must watch the timing of that press, not the reel alone.
- Drifting shoals make unattended fishing pay less over time.
- The server quietly scores unnatural input (built, task 3.19): how soon and how evenly a player strikes, how the reel follows the fish, casts held for the very same time, hours without a pause, and since the bite tells of rarity, who takes the marked bites and leaves the others. No one sign is enough. A flag keeps the player's last ten fights for a person to judge, for at most 30 days, and will limit trading and leaderboards. **The limits start off:** the first weeks only watch, so that the numbers can be set by real players. `pnpm watch` lists who is flagged and `pnpm switch limits on` turns the limits on.
- No pop-up tests in the middle of fishing. RuneScape's were hated and macros solved them anyway.
- The rules say in plain words that automation is not allowed.

## 11. Economy

One currency: coins. No second currency. Coins change hands at stalls alone (changed 2026-12-23), and are never sold for money.

**Sources:** selling fish, crates and chests found at sea, aquarium income, requests, weekly tasks, book rewards.

**Sinks:**

| Sink                               | Share of spending (proposed) |
| ---------------------------------- | ---------------------------- |
| Rods and crafting fees             | 40%                          |
| Aquarium tanks, habitats and decor | 25%                          |
| Boats, bag upgrades and gear       | 15%                          |
| Offerings                          | 10%                          |
| Relics, bait, guild fees           | 10%                          |

Rules:

- Decide the price curve before the closed test and check it in the pacing and economy scripts.
- Balance changes after launch should add goals, not cut the value of what players already earned.
- Watch total coins in the economy from the first online build, using the coin ledger.

### Balancing the quests (decided 2026-12-29, built with task 5.147)

The quests are balanced once the big islands and their quests are final, not before. About 48 quests that pay 2,000 XP or more name no need of their own. Some are exams, which ask for the rod; the others are open to a beginner who sails there, and _Or Thereabouts_ pays 26,000 XP where the levels 1 to 15 take 15,500 in all. Now each asks for the level of its place, and what they pay is worked out by rule: see "Quests and the climb" below.

### What the economy script shows (task 2.17, taken again in 4.13)

`pnpm economy` sends a stand-in player from level 1 to 300, earning and buying at the real prices. It was rebuilt in task 4.13 and knows every place of the sea now: a collector goes to each place of their level in turn and buys one of everything, and a fisher goes wherever coins and XP together are most and buys the main path, bags, tanks and a boat. Both master the fish they catch as they go. Ithmere, the errands, the week, traps, nets and the people who ask for a fish are counted. Areas with no fish yet bring the target of section 7, with fish like those of Coral Steps, **at the price that their rarity has everywhere.** Until 4.13 the script gave them prices that rose with the targets, which made their aquariums earn millions an hour that no fish could bring.

One who plays 2 hours a day. Coins are for each hour in the game:

| Levels     | Hours | From fish | Aquarium | Traps, nets | Week, requests | Quests | Quests' share | Spent   |
| ---------- | ----- | --------- | -------- | ----------- | -------------- | ------ | ------------- | ------- |
| Collector  |       |           |          |             |                |        |               |         |
| 1 to 15    | 1.0   | 2,254     | 82       | 78          | 269            | 1,170  | 30%           | 3,666   |
| 15 to 35   | 2.9   | 2,986     | 967      | 412         | 407            | 2,648  | 36%           | 7,143   |
| 35 to 60   | 11.4  | 3,090     | 2,340    | 864         | 586            | 9,439  | 58%           | 15,880  |
| 60 to 95   | 30.4  | 4,090     | 6,574    | 1,133       | 943            | 19,393 | 60%           | 32,120  |
| 95 to 135  | 39.1  | 8,375     | 18,057   | 1,045       | 1,971          | 25,762 | 47%           | 50,447  |
| 135 to 180 | 42.5  | 14,211    | 30,099   | 1,137       | 4,157          | 35,871 | 42%           | 88,712  |
| 180 to 235 | 61.1  | 24,774    | 41,854   | 1,417       | 9,300          | 46,173 | 37%           | 123,862 |
| 235 to 300 | 102.2 | 33,511    | 91,624   | 1,527       | 20,229         | 15,548 | 10%           | 158,385 |
| Fisher     |       |           |          |             |                |        |               |         |
| 1 to 15    | 1.1   | 2,205     | 89       | 70          | 249            | 1,654  | 39%           | 3,806   |
| 15 to 35   | 2.8   | 2,850     | 907      | 558         | 406            | 4,115  | 46%           | 5,091   |
| 35 to 60   | 10.2  | 7,246     | 2,355    | 785         | 582            | 9,331  | 46%           | 18,505  |
| 60 to 95   | 26.0  | 10,520    | 11,069   | 1,010       | 929            | 19,539 | 45%           | 36,771  |
| 95 to 135  | 35.8  | 21,208    | 24,001   | 1,017       | 1,957          | 31,379 | 39%           | 62,792  |
| 135 to 180 | 43.9  | 28,206    | 43,232   | 969         | 4,157          | 36,496 | 32%           | 120,429 |
| 180 to 235 | 58.3  | 26,078    | 53,239   | 1,054       | 9,300          | 47,839 | 35%           | 88,559  |
| 235 to 300 | 135.3 | 28,111    | 53,802   | 1,054       | 20,229         | 11,264 | 10%           | 130,187 |

**Quests and the climb (decided by the owner, 2027-01-01; task 5.147, built).** The quests paid 2.64 million XP and 2.33 million coins, and 94 well-paid ones asked for no level. Those below level 95 paid about as much XP as the climb from 15 to 95 asks for, which sounded as if nobody had to fish there. That misled: the script paid quests out without the time they take. Measured with it, quests brought 21 to 61% of the XP there, and the climb was **slower** than it had been believed:

| Hours to level               | 15        | 35         | 60          | 100         | 300       |
| ---------------------------- | --------- | ---------- | ----------- | ----------- | --------- |
| Wanted                       | 1         | 4 to 5     | 15          | 45          | 300       |
| Before, collector and fisher | 2.7 / 2.0 | 10.2 / 9.2 | 25.5 / 22.5 | 49.8 / 45.2 | 320 / 335 |
| Now, collector and fisher    | 1.0 / 1.1 | 3.9 / 3.9  | 15.3 / 14.1 | 50.1 / 44.7 | 291 / 313 |

What part of all XP and coins comes from quests (`pnpm economy pace`), collector and fisher:

| Levels     | XP before | XP now   | Coins before | Coins now |
| ---------- | --------- | -------- | ------------ | --------- |
| 1 to 15    | 18 / 15%  | 22 / 32% | 20 / 24%     | 30 / 39%  |
| 15 to 35   | 21 / 25%  | 15 / 22% | 27 / 28%     | 36 / 46%  |
| 35 to 60   | 41 / 29%  | 41 / 38% | 42 / 21%     | 58 / 46%  |
| 60 to 95   | 61 / 48%  | 41 / 37% | 57 / 34%     | 60 / 45%  |
| 95 to 135  | 48 / 57%  | 28 / 31% | 44 / 36%     | 47 / 39%  |
| 135 to 180 | 15 / 16%  | 32 / 34% | 11 / 7%      | 42 / 32%  |
| 180 to 235 | 13 / 13%  | 32 / 32% | 9 / 8%       | 37 / 35%  |
| 235 to 300 | 4 / 4%    | 9 / 9%   | 2 / 2%       | 10 / 10%  |

- **The fast start.** Told these numbers, the owner chose the quick pace, so the first 80 levels ask for less XP (section 7). No level asks for more than before, and no save loses one: an older save stands some levels higher when it is next opened, with no banner, and nothing is paid for it, since a level pays nothing. After the release it cannot be made steeper again.
- **Quests are about a third of what levels a player at each stage,** and fishing carries the rest. Between 15 and 35 they are less, since every place found pays XP too and there are many within reach. Paying more there would have one quest lift a player nine levels.
- **Their coins are about half of what comes in** between levels 15 and 135 (36 to 60%), and less before and after. What else a quest gives, a rod, clothes or a thing for the house, is as it was. Prices of rods stay.
- **In all, quests pay more than before:** 4.10 million XP in place of 2.64, and 8.20 million coins in place of 2.33. Between 35 and 135 their XP went down; most of the rest is past level 135, where they used to bring only a tenth or less.
- **What a quest pays is worked out** from its level and the minutes it takes, with more for tales, riddles and steps that can go wrong (`packages/content/src/questWorth.ts`), so a new one comes out right by itself. An exam still pays no more than 15% of its rod's price.
- **Proposed: no quest pays for more than an hour and a half of play.** Past level 235 there are only 11 quests, about an hour of doing, and a third of the XP there would be some three hours of play for each. So the last stage stays at a tenth until it has more quests.
- **Too low for a quest: seen, but closed.** From level 10 on each asks for the level of its place or its rod, unless its writer gave it another: 111 more than before have one. The person says at which level to come back, in words of their own or one of fourteen lines, and the quest stands grey under "Not yet" in the book, once they have been met. One that is under way already goes on.
- **What is assumed:** the player gives half of their time to quests while there is one; the minutes of walking, looking and waiting are guesses, while catches are played through the real rules. Somebody who does nothing but quests is quicker at first.

When each has the main rods, by level and hour. The collector, who buys one of everything, did not buy the Reefheart in this run:

| Rod         | Coins     | Fisher          | Collector       |
| ----------- | --------- | --------------- | --------------- |
| Quayside    | 500       | 6, in 0.2 h     | 6, in 0.2 h     |
| Lamplighter | 2,500     | 13, in 1.0 h    | 19, in 1.7 h    |
| Stairwright | 10,000    | 31, in 3.0 h    | 41, in 6.1 h    |
| Reefheart   | 30,000    | 39, in 5.6 h    |                 |
| Ferrypole   | 75,000    | 52, in 10.6 h   | 79, in 28.3 h   |
| Moonrake    | 200,000   | 73, in 22.1 h   | 107, in 56.7 h  |
| Cradlerail  | 400,000   | 87, in 33.5 h   | 138, in 86.2 h  |
| Hundredheat | 800,000   | 105, in 50.1 h  | 179, in 126.4 h |
| Slowfrost   | 1,600,000 | 144, in 79.7 h  | 231, in 183.3 h |
| Crown Prong | 3,500,000 | 176, in 115.8 h | 295, in 282.5 h |

**Whether the levels on rods hold anybody up (task 5.84).** The level each kind of player is at when they first have the coins for a main rod, and its half of a page where it asks for one:

| Main rod    | Asks for level | Fishes, no tanks | The fisher | An hour of an evening | An hour a day, every tank for nothing |
| ----------- | -------------- | ---------------- | ---------- | --------------------- | ------------------------------------- |
| Quayside    | none           | 6                | 6          | 6                     | 6                                     |
| Lamplighter | 6              | 12               | 13         | 13                    | 13                                    |
| Stairwright | 15             | 29               | 31         | 31                    | 29                                    |
| Reefheart   | 24             | 39               | 39         | 39                    | 39                                    |
| Ferrypole   | 38             | 52               | 52         | 52                    | 51                                    |
| Moonrake    | 60             | 74               | 73         | 74                    | 68                                    |
| Cradlerail  | 78             | 89               | 87         | 88                    | 84                                    |
| Hundredheat | 98             | 112              | 105        | 105                   | 99                                    |
| Slowfrost   | 126            | 145              | 144        | 141                   | 124                                   |
| Crown Prong | 150            |                  | 176        | 179                   | 159                                   |
| Rose Window | 190            |                  |            |                       |                                       |
| Night Light | 245            |                  |            |                       |                                       |

So whoever fishes has the level before the coins, and a level only ever stands in the way of coins that came out of tanks. The last player is one nobody can be, with every tank their level opens given to them. The script now takes the time of each deed as well, 4 to 20 minutes in which nothing is caught.

- **The climb.** Level 300 comes after 291 hours for the collector and 313 for the fisher at two hours a day, with the time of quests counted (task 5.147).
- **Every hour has something to save for,** for the collector to the very end and for the fisher all but 13 of 314. The fisher's long waits are for the two great tanks, not for rods.
- **Where the coins go:** rods 61% for the collector and 21% for the fisher, the aquarium 20 and 71%, boats, bags and bobbers 18 and 6%. Offerings are not in it.
- **Out of step since the climb was eased (for the owner to decide; no price was changed).** A main rod should be in hand within about ten levels of the level it asks for. No level holds anybody up, but the coins for some rods come late:
  - **Stairwright** (10,000, from level 15) is bought at 31 by the fisher and 41 by the collector, and **Reefheart** (30,000, from 24) at 39. Levels come faster there than coins, and a third to a half more coins from the quests moved them by one or two levels only. Proposed: 6,000 and 20,000.
  - **Ferrypole** (75,000, from 38) and **Moonrake** (200,000, from 60) come at 52 and 73, about 14 levels late. Proposed: leave them, unless players complain.
  - **Crown Prong** (3,500,000, from 150) comes at 176 and 295. Proposed: leave it, since a last great rod may take long.
  - **Rose Window** (7,000,000, from 190) and **Night Light** (14,000,000, from 245) are bought by neither before level 300, as before. Proposed: about 5,000,000 and 9,000,000, or keep them as goals past the last level.
- **Nothing makes coins out of nothing (task 4.13).** Raftmarket's stalls take fish worth 0.95 to 1.35 times what their bait costs in a shop, and no stall buys bait, bobbers or decorations back. Moths are bait that cannot be sold. The Weighhouse and the kiln take fish and give fishing time and looks. The gold out of lava needs a fish landed there. A loose scale costs nothing, and gives one fish in 1.5 to 16 hours, at the best a Legendary worth about 850 coins. A trap on the long rope of a winch earns what one by the best dock does, about 200 coins an hour.
- **Enchants and the Tide Table (tasks 3.9 and 3.12)** are in the tables: a liked plain enchant from level 30 and a liked strong one from 60, a Clay Relic a week and a Silver one every other week, and every job of the week done.
- **Traps and nets (task 3.11):** every place the level opens works four fifths of the time and is full once each night, and three tenths of the hours with a boat go by at sea, at seven hauls an hour. They bring 2 to 8% of what comes in up to level 95.
- **The aquarium keeps Fisch's rates (decided 2026-12-22, task 2.17).** The owner was shown these numbers and gentler rates, and chose to keep them. What follows from it:
  - From the middle of the climb the aquarium brings in about as much as fishing does, mostly from Mythics. It stops growing once ten of them swim in it: about 12,600 coins an hour, day and night, before food. **All seven of today's bring 9,500 an hour,** so for one who plays two hours a day the hall is worth five times their fishing once every Mythic is in it.
  - Its XP shortens the climb a great deal, from the 645 hours of section 7. The owner has accepted that. The 500 to 1,000 hours of section 2 then rest on collections and mastery more than on levels.
  - Prices of later areas must be set against this income, not against fishing alone.
- **The first 20 hours,** in the places that exist, take the collector to level 68: every hour ends with something to save for, and in every one of them something opens or is bought.
- **For the owner to decide:** a win over Ithmere pays 6,000 coins and 5,000 XP every time, and one player's own catches wake it about every hour and a half. That makes the Fen the best place for coins and XP together until a Hundredheat is in hand: about a third more than fishing there alone. It was left as it is.

## 12. Money

**Decided (2026-12-23, in place of cosmetics only):** looks, luck for a whole sea, double XP by the hour and a starter pack.

- **Looks,** each of which can be had for a good many coins as well, so nobody is shut out.
- **Luck for the whole sea:** one pays, everybody in it has a better half hour, and the buyer is thanked. Twice at most, inside the cap that weathers, blessings and potions share.
- **Double XP** for oneself, by the hour and never for ever.
- **A starter pack,** once for each player: a good first rod, some bait and a look, none of it beyond what a day of play brings.
- **Never coins.** Crates are bought with coins, so selling coins would make them a gamble for money, with players of 13.

Claude advised against the boosts, and says here why they are to be watched: they are paid power, and what others catch counts for less beside them. A lawyer looks at all of it before anything is sold (section 16).

- Sold: outfits, hair, rod and bobber skins, boat skins, emotes, aquarium decor and backdrops.
- Never sold: stats, luck, XP, coins, bag space, travel, skips, or anything that shortens a wait.
- Each item shows its real price. No premium currency, no random paid boxes, no paid seasonal pass.
- A rotating selection keeps the shop fresh.
- The shop opens at launch, not before. The cosmetics system is built earlier so the shop is only a storefront.
- **Built (task 5.41):** the wardrobe holds every look, those that are no clothes too: what one leaves behind when walking, a glow about the rod and the water behind the boat. All can be tried on before they are bought. A glow or a wake chosen takes the place of the rod's or the boat's own.
- **Crates of looks (built, task 5.109; values proposed).** The Quayside crate costs 2,500 coins and the Deep-water crate 20,000, with eight looks each and none that helps. Each look's chance stands under it, for this player and now. **What one has is out of the crate, so there are no doubles** and no second currency for them; the rest become likelier. The best is certain by the fifth. Every look in a crate can also be bought by itself for coins, for more. Never for money. Measured with `pnpm economy`: the best takes 4.8 crates on average, 0.5 hours of play at levels 15 to 35 for the first crate and 4.1 for the second; a whole crate 0.9 and 6.9 hours; one by one the looks cost 58,000 and 460,000 coins against 20,000 and 160,000.
- **Crates by country (proposed, the most careful answer):** the public server sells none in Belgium and the Netherlands, nor where the country is not known. Which countries belong on the list is a question for the lawyer. The looks themselves can be bought there one by one.
- Cosmetics earned in play stay more prestigious than bought ones: golden mastery items and boss trophies cannot be bought.

## 13. Look and feel

Full detail is in `docs/rendering.md`.

- Real 3D drawn at low resolution, scaled up in whole-pixel steps, with dark outlines and light edge highlights.
- An angled camera with no perspective. **Decided by the owner (2026-12-24): the player turns it freely and brings it nearer or farther;** a button sets it straight, at the nearest 45 degrees. It snaps to the pixel grid so the picture does not shimmer when it moves, and it zooms only by whole scales, from the wide view of the helm to twice as near as usual.
- **Decided (2026-12-23): the view is wider at the helm, and the camera shows a place at the first landing on it.** Both were chosen by the owner, since nobody ever saw an island coming. **Proposed (task 5.1):**
  - _The wide view_ is for whoever steers and for guests while the boat is under way: they look out as well, and two people should see the same island come up. It opens as the helm is taken at sea, or as the boat leaves its landing, and goes back as the helm is let go, a line is cast, or the boat comes alongside a landing or a shore. After fishing it stays as it is until the boat sails on, so that it does not open and shut between two casts. "View at the helm" in Settings turns it off.
  - _The flight_ plays once for each player and place, when the room first puts the place on their chart: 5 to 6 seconds over a big island, 3 to 4.5 over a small one, with its name and a few words. Any key or press skips it. It waits until nothing is going on, and ends at once if something does: a line out, a fight, a trade or somebody asking for one, a panel, or the Fen's bell and whoever it wakes. A new player is shown Lanternquay as they come in. The Dawdler and Raftmarket carry their flight along with them; the Low Hold and the Room Below have a short one, which the browser remembers, as they are on no chart. An aquarium has none: its keeper speaks there.
  - "Camera at a new place" in Settings offers a flight, one still look, or the name alone. Where the system asks for less motion, the flight is the still look.
- Stepped toon lighting, one sun or moon, hard pixel shadows, and a colour grade per area and time of day.
- Water is the hero: waves, depth colour, shore foam, reflections, ripples, and the shadows of fish.
- Characters are simple humans about 30 pixels tall, built from recolourable parts and readable by silhouette.
- Fish are built in code from body shapes, fins, patterns and palettes, so 150 species and their variants share one pipeline.

### Interface

**Decided:** fully pixel art, including text.

- Panels, icons and the font are all drawn on a pixel grid and scaled by whole numbers.
- **Said again by the owner (2026-12-22): everything in the interface is pixel art,** down to the smallest arrow. The browser never turns, rounds or blurs a shape: an arrow is one of eight drawings, whichever is nearest to the way it points. The edge of every panel, button and field is drawn in code with its corners cut a pixel at a time, a button stands on a foot and sinks a pixel when it is pressed or chosen, and the scrollbars, the mouse pointer and the outlines round names are pixels too. **One exception, by the owner's choice (2026-12-22):** the tilted stamps, "New in the book" and "Finished", stay turned smoothly. A version leaning in steps of whole pixels was tried, and the owner preferred the old one.
- **Windows keep still (decided by the owner, 2026-12-23, task 5.87).** A window has one size whatever its tab or contents, one of three for the whole game, with its title, tabs, list and foot always at the same place. Rows of a list have one height and the same columns, long words are cut and shown whole on a press, and buttons stand in line at the right edge. Tabs are pictures, and the name of the chosen one is the title of the page. On a phone a list has the whole screen.
- **Things are pictures (decided by the owner, 2026-12-23, task 5.88).** The bag, every shop, the workbench, the aquarium's keeper and the wardrobe show fish, rods, bait, bobbers, charms, parts, traps, boats, clothes and decorations as cells: a picture, a short number, a mark for the tier, and a dark picture under a lock with its condition for what is not earned yet. What the player has already, among things for sale or to be made, says "Owned" in red, and is grey where nothing more can be done with it (decided by the owner, 2026-12-28). A coin before a price is full when it can be paid and hollow when not. The one chosen stands beside the cells, on a phone under them, with everything there is to say of it. Its corner does what is done most at one press: a star on a fish, a tick on gear, ten pieces of a bait in a shop. Fish are filtered by favourites, special, new, rarity and area, and put in order; this holds for the visit. Everybody who asks for something in the quest book, and everybody one talks to, has their face there, and pay is coins, XP, bait and things as pictures.
- The font must stay readable at its smallest size on a phone. Choose it in the visual demo by testing real menus in portrait.
- **Decided (task 1.9):** the font is Fishly's own Regular, drawn in code, so there is no licence to track. Every screen uses it, including text the player types. The page builds a real font file from the same pixel glyphs when it loads, so HTML screens and canvas-drawn ones share one source. Narrow is kept in the code but unused.
- Text size is an accessibility option, offered as whole-number steps.
- English only at launch. A pixel font limits which languages can be added later.

**Decided (2026-12-21, task 1.14):**

- **A full player panel is always on screen,** top left: the player's name, level, an XP bar with numbers, coins, the rod in hand, how full the bag is, and the time of day. It costs more of a phone's screen than a smaller card would; the owner chose it for what it shows at a glance. The developer readout and key help show only in development.
- **Pixel icon buttons** open the bag, the book, the quest book, the sea chart, chat and settings: square buttons drawn in the game's style, top right, clear of the thumbs. They are six since task 3.1; on a phone held upright they stand in two rows of three, which leaves the player panel its room.
- **A Settings screen now,** kept in the browser: text size in whole steps, quality (automatic, low, medium, high), hold or toggle reeling, how much flashes and shakes, the view at the helm and what the camera does at a new place. Volume came with the sounds in task 1.15.
- **The fishing display is polished, not redrawn.** The cast meter, bite mark, reel bar and catch card stay as they are and are checked and fixed on a phone (since task 5.90 the rod dresses the reel bar); after a catch a short line shows how full the bag is. Proposed (task 2.9): walking or sailing off closes the card, and buttons that would lie over it wait until it is gone.

### Accessibility

**Decided:** at launch. Rarity is shown by shape and label as well as colour. (Built with task 5.74: grey, green, blue, violet, orange and rose, each with a mark of its own from a dot to a star with a crown, wherever a caught fish is named. Nothing tells it before the card.) Options: text size, reduced flashing and screen shake, hold or toggle reeling, and separate volume controls.

**Proposed (task 5.85), and built:** one switch, "Flashing and shaking", at the head of a group of its own in Settings, says what it calms: no flash, no shaking and no lightning, slow auras, and a bite mark that stays lit. Whoever has told their browser that they want less motion has it on from the start, until they choose otherwise.

**Proposed (task 5.35): the game gone through as six people,** and what came of it. Tried in a browser, not yet with a real screen reader or a real phone.

- _Cannot tell red from green._ Nothing had to change. Looked at through Chrome's filter for it: the reel bar is known by its bright ends and by the dark fish on it, a bite by the shape of its mark, tiers and marks on the chart by their shapes.
- _Cannot hear._ Some of what the sea tells was told by sound alone: the stones and bowls of riddles, a hunt that snores, which side a thing comes from. **Built:** "Sounds in words", off at first: two or three short lines at the edge of the picture, with an arrow to the side a sound is on, also with the volume at nothing. The riddles that are heard have words too, but none has been played through by them.
- _Keyboard only._ Windows left the keys on the page behind them, so that Escape did nothing in Settings; the camera could not be turned; Enter on a button also opened the chat. **Built:** a window takes the keys as it opens, Tab goes round inside it, arrows go from tab to tab and roll its page, and a page drawn again keeps the keys where they were. The arrow keys turn the view and bring it nearer, or walk, as Settings says. Settings has "The keys", a list of them all.
- _A screen reader in the windows._ Buttons had their names. **Built:** windows say that they are dialogs, and notes, banners and the card of a catch are read out quietly as they come. Walking the world by ear is not promised.
- _One hand._ Fishing takes one thumb, or the mouse alone. **Built:** the walking stick can stand on the right and the buttons on the left. Walking and steering while casting still take two thumbs.
- _The largest text on a phone of 390 by 844._ Every window holds. The player's board takes more than half the height at the left; it stays, as the owner chose what is on it.

**Left out, for the owner:** a slower fish or a wider bar for whoever cannot press fast enough. It would decide what is caught, so it would be a rule of the game and not a setting.

### Photo mode

**Proposed (task 5.36), and built:** `P`, or Photo beside the emotes. The interface and every name are gone; the frame is dragged, turned by 45 degrees or freely, and brought nearer within the usual limits, and never so far that the player leaves it, so it shows nobody what they could not see. Poses are the emotes one owns, and a button turns the player to the camera.

- **"Hold still" stops the picture and not the sea.** To the room it is as if the page were in the background for a while. It is no way out of anything: a bite, a great fish or boss, cold, a storm, or being carried off shuts it at once, it cannot be opened in the middle of any of them, and after two minutes the picture moves again.
- **The picture** is saved by the player's own browser, larger by a whole number, with a small "Fishly" in the corner that can be turned off, or goes to the phone's own share sheet. Nothing is uploaded, kept or counted. Names are never in it; other players' figures are.

### Controls

|                                            | Desktop                                                                   | Phone (portrait)                                                                                                  |
| ------------------------------------------ | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Move                                       | WASD or click                                                             | Thumb stick, lower left. It jumps under the thumb wherever it lands in that corner, and a light push walks slowly |
| Cast and reel                              | Mouse button or Space                                                     | One large button, lower right. With a fish on the line, a thumb anywhere on the screen works the reel             |
| Hook                                       | The same, pressed once at the bite                                        | The same                                                                                                          |
| Turn the view                              | Hold the right mouse button and drag                                      | One finger dragged over the picture, while no fish is on the line                                                 |
| Zoom                                       | Mouse wheel, or the up and down arrows (left and right turn the view)     | Two fingers, apart or together                                                                                    |
| Set it straight, at the nearest 45 degrees | Q, a press of the wheel, or the button that shows while it stands crooked | A small round button above the cast button                                                                        |
| Use: talk, buy, open, board                | E, which also turns the page of a talk. Enter opens chat                  | The button that shows                                                                                             |
| Reel bar                                   | Lower centre                                                              | Across the bottom, above the thumbs                                                                               |
| Cast meter                                 | Lower centre, where the reel bar goes                                     | Above the thumbs, where the reel bar goes                                                                         |
| Bite mark                                  | Over the bobber                                                           | Over the bobber                                                                                                   |

### Sound

**Decided:** licensed music packs first, with a few commissioned signature tracks before launch. **Proposed direction:** calm layered music that changes with area, time and weather, and strong water and line sounds. Every pack's licence is recorded in the repository.

**Decided (2026-12-21, task 1.15, changed by the owner):**

- **Sound effects are made in code,** with the browser's own audio tools, from noise and tones, the way the font and icons are drawn in code. There is no licence to track and nothing to download. Packs remain the plan for music. If the effects fall short, a licensed pack can replace some before the closed test.
- **The bite sound follows the splash:** three bites, for a small, medium and big fish, matching the splash players already see. From Rare up it has a sound of its own for each rarity, with a mark in its colour (decided 2026-12-23, task 5.93; before that it was kept for the catch card). (This replaces the proposed bite sound per rarity tier.)
- **What plays:** the cast, the line landing, nibbles, the bite, the hook, the reel, the catch and a fish that gets away; other players' fishing nearby, quieter with distance; soft interface clicks, a coin sound on a sale and a chime on a new level; footsteps that change between boards, stone, grass, sand and shallow water; and the island's ambience: gulls by day, crickets at night and the odd far-off splash of a jumping fish. A constant sea and wind were built and taken out at the owner's request: they were too much.
- **Volume:** master, effects and ambience sliders on the Settings screen in steps of 10%, with room for music later. Sound starts on the first tap or key press, as browsers require.

### Title screen

**Decided (2026-12-28):** the game opens on a title: the name as pixel art with a float for the dot of the i, the living harbour behind it, a tune, and the buttons Play and Settings. Whoever is signed in on that browser is greeted by name and Play takes them straight in. While the game loads, the name stands in the dark over a bar that fills and the loading lines. **Proposed:** the tune is made in code (`audio/titleTune.ts`) and is heard on the Island volume; bought or commissioned music may take its place later.

### Onboarding

**Decided (2026-12-28), built in task 5.132:** the first lesson begins aboard Old Bascombe's boat, at dawn on the way in. See "Fewer and bigger islands, and three characters" in section 2.

**The story opening, as built. Proposed until the owner has played it:**

- **Who sees it:** every new character, also the second and third of an account. Whoever has played before never does. Several at once each have a boat of their own, and no page shows anybody who is still on the way in.
- **The way in** takes about twenty-five seconds, close under the lighthouse, in a mist that lifts, and at dawn whatever the hour is ashore. Bascombe says three lines. He stops off the pier, and the player casts and reels by themselves.
- **The first fish** is decided by the room as any other: always a Dock Sprat, which bites a little sooner than usual. If it gets away, the next cast has another.
- **Ashore, one thing at a time,** each done by doing it: look into the bag, sell the fish, open the book, look at the Quayside Rod at the tackle shop, open the map, and then save for the rod. Selling before looking into the bag counts for both.
- **Taken up again:** whoever leaves in the boat is in it again, most of the way in. Ashore they go on at the step they were on.
- **"I know the way"** stands beside the goal and asks once. Whoever has another character that has begun is asked by Bascombe as soon as they sit in the boat.

**Who will you play? (decided 2026-12-28, built in task 5.130.)** After Play and signing in stand the three characters of the account, each with its name, its level and the day it was last played, and an empty place offers a new one. Somebody new does not see it: age check, name and creator come as before. Settings has "Change character", which leads back there.

- **Each character** has its own name, look, level, coins, fish, rods, boats, quests, book and guild. **The account** has the friends, the blocks, who may ask what, and whatever the owner gives out: a mute, a suspension or a ban holds for all three, and for one made later. A friend is one friend, shown by the character that plays or played last.
- **Nobody deals with themselves:** two characters of one account cannot be friends, trade, or buy at each other's stall. They never meet in the sea, since only one plays.
- **Deleting one** asks for its name to be typed. It keeps its place for seven days, cannot be played meanwhile, and can be taken back. Where the last one goes, the account stays with three empty places, its age check, its friends and its sanctions. While a ban, an open report or a limit for cheating stands on it, it waits.
- **Counted by character, so to be had three times** (to be looked at after the closed test): the gifts for coming by, the Tide Table, jobs and favours, letters to everybody with what is in them, the daily limits of trades, gifts and stalls, what quests and the guide give, and places on the boards.

**Decided:** a guided first catch, then freedom. After sign-in the player picks a look. A harbour character walks them through one cast, one sale and one rod purchase, on a shared server from the first second.

**Decided (2026-12-28):** until the first lesson is over, festivals, small events, rare weather and other players' rarest catches put no banner or note in the way.

**Decided (2026-12-21, task 1.13):**

- **The guide is Old Bascombe,** the old fisher on the old quay's pier, a few steps from where players arrive.
- **Guide, then earn it.** The guided cast, catch and sale take about three minutes. Then a goal line counts the coins still needed for the Quayside Rod, about 17 more minutes of fishing, and leads the player to the tackle shop. The economy is not changed for it: no gift of coins and no cheaper rod. (The earlier wording had the rod bought within three minutes, which the prices in section 7 do not allow.)
- **A goal line and a marker.** While guided, a short goal line shows at the top of the screen, and a marker bobs over the place to go next, or points to it from the edge of the screen when it is out of view. On a phone the goal line sits above the thumb controls instead. While saving for the rod the marker waits until the player has the coins, then leads to the tackle shop.
- **Kept on the server, and skippable.** The room keeps which step each player is on, one small number and nothing personal, so it carries over between devices. A button, "I know the way", ends it for good. Players who existed before the guide start with it finished.
- **Built** in task 1.13: the steps and what Bascombe says are game data in `packages/content/src/guide.ts`. Talking to him again repeats the advice for the step the player is on.

### The character creator

**Decided (task 1.9):**

- After choosing a name, a new player makes their character before joining the island. The camera closes in on them, three times nearer, so the face can be seen. They stand in the fitting room of the Last Peg, before the glass where clothes are changed later (decided by the owner, 2026-12-29, built); Bascombe's boat comes after.
- **Parts.** Body: build, skin, face and eyes. Worn: hair, beard, hat, glasses, earrings, something round the neck, top, bottom, shoes, gloves and back item, each with a colour, and hats, tops and bottoms with a second one. Faces, hair styles, hats and back items come in several styles, built as Blender models by script like the scenery.
- **Colours are swatches:** a fixed row per part, chosen to suit the palette. No free colour picker, so every look fits the world and later colours can be rewards or cosmetics.
- **The body is chosen once,** at sign-up: build, skin, face and eyes. The creator says so before the player confirms.
- **To change (decided 2026-12-28, built in task 5.131):** a clothes shop with a dressing room takes the place of the wardrobe in the lane, and a wardrobe can stand in a player's own house. Where the lines below say wardrobe, it is the fitting room of that shop.
- **Worn things change in town or at home,** free, as often as the player likes. The server accepts a change only from a player standing before the glass, or at their own House Wardrobe.
- Looks are kept by the server and shown to everyone in the room.
- **The full creator (decided 2026-12-22, for task 2.16):** several styles of top, bottom and shoes; about twice the faces, hair, hats and back items, and more builds; new places to wear things, such as glasses, beards, earrings, scarves and gloves; and a second colour on clothes for trims and patterns. All of it is modelled in Blender. Nearly everything is free, and a few showpieces are earned by finished pages, mastery and feats.
- **Hair changes as freely as clothes (decided 2026-12-22, task 2.16).** Its style and colour, and beards, change at the wardrobe. Build, skin and face stay as chosen at sign-up. Players who already have a character get one free chance to choose again.
- **Built (task 1.9):** 2 builds, 6 faces, 8 hair styles, 8 hats and 6 back items (counting "none"), with 8 skin, 10 hair, 17 cloth and 8 shoe swatches. The creator has tabs for body, face, hair, hat, clothes and what is carried, Turn and Random buttons, and asks once more before keeping the body. It sits beside the character on a computer and below it on a phone, with the character lifted clear of it. The wardrobe is a cabinet on the green behind the quay; a "Change clothes" button shows within reach of it (Enter on a keyboard). Development stand-ins may still change anything with `C`.
- **Built (task 2.16):** 5 builds, 14 faces, 18 hair styles, 8 beards, 22 hats, 8 pairs of glasses, 6 earrings, 9 things for the neck, 20 tops, 12 trousers and skirts, 10 shoes, 6 things for the hands and 14 back items; 10 skin, 8 eye, 14 hair, 25 cloth and 14 shoe swatches. A dress takes the place of a skirt, a coat covers the belt and the bib of overalls, and a hat covers the top of the hair unless it sits in it. A character made before is given plain clothes in its old colours, and may choose its body once more at the wardrobe. While dressing, the camera swings round so that the wardrobe is behind the player, and the player panel is hidden.
- **Sold at the wardrobe for coins (built, task 5.99; prices proposed):** whole-head masks, costumes, lamps for the belt and things that float over the head, some of them by deeds instead. Nothing here is sold for money. A mask covers the face and never the name, which stands above whatever is worn.
- **Showpieces (proposed, task 2.16).** Eleven of these are earned, never sold. The wardrobe shows them to everyone, lets a player try them on, and says what earns them and how far they have come; the room refuses one not yet earned. New players are not shown them at sign-up.

| Showpiece    | Worn as | Earned by                             |
| ------------ | ------- | ------------------------------------- |
| Lantern hat  | Hat     | 100 fish landed                       |
| Crab         | Hat     | A Giant of 2 species                  |
| Octopus      | Hat     | Half of the Coral Steps page          |
| Shell tiara  | Hat     | All of the Coral Steps page           |
| Gold crown   | Hat     | A Shiny of 10 species                 |
| Medal        | Neck    | 1,000 fish landed                     |
| Captain's    | Top     | Half of the open sea's page           |
| Scale mail   | Top     | Fish in 15 different coats            |
| Turtle shell | Back    | One species at mastery 3 (200 caught) |
| Big catch    | Back    | A Giant of 10 species                 |
| Ray wings    | Back    | A Mythic fish                         |

## 14. Technology

Full detail is in `docs/architecture.md`.

| Part        | Choice                                                                        |
| ----------- | ----------------------------------------------------------------------------- |
| Language    | TypeScript everywhere                                                         |
| 3D          | Three.js with a custom pixel-art pipeline                                     |
| Interface   | HTML and CSS over the canvas                                                  |
| Multiplayer | Colyseus rooms on Node, one room per server of 20                             |
| Database    | PostgreSQL                                                                    |
| Sign-in     | Better Auth: emailed code, Google or Discord                                  |
| Hosting     | Page on Vercel, game server on Railway, database on Supabase, email by Resend |
| Code        | Public GitHub repository with automatic checks                                |

**Decided (2026-12-21, task 1.16):**

- **The page is on Vercel,** at its free address until a domain is bought; buying one is the owner's, later, once the name is checked (open question 2).
- **The game server is on Railway** in North America, and **the database is Supabase's managed PostgreSQL**, which keeps the backups. The owner already pays for both. Vercel passes the page's sign-in and joining requests to the game server, so sign-in stays on the page's own address; the live game connection then goes straight to the game server, as Vercel does not pass those on.
- **A test copy** of each runs beside the players' copy: every merge to `main` goes to the test copy, and a release copies `main` to the `live` branch, which the players' copy follows.
- **Sign-in codes are sent by Resend.**
- **Error reports stay in the game's own database:** the page and the server send them to the game server, which keeps the message, where it happened and the game version, with no names, addresses or IP addresses, for 30 days. Nothing goes to an outside service.
- **Anyone with the link can sign up** before the legal review. The address is not shared publicly; the review still happens before the open beta.

Phaser and PixiJS are 2D engines. Fishly's world is 3D and its interface is HTML, so neither is needed.

## 15. Roadmap

Each milestone ends in something playable. `docs/build-plan.md` breaks each one into tasks.

| #   | Milestone          | Contains                                                                                                                                 | Done when                                                                                                         |
| --- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| 0   | Visual demo        | One dock, the pixel pipeline, water, day and night, a character casting, quality levels, both animation styles                           | Stable pixels while moving; 60 frames a second on a mid-range laptop; 30 or more on a mid-range phone in portrait |
| 1   | One island, online | Lanternquay, 12 fish, cast-reel-sell-upgrade with 3 rods, sign-in, 20-player servers, chat with filter, saved progress, a public address | Two people on different networks can fish together and keep their progress                                        |
| 2   | Progression core   | Levels, book, mastery, variants, loadout, bag, weather and seasons, first boat, Coral Steps, aquarium with offline income                | A new player has clear goals for 20 hours                                                                         |
| 3   | Social and economy | Trading, friends, guilds, leaderboards, offerings, the first boss, enchanting, crafting, traps and nets, quests and weekly tasks         | A full server can summon and beat a boss                                                                          |
| 4   | Closed test        | Four areas, moderation screen, analytics, balance pass with real data                                                                    | Invited players reach area 4 without getting stuck                                                                |
| 5   | Open beta          | Eight areas, twenty smaller places, all three bosses, accessibility, photo mode, legal review done                                       | Open to everyone; progress carries into launch                                                                    |
| 6   | Launch             | Cosmetics shop, signature music, phone polish                                                                                            | Public launch                                                                                                     |

After launch: a new area every 2 to 3 months, and four returning festivals a year.

Eight areas for one developer is the largest risk in the plan. The closed test happens at four areas so the scope can be judged against real progress before the rest is built.

## 16. Open questions

Few remain. None blocks the visual demo.

1. **Legal review.** Age gate wording, privacy policy, terms and chat rules. Needed before the open beta. Of leaving for good (task 5.39) it has to say:
   - whether seven days before the end are right, and whether an email should tell the player that it was asked for;
   - whether a ban may be remembered by a hash after the account is gone, and whether a year is right;
   - whether an open report about somebody may go with them, or has to be kept for a while, as when a child was approached;
   - whether the file may leave out reports about the player and what the watch found, and how they ask for those;
   - whether the id of a deleted player in old backups, for seven days, is in order, and what Resend keeps of the emails it sent.
   - in which countries crates of looks for coins must stay shut, although coins are never sold (now Belgium and the Netherlands), and whether players of 13 to 17 may open them.
2. **The name.** Whether "Fishly" is free to use as a game name and web address has not been checked.
3. **Switching servers.** For now a sea is changed only by joining a friend, free and at most once in 10 seconds. Whether players may also pick a server freely is open.
4. **Music direction.** Which style the licensed packs and commissioned tracks should follow.
5. **After launch.** Controller support, more languages, private servers, spears and harpoons, prestige.

## 17. Lessons from the research

From Fisch:

- Keep: clear stat jobs, sidegrade rods, collection pages as keys, soft conditions, non-repeating enchants, shared clocks, catches summoning bosses.
- Avoid: resets, second currencies, huge luck events, selling fixes for inconvenience, more limited content than players can keep up with, weekly updates as a promise.

From other games:

- Dredge: skill adds speed and reward; fish still land.
- Final Fantasy XIV: rare fish as projects with conditions, and scheduled group fishing trips.
- Palia: fishing near others helps everyone.
- Hypixel SkyBlock: variant guarantees after a set number of catches.
- Old School RuneScape: a collection log, several intensities of play, and bad-luck protection in several forms.
- Melvor Idle: per-species mastery.
- Zelda: seeing the big one in the water before hooking it.
- WEBFISHING: a simple minigame is fine when the social space is good; lost saves and unsafe lobbies are what break trust.
