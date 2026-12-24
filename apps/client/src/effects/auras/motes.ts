import type { AuraInk, GearAura, GearAuraLayer, GearAuraShape } from '@fishly/content';

/*
 * Where the pictures of an aura are at a moment. Everything follows from the step of
 * a slow clock, with nothing kept from one step to the next, so that the world and
 * the small pictures in the bag draw one and the same thing.
 */

/** Steps a second, as pixel art is animated on twos. */
export const AURA_CLOCK = 12;
/** How many times slower an aura moves for whoever asked for less flashing. */
export const CALM_SLOWER = 4;

/** One little picture. `along` and `side` are on the line of the thing, `dx` and `dy` pixels from there, up the screen. */
export interface Mote {
  along: number;
  side: number;
  over: number;
  dx: number;
  dy: number;
  shape: GearAuraShape;
  ink: AuraInk;
  /** How much of it is there, 0 to 1. It thins out by a pattern. */
  left: number;
  /** Behind the thing, not before it. */
  behind: boolean;
}

/** A number from 0 to 1 that looks like chance and is always the same. */
export function scatter(a: number, b: number, c: number): number {
  let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263) ^ Math.imul(c + 3, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Whole at first and in the middle, thinning over the last third. */
const thinning = (age: number): number => Math.min(1, (1 - age) * 3);
/** Thin as well as it comes. */
const comesAndGoes = (age: number): number => Math.min(1, age * 5, (1 - age) * 3);

const at = <T>(list: readonly T[], index: number): T =>
  list[((index % list.length) + list.length) % list.length] as T;
const aged = <T>(list: readonly T[], age: number): T =>
  list[Math.min(list.length - 1, Math.floor(age * list.length))] as T;

const TAU = Math.PI * 2;
const mote: Mote = {
  along: 0,
  side: 0,
  over: 0,
  dx: 0,
  dy: 0,
  shape: 'dot',
  ink: [0, 0],
  left: 1,
  behind: false,
};

/** How many pictures of a layer there are when only a share of them is drawn. */
export const countAt = (layer: GearAuraLayer, share: number): number =>
  share <= 0 ? 0 : Math.max(1, Math.round(layer.count * share));

/**
 * Tells `each` of every picture of a layer. The object it is given is used again for the
 * next one. `seed` keeps two of the same aura, side by side, from moving as one.
 */
export function layerMotes(
  layer: GearAuraLayer,
  options: { step: number; seed: number; share: number; calm: boolean },
  each: (mote: Readonly<Mote>) => void,
): void {
  const { shapes, inks, from, to, reach, motion } = layer;
  const { seed, calm } = options;
  const step = calm ? Math.floor(options.step / CALM_SLOWER) : options.step;
  const count = countAt(layer, options.share);
  // Evened out, a turn is whole steps: nothing jumps where it starts again.
  const round = step / (layer.seconds * AURA_CLOCK) + scatter(seed, 0, 1);
  const tilt = layer.tilt ?? 0.34;
  for (let i = 0; i < count; i++) {
    const total = round + i / count;
    const turn = Math.floor(total);
    const age = total - turn;
    const inTurn = motion === 'ring' || layer.mixed === true;
    // A ring of fewer than it has shapes changes them as it goes: a moth beats its wings.
    const flaps = motion === 'ring' && shapes.length > count ? Math.floor(step / 2) : 0;
    mote.shape = inTurn
      ? at(shapes, i + flaps + turn * Number(motion !== 'ring'))
      : aged(shapes, age);
    mote.ink = inTurn ? at(inks, i + turn * Number(motion !== 'ring')) : aged(inks, age);
    mote.along = from;
    mote.side = 0;
    mote.over = layer.over ?? 0;
    mote.dx = 0;
    mote.dy = 0;
    mote.left = 1;
    mote.behind = false;
    const chosen = scatter(seed + i * 17, turn, 2);
    const aside = scatter(seed + i * 17, turn, 3) * 2 - 1;
    const sway = (layer.sway ?? 0) * Math.sin(age * TAU + aside * 3);
    switch (motion) {
      case 'ring':
      case 'wind': {
        const angle = motion === 'ring' ? age * TAU : age * TAU * (layer.turns ?? 2) + i;
        if (motion === 'wind') {
          mote.along = from + (to - from) * age;
          mote.left = comesAndGoes(age);
        }
        mote.dx = Math.cos(angle) * reach;
        mote.dy = Math.sin(angle) * reach * tilt;
        mote.behind = Math.sin(angle) > 0;
        break;
      }
      case 'rise':
      case 'fall':
        mote.along = from + (to - from) * chosen;
        mote.side = aside * (layer.side ?? 0);
        mote.dx = sway + (layer.side ? 0 : aside * (layer.sway ?? 0) * 0.5);
        mote.dy = age * reach * (motion === 'rise' ? 1 : -1);
        mote.left = thinning(age);
        mote.behind = aside > 0.3;
        break;
      case 'run':
        mote.along = from + (to - from) * age;
        mote.side = (layer.side ?? 0) * (i % 2 === 0 ? 1 : -1);
        mote.dx = layer.side ? 0 : aside * reach;
        mote.dy = layer.side ? aside * reach : 0;
        mote.left = comesAndGoes(age);
        break;
      case 'stay':
        mote.along = count > 1 ? from + ((to - from) * i) / (count - 1) : from;
        mote.dy = reach + Math.round(Math.sin(age * TAU));
        mote.behind = true;
        break;
      case 'flash':
        mote.along = from + (to - from) * chosen;
        mote.side = aside * (layer.side ?? 0);
        mote.dx = aside * reach;
        mote.dy = (scatter(seed + i * 17, turn, 4) * 2 - 1) * reach;
        mote.left = comesAndGoes(age);
        break;
    }
    each(mote);
  }
}

/** How many pictures an aura comes to at the best quality. */
export const aurasCount = (aura: GearAura): number =>
  aura.layers.reduce((sum, { count }) => sum + count, 0);
