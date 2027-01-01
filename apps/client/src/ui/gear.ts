import {
  AQUARIUM,
  AREAS,
  type AreaId,
  BAITS,
  type Bait,
  BOATS,
  BOBBERS,
  BOOK,
  BOSSES,
  type Boat,
  CHARMS,
  type Charm,
  CREW_RULES,
  type DaftId,
  type Earn,
  FESTIVALS,
  FISH,
  GLIDES,
  GUILDS,
  HAZARDS,
  HIDDEN_PLACES,
  HUNTS,
  KEY_THINGS,
  LAMP_ROUND,
  LOOKS,
  MARKET,
  NIGHT,
  type OutlineId,
  PRIZE_CHOICES,
  pageOf,
  placeNamed,
  QUESTS,
  RARITIES,
  RODS,
  type Rod,
  SEA,
  TOWNSFOLK,
  TRAPS,
  VARIANTS,
} from '@fishly/content';
import type { Finding, RodRecord, Thing } from '@fishly/shared';
import { formatWeight } from '../fishing/format';
import { givesWords, statWords } from './givesWords';
import { KEPT_SPACE } from './keptSpace';

/**
 * What baits, charms and bobbers do, how they are earned and what a quest
 * pays, in words. All of it is in the public game data; which fish a bait
 * draws is not, and only the book says, as a player masters each fish.
 */

const percent = (share: number): string => `${Number((share * 100).toFixed(1))}%`;
const number = (count: number): string => count.toLocaleString('en-GB');

/** How much likelier the ordinary coats are, such as "Coats twice as often". */
function coatsWords(times: number): string {
  return times === 2 ? 'Coats twice as often' : `Coats ${percent(times - 1)} more often`;
}

/** What a daft bait does, which is nothing to the catch. */
const DAFT_WORDS: Readonly<Record<DaftId, string>> = {
  tears: 'No use at all. Everybody near has a good cry',
  hiccups: 'No use at all. The fish gets the hiccups, and so do you',
  squeaks: 'No use at all. It squeaks',
};

const KIN_WORDS: Readonly<Partial<Record<OutlineId, string>>> = {
  ribbon: 'All fish that are long and thin',
  round: 'All fish that are round and flat',
};

/** What a bait does. */
export function baitWords(bait: Bait): string {
  const words: string[] = [];
  if (bait.lends) words.push(...givesWords({ lends: bait.lends }));
  if (bait.draw) {
    words.push(
      bait.draw === 100
        ? 'Fish that like it bite twice as often'
        : `${bait.kin ? KIN_WORDS[bait.kin] : 'Fish that like it'} bite ${bait.draw}% more`,
    );
  }
  if (bait.stats) words.push(statWords(bait.stats));
  if (bait.coats) words.push(coatsWords(bait.coats));
  if (bait.coat) {
    const coat = VARIANTS.coats.find((entry) => entry.id === bait.coat?.id);
    words.push(`${percent(bait.coat.chance)} chance of ${coat?.name ?? 'a coat'}`);
  }
  if (bait.only) {
    const loves = FISH.find(({ id }) => id === bait.only)?.name ?? 'one fish';
    words.push(`Only the ${loves} wants it: in its own water, at any hour, as often as can be`);
  }
  if (bait.plain) words.push('Common fish are twice as likely, beside the others');
  if (bait.calls) {
    words.push(
      `${percent(bait.calls.chance)} of casts have a great dark shape turn to them: more luck, and Giants`,
      `Each catch counts ${bait.calls.counts === 2 ? 'twice' : `${bait.calls.counts} times`} towards calling a great fish`,
    );
  }
  words.push(...givesWords(bait.gives));
  if (bait.daft) words.push(DAFT_WORDS[bait.daft]);
  return words.join('. ');
}

/** Such as "at Coral Steps". One is in a fen, and in the sea, which alone is no place name. */
export function placeWords(id: AreaId): string {
  const name = AREAS.find((area) => area.id === id)?.name ?? 'home';
  if (id === 'open-sea') return `in the ${name}`;
  if (id.endsWith('-isles') && name.startsWith('The ')) return `in the ${name.slice(4)}`;
  return id === 'mistmere-fen' ? `in ${name}` : `at ${name}`;
}

/** A rod's five numbers, each on the line of its name. */
export function rodLine(rod: Rod): string {
  const { lure, luck, control, calm, strength } = rod.stats;
  // Each number stays on the line of its name.
  return [
    `Lure ${lure}`,
    `Luck ${luck}`,
    `Control ${control}`,
    `Calm ${calm}`,
    `Strength ${strength.toLocaleString('en-GB')} kg`,
  ]
    .map((words) => words.replaceAll(' ', KEPT_SPACE))
    .join('  ');
}

/** What has come in on a rod, such as "214 landed, 3 of them special. The heaviest: Kelp Wrasse, 4.2 kg". */
export function landedWords({ landed, special, grams, fishId }: RodRecord): string {
  const some = special > 0 ? `, ${number(special)} of them special` : '';
  const name = FISH.find(({ id }) => id === fishId)?.name ?? 'a fish';
  return `${number(landed)} landed${some}. The heaviest: ${name}, ${formatWeight(grams)}`;
}

/** What a rod does besides its numbers. Most do nothing more. */
export function rodCoatWords({ coat, gives, heatproof }: Rod): string[] {
  const words = [...(heatproof ? ['Heat-proof: lava does not burn it'] : []), ...givesWords(gives)];
  if (!coat) return words;
  const name = VARIANTS.coats.find((entry) => entry.id === coat.id)?.name ?? 'its own coat';
  return [`Turns ${percent(coat.chance)} of plain fish ${name}, wherever you fish`, ...words];
}

export function charmWords(charm: Charm): string {
  const words: string[] = [];
  if (charm.stats) {
    const when = charm.time ? ` at ${charm.time.join(' and ')}` : '';
    words.push(statWords(charm.stats) + when + (charm.area ? ` ${placeWords(charm.area)}` : ''));
  }
  if (charm.coats) words.push(coatsWords(charm.coats));
  if (charm.keepsBait) words.push(`Keeps the bait ${percent(charm.keepsBait)} of the time`);
  words.push(...givesWords(charm.gives));
  return words.join('. ');
}

/** What to do to earn something, such as "Land 300 fish". */
export function earnWords(earn: Earn): string {
  switch (earn.by) {
    case 'book':
      return 'Catch every fish on every page of the book';
    case 'page': {
      const area = AREAS.find(({ id }) => id === earn.area)?.name ?? 'last';
      const page = `the ${area.replace(/^The /, '')} page of the book`;
      if (earn.share === undefined) return `Catch every fish on ${page}`;
      const species = pageOf(FISH, earn.area).length;
      return `Catch ${Math.ceil(species * earn.share)} of the ${species} fish on ${page}`;
    }
    case 'mastery': {
      const catches = number(BOOK.mastery[earn.tier - 1] ?? 0);
      return earn.species === 1
        ? `Catch one species ${catches} times`
        : `Catch each of ${earn.species} species ${catches} times`;
    }
    case 'rarity': {
      const name = RARITIES.find((rarity) => rarity.id === earn.rarity)?.name ?? '';
      return `Catch a fish that is ${name} or rarer`;
    }
    case 'catches':
      return `Land ${number(earn.catches)} fish`;
    case 'lost':
      return `Have ${number(earn.fish)} fish get away from you`;
    case 'giant':
      return `Catch a Giant of ${earn.species} species`;
    case 'shiny':
      return earn.species === 1 ? 'Catch a Shiny fish' : `Catch a Shiny of ${earn.species} species`;
    case 'coats':
      return `Catch fish in ${earn.coats} different coats`;
    case 'chests':
      return `Dig up ${earn.chests} buried chests, or be lucky in one sooner`;
    case 'made':
      return 'Make it at a workbench';
    case 'grown':
      return 'Grow it in the Unpicked Garden, under Glowering';
    case 'blown':
      return 'Blow it at the kiln on Glasswrack';
    case 'stars':
      return `Break a piece off ${earn.pieces} stars that come down`;
    case 'laid':
      return 'Lay out the old beast on the slab of Old Daylight';
    case 'whispers':
      return `Meet ${earn.count} of your rods’ old whispers in the Cloakroom`;
    case 'swap':
      return 'Given for fish at Raftmarket';
    case 'festival': {
      const festival = FESTIVALS.find(({ id }) => id === earn.festival);
      return `From the festival ${festival?.name ?? ''}, while it is on`;
    }
    case 'stall': {
      const stall = MARKET.stalls.find(({ wares }) => wares.some(({ id }) => id === earn.thing));
      return stall?.town
        ? `Sold in Crookgable, behind the Blind Gate, one night in ${stall.round}`
        : 'Sold under the old boat on the market street, every second night';
    }
    case 'crate':
      return `In a crate at the Last Peg, or by itself for ${earn.price.toLocaleString('en-GB')} coins`;
    case 'wardrobe': {
      const { name = 'the Last Peg' } = LOOKS.wardrobes.find(({ of }) => of === earn.at) ?? {};
      return `Sold at ${name} for ${earn.price.toLocaleString('en-GB')} coins`;
    }
    case 'level':
      return `Reach level ${earn.level}`;
    case 'requests':
      return `Bring people ${earn.count} fish that they ask for, and reach level ${earn.level}`;
    case 'rods':
      return `Have ${earn.rods} rods, and reach level ${earn.level}`;
    case 'post':
      return 'It comes with a letter';
    case 'whiteout':
      return 'Sold on Frostspire Reach, from a hatch that opens only in a blizzard';
    case 'fish':
      return `Catch all ${earn.fish.length} fish ${earn.name}`;
    case 'species': {
      const name = FISH.find(({ id }) => id === earn.fish)?.name ?? 'fish';
      return `Land ${earn.catches} of the ${name}, and reach level ${earn.level}`;
    }
    case 'cards':
      return `Fill the Tide Table ${earn.cards === 1 ? 'once' : `${earn.cards} times`}`;
    case 'cup':
      return `Land a fish beside one cup on ${earn.waters} waters of Coral Steps`;
    case 'dreams':
      return `Land a fish in each of ${earn.count} dreams of the giant of Emberjaw`;
    case 'asked': {
      const name = TOWNSFOLK.people.find(({ id }) => id === earn.person)?.name ?? 'somebody';
      return `Bring ${name} ${earn.count} fish that they asked for`;
    }
    case 'homes':
      return `See somebody home to each of the ${earn.count} old houses of Mistmere Fen`;
    case 'lamps':
      return `Light the nine old lamps of Lanternquay within ${LAMP_ROUND.swift} seconds`;
    case 'evenings':
      return `Stand in the ring of Old Daylight on ${earn.count} evenings`;
    case 'chase':
      return earn.wins === 1
        ? 'Be first at the sea on the Long Way Down, when the river is high'
        : `Be first at the sea ${earn.wins} times on the Long Way Down`;
    case 'glides':
      return earn.courses === GLIDES.courses.length
        ? `Glide down all ${earn.courses} ways there are`
        : `Glide down ${earn.courses} different ways`;
    case 'together':
      return earn.did === 'bench'
        ? 'It takes two: sit on the late bench at night'
        : earn.did === 'raft'
          ? 'It takes four: sit together for a minute'
          : 'It takes two friends: do both errands of the beach';
    case 'pod':
      return `Keep the travelling whales company by boat for ${earn.minutes} minutes in all`;
    case 'firsts':
      return `Have ${earn.count} Firsts at the back of the book`;
    case 'unlanded':
      return earn.did === 'card'
        ? 'Lose a great fish, and pick up the card'
        : earn.did === 'told'
          ? `Tell the Unlanded of ${earn.count} fish that got away`
          : `Land ${earn.count === 1 ? 'a fish' : `${earn.count} fish`} there that got away before`;
    case 'rounds':
      return `Serve ${earn.count} whole rounds in the Unpaid Bill`;
    case 'places': {
      const [id] = earn.ids;
      const place = HIDDEN_PLACES.find((one) => one.id === id);
      return earn.ids.length === 1 && place
        ? `Find a hidden place: "${place.hint}"`
        : `Find ${earn.ids.length} hidden places`;
    }
    case 'quest': {
      const name = QUESTS.find((quest) => quest.id === earn.quest)?.name ?? earn.quest;
      return `Finish the quest "${name}"`;
    }
    case 'guildPoints':
      return `Bring your guilds ${number(earn.points)} points, over all months`;
    case 'guild':
      if (earn.thing.startsWith('trophy-')) return 'For the first 50 guilds of a month';
      return GUILDS.gear.some(({ id }) => id === earn.thing)
        ? 'From the guild clerk'
        : "A gift for a guild's great month";
    case 'boss': {
      const name = BOSSES.find((boss) => boss.id === earn.boss)?.name ?? earn.boss;
      const most = BOSSES.find((boss) => boss.id === earn.boss)?.prizes.unhurt ?? 0;
      if (earn.unhurt) return `Beat ${name} hit ${most === 1 ? 'once' : `${most} times`} at most`;
      return earn.wins === 1 ? `Beat ${name}` : `Beat ${name} ${earn.wins} times`;
    }
    case 'hunt': {
      const watch = NIGHT.watches.indexOf(earn.hunt);
      if (watch >= 0)
        return `Sleep through watch ${watch + 1} of the Unquiet Night, on the pillow of Coral Steps`;
      // By where it comes to: its name is for whoever has landed it.
      const where = HUNTS.hunts.find(({ id }) => id === earn.hunt)?.words.where ?? 'at sea';
      return `Land the great fish that comes by ${earn.landings} times. ${where}`;
    }
    case 'crew': {
      const crew = CREW_RULES.crews.find(({ id }) => id === earn.crew);
      const { title, trust = 0 } = crew?.ranks[earn.rank - 1] ?? {};
      return `Be ${title} with ${(crew?.name ?? '').replace(/^The/, 'the')} of Lashings, at trust ${trust}`;
    }
    case 'bargains':
      return `Have ${earn.count} things of Jethro Knockdown at Lashings for the least he takes`;
    case 'hunts':
      return `Land ${earn.kinds} different great fish as they come by`;
  }
}

/** Coins, XP and bait a quest or a delivery pays, such as ["120 coins", "150 XP", "15 Shore Shrimp"]. */
export function prizeWords(prize: {
  coins: number;
  xp: number;
  bait?: { id: string; count: number } | undefined;
}): string[] {
  const { coins, xp, bait } = prize;
  const words: string[] = [];
  if (coins > 0) words.push(`${number(coins)} ${coins === 1 ? 'coin' : 'coins'}`);
  if (xp > 0) words.push(`${number(xp)} XP`);
  if (bait && bait.count > 0) {
    const name = BAITS.find((entry) => entry.id === bait.id)?.name ?? 'bait';
    words.push(`${number(bait.count)} ${name}`);
  }
  return words;
}

/** What a deed opens: "For the Lamplighter Rod, which its shop then sells you". Nothing for any other quest. */
export function deedWords(questId: string): string[] {
  const opens = QUESTS.find(({ id }) => id === questId)?.opens;
  const rod = RODS.find(({ id }) => id === opens);
  const isChoice = PRIZE_CHOICES.some(({ quest }) => quest === questId);
  return [
    ...(rod ? [`For the ${rod.name}, which its shop then sells you`] : []),
    ...(isChoice ? ['One of two things for a tank: choose at the aquarium, from Ambrose'] : []),
  ];
}

/** XP for finding things, such as "220 XP for landing at Coral Steps". */
export function findingWords(found: readonly Finding[]): string {
  const words = found.map(({ kind, id, xp }) => {
    const nameIn = (list: readonly { id: string; name: string }[]): string | undefined =>
      list.find((one) => one.id === id)?.name;
    const what = {
      // One that goes about is in no list of places.
      place: `finding ${placeNamed(SEA, id)?.name ?? 'a place that moves'}`,
      rod: `a rod of your own, the ${nameIn(RODS)}`,
      page: `finishing the page of ${nameIn(AREAS)}`,
    }[kind];
    return `${number(xp)} XP for ${what}`;
  });
  return `${words.join(', ')}.`;
}

/** What a boat is like, such as "Fast, turns slowly, room for 3". */
export function boatWords(boat: Boat): string {
  const step = (value: number, edges: readonly number[], words: readonly string[]): string =>
    words[edges.filter((edge) => value >= edge).length] ?? '';
  return [
    step(boat.speed, [5, 7, 9], ['Slow', 'Steady', 'Fast', 'Very fast']),
    step(boat.turn, [55, 80], ['turns slowly', 'turns well', 'turns sharply']),
    boat.places === 1 ? 'room for one' : `room for ${boat.places}`,
  ].join(', ');
}

/** A thing earned, as the banner names it, such as "Moth Jar charm". */
export function thingWords(thing: Thing): string {
  // Only these are ever earned.
  const list: readonly { id: string; name: string }[] = [
    ...CHARMS,
    ...BOBBERS,
    ...BOATS,
    ...AQUARIUM.decor,
    ...TRAPS.kinds,
    ...KEY_THINGS,
    ...RODS,
  ];
  const name = list.find((entry) => entry.id === thing.id)?.name ?? thing.id;
  // A boat's or a rod's name says that it is one.
  if (thing.kind === 'decor') return `${name} for a tank`;
  const isNamed = ['boat', 'trap', 'key', 'rod'].includes(thing.kind);
  return isNamed ? name : `${name} ${thing.kind}`;
}
