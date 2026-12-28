# Everything Fisch has, set against Fishly

Task 5.56, 2026-12-23. The owner: "look into other things Fisch has that we dont!" One line for each **kind** of thing, not for each item. In our own words throughout; names of Fisch's things stand only where one must point at a page of fischipedia.org.

**How it was made.** From the wiki's own order: its lists of game systems, terms, item kinds, status effects, currencies, paid passes, events (large, small, staff-run), hunts and attributes; the pages of its large places; the menus, settings and new systems named in its 116 versions; and the kinds of its 784 feats. The notes of the eight readers fill in people, quests, rods, fish and places. Our side was looked up in the data and code on main (a045369), the design bible, the build plan with the new tasks 5.43 to 5.56, and the studies. It was read, not played.

**Verdicts.** *Have*, with the place. *Planned*, with the task. *Have a weaker form*, with what is lacking. *Missing, and worth it*, with a cost: S a day or less, M a few days, L a large piece; "new" means that `m5-wiki.md` does not have it as a find. *Missing, small loss*, with the reason. *Ruled out by our own rules*, with the rule.

| Verdict | Lines |
| --- | --- |
| Have | 131 |
| Planned | 104 |
| Have a weaker form | 51 |
| Missing, and worth it | 63 |
| Missing, small loss | 68 |
| Ruled out by our own rules | 63 |
| **All** | **480** |

Of those worth it, 50 are new (some stood in a reader's notes and did not reach `m5-wiki.md`), and 13 stand in `m5-wiki.md` without a task. One of the 13, people in one's own aquarium, was left out in the belief that Fisch has nothing of the kind. It has.

**Gone through again (task 5.63, 2026-12-28).** Every line that says "worth it" or "weaker" now ends in _Now_: 67 are built, 41 are open, each with its cost, and 6 are left out by a decision. Open means that nothing of it was found in the code that day.

## The new ones that are worth most, best first

1. **One's bed** (S). A keeper in each big area; the next visit begins there and not on the old quay. Asks for a word on "by sailing only".
2. **A star that really comes down** (M). On a night of falling stars, for everybody who gets there, each their own piece.
3. **A swap board on Raftmarket** (L). Goods for goods, also while one is away. No coins.
4. **What helps you now** (S). Everything that touches the next cast, in plain words, in one place.
5. **One number for every sea** (M). Something all players do together, and then it happens everywhere. With the festival kit.
6. **A book of rods** (S), with shapes, where each comes from, fish landed and a prize; and **a prize for the whole book** (S).
7. **Calm seas for new players** (S) and **a list of seas** (S), both inside 5.37.
8. **Beach games** (M). A ball kept up together, a castle built from memory. No stake.
9. **A lamp one carries** that lights the ground, in six colours (M).
10. **A town that counts favours** (M), and somebody who looks up only when all are done (S).
11. **A heavy, sleepy thing on the line** that must be kept level; both ends are good (M).
12. **Trials at the reel** as quest steps (S), **a parcel round** with all boats equal (M), **somebody who collects the sight of rods** (S).
13. **A letter from the maker** with the same present for all (S).
14. **For the hand:** a wheel for eight things, keys one can change, "I am stuck", others' sound and sparks turned down, star and sort for rods, best fish into the tanks by one press (S each).
15. **Small and warm:** a run of clean catches counted quietly, a page of one's own numbers, titles every 25 levels, lines while loading, families among the people, the sleepers' letters, a bench at night for two, stroking somebody's animal, a raft earned by sitting together (S each).

## The ten weaker forms that matter most

1. **Showing oneself:** ten emotes, one way of sitting, one way of holding a fish up. They have 111, ten and four.
2. **The hall as a home:** set places in tanks, no furniture put where one likes, nothing to play or to hear.
3. **Company at the water:** one rod of 5.31 helps neighbours, and the small bonus for fishing side by side is only proposed.
4. **The great fish that got away** comes back: proposed in a study, in no task.
5. **A find for everybody:** crates and maps are each player's own, and nothing washes up for all.
6. **The bag:** four sorts and no "show only".
7. **A fish finder:** in the bible, in no task.
8. **Boats to be earned:** three of twelve, none by a race, a hunt or a late page.
9. **Knowing a place:** no fixed corners for one fish, and no very rare fish that may bite anywhere.
10. **Jobs of the week:** none that sends one out with other rods, the first rod or an empty hook.

## Ruled out, and what could be done within the rules

| Players of Fisch would miss | Our rule | Within it |
| --- | --- | --- |
| Going home at once, by portal or mirror; gliders | By sailing only | One's bed; a way back in every large place |
| A stall, and prices in coins | Coins are not traded | The swap board, goods for goods |
| Rolling a fish again | Nothing is rerolled | Rods, baits and enchants that put a coat on; a sure Shiny |
| Spears and harpoons | Not at launch | The bird, and fish one can see (5.44, 5.45) |
| A sea of one's own | No private seas | Joining a friend, two places kept; a list of seas |
| Animals that help | No powers | 5.48: they react, are named and stroked |
| Hours of great luck, staff who appear | Luck stays small | A guest hunt the owner calls at a told hour; one number for every sea |
| Prizes while idle | No automatic play | Tanks and traps already pay while away |
| Presents for friends | No gifting | The letter from the maker; the swap board |
| Handheld controls, other languages | Not at launch | Keys one can change, for a start |

# The whole list

## 1. Casting, waiting and reeling

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| Hold to charge a cast | A longer hold throws farther. | Fishing | Have | `cast.ts` |
| A graded throw | The throw is judged on six steps, with a word shown and a sound for the best one; it helps only a few rods. | Fishing | Missing, small loss | Would ask for a second skill at every cast. Ours has the ring on the water instead |
| Shortening the wait by tapping | A button jumps about the screen and each tap brings the bite sooner. | Fishing | Ruled out by our own rules | Decided: the wait is quiet, with nibbles. Tapping at speed is hard on thumbs. m5-wiki, section 4 |
| Nibbles and splashes in the wait | The float stirs now and then. | Fishing | Have | Up to two nibbles |
| Pressing at the bite | There the fight starts by itself. | Fishing | Have | Ours asks for a press |
| A bite that tells the rarity | Mark and sound differ from the fifth rarity up. | Rarity | Ruled out by our own rules | Decided (bible, sections 2 and 13): rarity stays a surprise until the card. Ours tells weight and way of fighting |
| The sliding bar | Keep a bar over a moving fish. | Fishing | Have | `shared/src/reel.ts` |
| A fish that fills faster or slower | A figure for each fish. | Fishing | Have | Stamina; the fight's length differs by fish |
| A hard shell that no figure passes | Late fish cap how fast the catch may fill, so fights last minutes. | Resilience | Ruled out by our own rules | Decided: hard fish differ in how they move, not in minutes. Two minutes at most |
| A clean catch | Never slipping pays more. | Fishing | Have | 1.5 times XP, a quarter more variants |
| A run of catches without a loss | Shown over the head from ten on; the server hears when it breaks; a board of the longest. | Fishing (Catch Streak) | **Missing, and worth it**, S (new) | A quiet count on the catch card and one's own best on a page. Nobody is told when it ends, nothing is paid for it _Now: **Built** (5.106, "What now?")_ |
| Habits of great beasts on the reel | They bite the line, lash, pull or steal part of the catch, each announced. | Scylla Hunt, Leviathan Hunt | Have | Ithmere's masks and the first hunts; more with 5.20 to 5.30 |
| A meter of the line's strength beside the bar | In a few hunts a second meter must not run out. | Bloop Fish Hunt | Have | The grip in boss fights |
| Quick landing of easy fish | There by strong rods at once. | Eidolon Rod | Have | Quick-reel from 200 catches, earned per fish |
| Something to catch on the bar while fighting | Notes, gems, fruit or leaves come down the track. | Pinion's Aria, Fruitline | Planned | 5.46 |
| Holding the fish for some seconds for a sure coat | The fish is wrapped, frozen or buried. | Creamsicle Rod, Snowman Rod | Planned | 5.46 |
| A bar that changes its size or its way of moving | It narrows while clean, breathes, or slides. | Merlin's Staff, Precision Rod | Planned | 5.46, and Long Slide in 5.31 |
| A whole other game in place of the reel | Four falling lanes with a song for each boss. | Tranquility Rod | Missing, small loss | Beloved by a few, months of work, songs under licence. The Singer of 5.33 is our small answer |
| A steadying game with something dangerous | A rare object comes up and has to be balanced; dropped, it makes a pool with its own coat, held, it is kept for later. | Nuke | **Missing, and worth it**, M (new) | Something heavy and sleepy comes up; keep it level for ten seconds. Kept: an ornament for the hall. Woken: half an hour of its own coat at that spot for everybody. Both ends are good _Now: **Open**, M_ |
| What gives progress without the hand | Rods that land fish alone or bring extra ones while one waits. | Bat Whisperer Rod, Elder Mossripper | Ruled out by our own rules | No automatic fishing; help at the reel counts only just after a press |
| Two or more fish from one cast | Many rods and enchants double a catch. | Anchor n' Chain | Have | `second` in `gearTypes.ts` |
| A pull, a stun or a stop by the rod | The fish is jerked in, frozen, slowed. | Azure Of Lagoon | Have | `strike`, `hold`, `nap` |
| Fish that ignore what a rod can do | Four grades of it, for the greatest. | Fish (Passive-Blocked) | Ruled out by our own rules | Takes back what one paid for (rule 5). Boss fights here have rules of their own from the start |
| The one that got away comes back | A lost fish is given again or a better one comes. | Rod Of The Eternal King, Darkheart | Have a weaker form | Proposed in m5-gear-quests (question 10), not in any task by number. Costs S to M _Now: **Built** (5.61)_ |
| Odds shown on the catch | The card names how rare the fish was. | Fishing, Fish | Have a weaker form | Ours tells odds in the book at 200 catches, on purpose. m5-wiki asks for a great catch to be named without a number _Now: **Left out**: odds stay in the book_ |

## 2. Ways to catch, and what one may fish in

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| Rod and line | The main way. | Fishing | Have |  |
| Traps left in the water | Five kinds, by size, haste and how many they hold. | Crab Cages | Have | Four kinds, up to four at once, `traps.ts`. They fill while one is away |
| Traps that go into any liquid | Two of the five. | Crab Cages | Missing, small loss | Our lava is for rods only; Long Legs has the deep hooks instead |
| A trap for one place only | Bought there, made for its creatures. | Crab Cages | Have | Winch hooks of Long Legs; Pot Luck's nine trap-only creatures |
| A reminder of traps on coming back | Says where they stand and how many are full. | Crab Cages | Have | `traps/TrapDesk.ts` |
| Nets behind a boat | A net into a shoal, with a moment to hit; taken out with the second sea. | Net Fishing | Have | Three nets; ours came in by sailing through the shoal, which is better |
| Large pots at marked lobster grounds | Choose a pot, wait beside it, hit a moment. | Lobster Fishing | Missing, small loss | Taken out there. Our traps do the same without standing by |
| Spears | Click near a fish one sees, then tap fast until a bar is full; 14 spears. | Spear Fishing | Ruled out by our own rules | Decided: not at launch. The bird of 5.45 is our way to aim at a fish |
| Harpoon guns | Shoot at a fish one sees, then press buttons that turn up here and there; 16 guns. | Harpoon Guns | Ruled out by our own rules | The same decision. What is good in it, aiming at what one sees, comes with 5.44 and 5.45 |
| Catching bait by hand | Insects on a trunk, fireflies in the grass. | Bait Catching | Have | Moths with a borrowed net, `moths.ts`; ours is the better game |
| Gathering bait from plants | Pulp from cactus, nectar from flowers that open at an hour. | Cacti Pulp, Nectar | Have a weaker form | Only moths. One more gesture for a late bait of 5.32 would do. S _Now: **Open**, S_ |
| Digging in dry sand with a line | Cast into dunes, with a special float. | Drylands | Ruled out by our own rules | Our own rule for the desert: nobody casts into sand (m5-places). 5.16 uncovers pools instead |
| Fishing in lava | Asks for a rod that can stand it. | Roslit Bay, Scoria Reach | Have | Emberjaw, Slagwater Cut, the Bellows |
| Fishing in acid, brine, honey, poison | Each a liquid with a grade of rod. | Durability, Desolate Deep | Have a weaker form | One liquid beside water so far. A second one (milk, wax, ink) would suit 5.13 or 5.12. M _Now: **Open**, M_ |
| Fishing in clouds | From a high place into the white. | Above The Clouds | Have | Kitehook Bluff |
| Fishing in nothing | Under a bridge lies a void, and something bites. | Ancient Isle | Missing, small loss | One joke. Fits a room of 5.12 |
| A pool where a fish of any place may bite | Pink, below a crystal; and an enchant that does the same. | Vertigo | Missing, small loss | Would let pages be finished without going anywhere. As a joke with a handful of kinds it could be a room of 5.12 |
| Fishing through ice | A hole is drilled first. | Boreal Pines, Drill | Planned | 5.19: windows rubbed clear, then sawn |
| Fishing the thing one's catch makes | A thrown or caught thing starts a spot that others use too. | Noxious Catalyst, Astralhook Rod | Have | The shaken trees and the lit beam; the bucket below is more of it |
| A bucket that calls fish | Thrown in, it draws those that like the bait on the hook. | Bait Bucket | **Missing, and worth it**, M | In m5-wiki, not asked yet: three small fish from the bag gather a short shoal of their kind for everybody _Now: **Built** (5.61)_ |
| Fish that are seen and can be aimed at | Single ones and schools; a cast close by makes them likelier. | Roaming Fish | Planned | 5.44; Skyglass Flats has it already |
| A fish seen only with a tool | Radar or survey device marks the good spots and names the fish. | Fish Radar, Deep Survey Device MK I | Have a weaker form | A fish finder stands in the bible (section 8) without a task. After 5.44. S _Now: **Open**, S_ |
| Fixed spots for one fish | Thirty and more places where one kind is more common, for ever. | Abundance | Have a weaker form | Ours has waters, shoals, a drifting light. A few fixed corners for one fish, told by a person or a stone, would reward knowing a place. S _Now: **Open**, S_ |
| A sound that gives a rare fish away | Heard from far off before it is seen. | Divine Secret | Planned | Hunts have it (`hunts.ts`); for single fish with 5.44 |
| A fish that runs from noise | Swims off if one comes fast or in a large boat. | Megamouth Shark Hunt, Mosswaddler | Have | Skyglass Flats; more with 5.44 |

## 3. Fish and the book

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| About a thousand fish that live, 1,800 ever | A list per place. | Fish | Planned | 234 now, about 600 at the open beta |
| Rarity tiers | 24 names, half of them for one feast. | Rarity | Have | Six are enough |
| Fish that like an hour, a weather, a season, a bait | Each raises the chance. | Weather, Fish | Have | `content/src/secret` |
| Fish of one season that never quite vanish | Rarer the farther their season. | Everturn Forest | Have | Quarterholm |
| Fish that come only at one odd time or day of the week | Weekend and weekday fish. | Grand Reef | Ruled out by our own rules | No fear of missing out; nobody should have to play on a Friday |
| Very rare fish that bite anywhere | 1 in 250,000 to a million, outside every page. | Divine Secret, Rarity | Have a weaker form | Our rarest are Mythics with a home. A handful that may turn up anywhere, with no part in a page, would give every cast a flicker. S, with 5.42 _Now: **Built** (the once-in-a-life fish, 5.42)_ |
| A serial number for a great catch | The how-manieth ever landed, by anybody. | Divine Secret | Planned | 5.54, as "the 41st ever" |
| One fish that can be met only once by each player | Marked as one's own, cannot be copied. | Cryoshock Serpent | Missing, small loss | The fish still on his line (5.28) has that part |
| Fish that do something in the hand | A press plays a sound or a trick. | Pufferfish, Treble Bass | Planned | 5.47 |
| Fish that are thrown at others | Snowball, water balloon. | Snowball | Planned | 5.49, with a setting to dim it |
| Fish that are in truth things | Boots, tyres, crates, 230 of them. | Non-fish | Missing, small loss | Decided mood: each of ours is a creature. A few are jokes of that kind |
| A use for rubbish | A smith wants bent and broken things. | Sledge | Missing, small loss | We have no rubbish to use up. Fish of low worth go into the Weighhouse's bowl |
| A catch that is opened | Clams with pearls, geodes, barrels, letter boxes. | Clam, Crates | **Missing, and worth it**, S (new) | One shellfish that has to be opened, with a sure pearl by the tenth; its idea stands among the fifty fish of m5-wiki (Lampshell) _Now: **Built** (5.121)_ |
| Two at once | Two of a pair, a mate that pulls too. | Mythic Fish | Planned | 5.33 (Pair) |
| A fish that wears a friend's face | Only with a friend in the same sea. | Friend Fish | **Missing, and worth it**, M | In m5-wiki in one line: it takes the colours of a friend standing near _Now: **Open**, M_ |
| A family, one member at each place | A bird in local dress. | Fischgiving 3 | **Missing, and worth it**, M | In m5-wiki, not asked yet _Now: **Left out**: the owner wants no families as sets_ |
| Bones of one beast found over old places | Five or seven parts, laid together. | Mossjaw Hunt, Archaeological Hunt | Planned | 5.16, the cove of bones |
| A book of pages by place | Shapes until caught, a hint each. | Bestiary | Have |  |
| The day of the first, the first Shiny, the heaviest | Beside each fish. | Bestiary | Planned | 5.54 |
| A sound the first time a finished page is opened | And a ribbon that changes with the whole. | Bestiary | Planned | Among the small ones of m5-wiki, done in passing |
| A prize for every page | Coins, XP and a bobber. | Bestiary | Have | A charm and a bobber each; the small places share |
| A prize for the whole book | At the last page a bobber, and with all rods the last rod. | Bestiary, Masterline Rod | **Missing, and worth it**, S (new) | Nothing waits at the end of all pages; only Any Old Rod (5.31) asks for three quarters. A looks-only set, a named shelf in the hall and a line from the keeper, each time all pages stand full _Now: **Built** (5.61)_ |
| A book of rods | Every rod as a shape until owned, with where it comes from and how many fish it landed; its own prize. | Bestiary (Rod Journal) | **Missing, and worth it**, S (new) | A Rods page in the book. A count of fish for each rod is among the small ones of m5-wiki, the shapes, places and the prize are not _Now: **Built** (the Rods page, 5.62)_ |
| Pages for what is over | Feasts have pages of their own, half of them shut for ever. | Bestiary | Ruled out by our own rules | Nothing is lost for ever: our festival page opens again each year (5.53) |
| Fish that do not count for a page | Beasts and rarest ones stand outside. | Bestiary | Have | Great Fish is a page that never ends |
| A fish known by a trade | A given fish shows its text, but does not count. | Tips, Trading | Have |  |
| Weight in another colour if over the usual | Small touch in the bag. | Tips | Missing, small loss | Giant and Tiny have a word already |

## 4. Forms of a fish

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| A coat on a fish | About 400, 0 to 14 times the price. | Mutations | Have | 46, `variants.ts` |
| A second mark that adds to it | Shiny, sparkling, and a third for whoever has the first two. | Shiny, Sparkling, Alpha | Have | Shiny and Blessed. A third would only push at the 25 times limit |
| Coats of a weather, a place, a rod, a bait, an enchant | Each from its source. | Mutations | Have | All five |
| Coats with a thing, a state or a sound | An ice block, a candle, upside down. | Mutations | Planned | 5.47 and m5-wiki |
| A coat that changes by the season or by weight | Another colour each quarter, a pattern by size. | Mutations | **Missing, and worth it**, S (new) | Two such coats would be data and a small rule: one for the tank that turns with the season, one whose pattern is never the same twice _Now: **Built** (5.61)_ |
| Coats that lower the price | Dirty, rotten, unsellable. | Putrid, Glitched | Missing, small loss | A joke that costs the player. If ever, one coat that sells for nothing and earns a title |
| Sizes with names | Tiny, small, big, giant. | Sizes | Have | Tiny and Giant |
| Shiny with a shape of its own | The fish's own joke, answered. | Shiny | Planned | 5.47 |
| Coat seen on the shadow before the cast | Icy ones hardly move, others race. | Roaming Fish | Missing, small loss | Tells before the reveal what must stay a surprise. A hint of "something odd" could come with 5.44 |
| A coat that changes the fight | Some coats make a fish heavier or the bar smaller. | Version History (2.0) | Missing, small loss | Would betray the coat before the card, and our fish have their own ways of fighting |
| A person who buys one coat for more | And only that. | Ashe | Missing, small loss | Decided: every stall pays the same. Requests may ask for one, with a sure way to it |
| Taking a coat off | A mason frees the fish. | Chiseler | Missing, small loss | Close to a reroll. m5-wiki's block of ice that thaws gives the pleasure of it |
| Rolling weight and coat again for coins | The largest coin sink there. | Appraiser | Ruled out by our own rules | No appraisal, no rerolls (rule 12) |
| A mini-game to improve size | Pay, stop a needle. | Treasure Appraiser | Ruled out by our own rules | The same rule |
| A fish doubled by a potion or a glitch | Worth nothing, for quests. | Glitched | Ruled out by our own rules | Copies would devalue what is caught |

## 5. Rods

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| A ladder of rods by coins and level | About 290 with looks, 165 to be had. | Fishing Rods | Have | 34 rods now, about 28 more in 5.31 |
| Rods from quests, crafting, pages, bosses | Each a way of its own. | Fishing Rods | Have |  |
| Rods that stand where they are found | In ice, in a palm of stone, beside a tent. | Relic Rod, Crystalized Rod | Planned | 5.46 |
| A rod sold only in one weather or hour | Under a rainbow, in a snowstorm. | Rainbow Cluster Rod, Aurora Rod | Missing, small loss | Waiting by looking at the clock. If ever, with a second way that is always there |
| A rod that turns up at random places at a random price | For twenty minutes, then gone. | Random Rod | Missing, small loss | Raftmarket has the good half of it |
| A rod lent by a quest and freed at its end | Works only for that task until then. | Acidgrinder, Fishing Rods | Have a weaker form | The kite and the moth net are lent. For two or three of 5.31's quest rods. S _Now: **Built** (the trials lend theirs)_ |
| Rods made for one other thing | Crates only, rocks only, weather, giants, one beast. | Magnet Rod, Dave Rod | Planned | 5.31: one job each |
| Rods that work by hour, weather, season, height or heat | Dozens. | Seasons Rod, Daybreaker Rod | Have | Windpipe, Pendulum; Weatherwise in 5.31 |
| Rods stronger after clean catches | In stages, or as animals that gather. | Cinderstring, Frog Rod | Have | `streak`; Five Clean and Whole Chord in 5.31 |
| Power saved up and let go when one likes | A spring wound by catches. | Steampunk Rod | Planned | To be tried in 5.46 |
| Two forms or several modes, changed by a key | Day and night, songs, stances. | Lullaby, Remembrance | **Missing, and worth it**, L | In m5-wiki, not asked yet, as the vine that takes flowers _Now: **Built** (5.61)_ |
| A rod that grows by use | Each season fished feeds it. | Spirit of the Forest | Planned | 5.31, Same Old Stick |
| A rod that borrows other rods' gifts | Three of those one owns. | Masterline Rod | Planned | 5.31, Any Old Rod |
| A rod that helps those near | Songs, shared luck, a copy for a neighbour. | Lullaby, Crowbar, Santa's Miracle Rod | Have a weaker form | Good Company in 5.31 only. A second one, where each neighbour's next plain fish gets the coat, would be loved. M _Now: **Open**, M_ |
| A helper that stands beside one | Ghost, cat, crow, bees, which talk or fetch. | Rod Of The Depths, Nico's Yarncaster | Have a weaker form | Effects only. A rod with a small ghost that remarks on catches is charm at the price of forty lines; it must not fish. S to M _Now: **Open**, S to M_ |
| A joke rod | A block worth nothing that wakes after a thousand fish. | Part | Planned | 5.31 (Bare Hook, Same Old Stick) |
| A rod with an exam for each owner | Three to nine jobs, prizes and a gold look at the end. | Rod Mastery | Planned | 5.31: three small jobs, gilded look |
| Riddles as those jobs | The task is not named. | Halibut Harpoon, Lullaby | Missing, small loss | One or two of the 5.31 jobs may be riddles |
| A passive that can be switched off | In the list of the rod. | Rod Mastery | Missing, small loss | Ours only help |
| Raising a rod's figures by a gift, by chance | From worse to better by a quarter. | Mella | Ruled out by our own rules | A gamble that can spoil what one owns; rules 5 and 12 |
| Rods for a friend present, for pay, for makers of videos, by code | Not for everybody. | Buddy Bond Rod, Clickbait Chaser, Starter Pack | Ruled out by our own rules | No paid or closed power |
| A limit of weight | What is too heavy breaks the line. | Fishing Rods | Have | Strength; ours never hooks it |
| Luck in the thousands | From rods, bait, enchants, weather, people. | Luck | Ruled out by our own rules | Small by rule 6; twice at most from what passes |
| Limits by liquid | A figure for each pool. | Durability | Have | Heat-proof or not: one plain word |
| Rods whose looks change with weather, stage or company | A flame after three clean ones, the crew's colours. | Blazebringer Rod, Crew Rod | Have | Guild rod, enchant sparks; more with 5.31 |
| Searching and sorting rods by their figures | Typed filters, favourites on top. | Equipment Bag | **Missing, and worth it**, S (new) | Sixty rods in one list on a phone. A star to keep one on top and three ways to sort; the five saved sets of 5.32 do the rest _Now: **Built** (5.62)_ |

## 6. Bait, bobbers, charms, lamps, things worn

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| Bait for certain fish | 125 kinds, 8 to 100 fish each. | Bait | Have | 21; nine more in 5.32 |
| Bait that gives a coat, XP, size or calm | One gift each. | Bait | Have |  |
| Bait with a drawback | More of one thing, less of another. | Bait | Have |  |
| Bait for one single fish | Given by whoever loves that fish. | Carrot Sticks | **Missing, and worth it**, S (new) | One errand each in three places: a tin of twenty that only one fish wants. For the last gap in a page _Now: **Built** (5.61)_ |
| Bait back from a trap that caught nothing | Small kindness. | Bait | Have | Our trap takes bait only with a fish |
| Bait kept by gear | A chance not to use it up. | Resourceful Rod | Have | Bait Tin, Mothwing Rod |
| Crates of random bait | Bought or caught. | Crates | Ruled out by our own rules | Hides bait behind luck; m5-gear-quests, section 7 |
| Bobbers for looks | 399, 63 of them for a page each. | Bobbers | Have | 59 models, and those one blows oneself |
| Bobbers with a sound | Each its own at the bite. | Bobbers | **Missing, and worth it**, M | In m5-wiki, not asked yet, with the frame for the reel bar _Now: **Built** (5.61)_ |
| Bobbers that react | Glow by night, puff, open their eyes. | Bobbers | Have |  |
| Bobbers that know the place | One that ices over. | Bobbers | Missing, small loss | Studied as number 13 in m5-gear-quests; do it with each late area |
| Charms that rise in level | Small helpers, five to a slot, fed by XP. | Skycrest | Have a weaker form | Seventeen charms in three slots, no levels on purpose (m5-gear-quests, section 7) _Now: **Left out**: charms have no levels_ |
| A lamp one carries | 150 of them, by colour, width and brightness; some hum. | Lanterns | **Missing, and worth it**, M (new) | A lamp worn or carried that really lights the ground after dark, in six or so colours, from places and people. Studied as number 10 of m5-gear-quests, without a task. Phones: the nearest few only _Now: **Built** (5.110)_ |
| Lamps by lot | A thousand coins a try. | Lantern Keeper | Ruled out by our own rules | No boxes with random contents |
| Things worn that open a place | Cloak, armour, mask, boots, breathing gear. | Accessories | Planned | Built as one rule in 5.4; used from 5.19 |
| Things worn that help fishing | Gloves with small powers. | Angler's Glove | Ruled out by our own rules | Clothes are for looks; charms do this job |
| Hiding what is worn while it works | A press per piece. | Accessories | Have a weaker form | In 5.4 gear goes on by itself and "Wear" shows it always; a "do not show it" is missing. S _Now: **Built** (5.110)_ |
| Boots and flippers for speed | On snow, in water, everywhere. | Accessories | Missing, small loss | Decided: walks are kept short, a place gets a short way back. Fins stay for the Choir (5.25) |
| A mask that keeps an enemy from seeing one | For a haunted wood. | Everturn Cloak | Missing, small loss | Nothing hunts players here |
| Rings of light over the head | Paid. | Accessories (Halos) | Planned | 5.41, looks only |
| Clothes and a body of one's own | There it is the platform's figure. | Accessories | Have | Ours is far ahead |

## 7. Enchanting, making, materials

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| An altar that gives a rod a random gift | At night, for a relic. | Enchanting | Have | `altar.ts` |
| A pool that empties before it repeats | Every enchant comes in the end. | Enchanting | Have |  |
| Stronger relics, a second slot | Rarer relics for each. | Enchanting | Have | Four relics |
| Enchants of a feast or an outside event | Gone with it. | Enchanting | Ruled out by our own rules | Nothing vanishes |
| Enchants that run down and must be fed | The highest kind there. | Enchanting | Ruled out by our own rules | Upkeep; m5-gear-quests, section 7 |
| Enchanting other tools | Spears and guns. | Enchanting | Missing, small loss | Traps and nets have grades instead |
| Pillars that call the altar's best hour | Catches nearby raise the chance. | Power Burst | Missing, small loss | Ours is awake every night |
| Relics that open doors | A plain one starts a puzzle. | Enchanting | Missing, small loss | A door that eats what took a week is on the list to avoid |
| Crafting at a bench | Rods, spears, guns. | Crafting | Have | 33 recipes, no failure |
| Following a recipe | Stands with the quests. | Quest Book | Have |  |
| Parts that come up beside a fish | With a growing chance. | Rare Finds | Have | Certain by three times the average, and said so |
| Gems | From fallen stones and mines. | Gemstone | Have a weaker form | Glass scales and parts only. See the fallen star in part 16 _Now: **Built** (5.80)_ |
| Mining | A pick for ice, crystals, dripstones. | Pickaxe | Missing, small loss | One more tool for one press. 5.16's brush and 5.19's saw have more to them |
| Drilling | For ice and rock. | Drill | Planned | 5.19 |
| Animals that dig while one waits | A crab takes a pearl and brings a gem. | Scoria Reach | Missing, small loss | Our traps and glass bed fill the same wait |
| Sowing and harvesting | A seed, five minutes, a flower that is part of a rod. | Living Lotus | Have | Cinderbloom Beds |
| Brewing from fish | Six hours over a kettle for a drink that helps; taken out. | Brewing | Missing, small loss | Timed help is one more bill to pay. A kettle that only colours or smells could be a toy of 5.49 |
| Offering fish at altars | For coins, a call, a door, weather. | Skycrest, Cultist Lair | Have | Shrines, scales, Raftmarket |
| Everything in one inventory, stacked | And a store room. | Inventory | Have a weaker form | A bag, a pouch, no store room by decision; tanks are the store _Now: **Left out**: no store room_ |

## 8. Levels, feats and ranks

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| Levels that open things | To 1,500 or so. | Level | Have | To 300 |
| XP for more than fish | New places, rods, pages, chests, the tank. | Level | Have a weaker form | Quests, tanks, bosses, first of a recipe. A first landing pays nothing. S, 300 XP or so at each _Now: **Built** (5.84)_ |
| Titles for levels | Twenty of them. | Titles, Level | **Missing, and worth it**, S (new) | A name for every 25 levels. From 180 on nothing opens today, so it helps where it is emptiest; 5.32 has something every ten levels and may count these _Now: **Built** (5.84)_ |
| Titles for numbers, pages, deeds | Hundreds, some with the player's name in it. | Titles | Have | 14, and one for every species mastered |
| Titles for mishaps | Struck by a stone, eaten, stung fifty times. | Death, Titles | Planned | Small ones of m5-wiki, and 5.54 |
| A list of feats | 784, five kinds, some hidden, chains. | Achievements | Planned | 5.54: a hundred Firsts, by hand |
| Feats for being there | The start of a rainbow, a certain moon. | Achievements | Planned | 5.54, "seen" |
| Outside badges | On the platform's page. | Badges | Missing, small loss | We have no platform |
| A sheet of one's own numbers | Fish landed, lines lost, asks done. | Items (Fischer's Journal) | **Missing, and worth it**, S (new) | One page about oneself in the book: landed, lost, clean, heaviest, miles sailed, stickers got. People who notice (5.43) need the same numbers. Private unless shown _Now: **Built** (5.106)_ |
| Boards for the richest, for fish, for hours played | Fifty names each on the first beach. | Moosewood | Ruled out by our own rules | Decided: heaviest, fullest books and guilds. Hours played would reward not sleeping |
| Boards for asks done, chests, runs | At the places they belong to. | Angler, Forsaken Shores | Have a weaker form | Six boards now. The Arches keep only one's own time; a board for each boat fits 5.50. S _Now: **Open**, S_ |
| Boards of a feast with prizes for the first | A hundred places. | Valentides 2 | Ruled out by our own rules | Fear of missing out, and an invitation to cheats |
| A daily present for coming back | Seven days, back to one after a miss. | Daily Reward | Ruled out by our own rules | No daily streaks |
| Jobs of the day and the week | Nine and nine, three swaps. | Challenges | Have a weaker form | The Tide Table is weekly by decision. Lacks: with N different rods, with the first rod, without bait, one emote. S _Now: **Built** (with 5.63: three rods, and a bare hook. Without the first rod or an emote)_ |
| More levels after the last | The limit was raised many times. | Level | Missing, small loss | 300 is about 254 hours. New areas bring their own |

## 9. Quests

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| A first lesson by a person on the pier | Cast, catch, sell. | Guide | Have | Old Bascombe |
| A small gift for finishing it | A title and a quarter of an hour of help. | Welcome! | Missing, small loss | Ours leads to the first rod |
| Marks over heads by kind of quest | Six icons. | Quests | Have | Three states; kinds stand in the book |
| A quest book with kinds, places, search, a way there | One followed at a time. | Quest Book | Have | Search is not needed at our number |
| Bring so many of a fish | Three quarters of all steps. | Quests | Have | Never two in a row, by our rule |
| Bring a fish in one named coat | The late ones. | Dr. Monty | Ruled out by our own rules | Decided: no step asks for a coat without a sure way |
| Talk, look for, visit, strike in order | The other quarter. | Quests | Have |  |
| Show it and keep it | A child only wants to see it. | Vimble | Planned | 5.43 |
| Wait some days | Come back after dawn. | Meteoriticist, Keeper Warden | Planned | 5.43 |
| Choose an answer | With wrong ones worth trying. | Fayelie | Planned | 5.43 |
| Win several people in any order | A crew on its break. | Oliver | Planned | 5.43 |
| Choose the prize | One of two now, the other later. | Aero | **Missing, and worth it**, S (new) | A line in the quest data. Only where both can be had in the end _Now: **Open**, S_ |
| Trials with a temper | Hurry, wait, stand still, be daft. | Nagomi Idol, Shunsoku Idol | Have a weaker form | A yawn wakes the clam, a tune sings the giant down. As steps of quests: hold still for a minute, use an emote. S each, with 5.43 _Now: **Built** (5.46)_ |
| Trials at the reel itself | Keep a plain fish on for a minute without landing it; land one with no help; three fish faster than a rival. | Fudo Idol, Goriki Idol, Jak | **Missing, and worth it**, S (new) | One or two for each late area as steps by data: the longest patience, the oldest rod, a race against one who talks big. Never "in a row", never reset _Now: **Built** (5.105)_ |
| Old deeds with old gear | Do the first island again with the first rod. | RoRed, Diver Barry | Have a weaker form | The dream of 5.30 may be done with the driftwood rod. As a step: "with this rod". S _Now: **Built** (5.46)_ |
| Carry or lead something | A lost child, a sprout that must not touch water. | Budling, Headless Horseman | Planned | 5.52 |
| Take a passenger | He has an errand of his own on the way. | Kael | Planned | 5.52 |
| Carry letters between two people | Each answer changes the next. | Oddie, Penny | Have | Letters of the Dawdler |
| A parcel round against the clock | Several islands in a set order, all boats made equal. | Dr. Anton | **Missing, and worth it**, M (new) | Bryony's or the letter carrier's round: five landings, in the slowest boat's time with a margin, own best kept. Uses the Arches' timing _Now: **Built** (5.117.5)_ |
| Mend a machine that then serves all | Telescope, train, water park. | Astronomer Vega, Sprocket | Have a weaker form | The Snuffed Light and Stopclock's hands. The Half-Made Island of 5.20 is the place for a big one _Now: **Built** (5.117.4)_ |
| A quest that changes a place for good | Lights stay, people come. | Hammi, Waterpark Wade | Have | Cups, the old street, the knitted whale; the shed in 5.52 |
| A feast to which one wins the guests | And the table then stands full. | Captain Conch, Pilgrim | **Missing, and worth it**, M | In m5-wiki, not asked yet as a supper; the pier of 5.18 has its band _Now: **Built** (the supper on Seven Alone, 5.73.1)_ |
| Riddles whose answer is a fish | By star sign, by verse. | Lyren, Crazy Cat Lady | Have a weaker form | One line of Aunt Posset's kind would do: "which of yours sleeps on its back?" Its answer lies in the player's own book. S _Now: **Built** (5.105)_ |
| A long trail over old islands | One thing on each, at its best view. | Brayden, Nurse May | Have | A Step Down; the Mislaid Things in m5-wiki, section 6 |
| A quest that belongs to one's own past | Somebody notices what one has done. | Companion Dealer | Planned | 5.43 |
| Endless asks for one fish, rarer with time | At eleven places. | Angler | Have | Six askers; each late area should have one |
| Contracts from a board with a clock | Thirty minutes each. | Bounty Tracker | Missing, small loss | A clock on an ask makes it a duty. Ours wait |
| Standing with a group | Three crews of pirates, five ranks, tasks for each. | Pirate Factions | **Missing, and worth it**, M (new) | A town that counts favours: at three, six and all of them the people greet by name, a mug with one's name stands on a shelf, a door opens for whoever has helped everybody. No bar to fill, no discount _Now: **Built** (favours, 5.62)_ |
| Somebody who speaks only when all else is done there | Looks up from his bench at last. | Tinkerer Orik, Scoria Guard | **Missing, and worth it**, S (new) | The first step of the line above, in one place first (Coral Steps) _Now: **Open**, S_ |
| Quests with a partner | Both paid, across servers. | Marlon Friend, Sweetheart Sam | **Missing, and worth it**, M (new) | In m5-wiki only as the Shared Kettle festival. Two friends take one errand of the Tide Table's kind together; nobody loses by the other's absence _Now: **Open**, M_ |
| A quest that tells one long tale | A character who changes step by step. | Santa, Felina | Planned | 5.29 and the main lines of 5.19 to 5.28 |
| Quests with a last day | Shown with a count of days. | Quest Book | Ruled out by our own rules | Nothing vanishes; festival quests come back |
| Lists that end in millions | A fee as the last step. | Astraeus, Draven | Ruled out by our own rules | On the list to avoid |
| Skipping a wait for money | A golden firefly, a paid turn. | Master Hiroto | Ruled out by our own rules | Money never shortens anything |

## 10. People and what they do for one

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| People who sell, buy, mend, tell | About 740 with those gone. | NPCs | Have | 54 |
| Hints for coins | A captain who can be bribed, a ferryman who sells ten minutes of seeing where the hidden pool moves. | Captain Neptune, The Ferryman | Missing, small loss | The quest book gives second hints for nothing |
| A line said as one comes near, others in talk | Some by turns. | NPCs | Planned | Have a greeting each; by hour, sky and deed with 5.43 |
| People who comment on each ware | And tell of a lazy helper. | Aurus | Planned | Small ones of m5-wiki, with 5.43 |
| Poses | Asleep, leaning, half in snow. | NPCs | Planned | 5.43 |
| Somebody who has moved | To the newest place, in new clothes, with a new theory. | Marley, Sage | **Missing, and worth it**, S | In m5-wiki, not asked yet; the owner has loosened "stand in one spot" for such cases _Now: **Open**, S_ |
| Everybody of one trade is a family | Eighteen brothers buy fish, one of them blind. | Merchant | **Missing, and worth it**, S (new) | Names and a line each: all our lamp keepers or fish buyers are cousins and ask after one another. Data _Now: **Open**, S_ |
| A language one cannot read until one has a key | An alien, a bird, ciphers. | Glorp, Crow Feather Charm | **Missing, and worth it**, S (new) | One creature whose speech is signs until one owns a certain shell; then every old line of it can be read. Never needed for anything _Now: **Open**, S_ |
| Signs of an old alphabet | Fifteen letters, all jokes. | Glyphs | **Missing, and worth it**, S (new) | The eight sleepers' own letters, learned one by one from what they left, with a few true lines to read. Fits 5.29 _Now: **Built** (the sleepers, 5.29)_ |
| A collector who pays for being shown a thing | Fifty coins a rod, once each. | Rod Dealer, Bait Dealer, Title Writer | **Missing, and worth it**, S (new) | Somebody who has read of every rod and seen none. A line for each rod and a few coins once: seventy small jokes and a use for old rods. After "show" of 5.43 _Now: **Open**, S_ |
| An innkeeper | For 35 coins one wakes and begins there. | Inn Keeper | **Missing, and worth it**, S (new) | **One's bed.** Every visit of ours begins on the old quay, and the late areas lie 65 to 120 seconds of sailing away. A bed at each big area, with somebody in the nightcap to say good night: the next visit begins there, boat at the dock. It is no travel, for one sailed there; "by sailing only" needs a word of the owner's _Now: **Built** (the inns, 5.62)_ |
| A guide who gives false tips | All said with great confidence. | The Evil Guide | **Missing, and worth it**, S | In m5-wiki, not asked yet _Now: **Open**, S, with a model_ |
| People who fish beside one and never catch | To fill a shore. | Idle Fishing NPC | Missing, small loss | Pip and Bascombe |
| A dealer of random goods | Three out of twelve, for ten minutes. | Travelling Merchant | Have | Raftmarket, by plan and not by chance |
| A thief, a cheat, a haggler | For the joke. | Summersweet Sam, Jack Marrow | Missing, small loss | Fixed prices are decided. One joke seller of ice is planned (5.19) |
| Barks without talk | One line each from a crowd. | Sarah | Have a weaker form | Few passers-by. Bubbles for those who have none, with 5.43. S _Now: **Built** (5.43)_ |
| People in one's own aquarium | Seven stand about in everybody's hall with a line each; four of them live on islands as well. | Personal Aquarium, Lars, Sporeticus | **Missing, and worth it**, M | In m5-wiki, and left out on 2026-12-23 in the belief that Fisch lacks it. **It has it, in a plainer form:** they never change and say nothing of the fish. Worth asking again: one guest a day whose line fits a fish that is really there _Now: **Built** (5.98)_ |

## 11. Coins, shops, trade

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| One coin | And five others beside it for a time. | C$ | Have |  |
| Money for a second sea, a bazaar, a joke shop, a feast | 100,000 to one, one way. | E$, S$, GB, Shark Tokens | Ruled out by our own rules | No second currency (rule 5) |
| Selling at a stall, all or up to a rarity | With favourites kept. | Merchant | Have | With the sum shown |
| Selling from anywhere | Paid once. | Sell Anywhere | Ruled out by our own rules | Money buys looks only |
| A better price for one place's fish | A badge for a favour, for good. | Quartermaster Val | Ruled out by our own rules | Every stall pays the same, decided |
| Losing coins when knocked out | A tenth. | Death | Ruled out by our own rules | Nothing is lost |
| A shop with other wares each day | Six slots, a paid new roll. | Daily Shop | Ruled out by our own rules | Paid rolls and daily fear. The looks shop will change its window (6.x) |
| A weekend market of silly things | A chair for millions, a rock. | The Shady Bazaar | **Missing, and worth it**, S (new) | One stall on Raftmarket whose seller asks absurd sums for one absurd ornament a berth. A coin sink told as a joke: about 435 million coins go unspent late (m5-gear-quests) _Now: **Open**, S_ |
| Prices moved after release | Often a tenth of before. | Version History | Missing, small loss | Price first by `pnpm economy` |
| Trade face to face | Fish, looks, boats, both confirm. | Trading | Have | Ours is safer |
| A square with stalls of one's own | One lays out things, others buy while one stands by. | Trade Plaza | **Missing, and worth it**, L (new) | **A swap board on Raftmarket:** up to three things laid out, with what one would like for them, seen in every sea, also while away. Goods for goods, no coins, the same limits as trades. The largest gap in our trading _Now: **Built** (the stalls)_ |
| Fish for sale swim in a tank until sold | Seen by all. | Trade Plaza | Missing, small loss | With the board above: what is laid out hangs on lines at the stall |
| Giving to others | Direct, and in one feast as a goal. | Trading, Turkey Tim | Ruled out by our own rules | Decided: no gifting. Within it: 5.14's wood grows by what is let go |
| Codes for presents | Announced outside the game. | Codes | Missing, small loss | A reason to follow a channel. But see the next line |
| Presents to everybody after trouble | "Sorry" codes, half an hour of something. | Codes | **Missing, and worth it**, S (new) | **A letter from the maker** at the notice board: the owner writes it on his page, everybody gets the same bait or ornament once, whenever they next come. For outages, birthdays, thanks to testers _Now: **Built** (5.62)_ |
| Gifts by watching videos or buying toys | Boats, rods, bait. | Twitch Rivals, Codes | Ruled out by our own rules | Power for money or attention |
| Opening many crates at once | Convenience. | Crates | Missing, small loss | Nothing to open here |
| A price for a joke title | Two thousand million. | Titles | Missing, small loss | See the silly stall |
| Rewards for being idle | A cave with prizes by the minute. | AFK Rewards | Ruled out by our own rules | No automatic play; tanks and traps pay while away |

## 12. Places, secrets and puzzles

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| Thirty large places and sixty-five parts | From a harbour to a city in the deep. | Locations | Planned | 4 large and about 20 small built; 5.11 to 5.28 |
| A harbour town to begin in | With all first services. | Moosewood | Have | Lanternquay |
| A coral shore with a volcano behind it | Two moods on one walk. | Roslit Bay | Have | Coral Steps, Emberjaw |
| A quarry, a mine with a cart on rails | A lever at the right moment. | Sunstone Island | Planned | 5.17 |
| A swamp with a lit village under it | One silly idea to the last prop. | Mushgrove Swamp | Planned | Fen built; insides with 5.9 |
| Snow, camps up a mountain | Rest by a fire at every stage. | Northern Expedition | Planned | 5.19 |
| A desert | Dust, bones, one bright pool. | Drylands | Planned | 5.16 |
| A jungle with a temple | Rooms in any order. | Lost Jungle | Have a weaker form | The wood of 5.14 reaches jungle for a day; the library of 5.12 has the rooms. No dense hot forest of its own. L, for after the launch _Now: **Open**, L_ |
| Pirates' shore, a skull, a wreck | With maps to mend. | Forsaken Shores | Have a weaker form | A wreck and chests. No place of robbers. L, for after the launch _Now: **Open**, L_ |
| A wood that turns on one by night | Chased, but only for fun. | Everturn Forest | Planned | 5.15, the moving statues |
| A drowned city, halls of gods | Each with a rule. | Atlantis, Wrath of Olympus | Planned | 5.25 |
| A deep with a town and towers to light | Light comes back sector by sector. | The Deep | Planned | 5.27; the lamps of the Scullery show it small |
| Islands in the sky | One swims up the fall. | Skycrest | Have a weaker form | Kitehook reaches clouds by kite. Nothing floats but the isle at the rainbow's foot (5.55) _Now: **Built** (the Dangles, 5.68)_ |
| An island that comes with fog | Or by a totem. | Cursed Isle | Planned | 5.14 |
| A beast one rides inside | In rain it comes to the shore and swims off with whoever is in it. | Isle of New Beginnings (Whale Interior) | Have a weaker form | The Dawdler walks with people on it. A room within something that swims is still a wish. L _Now: **Built** (the Swallow)_ |
| A room under an old place, added later | Caves below six known islands. | Astral Observatory | Planned | 5.11 |
| A room for music and strange guests | Stage, bar, posters. | Underground Music Venue | Planned | 5.18, the pier |
| A place only for trade and company | With calm weather. | Trade Plaza | Have a weaker form | Raftmarket; more with the swap board _Now: **Built** (the stalls)_ |
| A building site seen growing over versions | Legs, deck, crane, dish. | The Laboratory | Planned | 5.20, the Half-Made Island, and 5.55's signs |
| A shelter that fills with saved animals | Each stays and says a line. | Shark Sanctuary | Planned | 5.52 |
| A garden that belongs to one's flowers | Seeds, bees, a guardian. | Lost Jungle (Living Garden) | Have | Cinderbloom Beds |
| Levers, switches, buttons over several islands | Behind familiar things. | Forsaken Shores | Have | Owls, lamps, bowls |
| Two places to be worked together | Two caves, two friends. | Luminescent Cavern, Atlantis | Ruled out by our own rules | Our rule: no place needs a second player. Ours helps with two, opens with one |
| An answer that is each player's own | Three of nine stones. | Luminescent Cavern | Planned | 5.51 |
| Clocks with riddles, wrong answers kill | In four halls. | Atlantis | Have a weaker form | Riddles without death. Later areas _Now: **Left out**: nobody is killed by an answer_ |
| Mirrors, beams, moving statues on rails | Light has to meet. | Wrath of Olympus | Have | Sunk lamps; more in 5.15 |
| A tune as a key | Fish held up in the order of notes. | The Hunt: Mega Edition | Have a weaker form | Bowls and door-bells. A door of singing fish fits the Choir (5.25). S _Now: **Open**, S_ |
| Red light, green light | Move only while nobody looks. | Atlantis | Planned | 5.15 |
| A path seen only in a reflection | Over a glass floor. | Lost Jungle | **Missing, and worth it**, S (new) | Our camera looks down into water already: one room of 5.12 or 5.25 where the stones show only in the pool _Now: **Open**, S_ |
| A maze with something at every dead end | Scarecrows with a small wish each. | Scarecrows | **Missing, and worth it**, M | The hedge garden of 5.15 has the paths. In m5-wiki as "nothing at a dead end is nothing" _Now: **Open**, M_ |
| A door that asks for coated fish or eats a rod | Late gates. | Lost Jungle, Tidefall | Ruled out by our own rules | Never eat what took a week |
| A door by level or price | And by a page. | Locations | Have | A few by page; gear in 5.4 |
| A door open only at an hour, a moon, a weather | For ten minutes. | Snowcap Island | Planned | 5.55; the ring at dawn and dusk in the Fen |
| Beasts to be fed or slipped past | Hold a whale and the giants sleep. | Mariana's Veil (Abyssal Zenith) | Missing, small loss | Never risk a player's best fish on a moving target (m5-late-game) |
| Books and stones to read | Shelves, notes, carved lines. | Ancient Isle, Cultist Lair | Have | Slate, bills, inscriptions; much more in 5.12 |
| Water that sinks after a catch | Something lies on the floor. | Scoria Reach | **Missing, and worth it**, M | In m5-wiki, not asked yet ("the fish you land is the key") _Now: **Open**, M_ |
| A hidden room behind a wall one walks through | With pictures of what is to come. | Ocean (Birch Cay) | Have a weaker form | 29 hidden places, none that looks ahead. With 5.55. S _Now: **Open**, S_ |
| A way home at the far end | Portals, mirrors, whirlpools. | The Depths | Planned | A slide, lift or rope at each late zone (m5-late-game 3.2) |
| A person's whole house to clear | The last door after all favours. | Dullahan | Planned | See "a town that counts favours" |
| Buried chests by map | A man mends the map. | Treasure Hunting | Have | Bottles and crosses |
| A chest certain after so many | Fifty or a hundred. | Treasure Hunting | Have | Bobber by the 25th |
| Shells and clover to pick up on foot | On shores and grass. | Items (Shell), Lucky Event | **Missing, and worth it**, M | In m5-wiki, not asked yet (Beaches) _Now: **Open**, M_ |
| A wall of words that mocks whoever climbs there | For the curious. | Roslit Bay | Have | Hidden places with jokes |
| Jumping puzzles | Up ledges, over gaps. | Vertigo, Terrapin Island | Missing, small loss | Nobody jumps here, and with a camera from above it would be no pleasure |

## 13. Moving about

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| Walking, sprinting | By boots. | Accessories | Have | One pace |
| Swimming on and under the water | With breath. | Oxygen | Have a weaker form | Wading only. Diving below comes as walking on the sea bed (5.25). Swimming would need a new pose, a rule at every shore and much testing. L _Now: **Open**, L_ |
| Bars for breath, warmth, height, pressure, poison, decay | Each its own meter. | Oxygen, Temperature, Pressure, Poison, Decay | Planned | One rule instead of six (5.4) |
| Climbing ladders and ropes | On walls. | Northern Expedition | Have | Stairs, ladders and lifts of insides |
| Ropeways | Touch a post and glide. | Ziplining | Planned | As a way back in large places; to be named in 5.19 and 5.22 |
| Gliders | Thirty, from any height. | Gliders | Ours in 5.111, for looks | Seven fixed ways down inside one island each, so "sailing only" holds |
| Portals, mirrors, shells that bring one home | To set points. | Conception Conch, Mystic Mirror, Magic Mirror | Ruled out by our own rules | No fast travel, decided again 2026-12-23 |
| A whistle between known parts of a place | After its page is full. | Traveler's Whistle | Missing, small loss | Within one large place a short way back does it |
| Bicycles and cars on land | From a market. | Items (Hyperbike) | Missing, small loss | Places are 25 to 60 seconds across. A silly one could be a toy of 5.49 |
| A torpedo to hold on to | Under water. | Tidebreaker | Missing, small loss | No swimming |
| Whirlpools that take one along | Some kill, one leads to a place. | Whirlpool, Vertigo | Planned | 5.24 to 5.26 |
| Being thrown by a geyser, a wave, a sneeze | For fun. | Desolate Deep | Have | The sneeze at Emberjaw; the seventh wave (5.22) |
| Death and waking | A grey screen with a joke. | Death | Have | Soft knock-out, nothing lost. The joke is missing: one of five lines on waking. S, in passing |

## 14. Boats

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| Boats by coins and level | A small part of 350. | Boats | Have | Nine |
| Boats by feats | Mastery, quests, races. | Boats | Have a weaker form | Three odd ones. The best time at the Arches, a page of a late area and the last hunt could each give one. S to M each _Now: **Open**, S to M_ |
| Boats for money or luck | Over 190. | Boats | Ruled out by our own rules | Never sold for real money (decided); painted sails are looks (5.41) |
| Called at a dock | From anywhere if paid. | Shipwright, Spawn Boat Anywhere | Have | Every landing |
| Guests aboard | With a setting for who may sit. | Boats | Have a weaker form | Hop on, blocks hold. No "friends only" or "ask first". S _Now: **Open**, S_ |
| A figure for hard waters | Some seas eat weak boats. | Boats (Durability) | Missing, small loss | No boat is ever hurt; the Iron Nose is the one exception (5.20) |
| Submarines | To go below, hull by hull. | Mariana's Veil | Have a weaker form | A whirlpool takes any boat down instead (5.24) _Now: **Built** (the Half-Pint, 5.71)_ |
| Boats with a joke of their own | Legs, tail, faster backwards. | Clown Car, Nico | Planned | 5.50 |
| A boat in the colours of a fish | Held out to it. | Pufferfish (Boat) | Planned | 5.50 |
| Boats that are parties | Music and lights. | Boombox & Party Boat | Have a weaker form | With 5.50 and a music box of 5.49, not for money. S _Now: **Built** (5.50)_ |
| A boat passed on by sitting together | Twenty aboard earn it. | Block | **Missing, and worth it**, S (new) | A bench raft earned by whoever has sat on one with nine others for a minute. A good reason to gather _Now: **Built** (5.59)_ |
| A boat that lifts others up | With their leave. | Mew-FO | Missing, small loss |  |
| Races | Five courses, up to six at once, a push with a bar. | Boat Racing | Planned | Side by side at the Arches in 5.50. No fee, and boats keep their own speed and times |
| A push to spend in a race | Refills in 15 seconds. | Boat Racing | **Missing, and worth it**, S (new) | In the Arches only: one gust a lap, to be used when one likes. Try it with 5.50 _Now: **Open**, S_ |
| More courses, each from a person at another place | With a title and a boat. | Boat Racing | **Missing, and worth it**, M (new) | Two more: a slow, winding one through the Loose Floes, one round the crown of 5.22 _Now: **Built** (the rounds of the crown, the bells and the rope)_ |
| Small floats that hold one | Slow and silly. | Floatie | Missing, small loss | Bathtub, Barrel Raft |
| Steering sensitivity and a second way to steer | A setting. | Version History (1.93) | **Missing, and worth it**, S (new) | For thumbs. With 5.35 _Now: **Open**, S_ |

## 15. Hours, weather and sky

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| Day, night, dawn, dusk | 25 minutes. | Weather | Have | 24 |
| Seasons | Every 9.6 hours, one for all. | Weather | Have |  |
| Plain weathers | Clear, fog, wind, rain, storm. | Weather | Have |  |
| Rare ones | Eclipse, rainbow, northern lights, falling stars. | Weather | Have | All four |
| One great weather for each feast | Nine and ten times the luck. | Weather | Planned | A look for each festival (5.53), without the luck |
| Two at once | A second sky over the first. | Weather | Missing, small loss | Harder to read, more to draw. A place may have its own sky instead |
| Sky chosen by a telescope | Lenses to be found, one for each sky. | Astral Observatory | Planned | 5.51 (what One Root gives) |
| Weather for coins or fish | Totems, once each, for all. | Totems | Have | Shrines, with a rest for the whole server |
| A thing used up that calls a hunt | Whistles. | Shark Whistle | Planned | 5.5 and 5.30: a call is one of five ways |
| A machine that calls any weather, once an hour | From long service. | Weather Matrix | Ruled out by our own rules | One rest for the server, so nobody can hold the sky |
| A moon that changes | A blue one, once in ten nights. | Blue Moon | Planned | 5.28, the Moon Basin; not a rule of the whole sea yet |
| Bonus hours for coats, glitter, night fish | By chance at dawn. | Weather (Modifiers) | Missing, small loss | Our weathers do that job. One more layer would hide them |
| Weather of one place | Snowstorm, dust, brine rain. | Blizzard, Dust Storm | Planned | Drizzle End, the mist; 5.16, 5.19, 5.22 |
| A place that takes a rod's strength away | Nine tenths, until one touches lights. | Mariana's Veil (Obsidian Trench) | Ruled out by our own rules | Never weaken what a player owns (rule 5) |
| States that harm | Burning, shocked, slowed, unlucky. | Burn, Electrified (Effect) | Missing, small loss | Hazards here are lines, not clocks |
| A forecast | One person on a height tells of squalls to come. | Lookout Suzu | Have | Notice board |
| A lost day skipped by many together | All turn the sun at once. | Totems | Missing, small loss | Dawn and dusk at the shrine |
| A wind that shakes the screen | Taken out. | Removed Content (Tornado) | Ruled out by our own rules | On the list to avoid |

## 16. What happens in the sea: finds, small events, hunts, bosses

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| A shoal for five minutes | Tells where. | Fish Abundance | Have | Three at a time |
| Small lucky pools nobody announces | Two every five minutes. | Lucky Pool | Have | The drifting light, the beam; without luck |
| A chest for everybody, on the hour | Ten minutes, for whoever finds it. | Sunken Chest | Have a weaker form | Crates and maps are each player's own. One wreck washed up an hour, seen by gulls, open to all who reach it. S to M; near to m5-wiki's "rescue for everybody" _Now: **Open**, S to M_ |
| A stone or star that falls from the sky | One lies on an island, glows, holds a gem; those who come take from it. | Fallen Stars, Meteors | **Missing, and worth it**, M (new) | **A star that really comes down.** On a night of falling stars one lands on a known island, seen as a line of light and an arrow. Everybody who gets there before dawn breaks off their own piece: a part, and for the third a lamp or ornament. Today falling stars are only luck and a coat _Now: **Built** (5.62)_ |
| An eruption, an earthquake | Water glows, other fish. | Eruption, Earthquake | Have | He stirs at four, noon and eight |
| Floods, falling rocks, avalanches | One's own coat and danger. | Storm Flood, Dripstone Collapse | Planned | 5.19, 5.22, 5.25 |
| Dry basins that fill | For ten minutes. | Torrential Rain | Planned | 5.55 |
| A run of one minute through rings | Shards for prizes. | Rift | Have a weaker form | The Arches. A second kind is Fort Pretend (5.18) _Now: **Built** (the round of the crown)_ |
| Ghost ship that passes and never stops | Jump aboard, buy, leave. | Flying Dutchman | Have a weaker form | The Dawdler; the Lantern Drift of 5.26. A ship under sail with one odd shop would be a third, not needed _Now: **Built** (the Dawdler)_ |
| A hidden risk that calls hunts | Each catch adds, by rod and bait. | Disturbance | Ruled out by our own rules | Decided: hunts come by clocks and meters one can see, never by a hidden chance |
| Hunts for all near | 46 kinds. | Events | Planned | Three built (5.5), sixteen in 5.30 |
| A hunt ended by one catch | Or by the first few. | Megalodon Hunt | Ruled out by our own rules | Everybody who took part is paid |
| A hunt called by pieces won at four places | Shields fall one by one. | Skycrest, Wyvern Hunt | Planned | A deed is one of the five ways (m5-hunts) |
| Many young ones, then the old one | Each caught adds to the chance. | Baby Bloop Fish Hunt | Planned | 5.30 |
| A keepsake from a beast | Egg, trophy, title. | Eggs, Furniture | Have | Bobbers, decorations, titles; no eggs with random contents |
| Bosses with a story of blows and pauses | Floor marks, turns, lives. | Wrath of Olympus | Have | Ithmere; four more |
| A trophy for a win unhurt | Nine tenths of the health left. | Wrath of Olympus | Have | Gold trophy |
| A boss again when one likes | Ask its keeper. | Wrath of Olympus | Have | By filling the Stir or an offering |
| All beasts in a row | Twenty-five, one loss ends it. | Terminus | Planned | 5.30 |
| News of what begins, with place and time left | Icon, sound, light in the sky. | Events | Have | Hunts and boss. When things end, too: small ones of m5-wiki |
| Opting out of what others start | Headphones that keep staff events off. | Noise-Cancelling Headphones | Missing, small loss | Nothing others start here takes anything away |
| Staff who drop events on everybody | 82 of 235. | Events (Admin Events) | Ruled out by our own rules | Luck by the bucket. Within it: a guest hunt that the owner may call at a fixed hour, without luck |

## 17. The year and dated events

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| Four or five feasts a year | Autumn, winter, spring, summer, thanks, love. | Events | Planned | 5.53, the first of them; the year in m5-wiki, section 6 |
| A small world for each | Village, train, beach. | FischFright 3, Fischfest 2 | Planned | 5.53 |
| Doors to open by day in December | One a day, missed ones for money. | Fischmas 1 | Planned | 5.53: all in any order, later days free |
| Eggs or things hidden with a condition each | At noon on the arch, in rain. | Easter 1 | Planned | m5-wiki, section 6 (the Mislaid Things) |
| Knocking at doors, dressing up | Tricks and sweets. | FischFright 2 | Planned | The same, the Knocking Nights |
| A fire fed each day | Thirty steps, not in a row. | Bonfire Blake | Planned | The same, the Long Low Water |
| A money, page, bait and rod for each | Nine kinds of coin. | Events | Ruled out by our own rules | No money of its own; pages and prizes come back yearly |
| What one missed, by a wish | One old rod, free, once. | Santa's Wishkeeper, Ryusei | Planned | m5-wiki: one missed thing at the birthday. Little needed, as all comes back |
| A goal of all players everywhere | A million birds, 500 million fish. | Turkey Tim, Cults Curse | **Missing, and worth it**, M (new) | **One number for every sea:** so many fish let go, lamps lit or miles sailed in a week, on the notice board, and then something happens in all seas at once and the thing stays. We count for a sea (the Stir) and for a guild, never for all _Now: **Built** (5.62)_ |
| A shared moment at one hour | Everybody sees the same scene. | Fischmas 2, 2hollis X FISCH | Planned | 5.53; twice, twelve hours apart, for other parts of the world |
| A day before a new area with rising luck | A board that counts down. | Countdown Events/1.73 | Ruled out by our own rules | Signs in the sea instead (5.55), no countdown and no luck |
| A new area told by its story weeks before | Bones washed ashore, thickening fog. | Archaeological Hunt, Olympian Storm | Planned | 5.55 |
| Birthday of the game | A cake that gifts go into. | 2nd Anniversary | Planned | m5-wiki, section 6 |
| Events with films, toys, shops, singers | Fifteen or so. | LEGO Event, Walmart Discovered | Ruled out by our own rules | Fishly is original, money buys looks only, and nothing may vanish |
| Taking old content away | A sea, 149 fish, nine rods. | Continental Drift | Ruled out by our own rules | Never devalue progress (rule 5) |
| A feast whose old houses open again with nothing to do | Shells. | Fischmas 3 | Ruled out by our own rules | Reuse only with something new in it |
| Prizes for a pair or team in a feast | A chosen partner, shared count. | Valentides 1 | Planned | m5-wiki, section 6; without a loss when one leaves |

## 18. The aquarium

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| A tank room with income | Ten best fish, by the hour. | Personal Aquarium | Have | Same rates, better earned |
| Pays a quarter while away | Two clocks. | Personal Aquarium | Have | The same for both here |
| A press that puts in the best earners | For coins, XP or things. | Personal Aquarium | **Missing, and worth it**, S (new) | With thirteen tanks and 150 fish in the bag: "best for coins" and "best for XP" in the keeper's list _Now: **Built** (5.62)_ |
| Fish for looks only | Beside the ten. | Personal Aquarium | Have |  |
| Food for more | Three kinds. | Personal Aquarium | Have |  |
| A chest to keep fish in | Without limit. | Personal Aquarium | Missing, small loss | Decided: no store room. Tanks hold what one keeps |
| Furniture put where one likes, turned, coloured | Fifty to 150 pieces, sit on them. | Furniture | Have a weaker form | Set places in tanks, benches in halls. A few free spots on the floor for a chair, a rug, a clock that tells the game's hour, with six colours. M _Now: **Built** (5.98)_ |
| Games and music as furniture | Billiards, records, a machine. | Furniture | Have a weaker form | Draughts on the quay in 5.49; the same table and a music box for the hall. S after it _Now: **Open**, S to M_ |
| Another floor plan | For coins. | Personal Aquarium | Have | Five wings and two towers |
| Trophies | For bosses and seasons. | Furniture | Have |  |
| Visits, also from a friends' list | To anybody open. | Personal Aquarium | Have | With guest book and stickers, which they lack |
| Selling to a merchant from the tank store | All at once. | Merchant | Missing, small loss |  |

## 19. Animals

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| Animals that follow and help | 29, found by kindness, quests or luck. | Companions | Planned | 5.48, without any help |
| Meeting them | The right food, a slow step, bad weather. | Beak Bill, Silly Seal | Planned | 5.48 |
| Levels, sweets, walks for XP | Ten levels each. | Companions | Ruled out by our own rules | No powers and no duty (decided 2026-12-23) |
| Names of one's own | Seen only by oneself. | Companions | **Missing, and worth it**, S (new) | In 5.48: a name from two lists or typed for oneself only, so nothing to moderate _Now: **Built** (5.48)_ |
| Hats for animals | Fished up in certain waters, by a tiny chance. | Crazy Stylist | **Missing, and worth it**, S (new) | After 5.48: one little hat for each big area, sure by a count _Now: **Built** (5.48)_ |
| Looks for animals | For money. | Companions | Planned | 5.41 |
| Animals that steal, tug, squawk the rarity | Habits. | Nico (Companion), Plunderbeak | Planned | 5.48, "doze and react"; never a tug at the player |
| Stroking other people's animals | A press. | Companions | **Missing, and worth it**, S (new) | In 5.48: anybody near may, and it answers. Cheap and very social _Now: **Built** (5.48)_ |
| Wild animals about the place | Butterflies, birds, turtles, a walrus. | NPCs | Have a weaker form | Gulls, moths, the Dawdler's birds, bees. A cat on the quay that sits elsewhere by the hour. S _Now: **Built** (5.48)_ |

## 20. Company

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| Others in the same sea, about 15 to 24 | All can meet. | Trade Plaza | Have | 20 |
| Friends, joining them | By the platform. | New Player Filter | Have |  |
| Crews of up to 50 | Founding, ranks, emblem, invitations. | Crews | Have |  |
| A rating by month with rewards | For all members. | Crews | Have |  |
| Four boards and statues | Rating, catches, rarest, heaviest. | Crews | Have |  |
| One's crew's rod, lamp, float, boat | In its colours. | Crew Rod, Crew-ser | Have | All but the boat; a flag for any boat instead |
| Prizes for the first three crews | Never to be had again. | Crews | Have a weaker form | Trophies for fifty; no looks that only three have _Now: **Left out**: no looks that only three have_ |
| A fish hunted for points at an hour | A poster with a clock. | Crews (Bounty Showdown) | Have |  |
| A house for the crew | Shop and board. | Crews | Have | Ida's square and a shared hall |
| Fishing better side by side | A small bonus that grows with neighbours. | Gathering, Bystander | Have a weaker form | Proposed in the bible (section 10), only Good Company in 5.31. A small, steady one for everybody within a few metres. S, then `pnpm pacing` _Now: **Built** (5.108)_ |
| Chat with bubbles | And commands. | Fishing | Have | Filter, limits, blocks, reports, which the platform does there |
| Tabs for talk, events, catches | Each can be shut. | Version History (1.63) | Have a weaker form | Sea and Guild. A third for news, or a switch for great catches. S _Now: **Open**, S_ |
| Emotes | 111, 55 of them free. | Emotes | Have a weaker form | Ten. Ten more, one from each big place and hunt as the yawn is, would do much. S each _Now: **Built** (5.59)_ |
| Ways of sitting and lying | Ten and a sleep. | Emotes | Have a weaker form | One. Three more: lying on the back, legs crossed, asleep. S _Now: **Built** (5.59)_ |
| Ways of holding a fish up | Four poses. | Emotes | Have a weaker form | One; the acts of 5.47 come to it. A pose for a very heavy one, two for show. S _Now: **Built** (5.47)_ |
| Making music together | Instruments on a stage. | Underground Music Venue | Planned | 5.18 |
| Doing something that only two can | Lanterns, a bench at night. | Dove, Love Letter Long Pike | **Missing, and worth it**, S (new) | Two on one bench by night: the water before them turns another colour and a pretty fish comes for anybody. One player with a held lantern can do it too _Now: **Built** (5.59)_ |
| Playing a game with others for fun | Ball over a net, castles of sand, arcade. | Beach Volleyball Referee, Sand Castle Referee | **Missing, and worth it**, M (new) | **Beach games:** keep a ball up together on Lanternquay's south beach, and build the castle whose outline one saw for ten seconds. No stake. 5.49 has draughts, 5.18 the cannon; the long beach has nothing _Now: **Built** (5.59)_ |
| A flag where a great catch was made | With the odds, some for every server. | Fishing (Catch Flags) | Planned | 5.54, until the next dawn or dusk, no odds |
| A private sea | For money; one may skip events there. | Version History (2.11) | Ruled out by our own rules | Decided: none. Join a friend, two places kept |
| A list of seas to choose from | With who is there. | Version History (2.14) | **Missing, and worth it**, S (new) | Open question 3 of the bible. In 5.37: which seas have friends, a hunt or a boss soon, free to pick once in ten seconds _Now: **Open**, S, waits for 5.37_ |
| Calm seas for new players | Below level 50 only. | New Player Filter | **Missing, and worth it**, S (new) | In 5.37: whoever is in the guide or below level 5 comes to a sea with others like them if there is one; friends pass. And no news of great catches until the guide ends _Now: **Open**, S, waits for 5.37_ |
| Bringing friends by a link | For a pair. | Version History (1.70) | **Missing, and worth it**, S (new) | A link that asks to be friends and opens in the same sea. No reward for it _Now: **Open**, S, waits for 5.37_ |
| Blocks that hold everywhere | Trades, seats, lifting. | Version History (1.86) | Have |  |

## 21. Menus, help and settings

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| A bag that sorts and searches | By price, weight, place, coat, with signs for more and less. | Inventory | Have a weaker form | Four sorts, no search. "Show only: special, this place, new to the tank" as three buttons. S _Now: **Built** (5.88)_ |
| Favourites | Stars. | Inventory | Have |  |
| A great catch kept by itself | A setting per rarity. | Version History (1.31) | Planned | Small ones of m5-wiki |
| A wheel for eight things of one's own choice | Rods, bait, boat, menus. | Quick Access | **Missing, and worth it**, S (new) | Hold a button: eight places for rods, baits, emotes, the net. With the five saved sets of 5.32, best of all on a phone _Now: **Open**, M_ |
| Keys one can change | Only one there. | Keybinds | **Missing, and worth it**, S (new) | In 5.35; it is not named there. All keys, kept in the browser _Now: **Built** (5.62)_ |
| A list of who is here | A press. | Keybinds | Have | People |
| What works on one just now | Icons with time left; more than seventy kinds. | Status Effects | **Missing, and worth it**, S (new) | **What helps you now:** press the weather to see all that touches the next cast, in plain words: rain, shoal, beam, lullaby, food in the hall, somebody's wish, till when. We have a dozen such things and show them nowhere together _Now: **Built** (5.106)_ |
| Drinks and foods for a quarter of an hour | Six at a summer bar, potions, shells, songs. | Lagoon Lemonade (Effect), Calyra | Missing, small loss | A duty before every trip. A cup to hold, for looks, may be a toy of 5.49 |
| A page of news from the game | A paper by a man on a bench. | Henry, Version History | Planned | Small ones of m5-wiki (a paper at the notice board) |
| Lines while the game loads | Advice, jokes, a greeting by name. | Tips | **Missing, and worth it**, S (new) | Our loading shows none. The thirty true tips of the notice board and as many jokes are written already or cheap _Now: **Built** (with 5.63)_ |
| Tips where they are needed | By people. | Guide | Have | Notice board, first helm, first trap |
| A chart with names, distances, a line to follow | Coordinates by a tool. | GPS | Have | Chart and arrows |
| Hints when one tries too soon | "Not yet" with a reason. | NPCs | Have | Every refusal says why |
| A way out when one is caught | One can always begin again at home. | Death | **Missing, and worth it**, S (new) | "I am stuck" in Settings: to the nearest landing, once a minute. We have walls in insides, moving isles and tides coming _Now: **Built** (5.62)_ |
| A camera that shows a scene, can be shut off | At a first catch, at a door. | Version History (1.20) | Have | Flight with three choices |
| Size of messages | A step. | Version History (1.68) | Have | Text size |
| Less flashing | From year two. | Version History (1.79) | Have | Bite mark; more with 5.35 |
| Hide others' effects, fish or worn things | Four switches. | Version History (1.93) | **Missing, and worth it**, S (new) | "Other people's sparks: all, few, none". Also saves a slow phone. 5.49 has it for toys only _Now: **Built** (5.62)_ |
| Silence others' fishing or music | A switch. | Version History (1.58) | **Missing, and worth it**, S (new) | One more volume bar, "Others", and later one for music (5.34) _Now: **Built** (5.62)_ |
| Turn off rain, wind lines, light of events | Three switches. | Version History (1.98) | Have a weaker form | Quality levels only. With 5.35 _Now: **Built** (with 5.63: "Rain, snow and leaves" in Settings; lightning went with 5.62)_ |
| Shares and chances shown as one likes | Per cent or one in so many. | Version History (2.11) | Missing, small loss |  |
| Choosing what great catches one is told of | By rarity. | Version History (1.63) | Have a weaker form | Only for great fish that come by. S _Now: **Built** (5.62)_ |
| Help for thumbs | An extra button to cast, a simpler way to press. | Version History (1.99) | Have | Built for phones |
| Controllers | Yes, with a pointer. | Keybinds | Ruled out by our own rules | Decided: not at launch (open question 5). Mouse, keys and thumbs first |
| Other languages | By the platform's own translation. | Fisch | Ruled out by our own rules | English only at launch; the pixel font has Latin letters |
| A page to wait on while the servers change | Three balls and a small course. | Update Place | Missing, small loss | A fish that swims across a "back soon" page would be kind. S |
| Report of a fault | Outside. | Fisch | Have | "Send a note" |

## 22. Look and sound

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| A sound for a cast, water, line, end stop, splash | Seven or eight. | Fishing | Have | All made in code |
| A sound for a rare bite | Five. | Rarity | Ruled out by our own rules | As above: rarity is not told |
| A track for a place | Bought songs. | Moosewood | Planned | 5.34 and 6.3 |
| Music for a hunt or a fight | One each. | Bloop Fish Hunt | Planned | 6.3. Sounds are there |
| Rods and looks that play a tune | Thirty. | Lemonade Serenade | Missing, small loss | Constant sound was taken out at the owner's wish |
| Playing one's own songs | Paid, for all to hear. | Radio, Boombox | Ruled out by our own rules | Rights of others, and nothing to moderate it |
| A mouse pointer that fits the tool | A sword, a hammer. | Sword of Light | Missing, small loss | Our pointer is pixel art; one drawn for reeling is a day's joke |
| Reel bars dressed to match a rod | Twenty-six. | Skins | **Missing, and worth it**, M | In m5-wiki, not asked yet: the best thing to sell that changes nothing _Now: **Built** (5.61)_ |
| Throws with their own movement | Per look. | Skins | Planned | 5.31 for the last rods, others as looks in 5.41 |
| Darkness for one player only | In some fights. | Dreambreaker | Ruled out by our own rules | Inverted input and dark screens are on the list to avoid |
| Eyes, statues or lamps that follow what one does | A sign carried through three rooms. | Desolate Deep | Have | Owls, lamps, the giant's eye |
| A shadow, a beam, a ring that marks a place | From far. | Statue of Sovereignty | Have | Light shafts, foam, gulls |

## 23. Paid things and what is outside the game

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| Looks for rods | 720. | Skins | Planned | 5.41, with 5.31's gilded ones to earn |
| Trying a look on before one buys | On one's own figure, with its movement. | Version History (2.01) | Planned | 5.41, previewing; the wardrobe does it |
| Titles with colour or movement | Rainbows, letters that change. | Titles | Missing, small loss | Gold for all. Two or three metals would do, with 5.41 |
| Looks from boxes by chance | 0.1 to 45 in a hundred. | Skins (Skin Crates) | Ruled out by our own rules | No random boxes, for coins or money |
| Bundles for a week | A hundred and more. | Shop | Planned | Looks at plain prices, 6.x; the window changes, nothing is gone for ever |
| Twice the XP, better odds, sell from anywhere | Paid once. | Double XP, Appraiser's Luck | Ruled out by our own rules | Money buys looks only (rule 4) |
| A supporter's pack | Title, float, ring of light, a wave of the hand. | Supporter | **Missing, and worth it**, S (new) | A plain "thank you" set in the shop of milestone 6: title, bobber, pennant. Looks only _Now: **Open**, S, waits for the owner and a lawyer_ |
| Luck for the whole server, sold | 2 to 64 times. | Shop | Ruled out by our own rules | Rule 4 and rule 6 |
| A present of a paid thing to a friend | Yes. | Shop | Missing, small loss | After launch, if ever; brings disputes and cheats |
| Pets, bobbers and shirts to buy in the world | Toys with a code. | Bobbers | Missing, small loss | A matter for later years; never with power in it |
| Looks made by players | By vote. | Skins | Missing, small loss | Nothing players make can be shown without somebody to check it |
| A board of players' pictures in the first town | Changed by staff. | Moosewood | Missing, small loss | After photo mode: the owner hangs one picture a month. S, and work for ever |
| Staff, their ranks and rods | In play. | Fisch Staff | Missing, small loss |  |
| A community of editors | This wiki. | Pen Rod | Missing, small loss | The hidden half of our data stays hidden; a wiki will come by itself |

## 24. After everything has been caught

| What | In a sentence | Page to look at | Verdict | Where, or how |
| --- | --- | --- | --- | --- |
| Pages caught again as Shiny and glittering | Fifty pages twice more. | Achievements | Have a weaker form | Coats, Shiny and mastery to 2,500 in the book, without a count for a page. A small "n of 17 Shiny" under each page. Praise, never a door. S _Now: **Open**, S_ |
| Every rod's exam | 59 of them. | Rod Mastery | Planned | 5.31 |
| A last rod for book and rods together | Copies three others. | Masterline Rod | Planned | 5.31 |
| The hardest fight with the weakest rod | A feat. | Achievements | Planned | 5.30 and 5.54 |
| A hundred thousand without a loss | A feat. | Achievements | Ruled out by our own rules | A run that long is a chain on the player |
| Raising ever higher levels | Same two waters for 750 levels. | Guide | Ruled out by our own rules | m5-wiki: we end as wide as we begin |
| Being useful to newcomers | Not rewarded there. | Marlon Friend | **Missing, and worth it**, S (new) | Somebody at the quay who asks old hands to show a newcomer something: sit with, take aboard, light the lamp for. One line on the Tide Table; no gift changes hands _Now: **Open**, S_ |
| New small places on the old map | Cellars, gates, guests. | Snowcap Island | Planned | 5.7 to 5.11, and a new book now and then in 5.12 |
