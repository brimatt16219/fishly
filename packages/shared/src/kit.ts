import {
  type CharacterLook,
  CLOTHES,
  CLOTHES_POWERS,
  type ClothesPower,
  type GearGives,
  type LookCatalogue,
  powerKey,
} from '@fishly/content';
import type { BookRecord } from './book.ts';
import { type Deeds, type EarnRules, isEarned } from './loadout.ts';
import type { CaughtFish } from './messages.ts';
import type { QuestRecord } from './quests.ts';

/** Clothes that help a little, and what comes in by itself (task 5.110). */

export const powerOf = (key: string): ClothesPower | undefined =>
  CLOTHES_POWERS.find((power) => powerKey(power) === key);

/** The pieces that count, as saved: those there are, and no more than count at once. */
export const wornUnderneath = (quests: readonly QuestRecord[] | undefined): string[] => {
  const found = quests?.find(({ quest }) => quest === CLOTHES.record)?.found ?? [];
  return found.filter((key) => powerOf(key) !== undefined).slice(0, CLOTHES.slots);
};

/** Whether a player has a piece: it is everybody's, or they have earned it. */
export function hasPiece(
  { part, style }: Pick<ClothesPower, 'part' | 'style'>,
  looks: LookCatalogue,
  rules: EarnRules,
  book: Iterable<BookRecord>,
  deeds: Deeds,
): boolean {
  const found = looks.styles[part].find(({ id }) => id === style);
  return found !== undefined && (!found.earn || isEarned(found.earn, rules, [...book], deeds));
}

/** Whether a piece is to be seen on a player. A hat that is a mask and a costume hide what is under them. */
export const isWornOpenly = ({ part, style }: ClothesPower, look: CharacterLook): boolean =>
  look[part] === style && look.costume === 'none';

export const clothesGive = (keys: readonly string[]): GearGives[] =>
  keys.slice(0, CLOTHES.slots).flatMap((key) => powerOf(key)?.gives ?? []);

/** The pieces that count once one is put on in a new look: it takes a free place, and pushes nothing out. */
export function dressed(on: readonly string[], from: CharacterLook, to: CharacterLook): string[] {
  const all = [...on];
  for (const power of CLOTHES_POWERS) {
    const key = powerKey(power);
    const isNew = from[power.part] !== to[power.part] && to[power.part] === power.style;
    if (isNew && all.length < CLOTHES.slots && !all.includes(key)) all.push(key);
  }
  return all;
}

// ---------------------------------------------------------------- what is said

export type KitRequest =
  /** Has a piece count, or lets it be. */
  | { type: 'power'; key: string; on: boolean }
  /** Props a rod up at the water before the player, or takes it in. */
  | { type: 'prop'; rodId: string }
  | { type: 'take' };

/** `slots`: two count already. `inUse`: the rod is in the player's hand. */
export type KitProblem =
  'unknown' | 'slots' | 'level' | 'inUse' | 'water' | 'aboard' | 'indoors' | 'trading';

/** Why a propped rod was taken in without being asked. */
export type PropEnd = 'left' | 'hand' | 'taken';

export type KitMessage =
  | { type: 'clothes'; on: string[] }
  /** The rod propped up, and how many fish it has brought so far. */
  | { type: 'prop'; rodId: string | null; caught: number; why?: PropEnd }
  /** In the bag already. */
  | { type: 'brought'; by: 'rod' | 'animal'; fish: CaughtFish }
  | { type: 'brought'; by: 'animal'; bait: string }
  | { type: 'refused'; problem: KitProblem };

const isWord = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= 48;

export function readKitRequest(value: unknown): KitRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, key, on, rodId } = value as Record<string, unknown>;
  if (type === 'power') {
    return isWord(key) && typeof on === 'boolean' ? { type, key, on } : undefined;
  }
  if (type === 'prop') return isWord(rodId) ? { type, rodId } : undefined;
  return type === 'take' ? { type } : undefined;
}

/** A propped rod in the shared state: which, where its foot is and the way its line goes. */
export interface ProppedRod {
  rodId: string;
  x: number;
  z: number;
  facing: number;
}

export const writeProp = ({ rodId, x, z, facing }: ProppedRod): string =>
  [rodId, x.toFixed(2), z.toFixed(2), facing.toFixed(2)].join('|');

export function readProp(text: string): ProppedRod | undefined {
  const [rodId, ...rest] = text.split('|');
  const [x, z, facing] = rest.map(Number);
  if (!rodId || x === undefined || z === undefined || facing === undefined) return undefined;
  return [x, z, facing].every(Number.isFinite) ? { rodId, x, z, facing } : undefined;
}
