import type { GearGives } from './gearTypes.ts';
import type { Content, LookStylePart } from './types.ts';

/**
 * Clothes that help a little (task 5.110). A power belongs to a piece, not to being seen in
 * it: a player who has the piece may keep it on underneath whatever else they wear. Two at
 * most count at a time.
 *
 * Small means small, and the checker holds them to it: no luck, nothing that makes a fish
 * worth more, nothing at all from a piece that the wardrobe, a crate or the post sells, since
 * those may one day be had for money. Nothing in the game waits for any of them.
 */
export interface ClothesPower {
  part: LookStylePart;
  style: string;
  gives: GearGives;
  /** Why it should, in its own words. */
  why: string;
}

export const CLOTHES = {
  /** How many count at once. */
  slots: 2,
  /** The record of which those are, among a player's quests. */
  record: 'worn-underneath',
} as const;

export const CLOTHES_POWERS: readonly ClothesPower[] = [
  // ---- What everybody has
  {
    part: 'topStyle',
    style: 'raincoat',
    gives: { when: { weather: ['rain', 'storm'], stats: { lure: 4 } } },
    why: 'You stay out when the others have gone in.',
  },
  {
    part: 'hands',
    style: 'mittens',
    gives: { inCold: { stats: { calm: 2 } } },
    why: 'Warm fingers do not twitch.',
  },
  // ---- What is earned, and was only to be looked at
  {
    part: 'hat',
    style: 'lantern',
    gives: { when: { time: ['dusk', 'night'], stats: { lure: 5 } } },
    why: 'They come up to see who is reading so late.',
  },
  {
    part: 'hat',
    style: 'crab',
    gives: { hook: 1.15 },
    why: 'It taps on your head when something bites.',
  },
  {
    part: 'hat',
    style: 'octopus',
    gives: { second: 0.01 },
    why: 'Eight arms, and one of them is often holding something.',
  },
  {
    part: 'hat',
    style: 'laurel',
    gives: { xp: 1.03 },
    why: 'You read the whole book. Some of it stuck.',
  },
  {
    part: 'hat',
    style: 'stewpot',
    gives: { bait: { kept: 0.05, stronger: 1 } },
    why: 'Nothing goes to waste that can go back in the pot.',
  },
  {
    part: 'hat',
    style: 'snowdrift',
    gives: { inCold: { stats: { lure: 6 } } },
    why: 'From below you are just more snow.',
  },
  {
    part: 'hat',
    style: 'chimneypot',
    gives: { when: { weather: ['fog'], stats: { lure: 6, calm: 2 } } },
    why: 'A bit of smoke, in fog, is nobody’s business.',
  },
  {
    part: 'hat',
    style: 'fishbasket',
    gives: { parts: 1.1 },
    why: 'Things fall into it.',
  },
  {
    part: 'hat',
    style: 'cabbage',
    gives: { reel: { slack: 1.1 } },
    why: 'So much has got away that you know the feeling early.',
  },
  {
    part: 'hat',
    style: 'otter',
    gives: { reel: { start: 0.02 } },
    why: 'An otter would have had it by now.',
  },
  {
    part: 'neck',
    style: 'medal',
    gives: { stats: { lure: 3 } },
    why: 'A thousand fish cannot be wrong about you.',
  },
  {
    part: 'neck',
    style: 'oldknot',
    gives: { reel: { drain: 0.96 } },
    why: 'It has not come undone since before the harbour.',
  },
  {
    part: 'back',
    style: 'shell',
    gives: { plumb: 0.9 },
    why: 'It knows its way down.',
  },
  // ---- Made for this
  {
    part: 'hat',
    style: 'flyhat',
    gives: { bait: { kept: 0, stronger: 1.05 } },
    why: 'The right one is always in the brim, next to your thumb.',
  },
  {
    part: 'neck',
    style: 'hotbottle',
    gives: { inCold: { reel: { drain: 0.95 }, stats: { calm: 2 } } },
    why: 'A hot water bottle on a string. You will not be told that it is not a necklace.',
  },
  {
    part: 'neck',
    style: 'whistle',
    gives: { asked: 1.1 },
    why: 'One long, one short: bring the fish somebody asked for.',
  },
  {
    part: 'back',
    style: 'brolly',
    gives: { when: { weather: ['rain', 'wind', 'storm'], stats: { lure: 5 } } },
    why: 'For the fish, mostly. It is dry under there.',
  },
];

export const powerKey = ({ part, style }: Pick<ClothesPower, 'part' | 'style'>): string =>
  `${part}:${style}`;

/** The most that one piece may give. Everything not named here is more than clothes may do. */
const MOST = {
  lure: 6,
  calm: 2,
  second: 0.01,
  xp: 1.03,
  hook: 1.15,
  parts: 1.1,
  asked: 1.1,
  kept: 0.05,
  stronger: 1.05,
  start: 0.02,
  slack: 1.1,
  drain: 0.95,
  plumb: 0.9,
} as const;

const over = (value: number | undefined, most: number): boolean =>
  value !== undefined && value > most;
const under = (value: number | undefined, least: number): boolean =>
  value !== undefined && (value < least || value > 1);

/** What of a gift is more than clothes may give, in words, or nothing. */
export function tooMuch(gives: GearGives): string | undefined {
  const { stats, when, inCold, second, xp, hook, parts, asked, bait, reel, plumb, ...rest } = gives;
  const [strange] = Object.keys(rest);
  if (strange) return `may not give ${strange}`;
  for (const one of [stats, when?.stats]) {
    if (one?.luck !== undefined || one?.control !== undefined)
      return 'may give no luck, no control';
    if (over(one?.lure, MOST.lure) || over(one?.calm, MOST.calm)) return 'gives too much of a stat';
  }
  if (over(second, MOST.second) || over(xp, MOST.xp) || over(hook, MOST.hook)) return 'is too much';
  if (over(parts, MOST.parts) || over(asked, MOST.asked)) return 'is too much';
  if (over(bait?.kept, MOST.kept) || over(bait?.stronger, MOST.stronger)) return 'is too much';
  if (over(reel?.start, MOST.start) || over(reel?.slack, MOST.slack)) return 'is too much';
  if (under(reel?.drain, MOST.drain) || under(plumb, MOST.plumb) || reel?.fill)
    return 'is too much';
  return inCold && tooMuch(inCold);
}

const SOLD = new Set(['wardrobe', 'crate', 'post', 'guild']);

export function checkClothes(
  { looks }: Pick<Content, 'looks'>,
  problems: string[],
  powers: readonly ClothesPower[] = CLOTHES_POWERS,
): void {
  const keys = powers.map(powerKey);
  if (new Set(keys).size < keys.length) problems.push('Clothes: one piece has two powers.');
  for (const power of powers) {
    const key = powerKey(power);
    const style = looks.styles[power.part].find(({ id }) => id === power.style);
    if (!style) problems.push(`Clothes: ${key} is no style.`);
    else if (style.earn && SOLD.has(style.earn.by)) {
      problems.push(`Clothes: ${key} is sold, and what is sold has no power.`);
    }
    const problem = tooMuch(power.gives);
    if (problem) problems.push(`Clothes: ${key} ${problem}.`);
  }
}
