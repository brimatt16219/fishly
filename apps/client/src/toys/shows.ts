import * as THREE from 'three/webgpu';
import type { ToyEffect } from '../audio/toyRecipes';
import type { Spark } from '../effects/Sparks';
import type { ShapeName } from '../effects/sparkShapes';
import { PALETTE, type Paint } from '../models/palette';

/*
 * What each firework and toy looks like (`packages/content/src/toys.ts`): sparks, thrown at
 * twelve steps a second as everything of light in the game is. A spark goes from one flat
 * colour to the next and from a large shape to a small one, and is then gone: nothing fades,
 * blurs or thins out into dots.
 */

export type Point = { x: number; y: number; z: number };

/** The way the screen lies in the world, for what is drawn flat upon it. */
export interface Facing {
  right: Point;
  up: Point;
}

export interface Scene {
  /** Steps since it was lit, a twelfth of a second each, and how many it has in all. */
  tick: number;
  ticks: number;
  /** Where it was lit, and where whoever lit it is now: their feet. */
  from: Point;
  holder: Point;
  facing: Facing;
  /** Numbers from 0 to 1. */
  random: () => number;
  /** Which of its colours this one has. */
  hue: number;
}

export interface Told {
  sparks?: Spark[];
  /** Sounds, now. */
  play?: ToyEffect;
  /** Light on the ground for so many steps. */
  light?: { paint: Paint; ticks: number };
}

type Show = (scene: Scene) => Told;

const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((paint) => new THREE.Color(PALETTE[paint]));

/** Hot first, dark last: what a burst goes through. */
const HUES = [
  { ramp: ramp('sparkWhite', 'sunGold', 'emberGold', 'emberPetal', 'maple'), light: 'emberGold' },
  { ramp: ramp('sparkWhite', 'sparkAqua', 'marrowBlue', 'paintBlue'), light: 'sparkAqua' },
  { ramp: ramp('sparkWhite', 'blossom', 'coralPink', 'coralMagenta'), light: 'coralPink' },
  { ramp: ramp('sparkWhite', 'springPale', 'steamBright', 'steamGreen'), light: 'springPale' },
  { ramp: ramp('sparkWhite', 'finEdge', 'mothDusk', 'nightViolet'), light: 'finEdge' },
] as const satisfies readonly { ramp: readonly THREE.Color[]; light: Paint }[];
const TAIL = ramp('sparkWhite', 'emberGold', 'emberPetal', 'maple');
const WHITE = ramp('sparkWhite', 'lampPaper', 'moonWhite', 'ghostWall');
const FOUNTAIN = ramp('sparkWhite', 'lantern', 'emberGold', 'maple');
const EEL = ramp('glassWhite', 'reedGlow', 'glassGreen', 'glassDeep');
const SCALES = ramp('sparkWhite', 'sparkAqua', 'sparkAqua', 'marrowBlue');
const EYE = ramp('sparkWhite', 'sunGold', 'sunGold', 'emberPetal');
const BUBBLE = ramp('poolFilm', 'lampSky', 'spiritPale');
const FLY = ramp('springPale', 'coralYellow', 'springPale', 'steamGreen');
const PAPERS = [
  ramp('coralRed'),
  ramp('coralYellow'),
  ramp('sparkAqua'),
  ramp('springTurf'),
  ramp('paintWhite'),
];

const BIG: readonly ShapeName[] = ['star', 'star', 'plus', 'plus', 'dot'];
const SMALL: readonly ShapeName[] = ['plus', 'plus', 'dot'];

/** Metres over the feet at which a rocket opens, and the steps it takes to get there. */
const HIGH = 6.4;
const RISE = 9;
const HAND = 1.15;

const hueOf = ({ hue }: Scene) => HUES[Math.floor(hue * HUES.length) % HUES.length] ?? HUES[0];

/** The way up: a bright head, and what it leaves behind it. */
function rises({ tick, from, random }: Scene): Told {
  const y = from.y + HAND + ((HIGH - HAND) * tick) / RISE;
  const x = from.x + Math.sin(tick * 1.7) * 0.06;
  return {
    sparks: [
      { x, y, z: from.z, life: 0.17, ramp: TAIL, shapes: ['plus'] },
      {
        x,
        y: y - 0.25,
        z: from.z,
        vx: (random() - 0.5) * 0.7,
        vz: (random() - 0.5) * 0.7,
        vy: -0.6,
        life: 0.5,
        ramp: TAIL,
        shapes: ['pair', 'dot'],
      },
    ],
    ...(tick === 0 && { play: 'toyFizz' }),
  };
}

/** Ways all round, evenly, so that a burst is a ball and no blot. */
function ball(count: number, random: () => number): Point[] {
  const turn = random() * 6;
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(1 - y * y);
    const angle = i * 2.39996 + turn;
    return { x: Math.cos(angle) * r, y, z: Math.sin(angle) * r };
  });
}

const rocket: Show = (scene) => {
  const { tick, from, random } = scene;
  if (tick < RISE) return rises(scene);
  const y = from.y + HIGH;
  const { ramp: colors, light } = hueOf(scene);
  if (tick === RISE) {
    const burst = (count: number, speed: number, shapes: readonly ShapeName[], life: number) =>
      ball(count, random).map(
        (way): Spark => ({
          x: from.x,
          y,
          z: from.z,
          vx: way.x * speed,
          vy: way.y * speed,
          vz: way.z * speed,
          drag: 2,
          gravity: 1.5,
          life: life * (0.85 + random() * 0.3),
          ramp: colors,
          shapes,
        }),
      );
    return {
      sparks: [
        ...burst(44, 6.4, BIG, 1.7),
        ...burst(16, 3, SMALL, 1.2),
        { x: from.x, y, z: from.z, life: 0.25, ramp: WHITE, shapes: ['burst', 'star'] },
      ],
      play: 'toyPop',
      light: { paint: light, ticks: 10 },
    };
  }
  if (tick === RISE + 10) return { play: 'toyCrackle' };
  return {};
};

const dandelion: Show = (scene) => {
  const { tick, from, random } = scene;
  if (tick < RISE) return rises(scene);
  if (tick > RISE) return {};
  return {
    sparks: ball(52, random).map((way) => ({
      x: from.x,
      y: from.y + HIGH,
      z: from.z,
      vx: way.x * 7,
      vy: way.y * 7,
      vz: way.z * 7,
      drag: 3.6,
      gravity: 1.7,
      life: 2.8 + random() * 1.2,
      ramp: WHITE,
      shapes: ['star', 'plus', 'plus', 'plus', 'dot', 'dot'],
    })),
    play: 'toyPop',
    light: { paint: 'moonWhite', ticks: 18 },
  };
};

/** Goes where it likes, and leaves a tail behind it. */
const eel: Show = ({ tick, ticks, from, random, hue, facing }) => {
  const swims = ticks - 10;
  if (tick > swims) return {};
  const at = (when: number): Point => {
    const t = when / 12;
    const across = Math.sin(t * 2.3 + hue * 6) * (1 + t * 0.9) + Math.sin(t * 5.1) * 0.6;
    const up = HAND + t * 1.5 + Math.sin(t * 4.2 + hue * 3) * 0.7;
    return {
      x: from.x + facing.right.x * across,
      y: from.y + up,
      z: from.z + facing.right.z * across,
    };
  };
  if (tick === swims) {
    const end = at(tick);
    return {
      sparks: ball(14, random).map((way) => ({
        ...end,
        vx: way.x * 3,
        vy: way.y * 3,
        vz: way.z * 3,
        drag: 2,
        gravity: 1.5,
        life: 0.7,
        ramp: EEL,
        shapes: SMALL,
      })),
      play: 'toyPop',
      light: { paint: 'reedGlow', ticks: 5 },
    };
  }
  const [now, half] = [at(tick), at(tick + 0.5)];
  return {
    sparks: [
      { ...now, life: 0.25, ramp: WHITE, shapes: ['star', 'plus'] },
      { ...now, life: 1, ramp: EEL, shapes: ['plus', 'pair', 'dot'] },
      { ...half, vy: -0.4, life: 0.8, ramp: EEL, shapes: ['pair', 'dot'] },
    ],
    ...(tick % 14 === 0 && { play: 'toyWhistle' }),
  };
};

/** The outline of a fish, nose to the left, in pixels across and up from its middle; `e` is its eye. */
const FISH = [
  '......######.......',
  '....##......##...##',
  '..##..........##.#.',
  '.#..............#..',
  '#...e..............',
  '.#..............#..',
  '..##..........##.#.',
  '....##......##...##',
  '......######.......',
] as const;
const FISH_STEP = 0.34;
/** Sparks slowed so much come to rest after this many seconds' worth of their first speed. */
const FISH_DRAG = 5;
const COMES_TO = (1 / 12) * ((1 - FISH_DRAG / 12) / (FISH_DRAG / 12));

const fishSupper: Show = (scene) => {
  const { tick, from, facing } = scene;
  if (tick < RISE) return rises(scene);
  if (tick > RISE) return {};
  const { right, up } = facing;
  const sparks = FISH.flatMap((row, down) =>
    [...row].flatMap((mark, across): Spark[] => {
      if (mark === '.') return [];
      const u = ((across - 9) * FISH_STEP) / COMES_TO;
      const v = ((4 - down) * FISH_STEP) / COMES_TO;
      const isEye = mark === 'e';
      return [
        {
          x: from.x,
          y: from.y + HIGH,
          z: from.z,
          vx: right.x * u + up.x * v,
          vy: right.y * u + up.y * v,
          vz: right.z * u + up.z * v,
          drag: FISH_DRAG,
          gravity: 0.6,
          life: isEye ? 3.2 : 3,
          ramp: isEye ? EYE : SCALES,
          shapes: isEye ? ['star'] : ['plus', 'plus', 'plus', 'plus', 'dot'],
        },
      ];
    }),
  );
  return { sparks, play: 'toyPop', light: { paint: 'sparkAqua', ticks: 16 } };
};

const fountain: Show = ({ tick, ticks, from, random, facing }) => {
  // Beside whoever lit it, not under them.
  const at = { x: from.x + facing.right.x * 1.1, z: from.z + facing.right.z * 1.1 };
  if (tick > ticks - 12) return {};
  // It comes up slowly, and goes down again before the end.
  const strong = Math.min(1, (tick + 4) / 20, (ticks - 8 - tick) / 14);
  return {
    sparks: Array.from({ length: 2 + (tick % 2) }, () => {
      const angle = random() * Math.PI * 2;
      const out = 0.4 + random() * 0.9;
      return {
        ...at,
        y: from.y + 0.25,
        vx: Math.cos(angle) * out,
        vy: (4.4 + random() * 1.6) * strong,
        vz: Math.sin(angle) * out,
        gravity: 6,
        life: 0.9 + random() * 0.4,
        ramp: FOUNTAIN,
        shapes: ['star', 'plus', 'pair', 'dot'],
      } satisfies Spark;
    }),
    ...(tick % 12 === 0 && { play: 'toyHiss' }),
    ...(tick === 0 && { light: { paint: 'emberGold', ticks: ticks - 12 } }),
  };
};

/** Beside the hand of whoever holds it. */
const inHand = ({ holder, facing }: Scene): Point => ({
  x: holder.x + facing.right.x * 0.5,
  y: holder.y + HAND,
  z: holder.z + facing.right.z * 0.5,
});

const sparkler: Show = (scene) => {
  const { tick, random } = scene;
  const at = inHand(scene);
  return {
    sparks: [
      { ...at, life: 0.09, ramp: WHITE, shapes: [tick % 2 ? 'star' : 'plus'] },
      ...ball(3, random).map((way) => ({
        ...at,
        vx: way.x * 2.6,
        vy: way.y * 2.6,
        vz: way.z * 2.6,
        life: 0.34,
        ramp: FOUNTAIN,
        shapes: ['plus', 'dot'],
      })),
    ],
    ...(tick % 18 === 0 && { play: 'toyHiss' }),
  };
};

const bubbles: Show = (scene) => {
  const { tick, ticks, random } = scene;
  if (tick % 4 !== 0 || tick > ticks - 30) return {};
  const at = inHand(scene);
  return {
    sparks: [
      {
        ...at,
        y: at.y + 0.3,
        vx: (random() - 0.5) * 1.1,
        vy: 0.7 + random() * 0.5,
        vz: (random() - 0.5) * 1.1,
        drag: 0.25,
        life: 2 + random() * 0.8,
        ramp: BUBBLE,
        // It bursts, which is one step of it.
        shapes: [...Array<ShapeName>(13).fill('ring'), 'plus'],
      },
    ],
    ...(tick % 12 === 0 && { play: 'toyBlip' }),
  };
};

const paper: Show = (scene) => {
  if (scene.tick > 1) return {};
  const at = inHand(scene);
  return {
    sparks: Array.from({ length: 26 }, (_, i) => {
      const angle = scene.random() * Math.PI * 2;
      const out = 0.5 + scene.random() * 2;
      return {
        ...at,
        vx: Math.cos(angle) * out,
        vy: 6 + scene.random() * 3,
        vz: Math.sin(angle) * out,
        drag: 2.2,
        gravity: 4,
        life: 2.2 + scene.random() * 1.4,
        ramp: PAPERS[i % PAPERS.length] ?? PAPERS[0] ?? [],
        shapes: ['pair', 'dot', 'pair', 'dot', 'pair', 'dot', 'pair', 'dot'],
      } satisfies Spark;
    }),
    ...(scene.tick === 0 && { play: 'toyPuff' }),
  };
};

const FLIES = 10;
const fireflies: Show = ({ tick, ticks, holder }) => {
  if (tick % 2 !== 0) return {};
  const t = tick / 12;
  // They come out one after another, and go home so too.
  const about = Math.min(FLIES, Math.floor(t * 3) + 1, Math.ceil((ticks - tick) / 6));
  return {
    sparks: Array.from({ length: about }, (_, i) => i)
      .filter((i) => (Math.floor(t * 1.5) + i) % 4 !== 0)
      .map((i) => {
        const angle = t * (0.5 + (i % 3) * 0.17) * (i % 2 ? 1 : -1) + i * 2.4;
        const out = 0.9 + (i % 4) * 0.35 + Math.sin(t * 1.3 + i) * 0.3;
        return {
          x: holder.x + Math.cos(angle) * out,
          y: holder.y + 0.9 + (i % 5) * 0.35 + Math.sin(t * 2.1 + i * 1.7) * 0.3,
          z: holder.z + Math.sin(angle) * out,
          life: 0.25,
          ramp: [FLY[i % FLY.length] ?? new THREE.Color()],
          shapes: [i % 3 === 0 ? 'plus' : 'pair'],
        } satisfies Spark;
      }),
    ...(tick === 0 && { play: 'toyBlip' }),
  };
};

const SHOWS: Readonly<Record<string, Show>> = {
  'harbour-rocket': rocket,
  'dandelion-clock': dandelion,
  'lost-eel': eel,
  'fish-supper': fishSupper,
  'quay-fountain': fountain,
  'patient-sparkler': sparkler,
  'bubble-pipe': bubbles,
  'pocket-weather': paper,
  'firefly-jar': fireflies,
};

export const hasShow = (toy: string): boolean => SHOWS[toy] !== undefined;

/** What one of them does in this step. */
export const showOf = (toy: string, scene: Scene): Told => SHOWS[toy]?.(scene) ?? {};
