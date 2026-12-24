import { CRADLERAIL, HUNDREDHEAT } from './rodAbilities.ts';
import type { Bobber, Charm, Decor, Rod } from './types.ts';

/**
 * The gear of Emberjaw Caldera. Ysolt Hammerlow sells five rods, as every big
 * island does: a steady, a lucky and a quick one, each poor at something, and
 * two all-round ones on the main path. Three are born heat-proof and two are
 * made of what burns, and those two are the best of their kind anywhere there
 * is water. So whoever fishes in lava gives something up for it, until they can
 * pay for a rod that is good at everything. Names are placeholders.
 */
export const CALDERA_RODS: readonly Rod[] = [
  {
    // As steady as the Bogoak and no steadier: more would land fish by itself (gear-systems.md, 4.5).
    id: 'toothpick-rod',
    name: 'Toothpick Rod',
    description: 'His, by right. Posy says that he will not miss it, and that it has been boiled.',
    path: 'sidegrade',
    soldIn: 'emberjaw-caldera',
    price: 90_000,
    level: 44,
    stats: { lure: 22, luck: 95, control: 32, calm: 34, strength: 60_000 },
    heatproof: true,
  },
  {
    id: 'quickmatch-rod',
    name: 'Quickmatch Rod',
    description:
      'One long fuse, and it has never gone out. Do not, whatever you do, take it near lava.',
    path: 'sidegrade',
    soldIn: 'emberjaw-caldera',
    price: 130_000,
    level: 50,
    stats: { lure: 88, luck: 95, control: 14, calm: 12, strength: 400 },
    effect: { kind: 'embers', colors: [0xffffff, 0xf6d04d, 0xe0603c], rate: 2, burst: 12 },
  },
  {
    // Past 200 or so, luck itself has little left to give: every rarity has its ceiling.
    // So this one is lucky in another way as well.
    id: 'longstraw-rod',
    name: 'Longstraw Rod',
    description: 'Everybody else drew a shorter one. It is still straw, so mind the sparks.',
    path: 'sidegrade',
    soldIn: 'emberjaw-caldera',
    price: 150_000,
    level: 54,
    stats: { lure: 48, luck: 270, control: 4, calm: 18, strength: 3_000 },
    gives: { shiny: 1.5, blessed: 1.5 },
    effect: { kind: 'petals', colors: [0xfff3c0, 0xe2c878, 0xc49a5a], rate: 1.6, burst: 10 },
  },
  {
    id: 'cradlerail-rod',
    name: 'Cradlerail Rod',
    description: 'One bar of a very large cradle. Whatever is on it nods off for a moment.',
    path: 'main',
    soldIn: 'emberjaw-caldera',
    price: 400_000,
    level: 78,
    stats: { lure: 64, luck: 185, control: 30, calm: 31, strength: 20_000 },
    // Without it the Moonrake, for a third of the price, would bring more coins.
    coat: { id: 'quenched', chance: 0.12 },
    gives: { nap: 1.5, ...CRADLERAIL },
    heatproof: true,
    effect: { kind: 'embers', colors: [0xfff8e2, 0xf2c14e, 0x7f78d8], rate: 1.8, burst: 13 },
  },
  {
    id: 'hundredheat-rod',
    name: 'Hundredheat Rod',
    description: 'A hundred times into the fire, and into the sea after each. It remembers both.',
    path: 'main',
    soldIn: 'emberjaw-caldera',
    price: 800_000,
    level: 98,
    needs: { by: 'page', area: 'emberjaw-caldera', share: 0.5 },
    stats: { lure: 70, luck: 215, control: 32, calm: 32, strength: 60_000 },
    coat: { id: 'quenched', chance: 0.2 },
    gives: { heavier: 1.3, ...HUNDREDHEAT },
    heatproof: true,
    effect: {
      kind: 'embers',
      colors: [0xffffff, 0xffb347, 0xb06ad8, 0x3f7ad8],
      rate: 2.6,
      burst: 15,
    },
  },
];

/** Bobbers of the Caldera: four from Ysolt's stall, one for its page, and two that its people give. */
export const CALDERA_BOBBERS: readonly Bobber[] = [
  {
    id: 'buttered-toast',
    name: 'Buttered Toast',
    description: 'Lands butter side down, every single time. Ysolt has stopped apologising.',
    soldIn: 'emberjaw-caldera',
    price: 60_000,
    effect: { kind: 'glint', colors: [0xfff8c0, 0xf6d04d], rate: 0.5, burst: 9 },
  },
  {
    id: 'pot-belly',
    name: 'Pot-belly',
    description: 'A stove for one. It draws beautifully as soon as something bites.',
    soldIn: 'emberjaw-caldera',
    price: 95_000,
    effect: { kind: 'embers', colors: [0xffc060, 0xe0603c, 0x4a505c], rate: 1.2, burst: 13 },
  },
  {
    id: 'hearth-cat',
    name: 'Hearth Cat',
    description: 'Asleep in the warmest place there is. A bite is the only thing that wakes it.',
    soldIn: 'emberjaw-caldera',
    price: 150_000,
    effect: { kind: 'embers', colors: [0xffe0a0, 0xf0982c, 0x8a3a34], rate: 0.9, burst: 14 },
  },
  {
    id: 'pocket-volcano',
    name: 'Pocket Volcano',
    description: 'Quite dormant. It says so on the box.',
    soldIn: 'emberjaw-caldera',
    price: 240_000,
    effect: {
      kind: 'embers',
      colors: [0xffffff, 0xffb03a, 0xe0501e, 0x5a3a3a],
      rate: 2.4,
      burst: 16,
    },
  },
  {
    id: 'counted-sheep',
    name: 'Counted Sheep',
    description: 'At a bite it jumps. Try to stay awake for that.',
    soldIn: null,
    price: 0,
    earn: { by: 'page', area: 'emberjaw-caldera' },
    effect: { kind: 'petals', colors: [0xffffff, 0xe6f6ff, 0x9aa6ee], rate: 1.4, burst: 14 },
  },
  {
    id: 'milk-tooth',
    name: 'Milk Tooth',
    description: "Tam's. It wobbled for three weeks and it wobbles still.",
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: 'under-the-pillow' },
  },
  {
    id: 'smoked-tie',
    name: 'Smoked Tie',
    description: 'Worn once, at a wedding, and never again by the same man.',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: 'something-loud' },
  },
];

export const CALDERA_CHARMS: readonly Charm[] = [
  {
    id: 'warm-penny',
    name: 'Warm Penny',
    description: 'It was under his tongue for a hundred years, and it has not cooled yet.',
    earn: { by: 'page', area: 'emberjaw-caldera' },
    stats: { lure: 8, luck: 20 },
    area: 'emberjaw-caldera',
  },
  {
    id: 'loose-thread',
    name: 'Loose Thread',
    description: 'Blue wool, left over from something large. Hold it, and you feel held.',
    earn: { by: 'quest', quest: 'something-to-hold' },
    stats: { control: 2, calm: 7 },
  },
];

export const CALDERA_DECOR: readonly Decor[] = [
  {
    id: 'four-anvils',
    name: 'Four Small Anvils',
    kind: 'ornament',
    price: 0,
    earn: { by: 'page', area: 'emberjaw-caldera' },
  },
];
