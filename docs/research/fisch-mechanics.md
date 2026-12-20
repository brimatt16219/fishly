# Fisch: mechanics and progression research

Research date: 2026-12-17. Game state described: roughly version 2.13 to 2.14 (2.14 was current on the wiki). Scope: mechanics and progression only. Locations, weather, events, boats and NPCs are covered separately.

## How to read this

- **Read** = stated on the cited page. **Inferred** = my arithmetic or judgement; always labelled.
- **[?]** = uncertain, conflicting or possibly outdated.
- Fischipedia allowed automated fetches. Pages were read through a fetch tool that summarises long pages, so individual table cells may contain extraction errors. Re-check any number on the live page before relying on it.
- I cross-checked the rod table against individual pages for Rod of the Depths, Wisdom, Ruinous Oath, Olympian Godbreaker, Seraphic and Masterline, and those matched.
- Destructoid, Pro Game Guides and Dot Esports refused fetches (HTTP 403). I did not work around that. Claims from them come from search-result excerpts only and are marked "(excerpt)".
- Fisch is a live third-party game. Use the structures and ratios here as reference; Fishly needs its own names, fish, rods and text.

---

## 1. Fishing loop

Sources: https://fischipedia.org/wiki/Fishing , https://fischipedia.org/wiki/Guide , https://fischipedia.org/wiki/Slashing

### Read

**Cast.** Hold to fill a power bar, release to throw. The fill level sets distance. Casts are graded in six steps from "Meh" to "PERFECT", but the grade does not appear to affect the catch (a few rod passives do check for a perfect cast).

**Lure (shake) phase.**
- Lure time `T = Tbase x (1 - LureSpeed/100)`.
- The starter rod, at 0 Lure Speed, waits 25 to 35 s (https://fischipedia.org/wiki/Flimsy_Rod).
- A Shake button pops up and moves after every press. Each press removes 0.5 to 1.5 s. Shaking is optional.
- Clicking away from the button cancels the cast unless a misclick-allowed setting is on.

**Reel minigame.**
- A fish marker moves along a horizontal track. Holding pushes the player's bar right; releasing lets it drift left.
- Default bar width is 30% of the track. Control adds to it.
- Progress rises or falls at about 12% per second depending on whether the fish is inside the bar.
- Input is locked for the first 1.2 s, or until progress reaches 20%.
- The catch lands at full progress and is lost at 0%.
- Fastest unmodified perfect catch: 6.8 s, or 8 s with the animation.

**Perfect catch.** Progress never drops during the reel. Reward: 1.5x XP and a flat 10 C$. Many late rods hang extra effects on it.

**What fails a catch.**
- Progress reaching 0%.
- Cancelling the cast with a misclick.
- Every fish in the area being too heavy for the rod (the game cancels the catch).

**Streaks and social signals.**
- A catch streak shows above the player's head from 10 in a row. Losing a fish resets it, and the server sees a chat message. No gameplay bonus from streaks was found.
- A visible flag is planted for catches of 1/1,000 or rarer. At 1/100,000 or rarer, all players see it.

**Progress Speed (per fish and per rod).** Published formula, as extracted: `T = 1.2 + 6.8 (1 + p/100)(1 + t/100)`, with p = Progress Speed and t = True Progress Speed. **[?]** The fraction was lost in extraction. It only makes sense if 6.8 is *divided* by the brackets.

**Progress-locked fish.** The wiki lists 167 fish (bosses and similar) that ignore most Progress Speed bonuses. Only rare "forced" modifiers apply. Examples: Megalodon -80%, Leviathan -95%.

**Slashes and stuns.** Many rods have a chance to "slash" when the fish moves: this adds a chunk of progress and freezes the fish for about 0.35 s. Common mid-game value: 25% chance, 6% progress. Other rods add starting progress (20 to 40%), periodic fills, or instant completion chances (about 10% on two endgame rods).

### Inferred

Reel time using the divided formula, perfect play:

| Fish Progress Speed | Seconds |
|---|---|
| +100% | 4.6 |
| 0 | 8.0 |
| -50% | 14.8 |
| -80% | 35 |
| -95% | 137 |

- Boss difficulty is therefore mostly *duration of sustained accuracy*. The input never changes. That is cheap to build and scales well.
- The skill test stays constant while stats erode it. By the endgame, many rods nearly play the minigame for you.

---

## 2. Rod stats

Sources: https://fischipedia.org/wiki/Fishing_Rods , https://fischipedia.org/wiki/Control , https://fischipedia.org/wiki/Resilience (marked by the wiki as not updated since 1.67) , https://fischipedia.org/wiki/Luck

### Read

| Stat | Effect | Limits |
|---|---|---|
| Lure Speed | Shortens the wait, linear formula above | The rods page says it caps at 99, yet rods list 100% or more with a 0 s wait **[?]** |
| Luck | Shifts odds toward rare fish only. No effect on weight or mutations | Each fish's chance has a hard cap. Negative luck behaves as zero |
| Control | Bar width = 30% + Control | Full width at +0.7 |
| Resilience | Fish moves less far and less often. Each fish also has its own value | Higher is calmer |
| Max Kg | Hard filter: fish whose minimum weight is above it cannot be hooked | "inf" on most late rods |
| Line Distance | Max gap between player and water | Starter 19 m; 150 m needed for one sky zone |
| Durability | Gates hazardous pools | 100+ lava, 150+ noxious, 200+ acid |
| Disturbance | Raises spawn frequency of local hunts | Base +1; late rods +3 to +4 |
| Progress Speed | Faster reel | See section 1 |

### Inferred

- Control and Max Kg act as *gates*, Lure Speed as *throughput*, Luck as *reward quality*, and Resilience as *difficulty*. Each has a distinct job, which makes rods easy to compare.
- Lure Speed has accelerating returns: 0 to 50% saves about 15 s, while 90 to 95% halves the remaining wait. It also runs out: once waits hit 0 s, designers had to invent other axes (Progress Speed, slashes, mutations, Disturbance).

---

## 3. Rod ladder

Sources: https://fischipedia.org/wiki/Fishing_Rods , https://fischipedia.org/wiki/Guide , https://fischipedia.org/wiki/Crafting , https://fischipedia.org/wiki/Level

### Read: representative rods

Stats are Lure % / Luck % / Control / Resilience % / Max Kg. Where the rods page and the Level page disagree on a level gate, both are shown as rods page / Level page.

| Rod | Cost (C$) | Gate | Stats |
|---|---|---|---|
| Flimsy | free | start | 0 / 0 / 0 / 0 / 10.4 |
| Training | 300 | - | 10 / -70 / 0.2 / 20 / 9 |
| Plastic | 750 | - | 20 / 15 / 0 / 10 / 100 |
| Carbon | 2,000 | - | 15 / 25 / 0.05 / 10 / 600 |
| Long | 3,000 | - | 20 / 80 / -0.1 / 20 / 250 |
| Fast | 4,000 | - | 70 / 10 / 0.05 / -5 / 175 |
| Lucky | 4,500 | - | 20 / 177 / 0.07 / 7 / 175 |
| Steady | 7,000 | second island | -60 / 35 / 0.1 / 45 / 250,000 |
| Fortune | 11,000 | second island | 30 / 200 / 0.05 / 10 / 3,000 |
| Rapid | 12,000 | second island | 89 / 49 / 0 / 9 / 800 |
| Magma | quest | fetch a fish for an NPC | 45 / 55 / 0.15 / 0 / 1,200 |
| Midas | 55,000 | travelling merchant | 70 / 79 / 0.2 / -30 / 4,000 |
| Wisdom | craft, 0 | L50 | 55 / 130 / -0.02 / 40 / 2,000 |
| Fallen | 175,000 | quest | 70 / 95 / 0.12 / 30 / 80,000 |
| Rod of the Depths | 750,000 | 100% of one bestiary, a key, 2 specific enchant relics | 75 / 130 / 0.15 / 10 / 30,000 |
| Terrotrapper | craft, 100,000 | L200, questline | 82 / 210 / 0.05 / 47 / inf |
| Celestial | craft, 0 | L250 | 50 / 60 / 0.21 / 25 / 350,000 |
| Great Rod of Oscar | 2.5M | L250, quest | 95 / 280 / 0.1 / 20 / 100,000 |
| Bloomspire (upgraded) | 1.25M | L350, quest chain | 95 / 200 / 0.2 / 20 / 1,000,000 |
| Pinion's Aria | quest | L424 | 142 / 242 / 0 / 4.2 / inf |
| No-Life | free | reach L500 | 100 / 105 / 0.28 / 10 / inf |
| Ruinous Oath | 5M | L750, 100% *Shiny and Sparkling* bestiary of one zone | 95 / 300 / 0.08 / 25 / inf |
| Seraphic | free | reach L1000 | 100 / 225 / 0.25 / 20 / inf |
| Verdant Oath | 12.5M | L1000, 3 bestiaries at 100% | 95 / 300 / 0.1 / 75 / inf |
| Requiem | craft, 15M | L1000 | 120 / 277 / 0.1 / 63 / 1,500,000 |
| Olympian Godbreaker | 50M | L981, 6 bestiaries at 100%, plus a server member beating a boss | 98.1 / 265 / 0.18 / 19.81 / inf |
| Masterline | free | entire bestiary and rod journal | 1000 / 350 / 0.2 / 50 / inf |

Gate conflicts **[?]**: Tempest L120 / L80, Poseidon L200 / L100, Zeus L250 / L150, Toxinburst L325 / L150.

**Guide's 14-step path** (community guide, current as of 2.13): Flimsy, Magma, Midas, Wisdom, Fallen, Depths, Terrotrapper, Celestial, Oscar, Bloomspire, Pinion's Aria, Ruinous Oath, Verdant Oath, Godbreaker. It alternates money rods with XP rods.

**Passives that define a rod:**
- *Wisdom*: each perfect catch adds a stack (max 16) of +0.05x XP, +1.5% Progress Speed and +2 Resilience. A non-perfect catch removes 2 stacks. (https://fischipedia.org/wiki/Wisdom_Rod)
- *Rod of the Depths*: every 3rd catch spawns a bonus fish, with a 10% chance of an enchant relic instead. (https://fischipedia.org/wiki/Rod_Of_The_Depths)
- *Ruinous Oath*: during a perfect run the bar shrinks while progress accelerates, and the top mutation becomes guaranteed. (https://fischipedia.org/wiki/Ruinous_Oath)
- *Boom Ball*: 0.5 Control but -500 Resilience. A joke sidegrade that still teaches the stats.
- *Masterline*: copies 1 to 3 random passives from rods you own, rerolled every 5 minutes. (https://fischipedia.org/wiki/Masterline_Rod)

**Other rod sinks.** Infusion permanently shifts a rod's stats by -5% to +25% for rare essences plus one Exotic and one Secret fish. Rerolls overwrite. Sacrificing a Divine Secret fish guarantees +15 to +25%. (https://fischipedia.org/wiki/Mella)

### Inferred

- Guide-path price steps: 55k, 175k, 750k, 2.5M, 5M, 12.5M, 50M. Each is about 2 to 4x the last.
- The gate type escalates: money, then level, then collection, then *variant* collection, then group boss. Late rods stack three gate types at once.
- The first shop is a strong teaching tool. Four rods between 2,000 and 4,500 C$ each max one stat and sacrifice another.
- There are well over 200 rods, many event-only. Raw stats flatten after about level 250 (Luck 200 to 300, Lure 80 to 100), so passives carry almost all late differentiation.

---

## 4. XP and levels

Sources: https://fischipedia.org/wiki/Level , https://fischipedia.org/wiki/Tools:Required_XP

### Read

- XP to the next level = `190 x current level`. Doubled for levels 1001 to 1500, quadrupled for 1501 to 2000.
- Cap: 2,000. XP still accumulates past it. Earlier caps were 500, 750 and 1,000.

### Cumulative XP (recomputed from the formula; matches the wiki's table)

| Level | XP for that level | Cumulative | Share of L1000 total |
|---|---|---|---|
| 10 | 1,710 | 8,550 | 0.01% |
| 25 | 4,560 | 57,000 | 0.06% |
| 50 | 9,310 | 232,750 | 0.25% |
| 100 | 18,810 | 940,500 | 1% |
| 250 | 47,310 | 5,913,750 | 6% |
| 500 | 94,810 | 23,702,500 | 25% |
| 750 | 142,310 | 53,366,250 | 56% |
| 1000 | 189,810 | 94,905,000 | 100% |
| 1500 | 569,620 | 332,310,000 | 350% |
| 2000 | 1,519,240 | 997,120,000 | 1,051% |

### XP sources (read)

| Source | XP |
|---|---|
| Junk | 1 |
| Common (Largemouth Bass) | 30 |
| Mythical (Isonade / Great White) | 2,720 / 9,620 |
| Exotic (Ancient Depth Serpent / Megalodon) | 11,220 / 15,000 |
| Highest single fish found | 47,800 |
| New location | 300 |
| Treasure chest | 1,500 to 2,000 |
| Angler (repeatable fetch) quest | 6 to 8x the fish's base XP |
| Zone bestiary completion | about 1,750 to 2,750 |
| First time owning a rod | 100 to 100,000 |

**[?]** The Angler page reads as if the 6 to 8x applies to C$ and XP is 1x; the Level page says 6 to 8x XP.

Multipliers stack multiplicatively: perfect catch 1.5x, Clever enchant 2.25x, Wise enchant 1.2x, XP rods 1.25 to 1.8x, paid Double XP 2x, admin events 2x to 25x.

### What levels unlock (read)

- L5: shipwrights (boats) and first craft recipe
- L15: player trading
- L25: trade plaza and personal aquarium (idle income)
- L30: enchant relic merchant, companions
- L40 to 100: a craft recipe about every 10 levels, plus the black-market area at L50
- L100 to 450: permission to buy named rods
- L200: create a crew
- L500 and L1000: free signature rods
- L1100 to 2000: cosmetics only, about every 100 levels
- Titles throughout

---

## 5. Rarity, odds and luck

Sources: https://fischipedia.org/wiki/Rarity , https://fischipedia.org/wiki/Fish , https://fischipedia.org/wiki/Luck , https://fischipedia.org/wiki/Abundance , https://fischipedia.org/wiki/Rare_Finds

### Read

- **Core ladder:** Trash, Common, Uncommon, Unusual, Rare, Legendary, Mythical, Exotic, Secret, then Apex and Divine Secret. Side categories: Relic, Fragment, Gemstone, Seed, Limited, Extinct, Special.
- **Roster size:** 34 Trash, 152 Common, 158 Uncommon, 128 Unusual, 15 Apex, 11 Divine Secret. Counts for the middle tiers were not captured.
- Each tier from Legendary up has its own bite-indicator colour, with shared or unique sounds.
- **Luck** pushes Trash and Common down and Legendary and above up, scaling logarithmically by each fish's base chance. Rod, enchant and buff luck add together; some buffs then multiply.
- **Conditions apply after luck:** wrong time of day -75%, preferred weather +35%, preferred season +20% (wrong season -10%), preferred bait +10%. Bait can also carry large "Preferred Luck" that helps only the fish that like it.
- **Caps:** each fish has a maximum weighted chance, raised only by its bait, local abundance zones and one rod passive.
- **Fixed odds that ignore luck:** Enchant Relic 1/350, Exalted Relic 1/2,000, Sovereign Relic 1/10,000, Divine Secret fish 1/10,000 to 1/1,000,000.
- **Pity** exists only for "Rare Finds" (crafting parts caught alongside a fish). Chance grows with catches since the last drop, and pity weakens each time you get the item. Base odds run from 1/15 to 1/75,000.
- Secret, Apex, Divine Secret and Limited fish do *not* count toward bestiary completion.

### Gap

Base catch odds per rarity tier were not found on any page I read. The wiki describes luck's behaviour but publishes no exact curve.

---

## 6. Value, weight, mutations and appraisal

Sources: https://fischipedia.org/wiki/Fish , https://fischipedia.org/wiki/Mutations , https://fischipedia.org/wiki/Appraiser , https://fischipedia.org/wiki/Version_1.58.0

### Read

**Sale value** = `ceil(ceil(price per kg x weight) x mutation x attributes)`.

**Weight.** Natural maximum is 2.1x base weight. Labels: Tiny (under 0.5x minimum), Small, Big (over base), Giant (over 1.99x base). There is a 7% chance of a random weight boost.

**Sample values (average weight):**

| Fish | Tier | C$ |
|---|---|---|
| Largemouth Bass | Common | 32 |
| Isonade | Mythical | 2,488 |
| Great White Shark | Mythical | 10,507 |
| Ancient Depth Serpent | Exotic | 23,674 |
| Megalodon | Exotic | 27,285 |

**Shiny and Sparkling.** Each is 1% base and 1.85x value. They are attributes, so they stack with each other and with a mutation. A third attribute, Alpha, is 0.1% and 2.5x.

**Mutations.**
- One per fish. Multipliers run from below 0 up to 15x.
- Natural ones are weak and rare (Albino about 0.65%, 1.2x). Strong ones come from rods and enchants: typically a 15 to 35% chance of a 5x to 12x mutation.
- If several would apply, a priority value decides, then the higher multiplier.

**Appraisal.** Pay 30% of a fish's current price to reroll its weight and mutation. It cannot remove Shiny or Sparkling. Odds of any specific mutation are well under 1%.

### Inferred

- Multiplying three independent rolls (weight, mutation, attributes) gives a jackpot feel to ordinary fish. A 2.1x weight, 12x mutation, double-attribute fish is worth about 86x its base-weight price.
- The same stacking is the main inflation risk. Version 1.58 cut most top mutations by about 40 to 45% (for example 16x to 9x).

---

## 7. Bait and enchanting

Sources: https://fischipedia.org/wiki/Bait , https://fischipedia.org/wiki/Enchanting , https://fischipedia.org/wiki/Keeper_Warden

### Read

**Bait** is optional and consumed per catch. It can change Preferred Luck, Universal Luck, Lure Speed, Resilience, Progress Speed and Control, and usually trades one for another. Most comes from random crates; some is sold directly (25,000 to 50,000 C$ for boss bait).

| Bait | Preferred Luck | Universal Luck | Resilience |
|---|---|---|---|
| Worm | 75% | - | - |
| Shrimp | 95% | 25% | -5% |
| Minnow | 115% | - | -10% |
| Magnet (favours junk and chests) | 200% | - | - |
| Garbage | - | -500% | 50% |

**[?]** Sources conflict on the sign of bait Lure Speed. Negative most likely means slower.

**Enchanting.** Consume a relic at an altar, only at night, for a random enchant on one rod. Altar entry costs 400 C$ a visit or 100,000 C$ for good.

| Relic | Pool | Typical price (C$) |
|---|---|---|
| Enchant | 29 | 8,800 to 11,000 |
| Exalted | 8 | 50,000 to 110,000 |
| Twisted (strong with drawbacks) | 7 | 500,000 |
| Cosmic (second slot) | 8 | 500,000 |
| Sovereign (takes both slots, adds Affixes) | 3 types | 5,000 Shady Scrips |

- **Anti-frustration rule:** rolled enchants leave the pool until it empties, so a full cycle guarantees every enchant.
- Relics can also be caught, so ordinary fishing feeds the system.
- Sovereign enchants go dormant over time and must be recharged with relics, which makes them a maintenance sink.
- Examples: Hasty +55 Lure, Clever 2.25x XP, Abyssal +20% chance of a 5.5x mutation, Controlled +0.15 Control.

### Inferred

Expected cost of a specific Enchant-tier result with the shrinking pool is about 15 relics, or roughly 130,000 to 165,000 C$, with a worst case of 29.

---

## 8. Long-term goals and sinks

### Read

**Bestiary** (https://fischipedia.org/wiki/Bestiary)
- One page per zone, commonly 9 to 17 fish. Uncaught fish show as silhouettes with a hint.
- Zone reward: about 2,000 C$, about 2,000 XP and a themed bobber. Everything: 50,000 C$ and 100,000 XP.
- The cash is trivial. The real reward is access: at least 15 rods, spears and zones need 75 to 100% of a page.
- Shiny, Sparkling and Alpha versions are tracked separately.
- A parallel Rod Journal tracks owned rods and pays XP for each.

**Rod mastery** (https://fischipedia.org/wiki/Rod_Mastery): 59 rods have about 3 quests each. Rewards include a passive upgrade, a title and a golden skin.

| Rod | Sample tasks |
|---|---|
| Flimsy | Catch 20, perfect 8, sell 10 |
| Wisdom | Appraise 50, catch 50, catch 200 Mythical or Exotic |
| Seraphic | 1,000 mutated, 1,000 perfect, 20 perfect Apex |
| Tryhard | Catch 5,000, sell 10,000 |

**Challenges** (https://fischipedia.org/wiki/Challenges): up to 9 daily and 9 weekly, each with 2 rerolls. Sample daily: catch 25 fish. Sample weekly: catch 250.

**Daily login** (https://fischipedia.org/wiki/Daily_Reward): 7-day cycle of relics and potions. Missing one day resets it.

**Fetch quests** (https://fischipedia.org/wiki/Angler): repeatable, 2-minute cooldown. Requested rarity rises at 10, 25, 50, 75 and 100 completions.

**Achievements** (https://fischipedia.org/wiki/Achievements): 784 in total. Catch counts run from 50 to 1,000,000; lifetime earnings from 1,000 to 10 billion C$.

**Titles and skins** (https://fischipedia.org/wiki/Titles , https://fischipedia.org/wiki/Skins): titles show under the nametag and in chat. 621 skins. Skin crates cost 25,000 to 15,000,000 C$; duplicates refund 25 to 50%.

**Aquarium** (https://fischipedia.org/wiki/Personal_Aquarium): 10 fish earn C$, XP and items hourly, at a quarter rate offline. Duplicates are penalised by 0.75 each.

**Crews** (https://fischipedia.org/wiki/Crews): L200 and 50,000 C$ to found; 10 to 50 members; growing to 50 costs 6.25M C$ plus rating. Monthly seasons.

**Companions** (https://fischipedia.org/wiki/Companions): pets with 10 levels, each costing about 1.8x the last.

**Trading** (https://fischipedia.org/wiki/Trading): both players L15+. Fish, bobbers, boats and skins. Booth sales use a second currency bought at 100,000 C$ to 1, one way. Booths were moved off the main currency in 1.85. No trade tax is documented.

**Codes** (https://fischipedia.org/wiki/Codes): released around updates, usually with a short expiry and often a L25+ requirement. They give small currency, bait and boosts.

**AFK rewards** (https://fischipedia.org/wiki/AFK_Rewards): an idle zone paying one roll a minute. Added in 1.25 and removed in 1.32.

**Paid** (https://fischipedia.org/wiki/Shop): Double XP 239 Robux; Sell, Appraise and Enchant Anywhere 239 to 499; better appraisal odds 299; skins up to 1,699.

---

## 9. Pacing and sentiment

### Read

- Level 1000 needs 94,905,000 XP. One guide estimates hundreds of hours over several months for most players, without showing a method. https://techwiser.com/fisch-seraphic-rod/ (Oct 2025) **[?]**
- Tuned aquariums are reported at 5 to 10 million C$ per hour, rising to 15 million or more with event gear. https://allthings.how/fisch-how-to-build-a-6-2-million-c-aquarium-money-farm/ (Aug 2026) **[?]**
- **Population:** over 500,000 concurrent in late 2024, about 150,000 daily by March 2025. https://www.ginx.tv/en/?p=71565 . Beebom later reports a fall below 20,000 and spikes only during events. https://beebom.com/admin-abuse-might-save-dying-roblox-games-but-hurts-them-in-the-long-run (Jan 2026)

**The devs made the grind shorter (version 1.58, Nov 2025).** https://fischipedia.org/wiki/Version_1.58.0
- Ruinous Oath: 30M to 5M C$, and level 1000 to 750.
- Ethereal Prism 15M to 3.5M; Cerulean Fang 5M to 800k; Zeus 2.7M to 850k; Tryhard 1 billion to 100M.
- Early crafted rods: level gates of 100 to 150 cut to 30 to 100, and cash cost removed.
- In exchange, level gates were *added* to about 15 mid-game rods.

**Complaints:**
- *Second Sea (2025).* Reaching it needed a high level (sources say 200 or 250), then progress reset with a new currency and weaker rods. Players called it a new game, and many reportedly quit (Destructoid, excerpt). In a poll of over 45,000 votes, 76% backed removing it. https://roonby.com/2025/04/09/fisch-second-sea-is-lagging-might-be-removed/ . It was removed in 1.47. https://fischipedia.org/wiki/Second_Sea
- *Selling the cure.* Long walks in a new zone were followed by paid speed boots. Very low odds on new Secret fish made paid boosts feel mandatory (Ginx).
- *Boost inflation.* After 99x events, one player said normal rates felt pointless (Beebom).
- *Event overload.* Stacked limited-time fish and rods left players unable to keep up (Pro Game Guides, excerpt).

**Praise.** I found little direct player praise of the grind. Guides speak well of rods with a clear job (XP or money) and of steady milestones.

### Inferred: rough time model

Assumes 20 s per catch (180 an hour) with no downtime. Illustrative only.

| Average XP per catch after multipliers | Hours to L500 | Hours to L1000 |
|---|---|---|
| 250 | 527 | 2,109 |
| 1,000 | 132 | 527 |
| 4,000 | 33 | 132 |

The "hundreds of hours" claim fits an average of about 1,000 to 2,000 XP per catch.

---

## 10. Takeaways for Fishly (inferred)

1. **Keep the curve linear per level, quadratic in total.** It is simple and readable. Half the level number is only a quarter of the work.
2. **Escalate gate types, not just prices.** Money, level, zone collection, variant collection, group feat. It makes the grind varied and pulls players through old zones.
3. **Give each stat one job and a hard end.** Plan the post-cap axes (passives, reel mechanics) from the start.
4. **Build sidegrades early.** Rods that max one stat teach the system better than a tutorial.
5. **Add bad-luck protection wherever odds are long.** The shrinking enchant pool and Rare Find pity are the best ideas here. Fisch has no documented pity for its rarest fish.
6. **Cap multiplier stacking before launch.** Their mid-life cuts of 40% and more show the cost of not doing so.
7. **Never reset progress with new content.** The Second Sea is the clearest failure on record.
8. **Keep boosts small.** 2x is safe; 25x to 99x cheapens ordinary play.
9. **Server-authoritative rolls.** Trading plus value multipliers invites duping and bots; their trading was disabled for a time, with duping suspected as a reason (https://deltiasgaming.com/?p=189558 , excerpt) **[?]**.

---

## 11. Rechecked on 2026-12-20

Before writing Fishly's catch rules (build plan task 1.2), these pages were read again: Fishing_Rods, Fishing, Control, Resilience, Luck, Fish (weight), Sizes, Mutations. Facts marked verbatim were quoted from the page; the rest came through the summarising tool.

- **Max Kg.** "If the minimum weight of a fish falls above this value, the rod has zero chance of catching it." If every fish in an area is too heavy the game says the rod cannot catch any fish there. The wiki says nothing about a too-heavy fish biting and then being unlandable, and its progress formula has no weight term. The owner first remembered such a fish biting and being practically impossible to reel, then on reading this confirmed that the wiki's rule is the one they meant. Fishly uses the wiki's rule.
- **Weight (verbatim).** "A fish's weight is generated randomly between its minimum and base weight." There is a 7% chance that the weight is then multiplied by 1 to 1.5 or by 1 to 2.1, with equal odds of each range. The most a fish can weigh naturally is 2.1 times its base weight.
- **Sizes (verbatim).** Tiny is below half the minimum weight, Small below 0.99 of it, Big above the base weight, Giant above 1.99 times the base weight. "Size indicators do not add extra value to fish." Value scales linearly with weight.
- **Reel (verbatim).** Progress is gained or lost at 12% a second. Input is blocked for 1.2 seconds or until progress reaches 20%. A perfect catch, where progress was never lost, gives 10 C$ and 50% more XP.
- **Control (verbatim).** The bar is 30% of the track at zero Control and the full track at +0.7. The lowest value listed is -0.295.
- **Luck.** Rod Luck affects only which fish is caught. The chance is "logarithmically modified based on the specific fish's base catch chance": common fish are reduced and the rarest raised. A hard limit on a single fish's chance exists; no number is given.
- **Lure Speed (verbatim).** `T = Tbase x (1 - Ls/100)`, with a maximum of 99. Each shake takes off 0.5 to 1.5 seconds.
- **Mutations.** Fish can be caught with one naturally or be given one by appraisal. Sources listed are rods, bait, weather, companions, events and admin events, in tiers from ordinary to limited and exclusive. The strongest read was 15 times; several rod and event ones sit at 11 to 12 times. The count was not verified.

What Fishly takes from this: weight is rolled inside a range with a small chance of going past it, size labels add no value of their own, luck changes only which fish bites, lure is a plain percentage off the wait, and a rod never hooks a species whose lightest fish is above its limit. What it does differently: rarity is settled by tier with a ceiling on each, and the wait never reaches zero.

## 12. Gaps

- Base catch odds per rarity tier, and the exact luck curve.
- How fish movement is computed from Resilience.
- Fish counts for Rare through Secret.
- Bait crate purchase prices and full drop tables.
- Measured XP or C$ per hour at each stage from a reliable source.
- Player discussion from Reddit or Discord. Searches returned none, so sentiment here is second-hand from games press.
- Rod passives were read for only a handful of rods, not the full list.
