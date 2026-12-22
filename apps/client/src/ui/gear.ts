import {
  AREAS,
  type Bait,
  BOBBERS,
  BOOK,
  CHARMS,
  type Charm,
  type Earn,
  RARITIES,
  type StatChange,
  VARIANTS,
} from '@fishly/content';
import type { Thing } from '@fishly/shared';

/**
 * What baits, charms and bobbers do and how they are earned, in words. All
 * of it is in the public game data; which fish a bait draws is not, and only
 * the book says, as a player masters each fish.
 */

const STAT_NAMES = { lure: 'Lure', luck: 'Luck', control: 'Control', calm: 'Calm' } as const;

/** Such as "Lure +20, Control -6". */
export function statWords(stats: StatChange): string {
  return Object.entries(STAT_NAMES)
    .flatMap(([key, name]) => {
      const value = stats[key as keyof StatChange];
      return value ? [`${name} ${value > 0 ? '+' : ''}${value}`] : [];
    })
    .join(', ');
}

const percent = (share: number): string => `${Number((share * 100).toFixed(1))}%`;

/** How much likelier the ordinary coats are, such as "Coats twice as often". */
function coatsWords(times: number): string {
  return times === 2 ? 'Coats twice as often' : `Coats ${percent(times - 1)} more often`;
}

export function baitWords(bait: Bait): string {
  const words: string[] = [];
  if (bait.draw) {
    words.push(
      bait.draw === 100
        ? 'Fish that like it bite twice as often'
        : `Fish that like it bite ${bait.draw}% more`,
    );
  }
  if (bait.stats) words.push(statWords(bait.stats));
  if (bait.coats) words.push(coatsWords(bait.coats));
  if (bait.coat) {
    const coat = VARIANTS.coats.find((entry) => entry.id === bait.coat?.id);
    words.push(`${percent(bait.coat.chance)} chance of ${coat?.name ?? 'a coat'}`);
  }
  return words.join('. ');
}

export function charmWords(charm: Charm): string {
  const words: string[] = [];
  if (charm.stats) {
    const when = charm.time ? ` at ${charm.time.join(' and ')}` : '';
    words.push(statWords(charm.stats) + when);
  }
  if (charm.coats) words.push(coatsWords(charm.coats));
  if (charm.keepsBait) words.push(`Keeps the bait ${percent(charm.keepsBait)} of the time`);
  return words.join('. ');
}

/** What to do to earn something, such as "Land 300 fish". */
export function earnWords(earn: Earn): string {
  const number = (count: number): string => count.toLocaleString('en-GB');
  switch (earn.by) {
    case 'page':
      return `Catch every fish of ${AREAS.find((area) => area.id === earn.area)?.name ?? 'an area'}`;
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
    case 'giant':
      return `Catch a Giant of ${earn.species} species`;
    case 'shiny':
      return earn.species === 1 ? 'Catch a Shiny fish' : `Catch a Shiny of ${earn.species} species`;
    case 'coats':
      return `Catch fish in ${earn.coats} different coats`;
  }
}

/** A thing earned, as the banner names it, such as "Moth Jar charm". */
export function thingWords(thing: Thing): string {
  const list: readonly { id: string; name: string }[] = thing.kind === 'charm' ? CHARMS : BOBBERS;
  const name = list.find((entry) => entry.id === thing.id)?.name ?? thing.id;
  return `${name} ${thing.kind}`;
}
