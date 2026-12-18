# Fisch: world, content and live events (research notes)

Researched 2026-12-17 for the Fishly design bible. Covers locations, fish availability, weather and events, totems, travel, NPCs, multiplayer and update cadence. The reel minigame, rods, enchants, XP and value formulas are covered separately.

## How to read these notes

- **Read** = stated by the cited page. **Inferred** = my own reading or arithmetic, always labelled.
- **[?]** = uncertain, contradictory or possibly outdated.
- Fischipedia (fischipedia.org) allowed fetches and is the main source. The game was on version 2.14.2 at the time.
- Pages were read through a summarising fetch tool, not as raw HTML. Very long pages (Fish, Items, NPCs, Boats) were only partly read. Re-check any single number against the live page before relying on it.
- Destructoid, Pro Game Guides and the Roblox Fandom wiki refused automated fetches. I did not work around that. Where they are cited, only a search-result excerpt was seen.
- C$ = main coin. S$ = Shady Scrip, the trading and black-market currency. Robux = real money.
- "Bestiary" = the per-area fish collection log.

---

## 1. Locations

### 1.1 Overall shape

Read:
- 95 permanent locations: 30 major, 65 sub-locations. Another 17 are limited-time.
- All permanent content now sits in one "First Sea" around a central spawn island, Moosewood.
- A "Second Sea" (10 major and 4 sub-locations) launched in v1.26 on 29 Mar 2025 and was removed in v1.47 on 30 Aug 2025. Some places and fish moved to the First Sea.

Sources: https://fischipedia.org/wiki/Locations , https://fischipedia.org/wiki/Second_Sea , https://fischipedia.org/wiki/Version_History

### 1.2 Location table

"Fish" is the bestiary count for the area. The order is my inferred progression order; the wiki does not publish one.

| Tier (inferred) | Area | Fish | How it is reached or unlocked | Notable costs |
|---|---|---|---|---|
| Start | Moosewood | 17 | Spawn. Tutorial, appraiser, starter rods, leaderboards, crew house | Rods 0 to 4,500 C$ |
| Early surface | Roslit Bay | 28 | Open sea, west of Moosewood | Rods 7,000 to 12,000 |
| Early surface | Terrapin Island | 11 | Open sea, southwest | Fish Radar 8,000; Magnet Rod 15,000 |
| Early surface | Sunstone Island | 17 | Open sea | Sundial Totem 2,000 |
| Early surface | Snowcap Island | 19 | Open sea, southeast | Windset Totem 2,000 |
| Early surface | Mushgrove Swamp | 15 | Open sea, northeast | Frog Rod 12,000 |
| Early surface | Castaway Cliffs | 11 | Open sea; hosts faction quests | Firefly Rod 9,500 |
| Early surface | Forsaken Shores | 13 | Open sea, far southwest | Scurvy Rod 40,000 |
| Early surface | Statue of Sovereignty / Keepers Altar | 7 | Elevator token, 400 C$ a trip, or 100,000 for unlimited. The enchanting location | King's Rod 100,000 |
| Early-mid hazard | Roslit Volcano | 13 | Inside Roslit Bay. Lava needs a rod with 100+ durability | Blazebringer 70,000 |
| Mid, gear gate | Desolate Deep | 15 (+10 Brine Pool) | Underwater; needs diving gear. Sea mines kill on touch | Diving gear 3,000 / 15,000 |
| Mid, event gate | Vertigo | 9 | Only through a Strange Whirlpool, a random event | Nocturnal Rod 15,000 |
| Mid, collection gate | The Depths | 16 | 100% Vertigo bestiary plus a Depths Key. Maze needs two specific relics | Rod of the Depths 750,000 |
| Mid | Ancient Isle | 33 | Far east; the surrounding water damages boats | Phoenix Rod 50,000 |
| Mid, event gate | Ancient Archives | 6 | Four fragments on pillars that only turn during an Eclipse | Rod crafting anvil |
| Mid, event gate | Cursed Isle | 13 | Appears only on foggy nights in Spring or Autumn, or via a Cursed Storm | Great Dreamer Rod 275,000 |
| Mid | Grand Reef | 8 (+17 Atlantean Storm) | Open sea, west. Entrance to Atlantis | none listed |
| Mid, survival | Northern Expedition (5 zones) | 37 | Portal in the southern ocean. Climb with oxygen and warmth meters | Tanks 1,000 to 25,000; Heaven's Rod 800,000 |
| Mid-late, puzzle | Atlantis (5 zones) | 59 | Four trials in any order, then the Kraken Lair | Rods 100,000 to 950,000 |
| Mid-late, vehicle | Mariana's Veil (6 layers) | 71 | 50% Roslit bestiary, then a quest for a submarine. Each layer needs a suit upgrade made from the previous layer's fish | Rods 150,000 to 5,000,000 |
| Late | Cultist Lair | 23 | Quest note, then a lever usable only on foggy nights, then ingredient doors | Eidolon Rod 2,000,000 |
| Late | Lost Jungle (4 zones) | 64 | Open, with inner gates: 75,000 C$ gas mask, quest raft | Verdant Oath 12,500,000 |
| Late | Scoria Reach | 22 | Open; lava again, plus 75,000 C$ armour for the volcano | Igneous Rupturer 5,000,000 |
| Late | Drylands | 25 | Open; sand fishing needs special gear | Marrow Rod parts 150,000 |
| Late | Tidefall (5 zones) | 61 | Underwater opening; quest and pressure tonic (500 C$) | Thalassar's Ruin 14,500,000 |
| Endgame | Wrath of Olympus (6 layers) | 67 | Under Atlantis. Strictly sequential; each layer ends in a boss | Weapons 5,000,000 to 50,000,000 |
| Newer large areas | The Deep (3 zones) | 64 | North edge; swim down below a boat | none listed |
| Newer large areas | Skycrest | 30 | Swim up a waterfall | Own level track (Idol Level, cap 100) |

Other areas: Everturn Forest 22 fish, built as 5 per season plus 2; Boreal Pines 12; Treasure Island 21, reachable only with a 250,000 C$ teleport whistle.

Inferred:
- Catchable entries per fishing spot are usually higher than the bestiary count because shared junk, crates and event fish are added.
- A typical surface island holds 11 to 20 fish. Large expansions hold about 60 to 70, split into 4 to 6 zones of 7 to 22.

Sources: area pages at https://fischipedia.org/wiki/ , mainly Moosewood, Roslit_Bay, Terrapin_Island, Sunstone_Island, Snowcap_Island, Mushgrove_Swamp, Castaway_Cliffs, Forsaken_Shores, Statue_of_Sovereignty, Desolate_Deep, Vertigo, The_Depths, Ancient_Isle, Cursed_Isle, Grand_Reef, Northern_Expedition, Atlantis, Mariana's_Veil, Cultist_Lair, Lost_Jungle, Scoria_Reach, Drylands, Tidefall, Wrath_of_Olympus, The_Deep, Skycrest, Everturn_Forest, Boreal_Pines, Treasure_Island

### 1.3 How areas are gated

Read: very few areas carry a player-level requirement. Gates seen:

| Gate | Examples |
|---|---|
| Distance and boat speed | Outer islands |
| Coins for gear | Diving gear, gas mask, armour |
| Survival meter | Oxygen, warmth, pressure |
| Collection completion | The Depths (100% Vertigo), Mariana's Veil (50% Roslit) |
| Waiting for a world event | Vertigo, Ancient Archives, Cursed Isle, Cultist Lair |
| Puzzle | Atlantis, Northern Expedition |
| Boss or sequence | Wrath of Olympus |
| Vehicle | Submarine for Mariana's Veil |

Level does gate features: trading 15, Personal Aquarium 25, Trade Plaza 25, companions 30, Shady Bazaar 50 (plus 250,000 lifetime C$), crews 200, boats, and some rods.

Inferred: levels gate tools and social systems, while geography is gated by knowledge, gear and collection. That gives each area its own unlock story.

### 1.4 Recommended community route

Read, from the wiki's community guide (14 stages). Selected points:

| Stage | Target |
|---|---|
| 1 | Level 5 and 400 C$ for a Rowboat, then Roslit Bay |
| 3 | 55,000 C$ rod |
| 4 | Level 50; Ancient Archives |
| 6 | 750,000 C$; The Depths |
| 7 | Level 200 |
| 10 | Level 350 and 1,250,000 C$ |
| 12 | Level 750 and 5,000,000 C$ |
| 13 | Level 1,000 and 12,500,000 C$ |
| 14 | 50,000,000 C$ and six full bestiaries |

Inferred: from stage 8 on the guide keeps sending players to the same one or two fishing spots, only with better rods. New areas act as rod sources more than as places to keep fishing.

Source: https://fischipedia.org/wiki/Guide

### 1.5 Bestiary rewards as an area's finish line

Read:
- Early areas pay about 2,000 C$ and 2,000 XP. Late ones pay 50,000 to 80,000 C$ and 150,000 to 215,000 XP. Most add a cosmetic bobber.
- Full completion pays 50,000 C$, 100,000 XP and a bobber.
- Secret, Apex, Divine Secret and Limited fish do not count toward completion.
- Many top rods need a 100% bestiary of their home area.

[?] Some area pages disagree with the bestiary table, for example Mineshaft (10,000 / 10,000 against 50,000 / 175,000).

Source: https://fischipedia.org/wiki/Bestiary

---

## 2. Fish availability

### 2.1 Totals by rarity

Read: the wiki holds 1,778 fish entries, including removed, limited and non-fish "catches" (217 are tagged non-fish). The per-rarity counts below sum to exactly that.

| Rarity | Count | | Rarity | Count |
|---|---|---|---|---|
| Trash | 34 | | Limited | 445 |
| Common | 152 | | Limited+ | 6 |
| Uncommon | 158 | | Extinct | 149 |
| Unusual | 128 | | Special | 129 |
| Rare | 160 | | Relic | 11 |
| Legendary | 121 | | Fragment | 8 |
| Mythical | 120 | | Gemstone | 8 |
| Exotic | 72 | | Seed | 5 |
| Secret | 46 | | Apex | 15 |
| | | | Divine Secret | 11 |

Inferred:
- The core ladder, Common to Secret, is 957 fish.
- Limited, Limited+, Extinct and Special total 729, or 41% of all entries. Much of the catalogue cannot be caught in normal play.

Sources: https://fischipedia.org/wiki/Category:Fish_by_Rarity , https://fischipedia.org/wiki/Special:Categories

### 2.2 What defines a fish

Read: each fish lists location, weather, time, season, bait and source (rod, spear, harpoon, cage, crate). Apart from location, these are mostly preferences that shift odds, not hard locks.

| Factor | Match | Mismatch |
|---|---|---|
| Time of day | normal | 75% less likely |
| Season | +25% | -15% |
| Weather | +35% | none stated |
| Preferred bait | adds "preferred luck" for that fish only | none stated |

- Crab cages use their own values: season +10%, weather +35%, wrong time -60%.
- Entries tagged by weather: Clear 473, Foggy 239, Rain 239, Windy 130, Stormy 27.
- Entries tagged by season: Summer 386, Winter 381, Autumn 335, Spring 267. Nocturnal: 466.
- Luck acts on each fish's base chance on a logarithmic curve, and each fish has a hard cap on its chance. At extreme luck many fish reach the cap and become equally likely.

Sources: https://fischipedia.org/wiki/Fish , https://fischipedia.org/wiki/Weather , https://fischipedia.org/wiki/Luck , https://fischipedia.org/wiki/Crab_Cage , https://fischipedia.org/wiki/Category:Fish_by_Weather , https://fischipedia.org/wiki/Category:Fish_by_Season

### 2.3 Spatial variation inside an area

Read:
- **Abundances**: fixed patches where one fish gets a large bonus (from +1% to +2500%). Hidden unless the player has a Fish Radar. Natural ones never move; event ones are temporary.
- **Roaming fish** (v1.93, Jul 2026): visible fish swim in the water. A bobber within 8 studs multiplies the odds of that fish: x10 Common or Rare, x5 Legendary, Mythical or Secret, x3 Exotic.
  - Spawn attempts run every 120 to 240 seconds per map chunk, with a similar lifetime.
  - v1.95.2 narrowed the bonus for rods to certain rarities or a matching bait.

Sources: https://fischipedia.org/wiki/Abundances , https://fischipedia.org/wiki/Roaming_Fish

---

## 3. Weather, time, seasons and events

### 3.1 Clocks

Read:
- Full day: about 25 minutes, half day and half night. [?] The page also says one real second is one game minute, which would be 24 minutes.
- Season: 576 real minutes (9.6 hours), the same on every server.

Inferred: a full year is 38.4 hours, so season start times drift across the week and players in any time zone see all four.

### 3.2 Natural weather

One roll per day/night cycle, per server.

| Weather | Day / night chance | Main effect |
|---|---|---|
| Clear | 22.75% / 26.09% | none |
| Foggy | 22.19% / 22.19% | Opens Cursed Isle in the right season |
| Windy | 22.18% / 22.19% | rod synergies |
| Rain | 19.36% / 19.36% | Can lead to Rainbow (1 in 169) |
| Stormy | 9.09% / 9.09% | +20% lure speed, -15% resilience |
| Eclipse | 4.31% / 0% | Opens puzzles, raises hunt risk |
| Rainbow | about 0.12% / 0% | 8x luck, 1.5x sell value |
| Aurora Borealis | 0% / 0.54% | 7x luck |
| Starfall | 0% / 0.54% | faster reeling, collectible stars |
| Tropical Squall | 0.1% / 0.1% | 2x luck |
| Raging Squall | 0.1% / 0.1% | 4x luck |

- Rare weathers can overlap ordinary ones.
- Sovereign weathers are a second layer: 1% combined base chance, 2x to 8x luck, multiplying with the first layer.
- Event seasons add their own rare weather at 9x or 10x luck.

Inferred: a natural Aurora comes about once per 185 nights, or roughly 77 hours of one server's uptime. In practice players see it mostly through totems.

### 3.3 Server modifiers

Read: rolled at day/night changes with a 41 to 53 minute cooldown. Examples: +15% mutation chance, +3% shiny, +10% sparkling, 2x nocturnal fish. Separately, each day or night has a 25% chance of a small 1.1x to 2x bonus.

Source for 3.1 to 3.3: https://fischipedia.org/wiki/Weather

### 3.4 Per-server timed events

| Event | Trigger | Duration | How it is shared |
|---|---|---|---|
| Meteor | 10% at each new day, or a totem | 4 to 5 min | Same spot and same item for all; each player may claim it. Standing too close kills |
| Whirlpool | 35.71% per roll, 1 to 3 rolls every 2 to 2.5 min | 100 s | A hazard that drowns players |
| Strange Whirlpool | 15% of whirlpools | 10 min | Teleports to Vertigo |
| Travelling Merchant | 7.14% per roll, same timer | 10 min | Announced on arrival; 3 of 8 items |
| Lucky Pool | 2 pools every 5 min | 4 min | Not announced. 3x for Mythical, Exotic and Secret |
| Orca Migration | Every hour | 15 min | 5 orcas for the server; 25% chance of the rarer variant |

Sources: https://fischipedia.org/wiki/Meteors , https://fischipedia.org/wiki/Whirlpool , https://fischipedia.org/wiki/Traveling_Merchant , https://fischipedia.org/wiki/Lucky_Pool , https://fischipedia.org/wiki/Orca_Migration

### 3.5 Hunts and the Disturbance system

Read (added v1.69, Jan 2026):
1. Each catch adds Disturbance: 1 plus bonuses from rod, bait and buffs.
2. It becomes server-wide Risk for every hunt: full value if the player is in that hunt's zone, one fifth if elsewhere.
3. Every 15 to 60 seconds each hunt rolls from 1 to its Max Risk. If the roll is at or below current Risk, the hunt starts. If not, Risk falls by 1.
4. A hunt starting resets its own Risk and cuts most others by 25%.

Max Risk examples: Monstrous Cusk 1,000; Shark 5,000; Scylla 7,500; Mossjaw 10,000; Kraken 12,000; Megalodon 15,000; Frostwyrm 24,000 (6,000 in winter); Olympus bosses 50,000; Leviathan 100,000.

- Pools last 5 to 20 minutes by hunt (Megalodon 15, Leviathan 20). Many end once the target is caught.
- Variants replace the normal target, for example a 10% rarer version, or a Phantom Megalodon only on real weekends around an Eclipse.

Inferred:
- Collective fishing summons the bosses. Busy servers get more hunts, and specialised gear lets one player push a chosen hunt.
- Where the hunt ends on a single catch, neighbours help to summon the boss but then race for it.
- Rough estimate: 20 players landing 2 fish a minute each outside the zone, with no bonuses, would start a Megalodon after about 50 minutes on average. This ignores the 25% cuts.

Sources: https://fischipedia.org/wiki/Disturbance , https://fischipedia.org/wiki/Megalodon_Hunt , https://fischipedia.org/wiki/Events

### 3.6 Global (cross-server) hunts

Read:
- Narwhal Migration runs every 3 hours on all servers at once, for 15 minutes.
- It picks one of three: Narwhal 55% (stock 2,500), Magician Narwhal 25% (3,500), Beluga 20% (2,500).
- Stock is shared by the whole player base.
- [?] Mosslurker is also global. Its page only records older values (6 hours, stock 300, mid-2025).

Source: https://fischipedia.org/wiki/Narwhal_Migration , https://fischipedia.org/wiki/Mosslurker

### 3.7 Admin events

Read:
- About 80 events started by hand by developers, normally on all servers, from 30 seconds to 10 minutes. Often near update launches, with no schedule.
- Luck values run from 2x to 50,000x, with joke values far beyond.

Inferred: these are spectacle and retention tools. Multipliers this large also inflate what "rare" means.

Sources: https://fischipedia.org/wiki/Admin_Events , https://fischipedia.org/wiki/Luck , https://fischipedia.org/wiki/Events

---

## 4. Totems and player-triggered effects

Read:
- About 35 totems, single use and untradeable. A totem cannot start something already active. Effects reach the whole server.
- Sundial has a 1-minute cooldown on public servers. It was the only cooldown found.

| Group | Examples and price (C$) |
|---|---|
| Ordinary weather | Clear 1,000; rain, fog, wind, time skip 2,000 each |
| Rare weather | Eclipse 200,000; Starfall 250,000; Aurora 400,000 to 500,000; Tropical Squall 800,000; Rainbow 1,000 S$ |
| Local events | Meteor 15,000 to 75,000; Blizzard, Avalanche, Zeus Storm, Poseidon Wrath 150,000; Blue Moon 1,200,000; Dripstone Collapse 7,500,000 |
| Server modifiers | Mutation 200,000; Shiny 250,000; Sparkling 250,000 |
| Boss hunts | Kraken, Megalodon 80,000; Scylla 100,000; Dragon 90,000 |

Price history shows heavy correction in v1.58 (15 Nov 2025):
- Megalodon and Kraken hunts fell from 2,500,000 to 80,000; Scylla from 5,000,000 to 100,000.
- Shiny and Sparkling fell from 1,500,000 to 250,000.
- Aurora went from 500,000 to 5,000,000 and back to 500,000. Blue Moon went from 500,000 to 120,000, then up to 1,200,000 in v1.97.

The same update cut mutation multipliers and re-priced fish so value follows area difficulty.

Inferred: totems are both a coin sink and a social gift, since one buyer benefits the whole server. The swings show how hard it is to price server-wide effects once the economy has inflated.

Sources: https://fischipedia.org/wiki/Totems , https://fischipedia.org/wiki/Blue_Moon_Totem , https://fischipedia.org/wiki/Version_1.58.0

---

## 5. Boats, travel, diving and utility items

### 5.1 Boats

Read: boats have speed, steering, acceleration, durability and seats, and most carry passengers. A Shipwright serves players from level 5 [?] (older guides say 10).

| Boat | Price (C$) | Level | Speed | Seats |
|---|---|---|---|---|
| Rowboat | 400 | 1 | 40 | 4 |
| Surfboard | 1,500 | 7 | 50 | 1 |
| Bass Boat | 6,000 | 10 | 40 | 5 |
| Speedboat | 15,000 | 20 | 50 | 4 |
| Fishing Boat | 20,000 | 25 | 50 | 3 |
| Luxury Speedboat | 20,000 | 50 | 54 | 4 |
| Jetski | 50,000 | 60 | 70 | 2 |
| Crew-ser (crews) | 250,000 | 500 | 32 | 8 |
| Windsurfer | 1,000,000 | 800 | 65 | 2 |
| Cursed Rider | 2,000,000 | 900 | 100 | 1 |
| Airboat | 5,000,000 | 1000 | 80 | 5 |

Robux boats reach speed 150 (1,699 to 1,999 Robux). The wiki lists about 353 boats, so most are cosmetic, event or code rewards (inferred).

Column labels for the cheaper boats were inferred from an unlabelled table. [?]

Source: https://fischipedia.org/wiki/Boats

### 5.2 Teleports

| Item | Price (C$) | Effect |
|---|---|---|
| Conception Conch | 444 | Portal to spawn point (single use) |
| Magic Mirror | 50,000 | Return to Moosewood |
| Traveler's Whistle | 250,000 | Teleport to sub-areas, mostly only from near their parent area |

[?] The Items page says whistle destinations need bestiary progress; the whistle's own page does not mention it.

Inferred: sailing stays relevant because fast travel covers inner zones more than the open sea.

Source: https://fischipedia.org/wiki/Traveler's_Whistle , https://fischipedia.org/wiki/Items

### 5.3 Survival gear

| Item | Price (C$) | Effect |
|---|---|---|
| Basic / Advanced Diving Gear | 3,000 / 15,000 | 8x / 15x time underwater |
| Water Bubble | 25,000 | 30x time underwater |
| Oxygen tanks, four tiers | 1,000 / 3,500 / 10,000 / 25,000 | 3x / 8x / 14x / 20x time on the Northern Expedition |
| Winter Cloak | 7,500 | Stops warmth loss |
| Flippers / Super Flippers | 9,000 / 30,000 | +10 / +30 swim speed |
| Tidebreaker | 40,000 | Fast underwater travel |

Glimmerfin Suit levels 1 to 3 come from Mariana's Veil fish, and protect against temperature but not pressure. Base breath time in seconds was not found.

Source: https://fischipedia.org/wiki/Diving_Gear , https://fischipedia.org/wiki/Northern_Expedition , https://fischipedia.org/wiki/Mariana's_Veil

### 5.4 Utility

- GPS, 100 C$: shows coordinates. Most secrets are shared as coordinates.
- Fish Radar, 8,000 C$: shows abundances and highlights roaming fish.
- Glider 900 C$, Advanced Glider 10,000 C$, Pickaxe 5,000 C$.
- Crab cages: 45 C$ (5 min) up to 25,000 C$ (2 to 4 min). They pull 260 species, 37 of them cage-only, at half XP. Cages stay in the world after logout since v1.75.
- Personal Aquarium, level 25: 10 fish earn coins, XP and items per hour. Offline earnings run at one quarter of the online rate, and duplicates are penalised.

Source: https://fischipedia.org/wiki/Items , https://fischipedia.org/wiki/Crab_Cage , https://fischipedia.org/wiki/Personal_Aquarium

---

## 6. NPCs, merchants, quests and the appraiser

Read:

| NPC or system | Function | Key numbers |
|---|---|---|
| Merchant | Buys fish, sells basics; many islands | |
| Appraiser | Re-rolls a fish's weight and mutation | Costs 30% of current value; 22.5% with a gamepass. Four appraisers exist |
| Angler | Repeatable "bring me this fish" quest, 11 locations | 2 min cooldown; pays 6 to 8x fish price plus item rolls. Higher rarities requested after 10, 25, 50, 75 and 100 quests |
| Daily and weekly challenges | Up to 9 each per cycle, 2 rerolls | Reset 00:00 UTC |
| Friend Quests | Optional pair quests | 2 spins each if paired, 1 if solo; rod at 1% with pity by 100 |
| Daily Shop | 6 slots from 18 items | 24 h; paid refresh 50,000 C$ |
| Shady Bazaar | Late hub | S$ at 100,000 C$ to 1, one way. Stock refreshes every 6 or 12 h |
| Black Market | Real weekends only | Per-player stock; prices to 2.1 billion C$ and beyond |

- Area questlines usually ask for specific fish, sometimes with a specific mutation, and hand out access, suits, keys or rods.
- Factions (Red Marlins, Midas' Mates, Ghost Pirates) have ranks; maxing two opens a third.

Inferred: one-way conversion to S$ is a clean sink and separates trade prices from farmed coins.

Sources: https://fischipedia.org/wiki/NPCs , https://fischipedia.org/wiki/Appraiser , https://fischipedia.org/wiki/Angler , https://fischipedia.org/wiki/Challenges , https://fischipedia.org/wiki/Friend_Quests , https://fischipedia.org/wiki/Daily_Shop , https://fischipedia.org/wiki/The_Shady_Bazaar , https://fischipedia.org/wiki/Castaway_Cliffs

---

## 7. Multiplayer

### 7.1 Server size [?]

- Public servers: 20, from a guide citing the Roblox page on 4 Oct 2026. A March 2025 listing excerpt showed 15.
- Private servers: 24 according to a December 2025 guide, at 199 Robux a month. Reasons given for using them: no crowding, no boat ramming, less lag.

Sources: https://pixeltwelve.com/guides/fisch-player-count-server-size , https://allthings.how/fisch-private-servers-for-roblox-players-who-want-quiet-waters-dec-2025

### 7.2 What players do together

| Activity | Type | Numbers |
|---|---|---|
| Shared weather, totems, hunts | Passive cooperation | Whole server |
| Boat passengers | Light cooperation | 1 to 10 seats |
| Two-player puzzle in Atlantis | Required cooperation | 90 s timer, three rounds |
| Friend Quests | Optional pairs | Double reward |
| Crews | Guilds | Level 200 and 50,000 C$ to found; 10 members, up to 50 |
| Boat racing (v2.03, Sep 2026) | Competitive | 5 tracks; entry fee; time-trial rewards |
| Trading | Economy | Level 15; fish, bobbers, boats, skins |
| Trade Plaza | Economy hub | Level 25; 12 listings per booth; priced in S$ |

Rods and totems are not on the tradeable list. No trade tax was documented.

### 7.3 Crews and leaderboards

Read:
- Crew rating comes from challenges (150 daily, 500 weekly) and rare catches (Secret 1, Apex 2, Divine Secret 100). Monthly seasons, then a 7-day pause.
- Bounty Showdown: six one-hour global sessions a day (every 4 hours), one Exotic or Secret target. Each player may join one a day.
- Crew boards: rating, catches, rarest catch, biggest fish. Top 50 rewarded.
- Player boards (top 50): coins, fish caught, playtime, Angler quests.

Inferred: the game is mostly parallel play with shared luck. Structured cooperation came late; crews arrived in June 2026, 20 months after launch.

Sources: https://fischipedia.org/wiki/Crews , https://fischipedia.org/wiki/Trading , https://fischipedia.org/wiki/Trade_Plaza , https://fischipedia.org/wiki/Boat_Racing , https://fischipedia.org/wiki/Moosewood , https://fischipedia.org/wiki/Atlantis

---

## 8. Update cadence, limited content and player reaction

### 8.1 Cadence

Read:
- 114 numbered releases from 5 Oct 2024 to 12 Dec 2026, almost always on a Saturday.
- Large areas tend to get a countdown or prelude event first, for example the Grand Reef three weeks before Atlantis.
- Yearly events repeat: FischFright (Halloween), Fischgiving, Fischmas, Valentides, Easter, Fischfest (summer).

Inferred: that is one release every 7 days for over two years. A small team should not plan to match it.

### 8.2 Shape of a seasonal event

Fischmas 3 (12 Dec 2026 to 9 Jan 2027) has its own currency, several event zones, 20 limited fish, 7 event rods, 3 limited enchants, a rare weather, a questline, a repeating server event and a 31-day calendar with paid catch-up (29 to 699 Robux).

Sources: https://fischipedia.org/wiki/Version_History , https://fischipedia.org/wiki/Fischmas_3

### 8.3 Player numbers

[?] Third-party figures differ a lot.
- Wiki: record above 1.2 million concurrent, 1 million passed on 4 Oct 2025, 5.29 billion visits, and 97,752 active when read.
- A September 2025 article describes a slump to around 10,000, then a recovery above 230,000.

Sources: https://fischipedia.org/wiki/Fisch , https://roonby.com/2025/09/19/the-rise-of-fisch-robloxs-fishing-game-makes-a-comeback/

### 8.4 What players reacted badly to

- **The Second Sea.** It reset currency and weakened First Sea rods (Destructoid, excerpt only), felt emptier than the First Sea, and lagged. In a developer poll of about 45,000 votes, 76% wanted it removed. The entry level was also cut from 250 to 100 (excerpt only). It was deleted after five months.
- **Monetisation under Do Big Studios** (from Nov 2024). Articles describe pay-to-win complaints and paid fixes for deliberate inconvenience, such as long treks in Mariana's Veil. The creator regained the game in August 2025.

### 8.5 What was received well

- The creator's return, removal of the Second Sea, aquariums and rod mastery are credited with the recovery in the September 2025 article. That is one writer's view.

Sources: https://roonby.com/2025/04/09/fisch-second-sea-is-lagging-might-be-removed/amp/ , https://www.ginx.tv/en/?p=71565 , https://destructoid.com/roblox-fisch-second-sea-removed (excerpt only), https://www.destructoid.com/roblox-fisch-egg-hunt-update/ (excerpt only)

---

## 9. Takeaways for Fishly (all inferred)

1. **Make conditions soft.** Preferences that shift odds keep every session productive. Save hard locks for a few landmark secrets.
2. **Vary the gate type.** Level, coins, collection, survival gear, puzzle and world event each make an area feel different.
3. **Use collection logs as keys.** They send players back through old areas and stretch progression without raising prices.
4. **Let ordinary fishing summon the boss.** The Disturbance idea makes a quiet server cooperative. Giving every contributor a chance at the reward would avoid the race at the end.
5. **Do not reset players.** A second world with a new currency and weaker old gear was the clearest failure found.
6. **Set the price curve early.** Fisch cut some totem prices by about 97% after a year.
7. **Keep luck multipliers small.** Event values in the thousands undermine a long grind.
8. **Plan shared clocks.** Server-local weather, world-synchronised seasons and a global hunt every few hours give three rhythms at low content cost.
9. **Start small.** Launch-style islands held 11 to 20 fish. Six islands would need about 90 fish.

## 10. Gaps

- No official level-by-area progression order; the order in 1.2 is inferred.
- Public server size rests on third-party reports.
- No wiki figures for trade tax, scams or duplication exploits.
- Base breath time, pressure damage and most boat durability values not found.
- Totem rules on private servers not documented.
- Little first-hand player opinion; Reddit and Discord were not read.
- Items, NPCs and Fish pages were only partly read, so lists drawn from them are incomplete.
