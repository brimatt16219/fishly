import { type GearGives, NOTHING_KEPT, type RodKept, type RodPiece } from '@fishly/content';

/**
 * What a rod remembers of its player from one catch to the next (task 5.92): hearts
 * saved, fish in a row that got away, meals, and the catches somebody is counting.
 * The room keeps it, saves it as one record beside the quests, and tells the page.
 */

/** The record it is saved under, one line for each rod. */
export const RODS_RECORD = 'rods-kept';

const COUNTS = ['hearts', 'falls', 'meals', 'turns'] as const;

export function writeKept(kept: ReadonlyMap<string, RodKept>): string[] {
  return [...kept].map(([rodId, one]) =>
    [
      rodId,
      ...COUNTS.map((name) => one[name]),
      ...(one.kinds?.length ? [one.kinds.join()] : []),
    ].join(':'),
  );
}

/** Anything that is not a whole number from 0 up counts as 0. */
export function readKept(found: readonly string[]): Map<string, RodKept> {
  return new Map(
    found.map((line) => {
      const [rodId = '', ...counts] = line.split(':');
      const at = (i: number): number => {
        const count = Number(counts[i]);
        return Number.isInteger(count) && count > 0 ? count : 0;
      };
      const kinds = counts[COUNTS.length]?.split(',').filter((id) => id !== '');
      const read = { hearts: at(0), falls: at(1), meals: at(2), turns: at(3) };
      return [rodId, kinds?.length ? { ...read, kinds } : read];
    }),
  );
}

/** Whether a rod has anything to remember at all. */
export const remembers = ({
  hearts,
  falls,
  grows,
  helper,
  leaves,
  sprouts,
  chill,
  cup,
  seventh,
  chord,
  refrain,
  encore,
  returns,
  pieces,
}: GearGives = {}): boolean =>
  [
    hearts,
    falls,
    grows,
    helper,
    leaves,
    sprouts,
    chill,
    cup,
    seventh,
    chord,
    refrain,
    encore,
    returns,
    pieces,
  ].some((one) => one !== undefined);

/** Clean catches it takes for what a rod's count is of: a helper, or something left in the water. */
export const turnsNeeded = ({ helper, leaves }: GearGives): number | undefined =>
  helper?.every ?? leaves?.every;

/** The piece of a rod whose turn it is, if it is made of several. */
export const pieceNow = (
  { pieces }: GearGives,
  kept: Pick<RodKept, 'turns'> | undefined,
): RodPiece | undefined => pieces?.[(kept?.turns ?? 0) % pieces.length];

/** Whether the fish that is landed now is the one that a rod has counted up to, and so a clean catch. */
export const isSeventh = ({ seventh }: GearGives, kept: RodKept): boolean =>
  seventh !== undefined && kept.turns >= seventh.every - 1;

/**
 * After a fish is landed on it. `spent` are the hearts that the fight took. `due` says that
 * the count is full: once the helper has come, or the thing lies in the water, call `turned`.
 * Until then it stays full, so that a full bag costs nobody a fish.
 */
export function keptAfterCatch(
  kept: RodKept,
  gives: GearGives,
  { clean, spent = 0, fish }: { clean: boolean; spent?: number; fish?: string },
): { kept: RodKept; due: boolean } {
  const { hearts, sprouts } = gives;
  const every = turnsNeeded(gives);
  const saved = hearts
    ? Math.min(hearts.most, Math.max(0, kept.hearts - spent) + (clean ? 1 : 0))
    : 0;
  // What the cold has done to a rod is not a matter of catches.
  if (gives.chill) return { kept: { ...kept, hearts: saved, falls: 0 }, due: false };
  // This one counts whatever is landed, and begins again after its last.
  if (gives.seventh) {
    const turns = isSeventh(gives, kept) ? 0 : kept.turns + 1;
    return { kept: { ...kept, hearts: saved, falls: 0, turns }, due: false };
  }
  // Whatever is landed hands on to the next piece.
  if (gives.pieces) {
    const turns = (kept.turns + 1) % gives.pieces.length;
    return { kept: { ...kept, hearts: saved, falls: 0, turns }, due: false };
  }
  // The fish that comes after the last voice has the whole chord, and it begins anew.
  if (gives.chord) {
    const turns = kept.turns >= gives.chord.every ? 0 : kept.turns + (clean ? 1 : 0);
    return { kept: { ...kept, hearts: saved, falls: 0, turns }, due: false };
  }
  // The catch that comes on after the roll begins the count again, whatever it was.
  if (gives.encore) {
    const turns = kept.turns >= gives.encore.every ? 0 : kept.turns + (clean ? 1 : 0);
    return { kept: { ...kept, hearts: saved, falls: 0, turns }, due: false };
  }
  const turns = every === undefined ? 0 : Math.min(every, kept.turns + (clean ? 1 : 0));
  const { cup } = gives;
  // It is drunk with the first fish that comes up after it was full.
  const meals = cup && kept.meals >= cup.fish ? 0 : kept.meals;
  const after = { ...kept, hearts: saved, falls: 0, turns, meals };
  if (gives.refrain && fish !== undefined) {
    return { kept: { ...after, kinds: [fish] }, due: turns === every };
  }
  if (gives.returns) return { kept: { ...after, kinds: [] }, due: turns === every };
  if (!sprouts || fish === undefined) return { kept: after, due: turns === every };
  // A kind that has just been takes every leaf along, and is the first of the next.
  const before = kept.kinds ?? [];
  const kinds = before.includes(fish) ? [fish] : [...before, fish].slice(-sprouts.most);
  return { kept: { ...after, kinds }, due: turns === every };
}

/** Where the player of a rod is, as far as the cold goes: in it, out of doors but out of it, or in the warm. */
export type Chill = 'cold' | 'mild' | 'indoors';

/**
 * How cold a rod has got, in seconds of cold, after some more of it: longer in the cold, as
 * slowly back out of doors, and at once indoors. Each `chill.seconds` of it is one of its `turns`.
 */
export function chilled(
  { seconds, most }: NonNullable<GearGives['chill']>,
  before: number,
  passed: number,
  where: Chill,
): number {
  if (where === 'indoors') return 0;
  const now = before + (where === 'cold' ? passed : -passed);
  return Math.max(0, Math.min(seconds * most, now));
}

export const turned = (kept: RodKept): RodKept => ({ ...kept, turns: 0 });

/** Stands in for the kind of a fish that nobody has seen. */
export const UNSEEN = '?';

/** What a page may know of it: that something got away, but never what it was. */
export const keptShown = (kept: RodKept, gives: GearGives = {}): RodKept =>
  gives.returns && kept.kinds?.length ? { ...kept, kinds: [UNSEEN] } : kept;

/** After one got away in the fight. Every heart it had is gone, or it would have gone on. */
export function keptAfterLoss(kept: RodKept, gives: GearGives, spent = 0, fish?: string): RodKept {
  const falls = gives.falls ? Math.min(gives.falls.most, kept.falls + 1) : 0;
  return {
    ...kept,
    hearts: Math.max(0, kept.hearts - spent),
    falls,
    ...(gives.returns && fish !== undefined && { kinds: [fish] }),
  };
}

/** The step a rod that grows has come to, counted from 0 for none, and the meals to the next. */
export function rodGrowth(
  { grows }: GearGives,
  meals: number,
): { step: number; name?: string; next?: number } {
  const steps = grows?.steps ?? [];
  const step = steps.filter((one) => one.meals <= meals).length;
  const [name, next] = [steps[step - 1]?.name, steps[step]?.meals];
  return { step, ...(name && { name }), ...(next !== undefined && { next: next - meals }) };
}

/** Whether a rod takes fish out of the bag at all: to grow, or to be filled. */
export const eats = ({ grows, cup }: GearGives): boolean =>
  grows !== undefined || cup !== undefined;

/** Whether it would take one more after so many. */
export const isHungry = (gives: GearGives, meals: number): boolean =>
  gives.cup ? meals < gives.cup.fish : rodGrowth(gives, meals).next !== undefined;

export const nothingKept = (): RodKept => ({ ...NOTHING_KEPT });

/** From a page: give the rod in hand a fish out of the bag, by its item id. */
export type RodRequest = { type: 'feed'; fish: string };

/**
 * Why not. `rod`: this one does not eat. `fish`: not in the bag, or it does not wear the
 * coat. `kept`: a favourite, or it is more than its coat. `full`: it is in full flower.
 */
export type RodProblem = 'rod' | 'fish' | 'kept' | 'full' | 'busy' | 'trading';

/** Something a rod left in the water, for whoever fishes there. */
export interface LeftView {
  id: number;
  rodId: string;
  x: number;
  z: number;
  /** Milliseconds it still lies there. */
  left: number;
}

export type RodMessage =
  | { type: 'fed'; rodId: string; meals: number; grew?: string; full?: true }
  | { type: 'refused'; problem: RodProblem }
  /** All that lies in the water now, on joining and whenever something is left. */
  | { type: 'left'; all: LeftView[] };

export function readRodRequest(value: unknown): RodRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, fish } = value as Record<string, unknown>;
  const isId = typeof fish === 'string' && fish.length > 0 && fish.length <= 64;
  return type === 'feed' && isId ? { type, fish } : undefined;
}
