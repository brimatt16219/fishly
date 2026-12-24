/**
 * The numbers of four plain tests in grey boxes, which the owner plays before
 * the places they belong to get any art: the swinging tray of Lashings, a neck
 * to fish from at Old Daylight, an isle of the Dangles that goes up with
 * people on it, and the round window of the Half-Pint. They run only on a
 * development server, give nothing, and no player ever sees them.
 * `docs/playtests/new-places.md` says how to start them.
 */

/** Level it by one hand like the reel's bar; wind it up and let it calm; or two ropes, a hand to each. */
export type TrayWay = 'level' | 'wind' | 'two';
/** It holds its head low, or high; or walks on with it held out. */
export type NeckWay = 'low' | 'high' | 'walks';
/** Tug in time with the line's swing, or simply hold on to it. */
export type SkyWay = 'tug' | 'pull';
/** Metres across. */
export type PaneWidth = 8 | 12 | 16;

export interface TrayThing {
  name: string;
  /** Metres across, and how heavy. */
  wide: number;
  weight: number;
  colour: string;
}

export interface TrayRules {
  /** Steps a second. */
  steps: number;
  /** Metres from the middle of the tray to its edge. */
  half: number;
  /** The steepest it gets, as metres up for each metre along. */
  steepest: number;
  /** Things lie still up to `grips`; then they slide so fast, and stop again under `stops`. */
  grips: number;
  stops: number;
  slides: number;
  level: {
    /** How hard the hand and its absence turn the tray, and what each metre a load lies off the middle does. */
    push: number;
    load: number;
    drag: number;
    /** How hard the swing turns it, and the seconds each push of it lasts. */
    sways: number;
    swayFor: number;
    /** Seconds from the bottom to the top. */
    rises: number;
  };
  wind: {
    /** How hard it swings back, how much winding feeds the swing, and how fast it calms by itself. */
    back: number;
    feeds: number;
    calms: number;
    nudge: number;
    nudgeFor: number;
    /** Seconds of winding from the bottom to the top. */
    rises: number;
  };
  two: {
    /** Metres that the ropes bring in altogether, and metres a second for an end that nothing lies on. */
    depth: number;
    speed: number;
    /** The share of that which an end loses with the whole load over it. */
    heavy: number;
    /** An end catches now and then: seconds between, and how long. */
    every: number;
    catches: number;
  };
  /** What lies on the tray, one list for each haul; after the last they begin again, harder. */
  hauls: readonly (readonly string[])[];
  things: Record<string, TrayThing>;
  /** How much harder each haul is than the one before. */
  harder: number;
  /** Seconds before a haul begins, and that its end is shown. */
  ready: number;
  shown: number;
  /** No haul lasts longer than this. */
  most: number;
}

export interface NeckRules {
  /** The water, and the land round it. */
  lake: number;
  land: { from: number; until: number };
  /** The middle line it walks on, its speed there, and its body. */
  walks: number;
  speed: number;
  body: { long: number; wide: number; high: number };
  /** Metres ahead of its middle where whoever stands still makes it stop, and to each side. */
  sees: { from: number; until: number; aside: number };
  /** Seconds they must have stood still. */
  still: number;
  /** Metres a second, nearer than so many metres, that make it turn away, and for how long. */
  runs: { speed: number; within: number; seconds: number };
  /** Seconds of each thing it does. */
  bows: number;
  looks: number;
  waits: number;
  lifts: number;
  carries: number;
  lowers: number;
  /** Where its head is: metres ahead of its middle, inwards over the water, and up. */
  head: Record<'strolls' | 'bows' | NeckWay, { ahead: number; inwards: number; up: number }>;
  /** Its speed with people on its head, for the way that walks. */
  carrying: number;
  /** Half the head, across and along. */
  top: { x: number; z: number };
  places: number;
  /** Fishing from it: how far a cast goes, seconds until the bite, and to answer it. */
  cast: { from: number; until: number };
  bites: { from: number; until: number };
  answer: number;
}

export interface IsleDisc {
  id: string;
  name: string;
  /** As the first camera sees it: metres to the right, and up the screen on the ground. */
  right: number;
  away: number;
  radius: number;
  /** Of its top. That of a step is painted on the rim of whatever hangs as high. */
  colour: string;
  /** Of one that never moves: how many heights up it hangs. Without it, it can be tugged. */
  fixed?: number;
}

export interface SkyRules {
  /** Metres between two heights, and how many there are over the lowest. */
  height: number;
  heights: number;
  isles: readonly IsleDisc[];
  /** Bridges between isles that hang level, or for good. `aside`: metres off the line between their middles. */
  bridges: readonly { a: string; b: string; aside?: number; stair?: true }[];
  bridge: number;
  /** Where the post of a movable isle stands, and how near a hand must be. */
  post: { right: number; away: number; reach: number };
  /** Water falls from the rim of one into the pond of the other, once it hangs higher. */
  fall: { from: string; to: string; right: number; pond: { right: number; away: number } };
  /** Seconds of one swing of a line, and how near its end a tug has to come. */
  swings: number;
  window: number;
  /** Good tugs it takes, whoever makes them, and seconds of holding on for one hand. */
  tugs: number;
  pulls: number;
  /** Seconds between the bite and the way up, and of the way up or down itself. */
  warns: number;
  rises: number;
  /** Seconds it hangs there until the cloud loses interest. */
  hangs: number;
}

export interface PaneRules {
  /** Half the square of water there is. */
  half: number;
  speed: number;
  gathers: number;
  drags: number;
  steps: number;
  /** The light: its radius, and how far off the middle it can be turned, as a share of the pane. */
  lamp: { radius: number; turns: number; speed: number };
  /** Seconds in the light until a fish stops for it, and that it stays. */
  charms: number;
  stays: number;
  /** The line goes down only under this speed; a fish within so many metres takes it. */
  still: number;
  takes: number;
  bites: { from: number; until: number };
  answer: number;
  nothing: number;
  /** Seconds until another fish comes in place of one that was caught. */
  back: number;
  finds: readonly { id: string; name: string; x: number; z: number }[];
  fish: readonly {
    kind: 'small' | 'long' | 'great';
    x: number;
    z: number;
    wide: number;
    deep: number;
    seconds: number;
  }[];
}

export interface PlaceTestRules {
  /** Open water with nothing near it. Each test has its own. */
  at: Record<'tray' | 'neck' | 'isles' | 'pane', { x: number; z: number }>;
  tray: TrayRules;
  neck: NeckRules;
  isles: SkyRules;
  pane: PaneRules;
}

export const PLACE_TESTS: PlaceTestRules = {
  at: {
    tray: { x: 100, z: 1100 },
    neck: { x: -60, z: 1110 },
    isles: { x: 0, z: 1190 },
    pane: { x: 170, z: 1190 },
  },
  tray: {
    steps: 60,
    half: 4,
    steepest: 0.42,
    grips: 0.13,
    stops: 0.07,
    slides: 5.5,
    level: { push: 0.55, load: 0.09, drag: 0.9, sways: 0.16, swayFor: 1.6, rises: 24 },
    wind: { back: 4.4, feeds: 1.1, calms: 0.8, nudge: 0.1, nudgeFor: 2.6, rises: 14 },
    two: { depth: 9, speed: 0.8, heavy: 0.55, every: 4.5, catches: 1.3 },
    hauls: [
      ['tin', 'chest', 'teapot'],
      ['bell', 'tin', 'leg', 'teapot'],
      ['chest', 'bell', 'tin', 'teapot', 'tin'],
    ],
    things: {
      tin: { name: 'a tin', wide: 0.8, weight: 1, colour: 'fishSilver' },
      teapot: { name: 'a teapot with a fish in it', wide: 1.1, weight: 1.5, colour: 'paintBlue' },
      leg: { name: 'a wooden leg', wide: 1.4, weight: 1.5, colour: 'plank' },
      bell: { name: 'a bell', wide: 1.2, weight: 4, colour: 'windowLit' },
      chest: { name: 'a chest', wide: 1.6, weight: 3, colour: 'roof' },
    },
    harder: 0.18,
    ready: 2.5,
    shown: 5,
    most: 75,
  },
  neck: {
    lake: 17,
    land: { from: 17.4, until: 34 },
    walks: 26,
    speed: 1.7,
    body: { long: 9, wide: 4, high: 5.2 },
    sees: { from: 5, until: 17, aside: 4 },
    still: 0.8,
    runs: { speed: 2.6, within: 5.5, seconds: 4 },
    bows: 2.4,
    looks: 2.4,
    waits: 8,
    lifts: 3.4,
    carries: 55,
    lowers: 3.2,
    head: {
      strolls: { ahead: 7.5, inwards: 0, up: 8.5 },
      bows: { ahead: 9.5, inwards: 0, up: 0.6 },
      low: { ahead: 5, inwards: 13, up: 3.4 },
      high: { ahead: 5, inwards: 13, up: 9 },
      walks: { ahead: 5, inwards: 13, up: 6 },
    },
    carrying: 1.1,
    top: { x: 1.9, z: 2.4 },
    places: 4,
    cast: { from: 2.5, until: 9 },
    bites: { from: 2.5, until: 6 },
    answer: 2.2,
  },
  isles: {
    height: 4,
    heights: 2,
    isles: [
      { id: 'far', name: 'the blue isle', right: -5, away: 10, radius: 5, colour: 'canvasBlue' },
      { id: 'near', name: 'the red isle', right: -5, away: -5, radius: 5, colour: 'canvasRed' },
      {
        ...{ id: 'step-0', name: 'the lowest step', right: 6.5, away: -5 },
        ...{ radius: 2.6, colour: 'coralLavender', fixed: 0 },
      },
      {
        ...{ id: 'step-1', name: 'the middle step', right: 7.5, away: 3 },
        ...{ radius: 2.6, colour: 'sunGold', fixed: 1 },
      },
      {
        ...{ id: 'step-2', name: 'the highest step', right: 6.5, away: 11 },
        ...{ radius: 2.6, colour: 'paintWhite', fixed: 2 },
      },
    ],
    bridges: [
      { a: 'step-0', b: 'step-1', stair: true },
      { a: 'step-1', b: 'step-2', stair: true },
      { a: 'near', b: 'step-0' },
      { a: 'near', b: 'step-1' },
      { a: 'near', b: 'step-2' },
      { a: 'far', b: 'step-0' },
      { a: 'far', b: 'step-1' },
      { a: 'far', b: 'step-2' },
      { a: 'far', b: 'near', aside: -2.6 },
    ],
    bridge: 2.2,
    post: { right: -3.1, away: -1.2, reach: 2.6 },
    fall: { from: 'far', to: 'near', right: 1.6, pond: { right: 1.6, away: 2.4 } },
    swings: 2.4,
    window: 0.34,
    tugs: 4,
    pulls: 5,
    warns: 2.5,
    rises: 4.5,
    hangs: 100,
  },
  pane: {
    half: 46,
    speed: 4,
    gathers: 5,
    drags: 0.9,
    steps: 30,
    lamp: { radius: 2.2, turns: 0.62, speed: 9 },
    charms: 0.5,
    stays: 7,
    still: 0.7,
    takes: 2.6,
    bites: { from: 1, until: 2.6 },
    answer: 2.2,
    nothing: 3.5,
    back: 14,
    finds: [
      { id: 'table', name: 'a wreck with its table laid', x: 17, z: -14 },
      { id: 'arch', name: 'an arch', x: -22, z: -20 },
      { id: 'buoy', name: 'a sunk light', x: -14, z: 21 },
    ],
    fish: [
      { kind: 'small', x: 7, z: -5, wide: 5, deep: 3, seconds: 19 },
      { kind: 'small', x: -8, z: -9, wide: 4, deep: 6, seconds: 23 },
      { kind: 'long', x: 13, z: 7, wide: 7, deep: 4, seconds: 31 },
      { kind: 'long', x: -17, z: 3, wide: 5, deep: 7, seconds: 29 },
      { kind: 'small', x: 1, z: 17, wide: 6, deep: 4, seconds: 21 },
      { kind: 'great', x: -26, z: -14, wide: 8, deep: 6, seconds: 47 },
      { kind: 'great', x: 24, z: -20, wide: 7, deep: 8, seconds: 43 },
    ],
  },
};
