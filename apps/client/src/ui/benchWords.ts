import {
  AQUARIUM,
  AREAS,
  type AreaId,
  BAITS,
  BENCH,
  BOBBERS,
  CHARMS,
  FISH,
  KEY_THINGS,
  type MadeKind,
  NETS,
  RECIPES,
  RELICS,
  type Recipe,
  RODS,
  STOCK,
  TRAPS,
  type TrapKind,
  VARIANTS,
} from '@fishly/content';
import { type BagView, type BenchProblem, fishFor, madeAgain, sureWithin } from '@fishly/shared';
import { baitWords, charmWords, rodCoatWords, rodLine } from './gear';
import { isRelic, thingInPouch } from './pouchWords';

/** What the page says about the workbench: what a thing does, what it takes, and what is short. */

export const BENCH_PROBLEMS: Readonly<Record<BenchProblem, string>> = {
  away: 'Stand closer to a workbench.',
  level: 'Your level is too low for that.',
  needs: 'You have not done what that asks yet.',
  parts: 'Some of the parts are missing.',
  fish: 'It needs a fish you do not have. Favourites are never used.',
  coins: 'Not enough coins.',
  owned: 'You have made that already.',
  full: 'You can hold no more of those.',
  trading: 'Finish your trade first.',
  unknown: 'Nobody knows how to make that.',
};

const KIND_NAMES: Readonly<Record<MadeKind, string>> = {
  rod: 'rod',
  charm: 'charm',
  bobber: 'bobber',
  decor: 'for a tank',
  trap: 'trap',
  net: 'net',
  key: 'key thing',
  bait: 'bait',
  relic: 'relic',
};
export const kindWords = ({ makes }: Recipe): string => KIND_NAMES[makes.kind];

const LISTS: Readonly<Record<MadeKind, readonly { id: string; name: string }[]>> = {
  rod: RODS,
  charm: CHARMS,
  bobber: BOBBERS,
  decor: AQUARIUM.decor,
  trap: TRAPS.kinds,
  net: NETS.kinds,
  key: KEY_THINGS,
  bait: BAITS,
  relic: RELICS,
};

/** What a recipe makes, by name, with how many when it is more than one: "10 Changeling Grub". */
export function madeName({ makes }: Pick<Recipe, 'makes'>, times = 1): string {
  const name = LISTS[makes.kind].find(({ id }) => id === makes.id)?.name ?? makes.id;
  const count = (makes.count ?? 1) * times;
  return count === 1 ? name : `${count} ${name}`;
}

const kilos = (heaviest: number): string =>
  heaviest >= 100_000 ? 'of any weight' : `up to ${heaviest.toLocaleString('en-GB')} kg`;

export const trapWords = ({ minutes, holds, heaviest }: TrapKind): string =>
  `A fish every ${minutes} min, holds ${holds}, ${kilos(heaviest)}`;

/** What the thing does, and beside what the player has when that is worth saying. */
export function doesWords({ makes: { kind, id } }: Pick<Recipe, 'makes'>, bag: BagView): string[] {
  switch (kind) {
    case 'rod': {
      const rod = RODS.find((one) => one.id === id);
      return rod ? [rodLine(rod), ...rodCoatWords(rod)] : [];
    }
    case 'charm': {
      const charm = CHARMS.find((one) => one.id === id);
      return charm ? [charmWords(charm)] : [];
    }
    case 'bait': {
      const bait = BAITS.find((one) => one.id === id);
      return bait ? [baitWords(bait)] : [];
    }
    case 'trap': {
      const trap = TRAPS.kinds.find((one) => one.id === id);
      const best = TRAPS.kinds.filter((one) => bag.traps.includes(one.id)).at(-1);
      return [
        ...(trap ? [trapWords(trap)] : []),
        ...(trap && best && best !== trap ? [`Yours holds ${best.holds}`] : []),
      ];
    }
    case 'net': {
      const net = NETS.kinds.find((one) => one.id === id);
      const best = NETS.kinds.filter((one) => bag.nets.includes(one.id)).at(-1);
      const more = net && best ? net.holds - best.holds : 0;
      return [`Holds ${net?.holds ?? 0} fish a haul${more > 0 ? `, ${more} more than yours` : ''}`];
    }
    case 'bobber':
      return ['Only for looks. Others see it too'];
    case 'decor':
      return ['An ornament for your aquarium'];
    case 'key':
      return [KEY_THINGS.find((one) => one.id === id)?.description ?? ''];
    case 'relic':
      return [RELICS.find((one) => one.id === id)?.description ?? ''];
  }
}

/** One thing a recipe takes, and how much of it there is. */
export interface Taken {
  /** The part or the relic, for its picture. Nothing for fish. */
  id?: string;
  name: string;
  have: number;
  need: number;
  /** For a part that is short: how soon it is certain. */
  hint?: string;
}

/** Everything a recipe takes for so many, in its own order. */
export function takenBy(recipe: Recipe, times: number, bag: BagView): Taken[] {
  const all: Taken[] = recipe.parts.map(({ id, count }) => {
    const have = bag.pouch[id] ?? 0;
    const need = count * times;
    const thing = thingInPouch(id);
    const every =
      thing && 'from' in thing && thing.from.by !== 'boss' ? thing.from.every : undefined;
    const isShort = have < need && every !== undefined && !isRelic(id);
    return {
      id,
      name: thing?.name ?? id,
      have,
      need,
      ...(isShort && { hint: `sure within ${sureWithin(every, bag.since[id] ?? 0, STOCK)}` }),
    };
  });
  const { fish } = recipe;
  if (fish) {
    const coat = VARIANTS.coats.find(({ id }) => id === fish.coat)?.name;
    all.push({
      name: FISH.find(({ id }) => id === fish.species)?.name ?? `Fish in the ${coat} coat`,
      have: fishFor(recipe, bag.fish).length,
      need: fish.count * times,
    });
  }
  return all;
}

/** For the line under the player panel: what is still short, or that it can be made. */
export function recipeGoal(recipe: Recipe, bag: BagView): string {
  const short = takenBy(recipe, 1, bag).filter(({ have, need }) => have < need);
  const name = madeName(recipe);
  if (short.length === 0) return `${name}: ready at a workbench`;
  return `${name}: ${short.map((one) => `${one.name} ${one.have}/${one.need}`).join(', ')}`;
}

/** What is said once a thing is made, and where to find it. */
export function madeWords(recipe: Recipe, times: number, xp: number): string {
  const WHERE: Readonly<Record<MadeKind, string>> = {
    rod: 'Take it up from the Rods tab in your bag.',
    charm: 'Wear it from the Charms tab in your bag.',
    bobber: 'Use it from the Bobbers tab in your bag.',
    decor: 'Set it out in one of your tanks.',
    trap: 'Set it from the Traps tab in your bag.',
    net: 'Hang it on your boat from the Traps tab in your bag.',
    key: 'It is yours for good.',
    bait: 'It is with your bait.',
    relic: 'It is with your parts.',
  };
  const paid = xp > 0 ? ` +${xp.toLocaleString('en-GB')} XP.` : '';
  return `Made: ${madeName(recipe, times)}.${paid} ${WHERE[recipe.makes.kind]}`;
}

/** The bench's pages, an area each, in the order the areas open. The sea's stands before Coral Steps'. */
export const benchPages = (): AreaId[] => {
  const order = (id: AreaId): number =>
    // What opens a place is there from early on, and says nothing of when its area's bench is of use.
    Math.min(
      ...RECIPES.filter(({ area, makes }) => area === id && makes.kind !== 'key').map(
        ({ level }) => level,
      ),
    );
  return AREAS.map(({ id }) => id)
    .filter((id) => RECIPES.some((recipe) => recipe.area === id))
    .sort((a, b) => order(a) - order(b));
};

export type RecipeStand = 'ready' | 'open' | 'level' | 'made';
/** What can be made now first, then what is only short of something, then what waits for a level, then what is made. */
export function inBenchOrder(
  recipes: readonly Recipe[],
  standOf: (recipe: Recipe) => RecipeStand,
): Recipe[] {
  const ORDER: readonly RecipeStand[] = ['ready', 'open', 'level', 'made'];
  const rank = (recipe: Recipe): number => ORDER.indexOf(standOf(recipe));
  return [...recipes].sort((a, b) => rank(a) - rank(b) || a.level - b.level);
}

export const isAgain = (recipe: Recipe): boolean => madeAgain(recipe, BENCH);
