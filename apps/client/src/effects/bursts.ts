import * as THREE from 'three/webgpu';
import { PALETTE, type Paint } from '../models/palette';
import { createRandom } from '../util/random';
import { SPARK_STEP, type Sparks } from './Sparks';

/*
 * The game's bursts of light, each made of sparks. Colours come only from the
 * palette, as steps of a ramp from hot to cool, never smooth gradients.
 */

const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((paint) => new THREE.Color(PALETTE[paint]));

/** White-hot to old gold: the colours of a new level. */
const GOLD = ramp('sparkWhite', 'lantern', 'windowLit', 'brass');

const random = createRandom(97);
const between = (least: number, most: number) => least + random() * (most - least);

/** White through bright aqua to sea blue: a fish new to the book. */
const NEW = ramp('sparkWhite', 'sparkAqua', 'fishBlue', 'paintBlue');

/** Seconds from the start of a level-up burst to its last spark going out. */
export const LEVEL_UP_SECONDS = 1.9;

/**
 * A small burst over a player's head for a species new to their book: a star
 * that opens, and a spray of sparks thrown up and out that fall away.
 * `x, y, z` is where their feet are.
 */
export function newSpeciesBurst(sparks: Sparks, x: number, y: number, z: number): void {
  const top = y + 2.1;
  const spray = sparks.howMany(20);
  for (let i = 0; i < spray; i++) {
    const angle = (i / spray) * Math.PI * 2 + random() * 0.3;
    const speed = between(1.2, 2.2);
    sparks.add({
      x,
      y: top,
      z,
      vx: Math.cos(angle) * speed,
      vy: between(1.4, 2.6),
      vz: Math.sin(angle) * speed,
      gravity: 3.5,
      drag: 1.4,
      life: between(0.8, 1.2),
      ramp: NEW,
      shapes: random() < 0.4 ? ['star', 'plus', 'dot', 'plus'] : ['plus', 'dot', 'plus', 'dot'],
    });
  }
  sparks.add({ x, y: top, z, life: 0.7, ramp: NEW, shapes: ['star', 'burst', 'burst', 'ring'] });
}

/**
 * A bite that says how rare the fish is: sparks thrown up out of the ring in the water, in the
 * rarity's colours. `steps` is how far past Uncommon it is, and makes it more.
 */
export function toldBurst(
  sparks: Sparks,
  x: number,
  y: number,
  z: number,
  colors: readonly number[],
  steps: number,
): void {
  const ramps = colors.map((color) => rampOf([color]));
  const count = sparks.howMany(5 + steps * 3);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const speed = 0.7 + steps * 0.12;
    sparks.add({
      x: x + Math.cos(angle) * 0.2,
      y: y + 0.1,
      z: z + Math.sin(angle) * 0.2,
      vx: Math.cos(angle) * speed,
      vy: between(1.6, 2.2 + steps * 0.22),
      vz: Math.sin(angle) * speed,
      gravity: 3.6,
      drag: 0.8,
      life: between(0.6, 0.9 + steps * 0.05),
      ramp: ramps[i % ramps.length] ?? NEW,
      shapes: i % 3 === 0 ? ['star', 'plus', 'plus', 'dot'] : ['plus', 'plus', 'dot'],
    });
  }
}

/** A ramp of a special fish's own colours, which are game data, from white-hot. */
export const rampOf = (colors: readonly number[]): THREE.Color[] => [
  new THREE.Color(PALETTE.sparkWhite),
  ...colors.map((color) => new THREE.Color(color)),
];

/**
 * A special fish revealed, over the head of whoever caught it, in the
 * colours of its variant. A `big` one, a Shiny or a Blessed, throws two
 * rings, a fountain and three stars; a coat throws one ring and a star.
 * `x, y, z` is where their feet are.
 */
export function specialBurst(
  sparks: Sparks,
  x: number,
  y: number,
  z: number,
  colors: readonly number[],
  big: boolean,
): void {
  const ramp = rampOf(colors);
  const top = y + 2.2;
  for (let turn = 0; turn < (big ? 2 : 1); turn++) {
    const ring = sparks.howMany(big ? 22 : 14);
    for (let i = 0; i < ring; i++) {
      const angle = ((i + turn / 2) / ring) * Math.PI * 2;
      const speed = 4.6 - turn * 1.8;
      sparks.add({
        x,
        y: top,
        z,
        vx: Math.cos(angle) * speed,
        vy: 0.3 + turn * 0.8,
        vz: Math.sin(angle) * speed,
        drag: 2.6,
        life: 0.9,
        delay: turn * 0.14,
        ramp,
        shapes: ['star', 'plus', 'plus', 'dot'],
      });
    }
  }
  const fountain = big ? sparks.howMany(26) : 0;
  for (let i = 0; i < fountain; i++) {
    const angle = random() * Math.PI * 2;
    const speed = between(0.4, 1.5);
    sparks.add({
      x,
      y: top,
      z,
      vx: Math.cos(angle) * speed,
      vy: between(2.6, 4.6),
      vz: Math.sin(angle) * speed,
      gravity: 5,
      drag: 0.6,
      life: between(1, 1.7),
      delay: between(0.1, 0.5),
      ramp,
      shapes: random() < 0.5 ? ['star', 'plus', 'dot', 'plus', 'dot'] : ['plus', 'dot', 'plus'],
    });
  }
  for (let i = 0; i < (big ? 3 : 1); i++) {
    sparks.add({
      x: x + (i === 0 ? 0 : i === 1 ? 0.5 : -0.5),
      y: top + (i === 0 ? 0.2 : 0.55),
      z,
      life: 0.7,
      delay: i * 0.12,
      ramp,
      shapes: ['star', 'burst', 'burst', 'ring'],
    });
  }
}

/**
 * Light bursting from a player who has reached a new level: a ring running
 * out from their feet, motes rising round them, and a star over their head.
 * Seen by everyone nearby. `x, y, z` is where their feet are.
 */
export function levelUpBurst(sparks: Sparks, x: number, y: number, z: number): void {
  // The ring along the ground.
  const ring = sparks.howMany(18);
  for (let i = 0; i < ring; i++) {
    const angle = (i / ring) * Math.PI * 2;
    sparks.add({
      x: x + Math.cos(angle) * 0.25,
      y: y + 0.06,
      z: z + Math.sin(angle) * 0.25,
      vx: Math.cos(angle) * 2.6,
      vz: Math.sin(angle) * 2.6,
      drag: 2.8,
      life: 0.75,
      ramp: GOLD,
      shapes: ['plus', 'plus', 'dot'],
    });
  }

  // Motes rising round them, twinkling as they go.
  const motes = sparks.howMany(22);
  for (let i = 0; i < motes; i++) {
    const angle = random() * Math.PI * 2;
    const out = between(0.25, 0.7);
    sparks.add({
      x: x + Math.cos(angle) * out,
      y: y + between(0.1, 1.2),
      z: z + Math.sin(angle) * out,
      vx: Math.cos(angle) * 0.25,
      vy: between(1.1, 2.4),
      vz: Math.sin(angle) * 0.25,
      gravity: 0.6,
      drag: 0.5,
      life: between(0.9, 1.5),
      delay: between(0, 0.4),
      ramp: GOLD,
      shapes: random() < 0.5 ? ['star', 'dot', 'plus', 'dot', 'plus'] : ['plus', 'dot', 'plus'],
    });
  }

  // A star over their head that bursts open and fades to a ring.
  sparks.add({
    x,
    y: y + 2.35,
    z,
    vy: 0.3,
    life: 0.7,
    delay: 0.15,
    ramp: GOLD,
    shapes: ['star', 'burst', 'burst', 'ring'],
  });
}

/** One twinkle over something afloat, so that it is noticed on the water. */
export function glint(sparks: Sparks, x: number, y: number, z: number): void {
  sparks.add({ x, y, z, life: 0.6, ramp: GOLD, shapes: ['dot', 'plus', 'star', 'plus', 'dot'] });
}

/** Something hauled in over the side: a few sparks going up with it. */
export function findBurst(sparks: Sparks, x: number, y: number, z: number): void {
  const count = sparks.howMany(12);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    sparks.add({
      x: x + Math.cos(angle) * 0.4,
      y,
      z: z + Math.sin(angle) * 0.4,
      vx: Math.cos(angle) * 0.7,
      vy: between(1.4, 2.6),
      vz: Math.sin(angle) * 0.7,
      gravity: 1.5,
      life: between(0.6, 1),
      ramp: GOLD,
      shapes: random() < 0.4 ? ['star', 'plus', 'dot'] : ['plus', 'dot'],
    });
  }
}

/** A chest's lid thrown back: a fountain of gold out of it, and a star. `x, y, z` is its top. */
export function chestBurst(sparks: Sparks, x: number, y: number, z: number): void {
  const fountain = sparks.howMany(34);
  for (let i = 0; i < fountain; i++) {
    const angle = random() * Math.PI * 2;
    const speed = between(0.4, 1.7);
    sparks.add({
      x: x + Math.cos(angle) * 0.3,
      y,
      z: z + Math.sin(angle) * 0.2,
      vx: Math.cos(angle) * speed,
      vy: between(2.6, 4.8),
      vz: Math.sin(angle) * speed,
      gravity: 5.5,
      drag: 0.5,
      life: between(0.9, 1.6),
      delay: between(0, 0.5),
      ramp: GOLD,
      shapes: random() < 0.5 ? ['star', 'plus', 'dot', 'plus', 'dot'] : ['plus', 'dot', 'plus'],
    });
  }
  sparks.add({
    x,
    y: y + 0.7,
    z,
    life: 0.7,
    ramp: GOLD,
    shapes: ['star', 'burst', 'burst', 'ring'],
  });
}

/** White through bright aqua to deep pool water: the light in a struck bowl. */
const BOWL = ramp('sparkWhite', 'sparkAqua', 'poolTurquoise', 'poolDeep');
/** Old stone ground to dust. */
const STONE = ramp('rockLight', 'rock', 'rockDark');
/** What is left of a bowl's light as it goes out. */
const FADING = ramp('sparkAqua', 'poolDeep', 'deepWater');

/** The light a puzzle gives when a piece of it comes right. */
const PUZZLE_LIGHTS = { gold: GOLD, aqua: BOWL } as const;
export type PuzzleLight = keyof typeof PUZZLE_LIGHTS;

/** Seconds a stone gives off dust as it is ground round on another. */
const GRIND_SECONDS = 0.3;

/**
 * Stone ground round on stone: a little dust pushed out from under it, all the
 * way round. `x, y, z` is the middle of the seam, and `wide` how far out its
 * edge is.
 */
export function stoneDust(sparks: Sparks, x: number, y: number, z: number, wide: number): void {
  const grains = sparks.howMany(14);
  for (let i = 0; i < grains; i++) {
    const angle = (i / grains) * Math.PI * 2 + random() * 0.4;
    const speed = between(0.35, 0.85);
    sparks.add({
      x: x + Math.cos(angle) * wide,
      y: y + 0.04,
      z: z + Math.sin(angle) * wide,
      vx: Math.cos(angle) * speed,
      vy: between(0.1, 0.5),
      vz: Math.sin(angle) * speed,
      gravity: 2.4,
      drag: 1.6,
      life: between(0.4, 0.7),
      delay: random() * GRIND_SECONDS,
      ramp: STONE,
      shapes: random() < 0.5 ? ['pair', 'pair', 'dot'] : ['pair', 'dot', 'dot'],
    });
  }
}

/** A piece of a puzzle come right: a star over it, and a few sparks out from it. `x, y, z` is its top. */
export function rightBurst(
  sparks: Sparks,
  x: number,
  y: number,
  z: number,
  light: PuzzleLight,
): void {
  const colours = PUZZLE_LIGHTS[light];
  const spray = sparks.howMany(10);
  for (let i = 0; i < spray; i++) {
    const angle = (i / spray) * Math.PI * 2 + random() * 0.3;
    const speed = between(0.9, 1.4);
    sparks.add({
      x,
      y,
      z,
      vx: Math.cos(angle) * speed,
      vy: between(0.6, 1.4),
      vz: Math.sin(angle) * speed,
      gravity: 2.2,
      drag: 1.6,
      life: between(0.6, 0.9),
      ramp: colours,
      shapes: random() < 0.4 ? ['star', 'plus', 'dot'] : ['plus', 'dot', 'dot'],
    });
  }
  sparks.add({
    x,
    y: y + 0.25,
    z,
    life: 0.6,
    ramp: colours,
    shapes: ['star', 'burst', 'burst', 'ring'],
  });
}

/**
 * A bowl ringing: rings of light going up from its rim one after another, each
 * slower than the last. `x, y, z` is the middle of the rim, and `wide` how far
 * out it is.
 */
export function ringsUp(sparks: Sparks, x: number, y: number, z: number, wide: number): void {
  for (let ring = 0; ring < 3; ring++) {
    const round = sparks.howMany(10);
    for (let i = 0; i < round; i++) {
      const angle = ((i + ring / 2) / round) * Math.PI * 2;
      sparks.add({
        x: x + Math.cos(angle) * wide,
        y,
        z: z + Math.sin(angle) * wide,
        vx: Math.cos(angle) * 0.3,
        vy: 1.7 - ring * 0.3,
        vz: Math.sin(angle) * 0.3,
        drag: 0.8,
        life: 0.9,
        delay: ring * 0.17,
        ramp: BOWL,
        shapes: ['plus', 'plus', 'dot', 'dot'],
      });
    }
  }
}

/** A bowl's light going out: the last of it runs over the rim and falls. Measured as `ringsUp` is. */
export function lightOut(sparks: Sparks, x: number, y: number, z: number, wide: number): void {
  const drops = sparks.howMany(8);
  for (let i = 0; i < drops; i++) {
    const angle = (i / drops) * Math.PI * 2 + random() * 0.5;
    sparks.add({
      x: x + Math.cos(angle) * wide,
      y,
      z: z + Math.sin(angle) * wide,
      vx: Math.cos(angle) * 0.35,
      vy: between(0, 0.3),
      vz: Math.sin(angle) * 0.35,
      gravity: 3,
      life: between(0.35, 0.6),
      ramp: FADING,
      shapes: ['plus', 'dot', 'dot'],
    });
  }
}

/** Pale water light, the same from first to last, so that it does not flicker. */
const SHY = ramp('sparkAqua');
/** How far out small lights go round, in metres, how fast, in radians a second, and how far up and down. */
const ROUND_WIDE = 1.5;
const ROUND_SPEED = 0.55;
const ROUND_BOB = 0.25;
/** Seconds before each small light is thrown again. It must be, to go round: a spark only flies straight. */
export const ROUND_EVERY = 4 * SPARK_STEP;

/**
 * A few small lights going slowly round, rising and sinking as they go, as
 * they are at this second of the page's clock. Thrown again every
 * `ROUND_EVERY` they seem never to go out: each lives a little longer than
 * that, and thins out over the one that takes its place. `x, y, z` is the
 * middle of the ring.
 */
export function lightsRound(
  sparks: Sparks,
  x: number,
  y: number,
  z: number,
  seconds: number,
): void {
  const lights = sparks.howMany(5);
  for (let i = 0; i < lights; i++) {
    const angle = (i / lights) * Math.PI * 2 + seconds * ROUND_SPEED;
    // Each at its own height, so that they are not all one wheel.
    const bob = seconds * 1.3 + i * 2.4;
    sparks.add({
      x: x + Math.cos(angle) * ROUND_WIDE,
      y: y + Math.sin(bob) * ROUND_BOB,
      z: z + Math.sin(angle) * ROUND_WIDE,
      vx: -Math.sin(angle) * ROUND_WIDE * ROUND_SPEED,
      vy: Math.cos(bob) * ROUND_BOB * 1.3,
      vz: Math.cos(angle) * ROUND_WIDE * ROUND_SPEED,
      life: ROUND_EVERY + 3 * SPARK_STEP,
      ramp: SHY,
      // Smaller as it sinks.
      shapes: [Math.sin(bob) > -0.5 ? 'plus' : 'dot'],
    });
  }
}

/**
 * A whole puzzle solved, thrown from each of its pieces in turn: a ring
 * running out from its top, a fountain, and a star. `x, y, z` is that top.
 */
export function solvedBurst(
  sparks: Sparks,
  x: number,
  y: number,
  z: number,
  light: PuzzleLight,
): void {
  const colours = PUZZLE_LIGHTS[light];
  const ring = sparks.howMany(12);
  for (let i = 0; i < ring; i++) {
    const angle = (i / ring) * Math.PI * 2;
    sparks.add({
      x,
      y,
      z,
      vx: Math.cos(angle) * 3.4,
      vy: 0.2,
      vz: Math.sin(angle) * 3.4,
      drag: 2.6,
      life: 0.8,
      ramp: colours,
      shapes: ['star', 'plus', 'plus', 'dot'],
    });
  }
  const fountain = sparks.howMany(13);
  for (let i = 0; i < fountain; i++) {
    const angle = random() * Math.PI * 2;
    const speed = between(0.3, 1.1);
    sparks.add({
      x,
      y,
      z,
      vx: Math.cos(angle) * speed,
      vy: between(2.4, 4),
      vz: Math.sin(angle) * speed,
      gravity: 4.2,
      drag: 0.6,
      life: between(0.9, 1.4),
      delay: between(0, 0.3),
      ramp: colours,
      shapes: random() < 0.5 ? ['star', 'plus', 'dot', 'plus', 'dot'] : ['plus', 'dot', 'plus'],
    });
  }
  sparks.add({
    x,
    y: y + 0.5,
    z,
    life: 0.75,
    ramp: colours,
    shapes: ['star', 'burst', 'burst', 'ring'],
  });
}

/** Something is made at a workbench: shavings and a few sparks thrown off the hammer. */
export function madeBurst(sparks: Sparks, x: number, y: number, z: number): void {
  const thrown = sparks.howMany(14);
  for (let i = 0; i < thrown; i++) {
    const angle = (i / thrown) * Math.PI * 2 + random() * 0.4;
    const speed = between(0.8, 1.8);
    sparks.add({
      x,
      y,
      z,
      vx: Math.cos(angle) * speed,
      vy: between(1.2, 2.4),
      vz: Math.sin(angle) * speed,
      gravity: 5,
      drag: 1.2,
      life: between(0.4, 0.7),
      ramp: GOLD,
      shapes: ['plus', 'dot', 'dot', 'dot'],
    });
  }
}
