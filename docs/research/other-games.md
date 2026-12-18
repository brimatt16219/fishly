# Research: fishing and long-term progression outside Fisch

Compiled 2026-12-17 as input to the Fishly design bible. Fisch itself is covered by other notes.

**How to read this**

- **Read** = taken from the linked source.
- **Infer** = my own conclusion or design suggestion for Fishly. Treat as opinion to test.
- **(snippet)** = I only saw the search-result excerpt, because the page refused automated fetches, was cut off, or was not opened. Lower confidence.
- **(background)** = general knowledge not confirmed against a page in this pass. Verify before relying on it.
- **(calc)** = computed for these notes.
- Wiki numbers change with patches. Use them for shape, not as exact constants.

---

# Part A. Fishing mechanics

## A0. A shared vocabulary

**Read**

- A 2018 taxonomy splits every fishing minigame into three phases (luring, bite, catch). Luring is hidden or visible. The catch is automatic, button mashing, or a threshold fight where you manage tension. It also names three emotional targets: serenity, surprise, excitement. Source: https://www.gamedeveloper.com/disciplines/taxonomy-of-fishing-mini-games
- A 2023 DiGRA paper compared eight games. Nearly all test the bite with a reaction prompt, and where a reel phase exists it is usually "keep the cursor and the box together". The author considers that hard to justify repeating hundreds of times. He suggests letting players skip the reel after enough successes, making reaction checks optional for accessibility, and using fish shadows as a middle ground between full information and full surprise. Source: https://dl.digra.org/index.php/dl/article/download/1911/1910
- A designer's blog reviews common catch mechanics. Balance meters are active but stressful and wear out as the only mechanic; reaction tests fatigue players; tension reeling combines tracking with resource management, and the author rates Sea of Stars as the best version. Source: https://practiceflip.substack.com/p/exploring-fish-catching-mechanics

**Infer**: in most of these games fishing is a break from something else. In Fishly it is the whole game, so repetition is the main design risk. A player may land thousands of fish.

## A1. Stardew Valley

- **Input (snippet)**: one button. Holding accelerates a bar upward, releasing lets it fall. Keep the fish icon inside the bar until a progress meter fills; it drains when they separate. A treasure chest can appear as a second target, so you risk the fish for a bonus. https://stardewvalleywiki.com/Fishing and https://www.pcgamer.com/uk/stardew-valley-fishing-rod-guide-bait-fish-tips/
- **Skill**: continuous tracking with momentum.
- **Scaling (snippet)**: the bar is 96 px in a 568 px track at level 0 and grows 8 px per level to 176 px at level 10. A training rod fixes the bar at the level 5 size. Never leaving the bar gives a perfect catch with better quality and XP. https://stardewvalleywiki.com/Fishing
- **Scaling (background)**: each fish has a difficulty number plus a movement style (mixed, smooth, sinker, floater, dart). I could not confirm this; the wiki refused fetches.
- **Liked / disliked (snippet)**: divisive. The creator still finds it fun but regrets that it starts too hard and says it should have started easy and ramped. Several mods exist to make it easier. https://www.gamesradar.com/games/simulation/concernedape-regrets-making-stardew-valleys-fishing-minigame-too-hard-when-you-start-out-but-still-thinks-its-good-overall-i-know-its-controversial
- **Infer**: difficulty number x movement style is a cheap way to give many species distinct personalities. Beginners have the smallest bar and the least skill at once, which is the curve to avoid.

## A2. WEBFISHING

- **Input (read)**: click or hold to cast, then hold to reel while a pursuing "void" chases your progress. https://ninewiki.com/?p=4302 . Numbered barriers on the line must be broken by repeated clicks (snippet): https://dotesports.com/indies/news/what-do-all-the-rod-upgrades-do-in-webfishing
- **Skill**: very little. Attention and some clicking.
- **Scaling**: big fish have large barrier numbers. Rod Power removes more per click, Rod Speed fills faster, Rod Chance shortens waits (snippet, same link). Bait tier gates which quality stars can appear (Normal to Alpha), from free worms to the most expensive bait. The game draws four candidate fish, and some lures change which one you get. Rain has its own loot table (read, ninewiki).
- **Liked (read)**: hanging out and chatting, the fish-sell-upgrade loop, animal avatars, low price with no microtransactions. **Disliked**: abandoned development, no cloud saves, lost saves, griefers and security problems in public lobbies, one map, unexplained mechanics. https://vaporlens.app/app/3146520/webfishing (automated review summary)
- **Scale (snippet)**: up to 12 players per lobby, with public, code-only, friends-only and solo modes. https://steamcommunity.com/app/3146520/discussions/0/603019110458098010 . About 13,000 reviews in three weeks. https://indie.game8.co/news/webfishing-takes-the-world-by-storm
- **Infer**: closest tonal neighbour to Fishly. It shows that a shallow minigame is fine when the social space is good, and that saves and lobby safety are what break trust.

## A3. Dredge

- **Input (read)**: one button pressed on time. Six variants: Radial (hit the zone on a ring), Pendulum (same, bouncing), Ball Catcher (hit when a ball reaches the line), Diamond (match shapes as they line up), Spiral (DLC), and Dredging (swap lanes to dodge gaps). https://dredge.wiki.gg/wiki/Minigame
- **Skill**: rhythm and timing.
- **Scaling (read)**: species and size change zone layout. Trophies add a yellow zone; miss it and the trophy is lost. https://www.gamepressure.com/dredge-pc/how-to-fish-trophies/zb10a72
- **Key design choice (read)**: the fish reels itself in regardless. Good presses add speed and reward. The team made "fishing should not be frustrating" a pillar, partly in reaction to Stardew. The real pressure is elsewhere: time advances as you move, night is dangerous, and the catch must fit a spatial hold. They tried fuel as the limiter and dropped it as busywork. https://www.gamedeveloper.com/design/trawling-in-the-deep-how-black-salt-games-made-spooky-fishing-rpg-i-dredge-i-
- **Liked**: atmosphere, collecting, the day/night contrast. **Disliked**: the minigame stays the same from start to finish, and late grind wears thin. https://www.nme.com/reviews/dredge-review-3418763 (snippet), https://vaporlens.app/app/1562430/dredge (automated summary)
- **Infer**: skill as a *speed and quality bonus* rather than pass/fail suits a very long grind. Optional risk zones are a good home for high skill.

## A4. Fish It! (Roblox)

- **Input (read)**: click repeatedly to fill a bar. https://www.droidgamers.com/guides/is-fish-it-better-than-fisch/ . Before that, hold to fill a luck meter and release on the best zone (snippet): https://www.sportskeeda.com/roblox-news/fish-it-a-beginner-s-guide
- **Skill**: cast timing and click speed. Failure is rare.
- **Scaling (snippet)**: through rod stats (luck, speed, maximum weight), bobbers, enchants and mutations rather than harder play. https://techwiser.com/roblox-fish-it-wiki/
- **Automation (snippet)**: an official AUTO button, unlocked by levelling. I could not confirm the level. https://www.ofzenandcomputing.com/fish-it-afk-farming-guide/
- **Liked (snippet)**: fast, smooth onboarding, constant progress. **Disliked (read)**: too easy and therefore repetitive, flashing lights, Robux-selling stalls. Droidgamers link above; one writer's view.
- **Popularity**: very large, but figures conflict badly (about 270K, 841K and 2.7M concurrent in different articles). Do not quote one. https://rowatcher.com/news/fish-it-reels-in-270k-players-inside-roblox-s-most-addictive-casual-game-of-2026 (snippet)
- **Infer**: a big audience wants low-effort fishing with visible numbers. Official automation should remove much of the reason to use a third-party macro, though guides still recommend auto-clickers because they find the built-in mode slow.

## A5. Final Fantasy XIV (Fisher)

- **Input (read)**: hotbar abilities, not dexterity. A bite shows its strength with exclamation marks. Under the Patience buff you must answer with the matching hookset. Skills cost a regenerating resource (GP). Examples: Chum shortens the wait, Mooch uses a caught fish as live bait, Double and Triple Hook cost much more. https://na.finalfantasyxiv.com/crafting_gathering_guide/fisher/
- **Skill**: knowledge, reading cues, resource planning, scheduling.
- **Scaling (read)**: "big fish" need a place, bait, time window, weather, sometimes a weather *transition*, sometimes a chain of live baits, sometimes a buff earned by first catching N of another fish. They can still escape. https://ffxiv.consolegameswiki.com/wiki/Big_Fishing
- **Social mode (read)**: Ocean Fishing is a scheduled boat trip every two hours for up to 24 players, with roughly five minutes in each of three zones. A rare fish can trigger a boat-wide "spectral current" that speeds bites and raises rarity. Score bonuses include party-wide catch totals. https://www.digitaltrends.com/gaming/ffxiv-ocean-fishing-guide-mount-minion-spectral-current-tips/?amp (2021)
- **Liked / disliked (snippet)**: some call it the most relaxing part of the game; others find the waiting and size hunting tedious, and Kotaku counts 41 hotbar buttons. https://kotaku.com/ff14-final-fantasy-14-ffxiv-fishing-research-aquarium-2000702995
- **Infer**: the best model for depth through *knowledge* instead of twitch. Conditions, prerequisite catches and bait chains make rare fish into projects, not just lottery tickets. The boat trip is the strongest social template I found.

## A6. Black Desert Online

- **Input (read)**: Space to cast, Space on the bite, stop a moving gauge within three tries, then type a WASD sequence before time runs out. https://www.naeu.playblackdesert.com/en-US/Wiki?wikiNo=38
- **Skill**: timing, then quick key reading.
- **AFK mode (read)**: ignore the bite and the fish lands itself after about 3 minutes. Better rods shorten this (a +7 Balenos rod: about 148 s). You can auto-discard low grades. https://www.naeu.playblackdesert.com/en-US/Wiki?wikiNo=73
- **World systems (read)**: fishing grounds deplete when crowded. Fish sell for more farther from where they were caught but lose value with time. Gull circles mark temporary hotspots. Same two links.
- **Liked / disliked (read)**: one blogger sees AFK as a fair trade, limited by the delay, bag space and rod durability, but says it creates guilt: log off normally and you feel you are falling behind. https://blacksanddiaries.blogspot.com/2016/03/is-fishing-badly-designed.html
- **Bots (read)**: 574 accounts were banned for fishing bots even though AFK is allowed, because the bots ran the faster active loop. https://mein-mmo.de/en/black-desert-bans-574-fish-botters-while-afk-fishing-is-allowed,195676/
- **Infer**: allowing AFK does not end botting if active play pays far more and can be automated. Crowd depletion gently spreads players out; distance pricing makes sailing matter.

## A7. Sea of Thieves

- **Input (read)**: no interface bars are described. When hooked, pull the rod opposite to the fish's direction while it struggles; reel freely only when it tires. Wrong direction shakes the camera and creaks before the line snaps. https://seaofthieves.wiki.gg/wiki/Fishing
- **Skill**: reading the fish and patience.
- **Scaling (read)**: 10 species with 5 variants each, tied to place, and for some to bait or events, plus trophy sizes (about a third of catches). Cooking adds a small timing step that affects value.
- **Liked / disliked**: gap. I found no good player-opinion source.
- **Infer**: it communicates through the world (motion, sound, rumble), which suits 3D pixel art and lets bystanders enjoy watching a fight.

## A8. Terraria

- **Input (read, plus background for the click)**: cast, wait for the bobber to dip, click. No fight. https://terraria.wiki.gg/wiki/Fishing
- **Skill**: preparation.
- **Scaling (read)**: Fishing Power = pole + bait + gear and potions, then multiplied by time (x1.3 at dawn and dusk, x0.8 midday and deep night), weather (x1.2 in rain) and moon, and cut if the pool is under 300 tiles.
- **Rarity formula (read)**: each tier rolls separately, chance = 1 / floor(K / power) with K = 150 common, 300 uncommon, 1050 rare, 2250 very rare, 4500 extremely rare. Each tier has a cap (1/2 down to 1/6).
- **Crates (read)**: a flat 10% (25% with a potion) that power does not change; power only improves which crate.
- **Liked / disliked (snippet)**: the Angler's one quest per day with random rewards draws complaints. https://steamcommunity.com/app/105600/discussions/0/3419934814472662821
- **Infer**: a transparent additive-then-multiplicative luck stat with *capped* tiers is easy to balance and prevents luck inflation from trivialising rares.

## A9. Zelda (Ocarina of Time, Twilight Princess)

- **Input (read)**: cast near visible fish, move the lure to attract one, then hold reel and steer as it swims; it tires and pauses, then resumes. https://nintendoeverything.com/zelda-ocarina-of-time-fishing-guide/ . Guides disagree on whether to tilt with or against the fish.
- **Skill**: spotting, luring, then fight control.
- **Scaling (read and snippet)**: size records with one-off prizes, a rare legendary (Hylian Loach) that appears on a specific visit, and a strong lure that the owner treats as cheating, so records made with it are marked. https://zeldadungeon.net/wiki/Fishing_Pond (snippet)
- **Twilight Princess (snippet)**: separates simple bobber fishing from deeper lure fishing, with seasons that rotate. https://zeldawiki.wiki/wiki/Hena%27s_Fishing_Hole
- **Infer**: the appeal is *seeing the big one* before you hook it. Keeping "assisted" records separate is a tidy solution for leaderboards.

## A10. Cast n Chill

- **Input (snippet)**: two buttons, reel in and let out. Stop reeling when the fish fights or the line breaks. https://www.gaming.net/reviews/cast-n-chill-review-pc and https://www.well-played.com.au/cast-n-chill-review
- **Scaling (read)**: gear gates. Each fish needs the right rod size and lure, shown in the collection book. Complete an entry by catching every size. Legendaries unlock zones. The dog barks when a trophy is near. https://gamerblurb.com/articles/cast-and-chill-tips-and-tricks-guide
- **Idle mode (snippet)**: automates the same loop, slower than active; touching the controls returns you to active play at once. https://gamerblurb.com/articles/cast-n-chill-idle-mode-guide-explanation
- **Liked / disliked (read)**: atmosphere, pixel-art scenery and the idle mode lead the praise; unclear line tension and lure choice is the top complaint. https://niklasnotes.com/dashboard/game/169452/cast_n_chill (review aggregator)
- **Infer**: the best example of one loop serving both focused and second-monitor play, and evidence that pixel-art water sells the fantasy.

## A11. Other standouts

- **Palia (read)**: move a safe zone sideways while holding to reel. Rod health replaces a fail timer: full health at the end is a perfect catch (+20% XP). Catching within 10 m of others shortens their wait by 10% per stack, up to 5. Bubble hotspots are usable once per player and last 5 minutes after first use. https://paliawiki.org/wiki/Fishing
- **Guild Wars 2 (snippet)**: a party stacks fishing power by catching together on one boat. Players liked the build-up but resented losing stacks within seconds of stepping off, which pressured them not to stop. https://en-forum.guildwars2.com/topic/112230-fishing-party-buff-design-flaws-and-potential-suggestions/
- **Warframe (read)**: spear fishing. Listen, spot, lead the target; missing scatters fish. Species depend on time, weather and bait, and parts feed crafting and faction standing. https://wiki.warframe.com/w/Fishing
- **Hypixel SkyBlock trophy fish (snippet)**: each species has Bronze, Silver, Gold (2%) and Diamond (0.2%) versions, with Gold guaranteed after 100 catches of that species and Diamond after 600 (cut from 1,000 in 2024). https://hypixelskyblock.minecraft.wiki/w/Trophy_Chance

## A12. Minigame archetypes compared

This table is my synthesis (infer) of the sections above.

| Archetype | Examples | Tests | Over thousands of catches | Server can check it | Macro resistance |
|---|---|---|---|---|---|
| 1. Wait and click | Terraria, Animal Crossing, RuneScape | Patience, reaction | Good in the background, dull as focus | Easy | Very low |
| 2. Mash or fill | Fish It!, WEBFISHING | Click speed | Fine in short bursts; strain risk | Easy (rate limits) | Very low |
| 3. Zone tracking | Stardew, Palia, Fisch | Continuous motor control | Wears out; divisive | Harder (continuous input) | Low to medium |
| 4. Directional tension fight | Sea of Thieves, Ocarina, Cast n Chill | Reading the fish, restraint | Good if species behave differently | Good (discrete fish states) | Medium |
| 5. Timing checks | Dredge, Black Desert | Rhythm | Good if layouts vary | Easy (timestamps) | Low to medium |
| 6. Read and decide | FFXIV | Knowledge, planning | Very good; depth is outside the hands | Easy | Medium (a bot needs data) |
| 7. Preparation roll | Terraria, RuneScape | Planning | Good as a layer under another | Easy | None by itself |
| 8. Aim and throw | Warframe, Black Desert harpoon | Aim, stealth | Good as a side activity | Moderate | Medium |

**Recommendation (infer)**: combine 6 + 4 + 7, with 5 as spice.

1. **Prepare** (7): bait, rod, place, time and weather decide the loot table, shown clearly.
2. **Read the bite** (6): tug strength, sound and shadow hint at what is there; choose a soft or hard hookset. A wrong choice costs quality, not always the fish.
3. **Fight** (4): counter-steer and manage tension. Give each species a small set of composable moves (dart, dive, circle, leap, sulk, feint) so fights differ.
4. **Flourish** (5): optional risk windows during the fight for perfect, trophy or mutation bonuses.

Suggested guard rails to prototype:

- Common fish land in roughly 3 to 8 s, rares 15 to 30 s, bosses 60 to 120 s. These are guesses, not sourced.
- Commons almost never escape. Skill gives speed, quality and streaks. Real failure is reserved for rares and above.
- After a player masters a species, offer a quick-reel for it at normal quality.
- Start with a *generous* tension window and tighten it by species, not by punishing new players.
- Fisch uses archetype 3. Picking 4 + 6 gives Fishly its own identity but moves further from the main inspiration, so it is a decision for the owner.

---

# Part B. Long progression that players stay with

## B1. Old School RuneScape

**XP curve (read)**: total XP for level L = floor( 1/4 x sum for l = 1 to L-1 of floor( l + 300 x 2^(l/7) ) ). Requirements double about every 7 levels. Level 92 is half of 99. Levels cap at 99 (13,034,431 XP), XP itself at 200M. https://oldschool.runescape.wiki/w/Experience

**Comparison (calc)**: the same formula with doubling every 10 levels instead of 7.

| Level | Doubles every 7 | % of 99 | Doubles every 10 | % of 99 |
|---|---|---|---|---|
| 10 | 1,154 | 0.01 | 980 | 0.1 |
| 30 | 13,363 | 0.1 | 7,345 | 0.7 |
| 50 | 101,333 | 0.8 | 32,619 | 3.3 |
| 70 | 737,627 | 5.7 | 133,230 | 13.3 |
| 80 | 1,986,068 | 15.2 | 267,169 | 26.8 |
| 90 | 5,346,332 | 41.0 | 534,888 | 53.6 |
| 99 | 13,034,431 | 100 | 998,458 | 100 |

**Why it works (infer)**: XP per hour also rises with better methods, so felt time grows more slowly than the raw numbers. Early levels arrive quickly, the cap is a very long project, and each stage has a visible next unlock.

**Skilling at several intensities (read)**: the same skill offers relaxed spots that rarely move and busier methods. The wiki says varied intensity has been part of RuneScape's design since early on. Idle players are logged out after 5 minutes by default, extendable to a maximum of 30, with a 6-hour session cap. https://oldschool.runescape.wiki/w/AFK and https://oldschool.runescape.wiki/w/Fishing

**Collection log (read)**: a book that records nearly every unique drop: about 1,700 unique entries, ranks from Bronze (100) to Gilded (90% of slots), each with a wearable reward. https://oldschool.runescape.wiki/w/Collection_log

**Seasons (snippet)**: Leagues are temporary fresh-start modes with heavily boosted rates and cosmetic rewards. They give veterans a short version of the climb without wiping the main account. https://oldschool.runescape.wiki/w/League

## B2. Rare drops and bad-luck protection

**Read**: chance of at least one drop in k tries = 1 - (1 - p)^k. At k = 1/p you still have about a 37% chance of nothing. https://oldschool.runescape.wiki/w/Drop_rate

OSRS uses five approaches (read). https://oldschool.runescape.wiki/w/Bad_luck_mitigation

1. Hard guarantee at the drop rate or a multiple of it (often 2x), usually once per account.
2. Rising odds the longer you go without.
3. Splitting one rare item into several commoner parts (same average, far less variance).
4. Duplicate protection until a set is complete.
5. A shop alternative bought with activity currency.

**Pseudo-random distribution, PRD (snippet)**: the chance on the Nth try since the last success is C x N, reset on success. Known from Warcraft III and Dota 2. https://gamedeveloper.com/design/prngs-and-controlling-fate-in-video-games

**Effect (calc)**: tries needed at the 50th / 90th / 99th percentile.

| Target rate | C | Independent rolls | With PRD |
|---|---|---|---|
| 5% | 0.00380 | 14 / 45 / 90 | 19 / 34 / 48 |
| 1% | 0.000156 | 69 / 230 / 459 | 94 / 171 / 241 |
| 0.1% | 0.00000157 | 693 / 2,302 / 4,603 | 940 / 1,712 / 2,421 |

PRD keeps the average and roughly halves the worst case, but it also removes most lucky early hits, which are the moments players share. A hard guarantee at 2/p keeps early luck and lowers the average to about 0.86/p; at 3/p to about 0.95/p (calc).

**Infer, for Fishly**: independent rolls for ordinary rares; a visible guarantee at about 3x the rate for required progression items; fragments for top rods; duplicate protection for sets; no guarantee on purely cosmetic mega-rares, where rarity is the point. Show the counter.

## B3. Melvor Idle

- **Snippet**: each item in a skill has its own mastery, and the skill has a shared pool with bonuses at 10%, 25%, 50% and 95%. You may spend the pool to raise weak items or keep it full for the bonuses. https://wiki.melvoridle.com/w/Mastery_pool ; player explanation (read): https://steamcommunity.com/app/1267910/discussions/0/3280318152184425446
- **Snippet**: the pool cap is 500,000 x items in the skill. Fishing areas differ in junk and special chance, and a milestone removes junk. https://wiki.melvoridle.com/w/Fishing_Guide
- **Offline progress**: capped. Sources say 12 h (2020 alpha wiki page, https://wiki.melvoridle.com/w/V0.16.2) or 18 h (https://itemlevel.net/is-melvor-idle-online-only/). The current figure is unconfirmed; I recall 24 h (background).
- **Infer**: per-species mastery plus a spend-or-hold pool turns "catch the same fish again" into a choice. It fits Fishly directly.

## B4. Monster Hunter

- **Read**: one player's account of four grind layers: (1) repeat a fight for gear, (2) repeat for a rare part, (3) do content you dislike for tiny gains, (4) obligation. He quit at the fourth, during a time-limited event with random weapon rewards. https://gamesoftrobo.substack.com/p/layers-of-grind-in-monster-hunter
- **Read**: power comes from gear, not character level. Same source.
- **Infer**: the craving is healthy when the player picks the target. For rods: recipe visible early, parts from named fish, and several goals advancing on each cast.

## B5. Warframe

- **Snippet**: faction standing has a daily cap that grows with account rank. Players complain that it blocks them when they have time, punishes missed days and hits newcomers hardest. Defenders say it stops people finishing content in a few sittings. https://forums.warframe.com/topic/1275717-daily-standing-needs-a-change-to-help-the-new-players/ ; press criticism (headline only): https://www.pcgamer.com/warframes-time-gating-is-killing-the-buzz-of-a-great-update
- **Infer**: fishing parts feeding several crafting lines is the useful idea. The hard daily wall is the one to avoid.

## B6. Daily limits and framing

- **Read**: World of Warcraft first *reduced* XP during long sessions and people hated it. The same numbers were reframed as a rested bonus (200% falling to 100%) and were accepted. https://www.psychologyofgames.com/2010/03/framing-and-world-of-warcrafts-rest-system/
- **Snippet**: rested XP accrues while away, up to 150% of a level. https://warcraft.wiki.gg/wiki/Rested
- **Infer**: use a banked bonus ("well-rested waters", stored for several days), never a cap on ordinary fishing. Prefer weekly goals with slack over daily chores.

## B7. Idle and prestige

- **Read**: next cost = base x growth^owned. Buying n at once costs b x r^k x (r^n - 1) / (r - 1), where k is the number owned. AdVenture Capitalist's first generator grows at 1.07. Exponential cost against roughly linear output always ends in a wall, and multipliers push it back. https://gamedeveloper.com/design/the-math-of-idle-games-part-i
- **Read**: prestige formulas. AdVenture Capitalist: 150 x sqrt(lifetime / 10^15). Cookie Clicker: cube root of (lifetime / 10^12). Egg, Inc.: (run / 10^6)^0.14. Lifetime formulas push players further each run; per-run formulas allow repeating the same short run. Egg, Inc. caps offline progress at 2 h. https://gamedeveloper.com/design/the-math-of-idle-games-part-iii
- **Infer**: prestige fits a multiplayer collection game only if it never takes away collections, cosmetics or favourite rods. Reset level and zone licences, grant permanent perks and a visible badge. Introduce it after a long first climb.

## B8. Sinks

- **Read**: OSRS taxes marketplace sales (1% at launch in 2021, capped at 5M gp per item) and uses part of the money to buy and delete high-value items, so both currency and item supply shrink. https://oldschool.runescape.wiki/w/Update:Grand_Exchange_Tax_&_Item_Sink . The rate rose to 2% in May 2025 (snippet). https://oldschool.runescape.wiki/w/Sink_(economy)
- **Infer**: an economy built on selling fish mints currency on every cast. Plan sinks from day one: bait, travel, boat upkeep, rerolls, trade tax, aquarium displays, server-wide buffs and donated fish. Avoid heavy repair fees, which read as punishment. If trading ships at all, ship the tax with it.

## B9. Satisfying versus resented grind

My synthesis (infer) of the sections above, informed by two essays (snippet): https://www.gamedeveloper.com/disciplines/how-to-make-grinding-enjoyable and https://medium.com/super-jump/the-7-elements-of-a-satisfying-grind-cfa6f2221f2a

| Satisfying | Resented |
|---|---|
| Player picks the target | Game dictates today's chore |
| Several bars move on each catch | One bar, one lottery |
| Progress visible and bounded | Hidden odds, no ceiling |
| Intensity is a choice | Full attention required for hour 300 |
| Stopping costs nothing | Streaks, expiry, decaying party stacks |
| New places and behaviours arrive on the way | Same action, bigger numbers |
| Effort is admired by others | Effort is skippable with money |

---

# Part C. Online browser games

## C1. Instant join and load size

- **Read**: CrazyGames requires an initial download of 50 MB or less (20 MB for the mobile home page), at most 250 MB and 1,500 files in total, gameplay within 20 s for externally hosted files, and smooth running on 4 GB Chromebooks to stay enabled there. https://docs.crazygames.com/requirements/technical/
- **Read**: new users should land in gameplay at once, or after one click at most. https://docs.crazygames.com/requirements/gameplay/
- **Read**: Poki warns that players leave when loading exceeds about 10 s, blocks external requests by default, requires play to survive blocked local storage, and forbids in-app purchases. https://developers.poki.com/guide/requirements-quality
- **Read**: a developer with seven years on .io games aims for 5 s on weak hardware. Krunker's essentials fit under 5 MB and it connects to the server before textures finish. Players should grasp the core within 60 s. https://gitnation.com/contents/lessons-from-7-years-of-io-games-what-works-what-doesnt-work-where-to-go-from-here
- **Infer**: pixel art is an advantage. Target under 10 MB to the first dock and stream other islands. Poki's rules on external requests and purchases may conflict with an online game's own accounts and shop; check before choosing a portal.

## C2. Guest accounts

- **Read**: Flyff Universe lets people in with one click as a guest and register later to keep progress; it reports over 800,000 players a month after launch. https://mmos.com/news/fly-for-fun-is-back-as-a-no-download-cross-platform-browser-mmorpg-with-improved-graphics
- **Read**: the .io developer above says guest play lowers bounce rates (gitnation link in C1).
- **Infer**: save guests on the server from the first catch, then prompt to register after a moment worth protecting (first rare, around 10 to 15 minutes). Guests can fish, emote and use preset chat; trading, free chat, market and leaderboards need an account. This also limits throwaway bots.

## C3. Session length

- **Gap**: I found no trustworthy figures for session length in browser multiplayer games.
- **Read**: Shell Shockers peaked at 300,000 to 350,000 daily players in 2022, mostly aged 10 to 15, 39% on Chromebooks, with a dip in Thanksgiving week. Ads are 80 to 90% of revenue, which is in the low seven figures a year. https://newsletter.gamediscover.co/p/deep-dive-shell-shockers-multi-million
- **Infer**: design for nested sessions: something complete in 5 minutes, a satisfying arc in 20 to 30, and a reason to idle for an hour. If Fishly attracts a similar age group, child privacy and chat safety rules apply and need proper advice.

## C4. Server size

- **Snippet**: WEBFISHING 12 (A2); Fisch reportedly 20 public, https://pixeltwelve.com/guides/fisch-player-count-server-size , and 24 private, https://allthings.how/fisch-private-servers-for-roblox-players-who-want-quiet-waters-dec-2025
- **Read**: FFXIV boats 24 (A5). Agar.io supported over 50 (gitnation link in C1).
- **Read**: CrazyGames allows games supporting 20 or more to drop players straight into public play. https://docs.crazygames.com/requirements/multiplayer/
- **Infer**: start at 16 to 24 per island instance with soft matching: friends first, then same region, and never an empty dock. Small enough to recognise names, big enough for events to fire.

## C5. Social features

- **Read**: short spoken party codes without confusable characters, plus shareable links, drive growth more than marketing budgets (gitnation link in C1).
- **Read**: chat needs moderation, at minimum a profanity filter; portals may make you switch it off (CrazyGames multiplayer link in C4).
- **Infer**: strongest low-cost set: visible big fights, server announcements for rare catches, shared hotspots, proximity bonus with a grace period, scheduled boat trips, aquariums to visit, photo cards of catches. Adapt Palia's proximity bonus and avoid GW2's fast-decaying stacks.

## C6. Cheating, botting and macros

**What has been tried**

- *Interrupting challenges fail honest players (read).* RuneScape's random events began as anti-macro. Macros learned to solve them, players hated the disruption, and in 2014 a poll passed with 86.6% to make them optional. https://oldschool.runescape.wiki/w/Random_events
- *Forced movement (snippet).* FFXIV fish stop biting if you stay in one place too long; moving a little usually fixes it, but players find the rules opaque and long lockouts annoying. Player reports, not official. https://forum.square-enix.com/ffxiv/threads/419962-Fisher-s-Intuition-Fish-Sensing-Something-is-Amiss
- *Server-side behaviour analysis (read).* A study on 88 days of Aion logs reached 96% accuracy, about 96% precision and 74% recall using play time, action mix and social ties. https://pmc.ncbi.nlm.nih.gov/articles/PMC4844581/
- *Ban waves (read).* New World banned over 7,700 accounts in a day. https://www.pcgamer.com/uk/new-world-players-despair-over-the-neverending-waves-of-fishing-bots/ . Players there also spam-reported almost anyone seen fishing (snippet).
- *Vague rules hurt (read).* Fisch players are confused about which macros are allowed, and bans have caused disputes. https://roonby.com/2026/10/03/fisch-is-banning-macros-more-now/
- *Server authority (snippet).* The server owns rules and checks that reported results are plausible, but this does not stop a client that sends valid, inhumanly good input. https://docs.unity.com/en-us/cloud-code/cheat-prevention and https://accelbyte.io/blog/server-authoritative-logic-to-prevent-cheating

**Suggested stack for Fishly (infer)**, in order of value:

1. **Make macros pointless.** Ship an official idle mode, clearly slower and unable to land top rarities or trade-valuable fish. Say in plain words what automation is allowed.
2. **Server decides everything valuable.** The server rolls the fish and its behaviour seed, starts the fight clock, and sends moves just in time. The client sends timestamped inputs; the server replays them and grants the catch.
3. **Never send the answer.** Do not reveal species or rarity to the client before the fight reveals it.
4. **Put value where bots are weak.** Changing conditions, knowledge, exploration, group events, varied species. Give diminishing value per species per hour on *sale price*, not on XP or collection, and phrase it as market demand.
5. **Fish move.** Shoals drift and grounds recover, so standing still for hours slowly pays less. Explain it in the world.
6. **Score quietly.** Reaction-time spread, input regularity, hours per day, social activity. Use scores to limit trading and leaderboards first; ban in reviewed waves with an appeal.
7. **Protect the economy.** Untradeable currency early, account age and level before trading, trade logs.
8. **No mid-session CAPTCHAs.** If a check is needed, place it at trade or login.

None of this stack has been tested. No source I found measures which countermeasure works best for a fishing game.

---

# Gaps and cautions

- Stardew's motion types and exact catch-meter rates: the wiki refused fetches.
- Fish It!: auto-fish unlock level, rod formulas and true concurrent players are unconfirmed.
- Melvor's current offline cap is unconfirmed.
- No sourced session-length data for browser games, and no like-for-like retention data by minigame type.
- No official statement found from Square Enix on the "amiss" rule, or from Fisch on macro policy.
- Player-opinion evidence is mostly reviews, forums and automated review summaries, not surveys. Sea of Thieves has none here.
- Several PC Gamer and GamesRadar articles were cut off, so only headlines or excerpts were used.
