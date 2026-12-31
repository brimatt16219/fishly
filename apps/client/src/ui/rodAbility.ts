import { FISH, type GearGives, type Rod, type RodKept, VARIANTS } from '@fishly/content';
import {
  type BagFish,
  blowsOf,
  chillStats,
  eats,
  glintAt,
  heatOf,
  isHungry,
  leavesOn,
  pieceNow,
  type ReelSetup,
  type ReelState,
  rodGrowth,
  shotsLeft,
  steamLeft,
  turnsNeeded,
  untilBeat,
} from '@fishly/shared';
import { formatWeight } from '../fishing/format';
import { givesWords, statWords } from './givesWords';
import { coins } from './ListPanel';
import { BLUE, CREAM, DARK, GOLD, GREEN, LIFT, ORANGE, PINK } from './palette';
import { blank, fill, overlay, type Sprite, stamp } from './pixelArt';

/*
 * What a rod can do of its own (`packages/content/src/rodAbilities.ts`), shown where the
 * player looks as it happens: marks that close in on the fish at a beat, and a row of
 * small things under the reel bar for whatever is counted.
 */

export type PipKind =
  | 'heart'
  | 'flame'
  | 'gull'
  | 'moon'
  | 'thumb'
  | 'leaf'
  | 'flake'
  | 'cup'
  | 'plate'
  | 'hammer'
  | 'drop'
  | 'gust'
  | 'post'
  | 'bell'
  | 'ship'
  | 'hook'
  | 'page'
  | 'parcel'
  | 'crate'
  | 'sprat'
  | 'cog'
  | 'steam';
export interface Pips {
  kind: PipKind;
  lit: number;
  of: number;
}

/** A beat as the bar shows it: how far the marks stand from the fish, in pixels, and whether now is the moment. */
export interface BeatMark {
  apart: number;
  isNow: boolean;
}

const PIP_PICTURES: Record<PipKind, { rows: readonly string[]; lit: number }> = {
  heart: { rows: ['.#.#.', '#####', '#####', '.###.', '..#..'], lit: PINK },
  flame: { rows: ['..#..', '.##..', '.###.', '#####', '.###.'], lit: ORANGE },
  gull: { rows: ['.....', '##.##', '#.#.#', '..#..', '.....'], lit: CREAM },
  moon: { rows: ['.###.', '##...', '#....', '##...', '.###.'], lit: CREAM },
  thumb: { rows: ['.##..', '.##..', '#####', '####.', '####.'], lit: GOLD },
  flake: { rows: ['#.#.#', '.###.', '##.##', '.###.', '#.#.#'], lit: CREAM },
  cup: { rows: ['#...#', '#####', '#####', '.###.', '..#..'], lit: GOLD },
  plate: { rows: ['.....', '#####', '#####', '.###.', '.....'], lit: CREAM },
  hammer: { rows: ['#####', '#####', '..#..', '..#..', '..#..'], lit: ORANGE },
  gust: { rows: ['.##..', '...#.', '####.', '.....', '###..'], lit: CREAM },
  drop: { rows: ['..#..', '..#..', '.###.', '#####', '.###.'], lit: BLUE },
  post: { rows: ['.###.', '#####', '.###.', '.###.', '.###.'], lit: CREAM },
  bell: { rows: ['..#..', '.###.', '.###.', '#####', '..#..'], lit: GOLD },
  ship: { rows: ['..#..', '..##.', '..###', '#####', '.###.'], lit: GREEN },
  hook: { rows: ['..#..', '..#..', '#.#.#', '#.#.#', '.###.'], lit: GOLD },
  page: { rows: ['####.', '#..##', '#.#.#', '#...#', '#####'], lit: CREAM },
  parcel: { rows: ['.#.#.', '..#..', '##.##', '##.##', '##.##'], lit: PINK },
  crate: { rows: ['#####', '#.#.#', '#####', '#.#.#', '#####'], lit: ORANGE },
  sprat: { rows: ['.....', '.##.#', '#####', '.##.#', '.....'], lit: CREAM },
  cog: { rows: ['.#.#.', '#####', '.#.#.', '#####', '.#.#.'], lit: GOLD },
  steam: { rows: ['.##..', '####.', '.####', '..##.', '.#...'], lit: CREAM },
  leaf: { rows: ['...##', '.####', '.###.', '####.', '#....'], lit: GREEN },
};
const PIP = 5;
/** Rows that they add under the bar. */
export const PIPS_TALL = PIP + 4;

/** What of a rod's is counted under the bar during a fight. */
export function pipsOf(
  gives: GearGives | undefined,
  kept: RodKept | undefined,
  { state, setup }: { state: ReelState; setup: ReelSetup },
): Pips | undefined {
  if (setup.hearts && gives?.hearts) {
    return { kind: 'heart', lit: state.hearts, of: gives.hearts.most };
  }
  if (setup.spares) return { kind: 'leaf', lit: state.spared ? 0 : 1, of: 1 };
  const { peg } = setup.gifts ?? {};
  if (peg) return { kind: 'post', lit: peg.times - (state.gifts?.bumps ?? 0), of: peg.times };
  const shots = setup.moments?.findIndex(({ kind }) => kind === 'shots') ?? -1;
  const [loaded, fired] = [setup.moments?.[shots], state.moments?.each[shots]];
  if (loaded?.kind === 'shots' && fired) {
    return { kind: 'sprat', lit: shotsLeft(loaded, fired), of: loaded.most };
  }
  for (const [i, moment] of (setup.moments ?? []).entries()) {
    const own = state.moments?.each[i];
    if (!own) continue;
    if (moment.kind === 'ring') return { kind: 'bell', lit: own.count, of: moment.most };
    if (moment.kind === 'breaks') {
      return own.count > 0
        ? { kind: 'cog', lit: moment.pieces - own.count, of: moment.pieces }
        : { kind: 'hammer', lit: blowsOf(moment, own), of: moment.blows };
    }
    if (moment.kind === 'steam') {
      const left = steamLeft(moment, own, state.step);
      if (left > 0) return { kind: 'steam', lit: Math.ceil((left / moment.lasts) * 10), of: 10 };
    }
  }
  if (setup.heat) return { kind: 'flame', lit: heatOf(state, setup), of: setup.heat.most };
  if (!gives || !kept) return undefined;
  if (gives.falls) return { kind: 'thumb', lit: kept.falls, of: gives.falls.most };
  if (gives.chill) return { kind: 'flake', lit: kept.turns, of: gives.chill.most };
  if (gives.sprouts) {
    return { kind: 'leaf', lit: leavesOn(gives.sprouts, kept), of: gives.sprouts.most };
  }
  if (gives.pieces) {
    const { length } = gives.pieces;
    return { kind: 'bell', lit: (kept.turns % length) + 1, of: length };
  }
  // It is only at stake while the rod is the one of the night.
  if (gives.risk && setup.moments) return { kind: 'hook', lit: kept.turns, of: gives.risk.most };
  if (gives.hand) return { kind: 'ship', lit: kept.turns, of: gives.hand.ship.clean };
  if (gives.copies) return { kind: 'page', lit: kept.turns, of: gives.copies.every };
  if (gives.gifts) return { kind: 'parcel', lit: kept.turns, of: gives.gifts.every };
  if (gives.parcels) return { kind: 'parcel', lit: kept.turns, of: gives.parcels.every };
  if (gives.finds) return { kind: 'crate', lit: kept.turns, of: gives.finds.every };
  if (gives.tank) return { kind: 'steam', lit: kept.turns, of: gives.tank.every };
  if (gives.helper) return { kind: 'gull', lit: kept.turns, of: gives.helper.every };
  if (gives.chord) return { kind: 'bell', lit: kept.turns, of: gives.chord.every };
  if (gives.seventh) return { kind: 'bell', lit: kept.turns, of: gives.seventh.every };
  if (gives.encore) return { kind: 'bell', lit: kept.turns, of: gives.encore.every };
  if (gives.cup) return { kind: 'cup', lit: kept.meals, of: gives.cup.fish };
  // One that leaves something each time has nothing to count.
  if (gives.leaves && gives.leaves.every > 1)
    return { kind: 'moon', lit: kept.turns, of: gives.leaves.every };
  return undefined;
}

/** Puts them in a row under a drawn bar, in its middle, each with a dark edge. */
export function withPips(bar: Sprite, { kind, lit, of }: Pips): Sprite {
  const { rows, lit: colour } = PIP_PICTURES[kind];
  const out = blank(bar.width, bar.height + PIPS_TALL);
  overlay(out, bar, 0, 0);
  const step = PIP + 2;
  const wide = of * step + 1;
  const left = Math.floor((bar.width - wide) / 2);
  const top = bar.height + 1;
  fill(out, left, top, wide, PIP + 2, DARK);
  for (let i = 0; i < of; i++) {
    const picture = stamp(blank(PIP, PIP), rows, i < lit ? colour : LIFT);
    overlay(out, picture, left + 1 + i * step, top + 1);
  }
  return out;
}

/** What a rod puts on the track besides the bar, in shares of it. */
export interface OnTrack {
  /** Something bright, and whether it is about to go. */
  glint?: { at: number; isGoing: boolean };
  /** A post: with nothing left in it, it is only a stump. */
  post?: { at: number; isDone: boolean; isHit: boolean };
}

export function onTrack({ gifts, step }: ReelState, setup: ReelSetup): OnTrack | undefined {
  if (!setup.gifts || !gifts) return undefined;
  const glint = glintAt(setup.gifts, gifts, step);
  const { peg } = setup.gifts;
  return {
    ...(glint && { glint: { at: glint.at, isGoing: glint.left < 0.3 } }),
    ...(peg && {
      post: {
        at: peg.at,
        isDone: gifts.bumps >= peg.times,
        isHit: step - gifts.bumpedAt < peg.stops,
      },
    }),
  };
}

const GLINT = ['..#..', '.###.', '#####', '.###.', '..#..'];

/** Under the fish and over the bar. `left` is where the track begins, and `room` how long it is. */
export function drawOnTrack(
  sprite: Sprite,
  { glint, post }: OnTrack,
  { left, top, room, tall }: { left: number; top: number; room: number; tall: number },
): void {
  if (post) {
    const x = left + Math.round(post.at * room) - 1;
    const from = post.isDone ? top + tall - 3 : top;
    fill(sprite, x - 1, from, 5, top + tall - from, DARK);
    fill(sprite, x, from, 3, top + tall - from, post.isHit ? GOLD : LIFT);
    fill(sprite, x, from, 3, 1, CREAM);
  }
  if (glint) {
    const x = Math.min(left + room - 5, Math.max(left, left + Math.round(glint.at * room) - 2));
    const y = top + Math.floor((tall - 5) / 2);
    fill(sprite, x + 1, y - 1, 3, 7, DARK);
    fill(sprite, x - 1, y + 1, 7, 3, DARK);
    overlay(sprite, stamp(blank(5, 5), GLINT, glint.isGoing ? ORANGE : GOLD), x, y);
    fill(sprite, x + 2, y + 2, 1, 1, CREAM);
  }
}

/** Seconds before a beat that its marks come up, and how far from the fish. */
const COMES = 0.9;
const FAR = 16;

export function beatMark(state: ReelState, setup: ReelSetup): BeatMark | undefined {
  const { beat, stepsPerSecond } = setup;
  const steps = untilBeat(state, setup);
  if (!beat || steps === undefined || steps > COMES * stepsPerSecond) return undefined;
  const left = Math.max(0, steps) / (COMES * stepsPerSecond);
  return { apart: Math.ceil(left * FAR), isNow: Math.abs(steps) <= beat.window };
}

/**
 * Two marks that close in on the fish from its sides, over the whole height of the
 * track: press when they touch it. Dark with a pale core, they show on every bar.
 */
export function drawBeat(
  sprite: Sprite,
  { apart, isNow }: BeatMark,
  fish: { left: number; width: number },
  track: { left: number; right: number; top: number; height: number },
): void {
  const { top, height } = track;
  for (const side of [-1, 1]) {
    const near = side < 0 ? fish.left - 2 - apart : fish.left + fish.width + 1 + apart;
    const x = Math.min(track.right - 1, Math.max(track.left, near));
    fill(sprite, x - 1, top, 3, height, DARK);
    fill(sprite, x, top, 1, height, isNow ? CREAM : GOLD);
    // Hooks at its ends that point to the fish.
    for (const y of [top, top + height - 1]) {
      const inward = x - side;
      if (inward >= track.left && inward < track.right) {
        fill(sprite, inward, y, 1, 1, isNow ? CREAM : GOLD);
      }
    }
  }
}

const coatName = (id: string): string =>
  VARIANTS.coats.find((coat) => coat.id === id)?.name ?? 'special';
const times = (count: number, one: string, more: string): string =>
  `${count} ${count === 1 ? one : more}`;

/** What the rod in hand remembers, in words, for the bag. */
export function keptWords({ gives }: Pick<Rod, 'gives'>, kept: RodKept): string[] {
  if (!gives) return [];
  const { hearts, falls, helper, leaves, grows, chill, sprouts, cup, chord, hand, risk } = gives;
  const words: string[] = [];
  const last = FISH.find(({ id }) => id === kept.kinds?.at(-1))?.name;
  if (gives.refrain) words.push(last ? `Its tune now: ${last}` : 'It is waiting for a first verse');
  if (gives.returns && kept.kinds?.length) words.push('One got away. It may well be back');
  if (gives.encore) {
    const { every } = gives.encore;
    words.push(
      kept.turns >= every
        ? 'The roll is done. The next bite comes at once'
        : `Clean catches: ${kept.turns} of ${every}`,
    );
  }
  if (risk) {
    const now = Math.min(risk.most, kept.turns);
    const { control = 0, luck = 0 } = risk.each;
    const stakes = statWords({ control: control * now, luck: luck * now });
    words.push(
      `Clean at ${risk.times.join(' and ')}: ${now} of ${risk.most}${now > 0 ? `. ${stakes}` : ''}`,
    );
  }
  if (gives.parcels) {
    words.push(`Catches until the post comes: ${Math.max(0, gives.parcels.every - kept.turns)}`);
  }
  if (gives.copies) {
    const { every } = gives.copies;
    words.push(
      kept.turns >= every
        ? 'It copies the next fish that somebody near lands'
        : `Catches until it copies again: ${every - kept.turns}`,
    );
  }
  if (hand) {
    words.push(`In the hand: ${kept.meals} of ${hand.most} fish`);
    words.push(
      kept.turns >= hand.ship.clean
        ? 'Its ship comes up under the next cast'
        : `Clean catches in a row: ${kept.turns} of ${hand.ship.clean}`,
    );
  }
  const piece = pieceNow(gives, kept);
  if (piece) words.push(`${piece.name}: ${givesWords(piece.gives).join(', ')}`);
  if (sprouts) words.push(`Leaves: ${leavesOn(sprouts, kept)} of ${sprouts.most}`);
  if (chord) {
    words.push(
      kept.turns >= chord.every
        ? `All ${chord.every} voices. The next fish is ${coatName(chord.coat)}`
        : `Voices: ${kept.turns} of ${chord.every}`,
    );
  }
  if (hearts) words.push(`Hearts saved: ${kept.hearts} of ${hearts.most}`);
  if (chill) {
    const now = Math.min(chill.most, kept.turns);
    const stats = now > 0 ? `. ${statWords(chillStats(chill, now))}` : '';
    words.push(`Out in the cold: ${now} of ${chill.most} minutes${stats}`);
  }
  if (falls && kept.falls > 0) {
    words.push(`After ${times(kept.falls, 'fish', 'fish')} lost, the next reel starts fuller`);
  }
  const every = turnsNeeded(gives);
  if (cup) {
    words.push(
      kept.meals >= cup.fish
        ? 'Full. The next fish comes up heavy, and it is empty again'
        : `In it: ${kept.meals} of ${cup.fish} fish`,
    );
  }
  if (every !== undefined && every > 1 && (helper || leaves)) {
    words.push(`Clean catches: ${kept.turns} of ${every}`);
  }
  if (grows) {
    const { name, next } = rodGrowth(gives, kept.meals);
    const eaten = `Eaten: ${kept.meals} ${coatName(grows.coat)} fish`;
    const now = name ? `. ${name}` : '';
    words.push(next === undefined ? `${eaten}${now}` : `${eaten}${now}. ${next} more and it grows`);
  }
  return words;
}

/** The fish that a rod would eat next: the cheapest that it eats and that nobody would miss. */
export function nextMeal(
  gives: GearGives | undefined,
  kept: RodKept | undefined,
  fish: readonly BagFish[],
): BagFish | undefined {
  if (!gives || !eats(gives) || !isHungry(gives, kept?.meals ?? 0)) return undefined;
  const coat = gives.grows?.coat;
  return fish
    .filter((one) => one.coat === coat && !one.favourite && !one.shiny && !one.blessed)
    .sort((a, b) => a.value - b.value)[0];
}

export function mealWords(meal: BagFish | undefined, coat: string | undefined): string {
  const kind = coat === undefined ? 'plain' : coatName(coat);
  if (!meal) return `It eats ${kind} fish out of your bag, and you have none to spare`;
  const name = FISH.find(({ id }) => id === meal.fishId)?.name ?? 'fish';
  return `Feed it: a ${name}, ${formatWeight(meal.grams)}, worth ${coins(meal.value)}`;
}
