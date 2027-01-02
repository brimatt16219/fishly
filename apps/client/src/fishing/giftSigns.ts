import {
  type AreaId,
  FROST,
  type GearGives,
  GIFT_SIGNS,
  type GiftSign,
  NOTHING_KEPT,
  type RodKept,
  type SignTime,
  type TimeOfDay,
  type Weather,
} from '@fishly/content';
import {
  type CaughtFish,
  isCold,
  isHeld,
  isStruck,
  markOf,
  type ReelSetup,
  type ReelState,
} from '@fishly/shared';

/*
 * When the small sign of a quiet gift is due (`packages/content/src/giftSigns.ts`): one mechanism
 * for every rod, read from what it gives. It asks only what the page knows already. Until a fish is
 * landed that is nothing of its kind, and so a sign cannot give any away.
 */

type Gift = keyof GearGives;
/** Gifts that can be seen to work during the fight. */
export type FightGift =
  | 'hearts'
  | 'spares'
  | 'frost'
  | 'beat'
  | 'strike'
  | 'hold'
  | 'peg'
  | 'glints'
  | 'ends'
  | 'swaps'
  | 'breathes';

/** What the fight was like a step ago. */
export interface GiftsBefore {
  hearts: number;
  spared: boolean;
  frost: number;
  asleep: number;
  way: number;
  breath: number;
  step: number;
  held: boolean;
}

export const beforeGifts = (state: ReelState, held: boolean): GiftsBefore => ({
  hearts: state.hearts,
  spared: state.spared,
  frost: state.frost,
  asleep: state.asleep,
  way: state.way,
  breath: state.gifts?.breath ?? 0,
  step: state.step,
  held,
});

/** Which gifts did something on the step that was just played. `fish` is its place, as the path says it. */
export function giftsAtWork(
  before: GiftsBefore,
  state: ReelState,
  setup: ReelSetup,
  fish: number,
): FightGift[] {
  const { step } = before;
  const at: FightGift[] = [];
  if (state.hearts < before.hearts) at.push('hearts');
  if (state.spared && !before.spared) at.push('spares');
  if (setup.frost && state.frost >= 1 && before.frost < 1) at.push('frost');
  if (setup.beat?.sleeps && state.asleep > 0 && before.asleep <= 0) at.push('beat');
  if (isStruck(fish) && state.inside) at.push('strike');
  // At the very first step it is the nap that holds it.
  if (step > 0 && isHeld(fish) && !before.held) at.push('hold');
  if (state.gifts?.bumpedAt === step) at.push('peg');
  if (state.gifts?.tookAt === step) at.push('glints');
  const { ends } = setup;
  if (ends && !state.inside && step > setup.graceSteps) {
    const place = markOf(fish);
    if (place < ends.within || place > 1 - ends.within) at.push('ends');
  }
  if (setup.swaps && state.way !== before.way) at.push('swaps');
  const breath = state.gifts?.breath ?? 0;
  if (step > 0 && breath >= 1 && before.breath < 1) at.push('breathes');
  return at;
}

/** What the page knows of the cast. */
export interface SignsNow {
  area?: AreaId;
  water?: string;
  time: TimeOfDay;
  weather: Weather;
  season?: Parameters<typeof isCold>[1];
  /** In a shoal, with somebody else who fishes near, and with bait on the hook. */
  shoal: boolean;
  company: boolean;
  bait: boolean;
  /** What the rod remembered when it was cast. */
  kept: RodKept;
  /** A bite was let go by just before. */
  missed: boolean;
}

/** Whether a gift is at work at the moment that its sign is for. What is not here always is. */
const AT_WORK: Partial<Record<Gift, (gives: GearGives, now: SignsNow) => boolean>> = {
  encore: (gives, { kept }) => kept.turns >= (gives.encore?.every ?? 0),
  shoal: (_, { shoal }) => shoal,
  company: (_, { company }) => company,
  risk: ({ risk }, { time, kept }) => risk?.times.includes(time) === true && kept.turns > 0,
  when: ({ when }, { time, weather, area }) =>
    (!when?.time || when.time.includes(time)) &&
    (!when?.weather || when.weather.includes(weather)) &&
    (!when?.area || when.area === area),
  byWeather: ({ byWeather }, { weather }) => byWeather?.[weather] !== undefined,
  hearth: (_, now) => cold(now),
  inCold: (_, now) => cold(now),
  chill: (_, now) => cold(now),
  sprouts: (_, { kept }) => (kept.kinds?.length ?? 0) > 0,
  plumb: (_, { area }) => area === 'godsdeep',
  keepsHole: (_, { water }) => water === FROST.lake.habitat,
  bait: (_, { bait }) => bait,
  byBait: (_, { bait }) => bait,
  falls: (_, { kept }) => kept.falls > 0,
  reel: ({ reel }) => reel?.start !== undefined,
};
const cold = ({ area, season }: SignsNow): boolean => area !== undefined && isCold(area, season);

/** The same for the catch: what can be seen of the fish that lies there. */
const AT_CATCH: Partial<
  Record<Gift, (gives: GearGives, fish: CaughtFish, now: SignsNow) => boolean>
> = {
  home: ({ home }, { coat }, { area }) => coat === home?.coat && area === home?.area,
  chord: ({ chord }, { coat }) => coat !== undefined && coat === chord?.coat,
  blessed: (_, fish) => fish.blessed === true,
  shiny: (_, fish) => fish.shiny === true,
  coats: (_, { coat }) => coat !== undefined,
  helper: (_, { helper }) => helper !== undefined,
  again: (_, { second, helper, fishId }) => !helper && second?.fishId === fishId,
  follows: (_, { second, helper }) => second !== undefined && !helper,
  returns: (_, { back }) => back === true,
  knock: (_, { size }, { missed }) => missed && size === 'giant',
  giants: (_, { size }) => size === 'giant',
  tinies: (_, { size }) => size === 'tiny',
  parts: (_, { found }) => (found?.length ?? 0) > 0,
  cup: ({ cup }, _, { kept }) => cup !== undefined && kept.meals >= cup.fish,
  refrain: (_, { fishId }, { kept }) => kept.kinds?.includes(fishId) === true,
  seventh: ({ seventh }, _, { kept }) =>
    kept.turns + 1 >= (seventh?.every ?? Number.POSITIVE_INFINITY),
  mastery: (_, { clean }) => clean,
  leaves: (_, { clean }) => clean,
  // It counts at the grab, and is told here only when something came up.
  hauls: (_, { found }) => (found?.length ?? 0) > 0,
};

/** These are there at every catch, and hold back when the rod has shown something else on this cast. */
const PLAIN: readonly Gift[] = ['heavier', 'xp'];
const IN_ORDER = Object.entries(GIFT_SIGNS) as [Gift, GiftSign][];

/** The sign that is due now, if any. There is never more than one. */
export function signDue(
  gives: GearGives,
  at: Exclude<SignTime, 'fight'>,
  now: SignsNow,
  { fish, told = false }: { fish?: CaughtFish; told?: boolean } = {},
): Gift | undefined {
  return IN_ORDER.find(([gift, sign]) => {
    if (sign.at !== at || gives[gift] === undefined) return false;
    if (at !== 'landed') return AT_WORK[gift]?.(gives, now) ?? true;
    if (PLAIN.includes(gift) && told) return false;
    return fish !== undefined && (AT_CATCH[gift]?.(gives, fish, now) ?? true);
  })?.[0];
}

/** Gifts that work on many steps of a fight: one sign in each is enough. */
const ONCE: readonly FightGift[] = ['ends', 'swaps'];
/** Seconds from one sign of a fight to the next. */
const APART = 1.5;

export interface SignsOptions {
  /** What the rod in hand gives, or nothing for one that has its own moment. */
  gives: () => GearGives | undefined;
  now: () => Omit<SignsNow, 'missed' | 'shoal' | 'kept'> & { kept: RodKept | undefined };
  seconds: () => number;
  show: (sign: GiftSign, gift: Gift) => void;
}

/** Shows the signs of the rod in hand, through what the page has for it. */
export class GiftSigns {
  private readonly options: SignsOptions;
  private told = new Set<Gift>();
  private lastAt = Number.NEGATIVE_INFINITY;
  private missed = false;
  private now: SignsNow | undefined;

  constructor(options: SignsOptions) {
    this.options = options;
  }

  cast(shoal: boolean): void {
    this.told.clear();
    const seen = this.options.now();
    this.now = { ...seen, kept: seen.kept ?? NOTHING_KEPT, shoal, missed: this.missed };
    this.missed = false;
    this.due('cast');
  }

  letBy(): void {
    this.missed = true;
  }

  due(at: Exclude<SignTime, 'fight'>, fish?: CaughtFish): void {
    const gives = this.options.gives();
    if (!gives || !this.now) return;
    const gift = signDue(gives, at, this.now, { ...(fish && { fish }), told: this.told.size > 0 });
    if (gift) this.show(gift);
  }

  works(gift: FightGift): void {
    if (this.options.gives()?.[gift] === undefined) return;
    if (ONCE.includes(gift) && this.told.has(gift)) return;
    if (this.options.seconds() - this.lastAt < APART) return;
    this.show(gift);
  }

  private show(gift: Gift): void {
    const sign = GIFT_SIGNS[gift];
    if (!sign) return;
    this.told.add(gift);
    this.lastAt = this.options.seconds();
    this.options.show(sign, gift);
  }
}
