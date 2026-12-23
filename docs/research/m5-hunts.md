# Hunts, bosses, the gauntlet, and names

Research and design for milestone 5, 2026-12-23. It builds on `m5-late-game.md` (1.9, 4, 5, 6) and `m5-gear-quests.md` (4, 5) and on the boss we have.

> **Decided by the owner after reading this (2026-12-23), and in place of what stands below where they differ:**
>
> - **Names: Set C, the prayers.** Lucere (Lanternquay), Lavere (Coral Steps), Silere (Mistmere Fen), Ardere (Emberjaw Caldera), Algere (Frostspire Reach), Fulgere (Stormcrown Isles), Canere (the Sunken Choir), Manere (the Godsdeep). Read the story table of Set A with these. No boss or hunt to come gets a name that ends in -ere: Ithmere has one already, and is not of the family.
> - **Bosses: Orrowen and Clamorne, both,** and all of them must look "really cool and epic", with effects and auras where they fit.
> - **A great fish of a hunt is kept and sold like any other,** as in Fisch, and not let go. Everybody who lands their part gets one of their own. Its price has to fit what an hour there brings, within the caps on luck and sale values.
> - **Strength counts:** a rod too weak for a great fish does not hook it. Whoever has such a rod can still do the other work of a hunt, such as lamps, anvils and windows, and is paid for that.

## 0. In short

1. **Fisch's hunts are one fish in a marked pool, and the first catch ends them.** Of the 40 or so hunts I read, only eight are marked as open to several lines at once (sharks, orcas, blue whales, three dragons, the Wyrm of Olympus and the Trench's beast). Their prize is seldom money: it is the ingredient of a great rod, and one person gets it.
2. **Our hunt is a visit.** Something great comes by at a time anybody can read, everybody near may hook it, everybody who took part is paid, and nobody can end it for the others.
3. **No hidden chance anywhere.** Every hunt begins by a clock, a full meter, a weather, a deed or a gift. Fisch has been moving the same way for a year.
4. **Sixteen hunts,** nine of them advised for players below level 41, each with one thing no other has.
5. **Hunts never knock anybody out. Bosses do.** That one line keeps the two kinds apart.
6. **Four late bosses, four verbs:** open the ground (Frostspire), sail (Stormcrown), change the water (the Choir), haul in step (the Godsdeep). None is called the last.
7. **The gauntlet is a night's dream** that takes its beasts from the same lists. Whoever adds a hunt adds a rung to it.
8. **Names:** old words the sea has half forgotten: **Lanthorn, Laver, Maunder, Smoor, Firn, Welter, Chaunt, Thole.**

## How this was read, and how far to trust it

- **Read:** the text of about 100 Fischipedia pages, one at a time with pauses, as ordinary pages. Numbers in section 1 are from them unless marked. Each address is `https://fischipedia.org/wiki/` and the name in `code`.
- **`Hunt_Fish` does not exist** under that address (404), nor do `Cthulhu` and `Terminus_Challenge`. I used `Events`, `Disturbance`, each hunt's own page, `Terminus` and `Terrapin_Island` instead.
- **The Fandom wiki refused me** (error 402), its Scylla page too. The built-in browser was at its limit of eight tabs, all in use, so I opened none and saw **no pictures**.
- **What players feel is thinly sourced.** Two searches for opinions on hunts found guides only, no player threads. "Liked" and "disliked" below rest on what the makers changed, and on guide writers. Marked *infer* where it is my own reasoning.
- Guides (Beebom, Ginx, Nerd's Chalk, Roonby, TechWiser) and the Old School RuneScape wiki were read through a summarising tool.
- **Units of work:** Ithmere is 5, Coral Steps with everything is 5.

---

# Part 1. Hunts and bosses

## a. How theirs work

### The machine behind it: `Disturbance`

- Every landed fish adds **risk** to every hunt's hidden count: 1, and more with certain rods (+1 to +11), baits, enchants and an eclipse. In full inside the hunt's own zone, a fifth elsewhere. Rods made for one hunt add up to 30 more and then double the sum.
- Every 15 to 60 seconds the game rolls a number up to the hunt's limit. Below the risk, the hunt begins. So **the count is a chance, not a meter,** and it is never shown.
- When one begins, the others lose a quarter of theirs. Only one starts at a time.
- *Infer,* from those rules, for a fish every 20 seconds inside the zone, in minutes until it comes on average:

| Limit (example) | 1 player, plain rod | 1 player, +3 rod | 5 players, +3 | 20 players, +3 |
| --- | --- | --- | --- | --- |
| 5,000 (sharks) | 59 | 21 | 9 | 4 |
| 10,000 (Mossjaw) | 83 | 30 | 13 | 6 |
| 15,000 (Megalodon) | 102 | 37 | 16 | 8 |
| 50,000 (Olympus) | 187 | 68 | 29 | 14 |
| 100,000 (Leviathan) | 264 | 97 | 41 | 20 |

**What came before was worse.** Guides say players skipped days with bought totems by the thousand and saw nothing. The system came in version 1.69; totems that skip days no longer start most hunts.

### The hunts

"One" means that the first catch ends it. XP is for the landed fish.

| Hunt | Where | How it begins | Stays | What one does | What it pays |
| --- | --- | --- | --- | --- | --- |
| `Shark_Hunt` | Random spot at sea | Risk 5,000; a whistle; 1 in 11 of the shoal events | Until caught | Fish in the circle. Several may hook, the first to land it ends it | Title; 15% are a greater shark |
| `Megalodon_Hunt` | Behind Ancient Isle, red cloud | Risk 15,000; totem 80,000 | 15 min | One. In the fight it takes 25% of progress | 15,000 XP, about 27,000 coins, 5% an egg, title for three |
| Phantom Megalodon | Same | Only in an eclipse on a real weekend | 15 min | One | A fish that cannot be had otherwise |
| `Kraken_Hunt` | Atlantis, the whole pool | Risk 12,000; totem 80,000 | 15 min | One. Throws the bar aside for a second. Another totem turns it into its elder form for 6 min | 20,000 XP, 24,000 coins, 5% egg |
| `Scylla_Hunt` | Fifth layer of the Veil | Risk 7,500; totem 100,000 | 15 min | One. Bites: 30% of progress, bar smaller for 15 s | 16,000 XP |
| `Mossjaw_Hunt` | Temple behind five puzzles | Risk 10,000; 1 in 10 is the Elder | 10 min | One. The bar stops obeying for 1.8 s | 13,000 XP; an Elder is part of a rod for 2.5 million |
| `Leviathan_Hunt` | The Sanctum | Risk 100,000, or five very rare fish on stands; 1 in 10 is the Profane one | 20 min | One. Whips: 35% of progress, bar 70% smaller | 20,000 and 25,000 XP |
| Colossal dragons (three) | Two caverns | Risk 6,000, 15,000, 30,000; totem | 15 min | **Several may hook.** A pulse gives progress, then takes more | 12,000 to 16,000 XP |
| `Frostwyrm_Hunt` | A pine cave | Risk 24,000, in winter 6,000 | 15 min | One. Freezes the bar | 25,000 XP, 41,000 coins |
| `Orca_Migration` | North to south across the sea | Every hour | 15 min | **Five orcas, several hooked at once** | 5% egg each |
| `Blue_Whale_Migration`, Moby | Another path each time | 1 in 5 when rain begins | Until the edge | Two whales. Moby in 1 of 5, then 15% in place of a whale | 7,500 XP, about 5,600 coins |
| `Narwhal_Hunt`, Beluga, `Dreadfin_Hunt`, `Mosslurker_Hunt` | At sea | Every 3 to 4 hours **on all servers at once** | 15 min | A stock shared by the whole world: 500 to 3,500 fish, then it is over | A top-tier fish |
| `Megamouth_Shark_Hunt` | Wanders the sea at night | More likely the more krill is used | 15 min | **Come slowly, or it swims away** | 13,500 XP |
| `Rotbloom_Hunt` | Poisoned grove | Risk 5,000 | 10 min | It hides after 20 s; **pick mushrooms to bring it up again** | 47,000 XP |
| `Flower_Guardian_Hunt` | Garden | Risk 10,000 or 2% a flower | 10 min | The pool moves about | A flower that becomes a rod |
| `Terrosunder_Hunt` | Desert | With a sandstorm | 5 min | Fish near it; too near is death. Sand covers the screen | 22,000 XP |
| `Monstrous_Cusk_Hunt` | Crevice in the Deep | Risk 1,000, more for rarer fish | 10 min | **Shoot it in the head to drive it up, then hook it above** | 22,000 XP |
| `Bloop_Fish_Hunt` | At sea | After its young one | 30 min | A wall keeps out who did not help call it. A meter of the line's strength. **Whoever fails to land it in time dies** | 21,000 XP |
| `Skolopendra_Hunt` | The Trench | After 4 to 6 of one fish | Until caught | Several may hook, one wins | Ends the place's own penalty |
| `Abaia_Hunt` | Sky island | Fish burnt in a squall, after ten crystals | 10 min | **Fish up four barriers in four places first.** One | Part of a rod |

### The five of Olympus and the Devil

All in `Wrath_of_Olympus`. Each comes at a risk of 50,000 or surely by a deed, stays 15 minutes, and one catch ends it. Only the Wyrm's page says that several may hook it.

| Hunt | The sure way | What it does on the bar | XP |
| --- | --- | --- | --- |
| Legionnaire Lamprey | 25 clean catches in War Surge | Sword from below, arrow from the side, spear from above | 28,000 |
| Helios Sunray | 25 Legendary fish in Solar Chorus | A harp that drops, a beam | 18,500 |
| Tidecrasher Archon | 25 fish in one of two coats in Storm Flood, or 100 out of whirlpools | Zigzag orb, trident, a wave over half the bar | 24,500 |
| Kerauno Wyrm | 25 fish in a storm made by its rod while the pool is charged | Orbs, lightning | 48,500 |
| Styx Angler | 15 dark wisps in Soul Scourge. **Until 1.87.3 it was 8% a wisp** | Wisps that widen or narrow the bar, a beam | 38,500 |
| `Olympian_Devil` | Wake five statues, one in each layer with that layer's rod, by anybody | All of the above and the Kraken's throw | 48,000 |

After the first catch comes a **fight to survive** for a set time; that breaks the seal to the next layer. It can be played again at any time for a trophy with nine tenths of health left. When the Devil is landed the way opens **for everybody on the server.** Its price was raised after release.

### Boss encounters

| Encounter | How it goes | Loses | Pays |
| --- | --- | --- | --- |
| Scylla's hall (`Veil_of_the_Forsaken`) | A minute's puzzle, then several players: carry three parts of a great crossbow round the hall under fireballs, 10 minutes | Parts are lost in the water; out of time, start again at the puzzle | Whoever brought **one part** gets the way in for good, and never meets it again |
| Cthulhu (Beebom, Ginx; not on the wiki's current pages) | From level 200 or 250, the guides differ. Two or more players. Six colours of health; light a torch in the matching colour on platforms and throw fire | Not told | The way to the Second Sea, which was **taken out of the game** in 1.47. I found no page that says whether the fight still exists |
| `Permafrost_Hydra` (December 2026) | A hunt, not an encounter: three flames, each a 0.67% find in the lava volcano, on three stands. Stays until caught. One | - | **0 XP** on its page; about 51,000 coins |
| `Terminus` | 25 beasts in a fixed order, only their reel fights; control comes back between them, bait is not used up. One loss ends it | Everything | A lantern and a better harpoon rod. TechWiser calls it the hardest task of that rod |

**The owner's list differs from the wiki in places:** the Devil is called by statues, not by a ritual in a volcano; and sharks, whales and narwhals come by clock or chance rather than by server age.

### What works, what does not

| Liked, or kept and copied by them (*infer* unless said) | Disliked, or changed |
| --- | --- |
| The beast is seen before it is hooked | One happy person, nineteen spectators. The Bloop had to be given a wall against outsiders |
| Several may hook, in the newest and at the dragons | Waiting on chance: wisps from 8% to certain, whales four times likelier, totems from 2.5 million to 80,000 |
| A sure way beside the slow one | "1 in 10 is the better one", and rods are made of the better one. *Infer:* ten hunts, each with one winner |
| Something to do before the hook: shoot, pick, fish up barriers | Eclipse, real weekend and hunt all at once |
| Attacks announced for about a second | Scylla had no sign for its bite at first (added a few versions later), and an effect that flickered (removed later) |
| Coming slowly to a shy animal | Losing the whole run at the 24th of 25; death for being too slow |
| Migrations by the clock: everybody can plan | A stock shared by the world: gone if you come late |
| Players say who called it (added 1.99) | Beasts that left when nobody stood near (removed 1.99) |

**One other game does what we want.** In Old School RuneScape a storm spirit is fought by *fishing* (`oldschool.runescape.wiki/w/Tempoross`): one to forty players, a button to begin alone, no damage at all, many kinds of work (fish, load, douse, mend) that all give points, prizes by one's own points. Its fault: a lost fight pays nothing.

---

## b. Our hunt system

### b.1 The idea in one paragraph

**A great fish comes to visit.** The server is told that something is about, and where. One goes there on foot or by boat, sees it, hooks it, and has one's own share. It stays its time whoever lands it, is let go again, and comes back another day. Its page fills, its young one follows you home, and on the way you met the others.

To players I would call it a **sighting** ("A sighting off Coral Steps!"), since nothing is killed. In the code it is a hunt.

### b.2 How a hunt begins: five ways, all certain

| Way | How | Numbers to begin with |
| --- | --- | --- |
| **Clock** | One rota for all servers, from the time alone, as the season is. One slot every **20 minutes,** seven hunts in turn | Each comes back every 140 minutes. 72 slots a day do not divide by 7, so somebody who plays the same 20 minutes each day meets all seven in seven days |
| **Meter** | Catches in an area fill it, shown like the Stir. **Full means now** | 120 catches for one player, 70 for each other. Alone about an hour, four together about 40 minutes |
| **Weather** | The first time that weather comes after a rest. Fog can be bought at a shrine, so nobody waits for nothing | Rest 60 minutes |
| **Deed** | Something already in the game done a set number of times by anybody: the lullaby sung to its end, three lamps set in windows | - |
| **Gift** | A fish or coins laid down at the place. The giver is named | Rest 45 minutes; price about ten minutes of that area's fishing |

- **At most two hunts in a sea at once, never two in one area, and none where a boss is awake.** One that is due waits its turn and the board says so.
- No bait, rod or charm brings them sooner, apart from the boss rod already planned. A rod per hunt is a tax.
- **The notice board gets a page, "Sightings":** the next three of the clock with place and time, the meters, what weather would bring something. The Pocket Almanac shows the same.

### b.3 How it is seen from far away on a picture 15 to 40 m wide

In the order a player meets them:

1. **A line of news** for the whole sea, with the place and never the kind: *"Something long is coming round Lanternquay."* A setting chooses: everywhere, only where I am, never. Nobody below level 3 is told, so that the first catch is not talked over.
2. **The chart** shows a mark that moves, and its path as dots if it has one.
3. **The arrows** aboard get one more, with the distance. On land an arrow stands at the edge of the picture from 60 m.
4. **The sea says so at 60 to 40 m:** lines of wake that all come from one side, water of another colour, gulls, a sound that grows and is written too.
5. **The lookouts** that the owner has chosen: from a lookout the camera follows the path. The smaller scale at the helm helps twice as much here.
6. **The beast itself:** first a shadow longer than the picture is wide, then a back, then an eye.

### b.4 What the page is told, and what it is not

- The shared state holds: a number for the visit, where it is on its path and since when, its stage, how much strength is left, how many lines are on it. **No name, no size, no coat.**
- The number of its model is sent only to pages within 60 m, or when it surfaces. That much everybody present can see anyway.
- Name, measure and coat come with the card at landing. Whoever has landed it before sees its name from the start, the rule the guild's bounty already has.
- How it fights stays in the secret half, and the seed of a fight is sent as for any fish.

### b.5 How it moves

- A path is a list of corners in the data; where the beast is follows from the time since it began, by one function in `packages/shared` that page and room both use. **Nothing is sent while it swims.** The Dawdler and the shoals do this today.
- Speed 0.5 to 1.5 m a second. A cast reaches 9 m; with a body 10 m across, somebody who stands still has it in reach for at most 19 seconds at 1.5 m a second and nearly a minute at half a metre. Paths therefore pass every good standing place, and slow down there. Once hooked, a line stays on wherever it swims.
- It turns only at corners, by steps of 45 degrees, so it can be drawn as Ithmere's lengths of body are.

### b.6 How several people hook the same beast

Two forms. Each hunt has one.

| | **One each** | **All on one** |
| --- | --- | --- |
| For | Beasts that are many, or carry many things | One great body |
| Hooking | A bobber in its circle takes at once, no wait | The same |
| The fight | **One's own, with the reel fight we have,** 20 to 40 seconds | The boss's line: hold your grip, everybody drains one strength |
| Losing | Throw again, as often as one likes while it stays | The line snaps, throw again after 2.5 seconds |
| Done when | You have landed yours. More casts bring ordinary fish, which bite after 0.8 of the wait in its wake | Its strength is gone; everybody who helped lands it in the same moment |
| Server | Nothing new | The boss's 20 steps a second while anybody has a line on it |
| Best for | Low levels, phones, latecomers, a lone player | Company |

**Strength grows as Ithmere's does:** 0.8 of a share for one player, 0.65 for each more, counted by lines out in the last half minute. With a share of 75 seconds one player pulls for about 60, five for 51, twenty for 49.

**Weight is no wall.** A rod's Strength decides which species it can hook (decided). I propose that great fish ask for none, only for a rod the water takes (lava). Control and Calm help. Otherwise the early hunts would be closed to exactly the players they are for.

### b.7 Sharing fairly

1. **Everybody gets their own.** Nobody's catch takes anything from another.
2. **Helped** means: landed yours; or pulled for 15 seconds; or did one of its jobs (a lamp, a rope, an anvil). Any one is enough.
3. **Paid once a visit,** by the area of the hunt: about **ten minutes of that area's target in coins and in XP.** A visit takes five to eight minutes with the way there.
4. **Got away:** a quarter of it for who helped, and the next meter starts a third full.
5. **The beast is let go.** It is never in the bag, never sold and never traded, so no price, bag or hall is upset. What stays:

| Landing | What one gets, always the same and always certain |
| --- | --- |
| 1st | Its page in the book, with its measure and the names of who was there |
| 3rd | **Its young one,** which follows you home into the hall: a fish of its own shape. It earns nothing and cannot be given away |
| 7th | Its own thing: a bobber, a hat, a lamp for the boat, a decoration |
| One visit in ten | It wears a coat, and **the next fish each helper lands wears that coat.** By the tenth visit you help at, at the latest |

### b.8 One player, twenty, on foot, by boat, on a phone

- **One:** every hunt can be landed alone. Where a job needs two hands, a townsperson, a rope on a post or a slower beast stands in. The clock runs on an empty server too.
- **Twenty:** more strength, more jobs open at once, a circle 10 m across with room to stand at 60 m of shore. Lines never tangle. Others' lines are drawn thinner.
- **On foot:** each hunt near land has at least two standing places of 6 m, and the news names the nearer. Those of the open sea say so.
- **By boat:** one lies still to fish, as decided. Paths leave room for 20 boats and never cross a dock. **No hunt tows a boat; that is the Weatherback's own.** Somebody without a boat rides along with others or fishes one of the land ones.
- **A phone:** one thumb, nothing to aim at sideways, marks and jobs as buttons, at most one beast in the picture, its body within 4,000 triangles, sparks halved. Sounds are written.
- **Connection lost:** the line is in; back within 20 seconds one is as before. What one has done counts.

### b.9 What it costs the server

- Two hunts are two small records, written when a stage changes and once a second while strength falls. Ithmere with twenty fighters took 2.2% of the time typically and 4.5% at most, at 0.4 kB a second each (`docs/results.md`). A hunt of the second form is that at the worst; the first form costs no more than twenty people fishing.
- One count for each player and hunt in the database, written at landing. No picture, no history.

### b.10 Scripts

- There is little to win by staying: one payment a visit, at another place each time, and no fish to sell.
- Each has a thing to do that changes: a lamp that must be lit, a window that opens, a side to change to. The room's quiet watch of presses covers the reel.
- Helping needs a landing, 15 seconds of real grip or a job, checked by the room. Standing there does not count.
- A script that fills a meter does the server a favour. A player's catches count at most twice a minute.
- Prizes cannot be traded, so a second account is worth nothing.

### b.11 How it fits what we have

| Rule or system | How |
| --- | --- |
| Luck at most 2 times | Hunts give **no luck at all.** The sooner bite in the wake never adds up with shoal, light or lullaby; the best counts |
| Coins and pacing | *Infer:* somebody who does nothing but follow hunts, three an hour, earns about a sixth more than by fishing. Run `pnpm pacing` and `pnpm economy` before numbers are fixed |
| Guild points | 20 for each hunt landed, the first time in a week for each kind. A boss gives 50. The weekly limit of 2,000 stands |
| The book | A page **Great Fish** with an outline for each. It counts for no area's page: Fisch had to take a beast off a page five days after release |
| Weekly jobs | Two kinds more: "Land a great fish" and "Help at two sightings". Any will do, never one by name |
| Boss meter | A hunt landed in an area counts as ten catches for its boss |
| Trading, bag, halls | Untouched, but for the young ones |
| Shrines | The gifts are shrine gifts: same bowl, same rest, same news |

### b.12 A hunt as data

```ts
interface Hunt {
  id: string; area: AreaId; level: number;          // level is advice, never a lock
  begins: Clock | Meter | Weather | Deed | Gift;
  where: { path: Corner[]; speed: number } | { spot: Corner };
  stays: number;                                    // seconds
  form: 'each' | 'together';
  thing: ThingId;                                   // the one thing, with its own numbers
  model: number; signs: Sign[];                     // what shows and sounds from afar
  words: { news: string; book: string[] };          // no word that names the kind
  prizes: { young: string; seventh: Gives };
  dream: Dream;                                     // its short form for the gauntlet
}
// secret half: strength, tempo, behaviours, attacks on the bar, seconds between them
```

**An honest word on "as data".** Time, path, look, prizes, numbers and words are data. The *one thing* is code: a small module with a page side and a room side. Sixteen hunts need about fourteen of them. A new hunt that uses a thing we have costs a model and a page of data; one with a new thing costs that module as well. The checker asks for the dream form, so the gauntlet can never be forgotten.

`pnpm hunt` plays each with stand-ins, alone and with five and twenty, as `pnpm boss` does.

---

## c. Sixteen hunts

**Nine are advised below level 41, eight of them below 26.** None is locked by level; only Slowburn asks for a certain rod, and there the anvils need none. Work is in units. "Each" and "All" are the two forms.

| # | Name | Place | Advised | Begins | Stays | Form | Its one thing | Work |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **The Long Lantern** | Lanternquay, all round | 1 | Clock | 10 min | Each | It comes to you | 0.8 |
| 2 | **Old Douse** | Lanternquay, the quay | 5 | Meter | 8 min | All | It puts out lamps; light one and it comes | 1.0 |
| 3 | **The Odd Guest** | A small isle, another each time | 8 | Clock | 10 min | Each | It has taken on the ways of the place | 0.5 |
| 4 | **The Hum Below** | Open sea, edge to edge | 10 | Clock | 14 min | All, in three meetings | Sail ahead and wait for it | 0.9 |
| 5 | **The Stairgoer** | Coral Steps' pools | 12 | Meter | 8 min | All | It climbs, and so do you | 1.1 |
| 6 | **Yawnshell** | Coral Steps' lagoon | 15 | Clock | 8 min | All | Fish into its yawn | 0.7 |
| 7 | **Nobody's Ship** | Open sea in fog | 22 | Weather: fog | 12 min | All | It pretends to be a ship | 1.1 |
| 8 | **The Ash Flight** | Caldera, the Warm Shore | 25, any rod | Deed: every third lullaby | 3 min | Each | Yours turns to stone | 0.8 |
| 9 | **The House That Left** | Mistmere Fen | 35 | Deed: three lamps while the bell rings | 8 min | Each | Cast through a lit window | 0.9 |
| 10 | **The Quarrel** | Far open sea | 45 | Meter of the sea | 10 min | All | Two of them. Choose | 1.0 |
| 11 | **Slowburn** | Caldera, the Slowfire | 60 | Meter | 8 min | All | Hammers and rods in turn | 1.0 |
| 12 | **The Walking Light** | Frostspire, the lake | 95 | Clock | 6 min | Each | Be at a window as it passes | 0.7 |
| 13 | **Bergback** | The Loose Floes | 105 | Weather: wind | 10 min | All | Pull from two sides | 1.1 |
| 14 | **The Stray Point** | Off Stormcrown | 140 | Clock | 12 min | All | Let the line go slack | 0.9 |
| 15 | **The Empty Robes** | The Choir's nave | 185 | Clock | 5 min | Each | Walk in step with it | 0.7 |
| 16 | **What Took the Sinker** | Godsdeep, the hole | 240 | Gift | 10 min | All | Find how deep it is | 1.0 |

The seven of the clock are 1, 3, 4, 6, 12, 14, 15. Together 14.2 units.

**1. The Long Lantern.** An eel 60 m long made of knots of light, like a string of paper lanterns that somebody let go of. It goes once round the island close to the shore, under both docks, along the beach and past the wood, so that **whoever stands anywhere at the water has it before them.** Each player takes one lantern off its back; that one goes out for all to see, and when half are out it is only a dim eel, and sinks. The first great thing a new player sees, on foot, in the first evening. *Alone:* it has fewer lanterns. *7th:* a paper lantern for the back.

**2. Old Douse.** A ray as black as a cellar that dislikes lamps. It comes along the old quay and each lamp dies as it passes. Dark water cannot be fished, it is simply not there. **Whoever lights a lamp on a post brings it to that post.** So a few light lamps, and the others fish where the light is; light two at once and it cannot decide, and lies between them for ten seconds. *Alone:* light, walk to the next stand, throw. *7th:* a snuffer to wear.

**3. The Odd Guest.** One round, polite fish as big as a cart that is on a tour of the small isles, and at each it wants to belong: shut on Kettle Rock like a lid, asleep in the Orchard, seen from below on Skyglass. **It fights by the rule of the isle it is on.** It is a reason to go to places one had finished. *7th:* a small suitcase for the hall.

**4. The Hum Below.** A whale one never sees whole. It crosses about 1,200 m of sea in 14 minutes (1.4 m a second; a Rowboat does 4) and hums: rings on the water, closer together the nearer it is. **Three bells hang in the weed on its back, and it has to be met three times:** sail ahead, lie still, throw as it passes, sail ahead again. With three boats each takes one. *Alone,* with a Rowboat, the path has a bend where one can cut across. *7th:* a hum for the boat's bell.

**5. The Stairgoer.** An octopus with a stair for a crown that wants to be at the top before the hour strikes. It lies in the lowest pool, is worn down a quarter, and hauls itself up the fall into the next. **Everybody runs up beside it.** In each pool it has 90 seconds; if it is not tired by then it slides down one step, never further. Landed in the top pool, it sits there a minute with its chin on the rim. *7th:* the crown.

**6. Yawnshell.** A clam as big as a cottage out in the lagoon. Every 40 seconds it yawns, slowly, for 12. **Casts count only inside the yawn,** and whoever still holds as it shuts loses the line. Between yawns it sleeps and the row of anglers waits together. In the end it gives up its pearl to be looked at and shuts for the day. The easiest to understand. *7th:* a bed shaped like it.

**7. Nobody's Ship.** In fog a lamp, a mast, somebody at the rail. The arrow says "Ship". It answers a bell with a bell. **It is an anglerfish as large as a galleon, and the ship is its lure.** Coming near slowly, one notices that the man at the rail never moves. Whoever rings their bell three times makes it answer and open; then every line goes into the mouth. If it is hooked before it opens it dives and comes up 80 m off, once. It never eats anybody: it only wants company. *7th:* a ship in a very large bottle.

**8. The Ash Flight.** When the giant has been sung to sleep for the third time he sighs properly, and out of his nose comes a flight of forty glowing rays that glide down over the Warm Shore. They cool. **Hook one and you have about 25 seconds until it is stone.** Landed in time, it counts. Too late, you have a stone ray, which is yours to stand in the hall: losing gives the nicest garden ornament in the game. Any rod, since they fall into the sea. *7th:* wings of ash.

**9. The House That Left.** While the spirit bell rings, set three lamps in the windows of the drowned street. Then a house gets up. It stands on something with many knees that has slept under it, and walks down the lane. **Its six windows light and go dark; a cast through a lit one takes hold** (the page helps by a mark at the window, the room decides). What comes out is a doorkeeper, one for each guest. Then the house sits down somewhere else, and stays there until the next time. *7th:* a doorknocker.

**10. The Quarrel.** Two sea serpents, one brown, one grey, have been fighting over the same shoal for a hundred years and are knotted. Each has its own strength. **If one falls more than a fifth behind the other, the strong one gives it a bite of its own, and it recovers.** So people must look and change sides. *Alone:* one side at a time, by turns, with a longer rope of patience. When both are tired they notice that the knot is gone, and are embarrassed. *7th:* a knot to wear.

**11. Slowburn.** An eel of lava with a crust. As it cools the crust shuts and no hook holds. **Two people at two anvils in turn, one stroke each, shake the crust off** (alone, one anvil and Tam Wicket at the other); then it glows for 15 seconds and the heat-proof rods work. Whoever has no such rod is needed at the anvils and is paid the same. *7th:* a poker as a back piece.

**12. The Walking Light.** Under the whole lake goes one lit shadow, slowly, as somebody goes through a house at night with a candle. **Rub a window ahead of it, saw, be there.** The ice sings before it. Each may have it once; twenty people make a chain of windows and can see it all the way. *7th:* a candlestick that lights when snow falls.

**13. Bergback.** When the wind blows, one floe is not a floe. An animal with an iceberg on its back pushes through the others. **It can only be held by lines from two sides at once,** and turns to whichever is weaker, so people have to spread over the floes. *Alone:* an ice anchor on a rope is the other side, and it has to be set again each time it turns. At last the ice slides off its back and there is something small, pink and relieved. *7th:* a lump of ice for one's drink, that is, the hall's coldest lamp.

**14. The Stray Point.** One gold point of the crown stands outside the ring today. A crab wears it. **The point draws lightning every 20 seconds; whoever's line is taut at that moment lets go of the fish.** The point hums louder and shows three marks, and one lets go of the button and drifts with it for a breath. Everybody letting go together is the picture of this one. *7th:* a crown one size too small.

**15. The Empty Robes.** At the fifth change of song a line of robes with nobody in them comes down the nave, candles and all, and a fish swims in each hood. **It takes no notice of anglers, unless one walks beside it for eight steps in time.** Then one hood turns to you, and yours can be fished in the next pool. On a phone: eight presses with the drum, no steering. *7th:* a robe.

**16. What Took the Sinker.** The clerk of depths has lost a sinker as big as a barrel. Lay down a fish from any other sea as bait, and something takes the great line. **It lies at one of five depths and changes every half minute. A line at its depth trembles, one next to it twitches, the others hang.** People call out marks (a button says "Here!"). *Alone:* two lines, one in each hand, by means of a post. What it is stays the only untold thing: the page shows an eye, and a sinker. *7th:* the sinker, for the hall.

### What to watch in them

- 1, 2, 5, 9 and 15 move past places where people already stand. Check that they block nobody's usual fishing.
- 8 is short by nature. It must be said a minute before ("He has drawn a deep breath").
- 6 and 1 are nearest to things others have done (a clam, an eel). Their one thing carries them; the look must be ours.
- Sounds carry 4, 12, 14 and 16. Each has a drawn sign that says the same.

---

## d. Boss encounters

### d.1 Hunt or boss

| | Hunt | Boss |
| --- | --- | --- |
| Where | In waters everybody uses | A place of its own that opens for it |
| How often | Several an hour somewhere | About every hour or two in its area, if it is fished |
| Length | 3 to 14 min, mostly waiting and walking | 6 to 12 min, no pause |
| Danger | None | Three flames, knocked out, back in seconds |
| Stages | One thing, repeated | Three to six, each teaches the next |
| Pays | 10 minutes' worth | About half an hour's worth, as Ithmere does (6,000 of 11,700 coins an hour) |
| Own rod | Never | After six to eight wins, for certain |

The late-game study wrote "an hour's worth, as Ithmere's was". Today's numbers say half an hour; I would keep to that: 34,000, 80,000, 187,000 and 405,000 coins.

### d.2 Five fights, five verbs

| | Ithmere | **Orrowen** | **The Weatherback** | **Clamorne** | **The One Still on the Line** |
| --- | --- | --- | --- | --- | --- |
| Area | Mistmere Fen | Frostspire | Stormcrown | The Sunken Choir | The Godsdeep |
| It is | A serpent with faces | A forest under the floor | A weather | A bell that walks | A fish as old as the sea |
| One does it by | **Dodging** | **Opening and shutting the ground** | **Sailing** | **Changing the water** | **Hauling in step** |
| Where one looks | At its face | Down, through the ice | Ahead, over the bow | At the height of the water | At each other |
| New on the bar | Whirl, beam, hands | Frost: the bar is slower where it has lingered | Gust, charge | Echo: your own presses of two seconds ago push the bar again | One from each sea |
| New on the ground | Circles, lanes, halves | Marks that leave trees; floes | None ashore; a line of foam | Rings that run outward | Bars, a beat, stillness |
| Mood | Eerie | Hushed, then bright | Wild and merry | Solemn, then very funny | Quiet, huge, tender |
| Ends with | A face gone back to moonlight | A bow | It rains upward | A new house | A hook taken out |
| Work | 5 (built) | 5.5 | 6 | 5.5 | 6.5 |

### d.3 Frostspire: two designs

**A, recommended: Orrowen, the Hart Under the Ice.** Below the lake sleeps something with the head of a stag and a body that goes on like a fish's for longer than the lake is wide. Its antlers are the reason why trees of ice stand on some winters' lakes. One light burns in its chest and can be seen through the floor.

- **Called:** the lamp in the hand draws it. **Every third time the lamp is lit,** it comes to look. That makes one meter for the whole area. The lamp should then need about 80 catches for one and 50 for each other, not 150.
- **Where:** the frozen lake in the Rib Hall. Its floor is the fight.

| Stage | What happens | What one does |
| --- | --- | --- |
| 1. **Under the glass** (1 min) | A light wanders beneath white ice | Rub the snow away, see it come, saw at the right place, throw when it lies under your hole |
| 2. **The wood** (2 min, by turns with the line) | Antlers break up through marked rounds and stay standing, a white wood. Holes behind them freeze over | It charges in a lane at whoever holds up a lamp. **Stand so that its own charge breaks the trees,** and holes are open again |
| 3. **The thaw** (2 min) | The lake breaks into nine floes that drift | Step across before the gap opens; keep near enough together that lines reach. Falling in costs a flame and one is lifted on to the next floe |
| 4. **The bow** (1 min) | It stands up through the middle, higher than the ribs, everybody's lamps hung in its antlers | All on the line, the frost on the bar at its thickest. Then it lowers its head |

- *Alone:* four holes instead of eight, one tree at a time, floes that stay together. *Lost:* the lake heals and the light goes home. *Prizes:* tines, 12 for its rod; a coat like breath on a window; antlers to wear; a statue whose light can be seen through the tank's floor.
- **Why A:** it asks for exactly what the area taught (rub, look, saw), the camera looks down anyway, and it is the most beautiful picture we can draw with a fixed view: a great light under one's own feet.
- **Risk:** a floor that changes for all at once, on page and in room. Raftmarket's stalls and the Fen's old streets did parts of it. Try three floes and one tree with stand-ins first.

**B: Pallimoth, the Moth of the High Lamp.** A moth of snow, its wings all northern lights, as wide as the hand is long. It comes to the lit lantern and drinks it. The camera cannot look up, so **one never sees it but as a shadow on the snow and as a reflection in the pool of melted sky, and it is hooked by casting at the reflection.** One leads it: five fingertips, five braziers; it goes to the brightest. Good: unlike anything, and made for our camera. Against: the palm holds few people, and a shadow is hard to love. **Keep it for a later addition to Frostspire.** Work 5.

### d.4 Stormcrown: the Weatherback, as decided

Design A of section 6.1 of the late-game study stands: the calm, the tow, loose, it takes off. What I would add:

- **Three boats first:** a grey plate that tows, `pnpm load boats` with it, on a phone. If 20 boats in one water are too many, the disc holds eight and guests fill the decks.
- **It uses the hunt's news, arrow and chart,** which exist by then. It is a boss on a path.
- **The story:** Welter, who will not lie down, keeps it as others keep a cat.
- Its title in the news should be "the storm's own beast", never "second boss".

### d.5 The Sunken Choir: two designs

**A, recommended: Clamorne, the Bell That Walks.** The city's greatest bell is missing. That is the missing note. A hermit crab of the old sort, high as a house and shy, has moved into it. When it takes fright it draws in its legs and the bell strikes, **and at each stroke the water of the nave changes floors.**

- **Called:** catches in the city, about 240 for one and 140 for each other. The stone singers stop one after another as it fills, 24 of them, so one hears how near it is.

| Stage | What happens | What one does |
| --- | --- | --- |
| 1. **Low water** (1.5 min) | It walks up the dry nave. Each stroke sends a ring of sound out over the floor | Stand behind a stone singer as the ring passes. Catch hold of one of four bell ropes that drag behind it and tie it to a pillar |
| 2. **High water** (1.5 min) | The nave fills; everybody is lifted on to the galleries. It tugs at the ropes | Fish down from both sides. On the bar comes the **echo**: what you pressed two seconds ago pushes again. Press calmly and there is little echo |
| 3. **Muffled** (1 min) | It sits under its bell like a cup on a saucer, and one voice after another sounds from inside | Go to the pool with that voice's strokes (one to four) and answer. With four or more players all four at once |
| 4. **Out** (1 min) | It leaves the bell and runs, pink, soft and mortified, through a nave with the water at knee height, looking for something to put on | **Lower the founder's new bell over it.** All pull one rope, the last haul of the line |

- 1 and 2 alternate twice. *Alone:* two ropes, one voice at a time, the verger holds the gallery door.
- **Why it comes again:** it outgrows every bell. *Lost:* it finds the old bell, sighs, and goes back under the square.
- *Prizes:* bell shards; a coat that shines like bronze and sounds when held up; a bell to wear as a hat; a small statue that rings at the change of song.
- **Why A:** it lives by the one thing the area must have anyway, the water that moves; it has a body and eyes; it answers the missing note; and it makes people laugh after a hundred hours of awe.
- **Risk:** twenty people lifted up at once. The Choir's water has to be built and calm before the boss.

**B: Fenestrel, the Light in the Rose.** A fish of coloured glass light. It has no body: it is what the sun and the great window throw on the floor, and it swims over walls, steps and people. **It can be hooked only where its light falls on water,** so shutters are turned to lead it over the pool; a pane goes dark with each stage, told by shape as well as colour. Good: hardly any model, perfect for our camera. Against: nothing to touch, and the floor's shader has to stay crisp. **Keep it for a later addition.** Work 4.

### d.6 The Godsdeep: the One Still on the Line, as decided

Design A of section 6.2 stands, as **this area's climax.** Changes:

- **The two tellings of the story are joined.** One study has a god asleep over a rod, the other a god who was never sent to bed. Both are true: **Thole saw all the others to bed, sat down with a line to wait for morning, and nods, and wakes, and nods. Nobody may lie down with a fish still on.** So by landing it you let them sleep. That is why the fight is hushed, and why nobody is beaten.
- **It comes again** because Thole gets up for a glass of water, and sees the rod.
- **Nothing says "last".** In the study's text: "the last fish of the game" goes; "the last rod" becomes the rod's own name; the book's page ends with the clerk's note that the line had 40 marks *more* than was let out. And beside Thole's line hangs a second, small one that nobody has looked at yet. That is the door for whatever comes next.
- **The checker refuses the words** "final boss", "last boss" and "the end" in any news, book page or title. Cheap, and it keeps the promise for years.
- Laying one fish from each of the eight big areas in the tackle box stays as the first time's key. When a ninth area comes, the number does not change.

### d.7 The frame every later area fills in

One page, twelve lines. Empty lines mean that it is not ready to be built.

| # | Question | Ithmere, as an example |
| --- | --- | --- |
| 1 | What does this area teach, and how does the boss ask for it? | Lamps and water at night; light is safety |
| 2 | Its **verb**, which no other boss has | Dodge |
| 3 | What it is in one sentence, mythical and strange, with something to love | A serpent that has worn three masks too long |
| 4 | How is it seen by a camera that looks down and never up? | It rises in the middle of a ring |
| 5 | What fills its meter, and what does one see filling? | Catches; six eyes open |
| 6 | Three to six stages; each uses the last one's lesson | Three masks, then the face |
| 7 | One or two **new** things on the bar | Whirl, beam, hands |
| 8 | What stands in for the others when one is alone | Fewer sides struck |
| 9 | How does it end without a death, and why may it come again? | It goes back to moonlight |
| 10 | What does losing give? | 15% of the coins, the meter a third full |
| 11 | Rod, coat, statue, two things to wear, title, gold | Fourth Face and the rest |
| 12 | Its dream form for the gauntlet | One mask, 90 seconds |

**In code:** Ithmere's fight today knows one ground (a ring with eight sides) and two stages by turns (line and loose). Before the next boss, that is taken apart into three pieces: the *frame* (meter, call, flames, strength, waking, pay), *grounds* (ring, ice, ship and shore, nave, winch) and *acts* (line, feet, tow, tie, answer, beat, hush). Ithmere must play exactly as before; its tests and stand-ins prove that. It costs 1.5 units once and saves about one on each later boss (*infer*).

---

## e. The gauntlet: the Unquiet Night

**What it is here.** On the highest of the Coral Steps lies a giant's pillow. Lie down on it at any hour and you dream what the sleepers dream: **every great fish, one after another, as they remember it.** Nobody dies, nobody is called a champion. One simply sees how long one stays asleep.

**When it opens.** After five different great fish or bosses, of any kind, landed by oneself, and from level 40. A new player sees somebody asleep on a pillow and wonders.

**How it goes:**

1. One floor off the chart, as the Low Hold is: a round pool in the dark, a bank with four places, one lamp for each flame. It is the same for every beast; only colours and three or four props come from the area. **So a new beast needs no new place.**
2. Each hunt comes in its short form, 45 to 75 seconds, with its one thing: a lamp to light, a window, a slack line. Each boss comes with one stage of its own, 90 seconds to three minutes.
3. **Five beasts are a watch.** After each comes a rest with a lit window. Leave there, and the same week you go on from there. On a phone that is the difference between playing it and not.
4. **Three flames for the night,** one back at each rest. All out: you wake up, keep what you reached, and may begin again at the last rest. The board counts what was done in one sleep.
5. **The order is the same for everybody in a week,** drawn from the week's number: easier ones first, bosses at the end of a watch.

**How it grows by itself.** It reads the lists of hunts and bosses. Each entry must have a dream form or the build stops. At first there are 16 hunts and 5 bosses, 21 in all: four watches and one over, *infer* 40 minutes for all of it. With every area it gets longer, and **it has no top:** the board says "14 of 21", and later "14 of 26".

**Alone and together.** Up to four lie on the pillow at once. Strength grows as at hunts, flames are each one's own, and a sleeper who has woken may watch.

**The board.** Two lists, alone and together, new with the Tide Table on Monday: how many in one sleep, then fewest flames lost, then time. Fifty rows and one's own place, as our other boards; players can take their name off; those limited for cheating are left out. No list "of all time" by number, since later ones would always win: instead one line in the book, *"Slept through the whole night when it was 21 long."*

**Prizes: honours only.** No coins, no XP, no parts, no luck, nothing that fishes better.

| Reached | Gives |
| --- | --- |
| Each watch, the first time | A nightcap, longer with each |
| A beast without losing a flame | A silver edge round its page in Great Fish |
| Ten beasts so | Its statue may be stood asleep |
| The whole night | The title Slept Through It, the pillow for one's own hall, and one's name in the book of the pillow |
| A whole night together | The four stand on each other's plaque |
| Once a week, two watches | 50 guild points, as for a boss |

**Costs:** a room of its own on the server that runs at 20 steps a second for as long as somebody dreams. *Infer:* no more than a boss for twenty, since at most a few parties sleep at once. Allow five parties a sea.

**Where it differs from Fisch's:** one loss does not end it, it opens early, it asks for no particular rod, it may be done in parts, and its prize is not a stronger rod.

---

## f. The order I would build it in

| Step | What | Work | Why here |
| --- | --- | --- | --- |
| 1 | **The hunt frame:** five ways to begin, paths, both forms, news, chart, arrow, the board's page, the setting, stand-ins, tools to call one | 4.0 | Everything else hangs on it |
| 2 | **Yawnshell, the Long Lantern, the Hum Below:** both forms, a spot, a round and a crossing | 2.4 | Three quite different ones prove the frame. **The owner plays these before any more are made** |
| 3 | The Great Fish page, young ones, sevenths, weekly jobs, guild points | 1.0 | What makes one go back |
| 4 | **Old Douse, the Odd Guest, the Stairgoer, Nobody's Ship** | 3.7 | The early game is full of players on the first day |
| 5 | **The Ash Flight, the House That Left, the Quarrel, Slowburn** | 3.7 | With the pass over the old islands |
| 6 | The boss code taken apart into frame, grounds and acts | 1.5 | Before the second boss, never after |
| 7 | With Frostspire: the Walking Light, Bergback, **Orrowen** | 7.3 | |
| 8 | **The Unquiet Night** | 3.0 | Twelve beasts and two bosses by then; it grows after |
| 9 | With Stormcrown: three boats towed, the Stray Point, **the Weatherback** | 6.9 | |
| 10 | With the Choir: the Empty Robes, **Clamorne** | 6.2 | After its water works |
| 11 | With the Godsdeep: What Took the Sinker, **the One Still on the Line** | 7.5 | |
| | **Together** | **47.2** | Hunts 14.2, bosses 23.5, the rest 9.5 |

**If it has to be less:** steps 1 to 3 with Old Douse and Nobody's Ship are 9.5 units and give the whole feeling. Leave out first: the Quarrel, Bergback, Slowburn. Steps 4 and 5 can be built beside the late areas, which the owner wants done at the same time.

---

# Part 2. Names

## a. Three sets

What was asked: older, graver, short, easy to say and to read in small pixel letters, one family, and each fitting what its bearer left in the sea.

### Set A, recommended: old words, worn down

Each is a real word of older or northern English for the very thing its bearer left. **On the islands people believe that it is the other way round:** one maunders because Maunder did. That gives the family its bond, and the townsfolk a sort of joke that costs one line and does not break the tone.

| Area | Name | Say | The old word | What is left of them |
| --- | --- | --- | --- | --- |
| Lanternquay | **Lanthorn** | LAN-thorn | A lantern with panes of horn | The lamp that must not go out |
| Coral Steps | **Laver** | LAY-ver | A great basin to wash in; also a seaweed | The stair to the bath, the jug, eight hollows for eight cups |
| Mistmere Fen | **Maunder** | MAWN-der | To mutter, to wander in one's talk | A voice under the bell that counts to seven |
| Emberjaw Caldera | **Smoor** | rhymes with moor | To bank a fire for the night so that it lives till morning; in the Highlands it was done with a blessing | Himself, asleep, with the fire in him |
| Frostspire Reach | **Firn** | rhymes with burn | Snow that is left from other years | The boot, the ribs, the raised hand |
| Stormcrown Isles | **Welter** | WEL-ter | To roll and toss, as the sea does, or somebody who cannot sleep | A crown, still spinning |
| The Sunken Choir | **Chaunt** | rhymes with haunt | A song sung in church, in the old spelling | The song without its eighth verse |
| The Godsdeep | **Thole** | rhymes with hole | To bear, to wait a thing out; and **the pin that holds an oar to a boat** | The line, still out |

- **Tone:** plain, weathered, a little severe. They could stand on gravestones or on boats. The warmth comes from what the words mean, not from their sound.
- **For the eye:** 4 to 8 letters, no two begin with the same three, no accents.
- **Thole** is the find: patience and a boat in one word of five letters. As the gear study wished, nobody says this name until the player has been at the bottom.
- **"The eight" or "the sleepers"** for all of them, in small letters. Not "the Household" (a tabletop game about small folk in a great house has it) and not "Sleeping Gods" (a board game).

**The quiet story in this tone** (it still gates nothing, one thing to see and three lines an area):

| Area | What one sees | The beat |
| --- | --- | --- |
| Lanternquay | Cut into the frame of the lamp room, too high for any hand: KEEP IT BURNING | The first of them asked for a light. Somebody promised |
| Coral Steps | Eight hollows where cups stood; Keeper Ilo has always counted seven | Somebody washed last, and put things away |
| Mistmere Fen | Under the bell a voice counts slowly to seven, waits, and stops | It is a count of beds |
| Emberjaw | After the lullaby Smoor says: "And you?" | He is the only one who asked, and was asleep before the answer |
| Frostspire | Firn's blanket is tucked in on one side. On the other is the print of somebody kneeling | The one who did it was called away |
| Stormcrown | The storm goes round one bench, on which there is room for two | Welter was told to lie down, and would not leave somebody alone |
| Sunken Choir | Eight verses in the stone, seven worn smooth with singing | Chaunt would not sing the eighth. It is for the one who is still up |
| Godsdeep | A bed that nobody has slept in. Beside it Thole, with a line | One may say good night. The lamp of Lanternquay blinks, once |

### Set B: northern names

| Lanternquay | Coral Steps | Fen | Caldera | Frostspire | Stormcrown | Choir | Godsdeep |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Lysund** (light) | **Havund** (sea) | **Mornund** (made up) | **Eldund** (fire) | **Isund** (ice) | **Torund** (thunder) | **Sangund** (song) | **Vakund** (awake) |

- **Tone:** a saga; hard, cold, the gravest of the three. One ending makes the family plain at once.
- **Against:** the endings blur together on a small screen, the north is a well-worn place for giants, and to Scandinavian ears they sound like towns on a sound.

### Set C: prayers

| Lanternquay | Coral Steps | Fen | Caldera | Frostspire | Stormcrown | Choir | Godsdeep |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Lucere** (to shine) | **Lavere** (to wash) | **Silere** (to be still) | **Ardere** (to burn) | **Algere** (to be cold) | **Fulgere** (to flash) | **Canere** (to sing) | **Manere** (to stay) |

- **Tone:** a litany; solemn and soft. All end as Ithmere does.
- **Against:** for that very reason people would take Ithmere for one of them. Ardere and Algere are easy to mix up. Nobody knows how to say them.

**I recommend Set A.** It is the only one where the names carry the story, and the only one that can be said by a fisherman.

## b. Bosses and hunts

| | Name | Kept or new |
| --- | --- | --- |
| Frostspire | **Orrowen, the Hart Under the Ice** (B: Pallimoth, the Moth of the High Lamp) | New |
| Stormcrown | **The Weatherback** | Kept |
| The Choir | **Clamorne, the Bell That Walks** (B: Fenestrel, the Light in the Rose) | New |
| The Godsdeep | **The One Still on the Line** | Kept. It has no other name, and the clerk of depths is annoyed about that |
| The gauntlet | **The Unquiet Night** | New |
| Hunts | The sixteen of section c | New, but for the Walking Light and the Stray Point |

Two kinds on purpose: **great bosses have a strange name and a title,** as Ithmere does; **hunts have names that fishermen would give them.**

## c. What I found when I looked them up

**Against Fisch's wiki:** I asked for a page of each name, all eight of Set A, sixteen of B and C, the bosses, the hunts, the gauntlet. None exists. The words of Set A appear in none of the pages I read. That is a check of titles, not of every table in the wiki.

**Against our own game:** none of Set A is used. Neighbours to mind: *Wake Herring*, *Snuffercap* and *Snuffling* (near Old Douse's snuffer), *Lantern Bream*, *Clinkerfin*, *Strungalong*; and in the plans a Legendary called the Cantor.

**On the web** (one search each or a few together; the search is loose and does not match exact words, so it can show a clash but not prove there is none):

| Name | Found |
| --- | --- |
| Lanthorn | The word itself, in several dictionaries. No game character. From general knowledge: a student newspaper in Michigan |
| Laver | The basin, in Wikipedia and Bible dictionaries. From general knowledge: a tennis player's surname, and the seaweed. No game character |
| Maunder | Dictionaries. No game character. From general knowledge: an astronomer's surname |
| Smoor | The Highland custom, with its prayers (*Carmina Gadelica*; *The Spectator*, 1915). No game character |
| **Firn** | The snow. **Also a small fire lizard one can start with in Aniphon, a creature-collecting game.** Minor; ours is another thing altogether |
| **Welter** | **"The Welter" is a hydra boss in Tibia,** an old online role-playing game. The weakest of the eight. **Spare: Skirl,** the shrill sound of wind or pipes; one search found no character of that name |
| Chaunt | No game, person or brand |
| Thole | Dictionaries, both meanings. No game character, god or giant |
| Set B | None of the eight. **Torund is one letter from Tormund,** a well-known character of *Game of Thrones* |
| Set C | A writer's newsletter called Fulgere. No game |
| Orrowen | Nothing. Near: Rowen, a village in Wales; Orrostar, a place in Tolkien |
| Clamorne | Nothing. Near: Clamor, a wolf in Dungeons & Dragons Online; Clamorclap Bowl, a place in The Elder Scrolls Online |
| Pallimoth | Nothing |
| Fenestrel | Fenestrelle with one more *le* is a trademark for window screens, and a town in Italy |
| Weatherback, Yawnshell, Old Douse, Stairgoer, Bergback, Slowburn | Nothing by these names |
| The Long Lantern, the Hum Below, Nobody's Ship, the Quarrel, the Walking Light, the House That Left, the Stray Point | No game or boss found. Plain words, so uses in books are likely |
| The Odd Guest, the Empty Robes, the Ash Flight, What Took the Sinker | Nothing; near: the board game Awkward Guests |
| The Unquiet Night | Nothing. Near: "A Night Unending", a boss row in the text game Aetolia |

Before any of these is used to sell the game, it needs a proper trademark search by somebody who does that. As names inside the game I see no obstacle.

---

# Part 3. Open points

## Questions for the owner

1. **Names: Set A?** Recommended: yes, with Skirl instead of Welter if a minor boss in Tibia bothers you.
2. **Is a great fish let go, with a page, a young one for the hall and a keepsake,** or kept and sold like any fish? Recommended: let go. It keeps prices, trading and bags out of it, and suits the story.
3. **May any rod hook a great fish, whatever its Strength?** It is an exception to a decided rule. Recommended: yes, except in lava.
4. **The two new bosses: Orrowen and Clamorne,** with the moth and the glass light kept for later? Recommended: yes.

## What I decided without asking, and could be undone

- No luck, no knock-out and no hidden chance in hunts.
- The gauntlet pays no coins and no XP.
- Bosses pay half an hour of their area, not a full one.
- Frostspire's lamp needs fewer catches, because it now also calls its boss.
- A setting to be told of fewer sightings.

## What could not be verified

- No pictures seen. Fandom refused. No player threads found.
- Whether the Cthulhu fight still exists after the Second Sea was removed.
- The waiting times in section a are my sum from their rules, with a fish every 20 seconds.
- Our own times, strengths and shares of income are first guesses. Nothing of ours was run, as asked: `pnpm pacing`, `pnpm economy`, `pnpm boss` and a later `pnpm hunt` must confirm them.
- Work in units is judged against Ithmere, not measured.

## Pages read

**Fischipedia** (`https://fischipedia.org/wiki/` and): Events, Disturbance, Resilience, Totems, Totem, Terminus, Apex, Whirlpool, Shark_Challenges, Eternal_Flame, Zero_Pocket, Veil_of_the_Forsaken, Terrapin_Island, Second_Sea, Wrath_of_Olympus, War_Surge, Soul_Scourge, Solar_Chorus, Zeus_Storm, Storm_Flood, Sovereign_Storm_Beam, The_Great_Turkey_Hunt, the hunt pages named in section a, and the fish pages Olympian_Devil, Permafrost_Hydra, Scylla, Megalodon, The_Kraken, Moby, Elder_Mossjaw, Profane_Leviathan, Leviathan, Kerauno_Wyrm, Tidecrasher_Archon, Legionnaire_Lamprey, Helios_Sunray, Styx_Angler, Skolopendra, Abaia, Frostwyrm, Livyatan, Bloop_Fish, Wyvern, Pliosaur, Plesiosaur, Omnithal, Reef_Titan, Skeletal_Leviathan, Terrosunder, Monstrous_Cusk, Megamouth_Shark, Rotbloom, Flower_Guardian, Goliath_Siphonophore, Dreadfin, Ancient_Goldwraith and three Colossal dragons. Long ones were read in part.

**Others:** <https://beebom.com/fisch-cthulhu-boss-guide/>, <https://www.ginx.tv/en/fisch-cthulhu-boss>, <https://nerdschalk.com/what-is-disturbance-in-fisch-roblox-disturbance-system-explained/>, <https://roonby.com/2026/01/28/disturbance-system-fisch-guide-explained-what-it-is-and-how-it-works/>, <https://techwiser.com/fisch-halibut-harpoon-mastery-riddles/>, <https://oldschool.runescape.wiki/w/Tempoross>. For names: <https://tibia.fandom.com/wiki/The_Welter> and <https://aniphon.fandom.com/wiki/Firn> (search excerpts), <https://www.merriam-webster.com/dictionary/thole>, <https://en.wikipedia.org/wiki/Firn>, <https://www.dictionary.com/browse/lanthorn>, <https://www.dictionary.com/browse/maunder>, <https://sacred-texts.com/neu/celt/cg1/cg1092.htm> (all as search excerpts).
