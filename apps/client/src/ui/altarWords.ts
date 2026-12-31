import { ALTAR, ENCHANTS, type Enchant, type EnchantPool, RELICS } from '@fishly/content';
import {
  type AltarProblem,
  altarSlot,
  asleepFor,
  isAwake,
  lostFor,
  type RodEnchants,
  stillIn,
} from '@fishly/shared';

/** What the page says about enchants and the altar. */

export const ALTAR_PROBLEMS: Readonly<Record<AltarProblem, string>> = {
  away: 'Stand closer.',
  aboard: 'Step ashore first.',
  fishing: 'Bring your line in first.',
  level: 'You are not far enough for that yet.',
  table: 'The stone turns it over, and gives it back. It is for the table at Duskquill Castle.',
  lesson: 'The table wants to see your lesson first.',
  asleep: 'The stone is asleep. It wakes at dusk.',
  relic: 'You have none of those.',
  coins: 'Not enough coins.',
  changed: 'Your rod is not as it was. Look again.',
  full: 'Your pouch holds no more of those.',
  owned: 'You have that already.',
  trading: 'Finish your trade first.',
  unknown: 'That did not work. Try again.',
};

/** What the enchants of each pool are called together. */
export const POOL_WORDS: Readonly<Record<EnchantPool, string>> = {
  plain: 'plain enchants',
  strong: 'strong enchants',
  bargain: 'enchants with a price attached',
  second: 'small enchants for the second slot',
  unwritten: 'unwritten enchants, which fill both slots',
};

/** The same on one line of a row, which is some 24 letters wide. */
export const POOL_SHORT: Readonly<Record<EnchantPool, string>> = {
  plain: 'Plain enchants',
  strong: 'Strong enchants',
  bargain: 'Each has its price',
  second: 'For the second slot',
  unwritten: 'Fills both slots',
};

export const enchantOf = (id: string | undefined): Enchant | undefined =>
  id === undefined ? undefined : ENCHANTS.find((one) => one.id === id);

/** What an enchant does, and on a line of its own what it costs the rod. */
export const enchantLines = ({ words, cost }: Enchant): string[] => [
  words,
  ...(cost ? [`Its price: ${cost}`] : []),
];

/** What a rod wears, a line for each: "Quicktide: Lure +13". Nothing for a bare one. */
export function wornLines(worn: RodEnchants = {}): string[] {
  return [worn.first, worn.second].flatMap((id) => {
    const enchant = enchantOf(id);
    if (!enchant) return [];
    const { name, words, cost } = enchant;
    return [`${name}: ${words}${cost ? `. ${cost}` : ''}`];
  });
}

/** What a relic may still bring this rod. */
export function stillToCome(
  relicId: string,
  drawn: ReadonlySet<string>,
  worn: RodEnchants = {},
): Enchant[] {
  const pool = RELICS.find(({ id }) => id === relicId)?.pool;
  return pool ? stillIn(ENCHANTS, pool, drawn, worn[altarSlot(pool)]) : [];
}

/** Minutes of the player's own until the altar wakes, at least one while it sleeps. A day is `dayMinutes` long. */
export const wakesInMinutes = (hour: number, dayMinutes: number): number =>
  isAwake(hour, ALTAR) ? 0 : Math.max(1, Math.ceil((asleepFor(hour, ALTAR) / 24) * dayMinutes));

/** What giving a relic does, said before it is given: what may come, and what goes for good. */
export function warningLines(
  relicId: string,
  rodName: string,
  left: readonly Enchant[],
  lost: readonly Enchant[],
  /** Who gives it: the stone under the knoll, or the table of the castle. */
  by: 'stone' | 'table' = 'stone',
): string[] {
  const pool = RELICS.find(({ id }) => id === relicId)?.pool ?? 'plain';
  return [
    left.length === 1
      ? `The ${by} puts ${left[0]?.name} on your ${rodName}: nothing else is left.`
      : `The ${by} puts one of ${left.length} ${POOL_WORDS[pool]} on your ${rodName}, each as likely as the next.`,
    ...(pool === 'unwritten' ? ['It fills both slots of the rod.'] : []),
    ...(lost.length === 1
      ? [`It takes the place of ${lost[0]?.name}, which is gone for good.`]
      : lost.length > 1
        ? [
            `It takes the place of ${lost.map(({ name }) => name).join(' and ')}. Both are gone for good.`,
          ]
        : []),
  ];
}

/** What a rod loses to a relic, by id for the room and whole for the page. */
export function goesFor(relicId: string, worn: RodEnchants = {}) {
  const pool = RELICS.find(({ id }) => id === relicId)?.pool ?? 'plain';
  const { instead, also } = lostFor(ENCHANTS, pool, worn);
  const lost = [instead, also].flatMap((id) => enchantOf(id ?? undefined) ?? []);
  return { instead, also, lost };
}
