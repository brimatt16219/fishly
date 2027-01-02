import type { BagSize, Bait, Boat, Levels, Quest, Rod, Title } from '@fishly/content';
import type { CatchRules } from '@fishly/content/secret';

/**
 * Coins a merchant pays: price per kilogram times weight, times any variant
 * multipliers, which together never pass the limit in the rules (25 times).
 * Every fish is worth at least 1 coin.
 */
export function saleValue(
  pricePerKg: number,
  grams: number,
  rules: CatchRules,
  multipliers: readonly number[] = [],
): number {
  const combined = multipliers.reduce((product, multiplier) => product * multiplier, 1);
  const capped = Math.min(combined, rules.mostSaleMultiplier);
  return Math.max(1, Math.round((pricePerKg * grams * capped) / 1000));
}

/** XP for a catch. A clean catch, where progress never dropped, pays more. */
export function catchXp(
  areaBaseXp: number,
  rarityXp: number,
  clean: boolean,
  rules: CatchRules,
  times = 1,
): number {
  return Math.round(areaBaseXp * rarityXp * (clean ? rules.cleanXp : 1) * times);
}

/** XP needed to go from a level to the next. */
export function xpToNext(level: number, levels: Levels): number {
  return Math.round(levels.scale * (level + (level * level) / 100) * easeAt(level, levels));
}

/** How much of its XP a level asks for: less at the beginning, and level at both ends of the rise. */
function easeAt(level: number, { ease }: Levels): number {
  const part = Math.min(1, (level - 1) / (ease.until - 1));
  return ease.least + (1 - ease.least) * part * part * (3 - 2 * part);
}

/** Total XP needed to reach a level from level 1. */
export function xpToReach(level: number, levels: Levels): number {
  let total = 0;
  for (let at = 1; at < Math.min(level, levels.cap); at++) total += xpToNext(at, levels);
  return total;
}

export interface LevelProgress {
  level: number;
  /** XP earned since reaching this level. */
  into: number;
  /** XP this level needs in all. 0 at the level cap. */
  needed: number;
}

/** Where a player stands for a total amount of XP. */
export function levelAt(totalXp: number, levels: Levels): LevelProgress {
  let level = 1;
  let left = Math.max(0, Math.floor(totalXp));
  while (level < levels.cap) {
    const needed = xpToNext(level, levels);
    if (left < needed) return { level, into: left, needed };
    left -= needed;
    level++;
  }
  return { level: levels.cap, into: 0, needed: 0 };
}

/**
 * What going from level `from` up to level `to` opened, in the words the
 * level-up banner shows: rods, baits, bags, boats and titles that need one of those levels, and
 * the unlocks in the game data, lowest level first. Empty when nothing opened.
 */
export function unlocksReached(
  from: number,
  to: number,
  content: {
    levels: Levels;
    rods: readonly Rod[];
    baits: readonly Bait[];
    bags: readonly BagSize[];
    boats: readonly Boat[];
    /** A main rod waits for its deed as well, and its line says so. */
    quests?: readonly Quest[];
    titles?: readonly Title[];
  },
): string[] {
  const reached: { level: number; words: string }[] = [];
  for (const rod of content.rods) {
    // A rod that is won, given or bought by a guild is not opened by a level.
    const shop = rod.soldIn === 'undersold' ? 'at a market of the night' : 'at the shop';
    const where = rod.soldIn ? shop : rod.path === 'crafted' && 'at a workbench';
    if (where && rod.level > from && rod.level <= to) {
      const deed = content.quests?.some(({ opens }) => opens === rod.id);
      reached.push({
        level: rod.level,
        words: `${rod.name}${deed ? ', for a deed' : ` ${where}`}`,
      });
    }
  }
  for (const bait of content.baits) {
    if (bait.level > from && bait.level <= to) {
      reached.push({ level: bait.level, words: `${bait.name} bait` });
    }
  }
  for (const bag of content.bags) {
    if (bag.level > from && bag.level <= to) {
      reached.push({ level: bag.level, words: `${bag.name} at the shop` });
    }
  }
  for (const boat of content.boats) {
    if (boat.soldIn && boat.level > from && boat.level <= to) {
      reached.push({ level: boat.level, words: `${boat.name} at the boatyard` });
    }
  }
  for (const unlock of content.levels.unlocks) {
    if (unlock.level > from && unlock.level <= to) reached.push(unlock);
  }
  for (const { name, earn } of content.titles ?? []) {
    if (earn.by === 'level' && earn.level > from && earn.level <= to) {
      reached.push({ level: earn.level, words: `The title "${name}"` });
    }
  }
  return reached.sort((a, b) => a.level - b.level).map((entry) => entry.words);
}
