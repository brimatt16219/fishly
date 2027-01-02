/*
 * What a rod does in a fight that one can see and hear (task 5.136). Each is one thing on the
 * track, told as data; `packages/shared/src/moments.ts` plays them, in the page and in the room.
 *
 * - `seconds` is always how far it brings a fish in: as far as so many seconds on it would.
 * - `stops` is for how many seconds the fish stands still after it.
 * - All of them ask for a hand on the reel, and all but `falls` and the shove of a wave for the
 *   bar on the fish.
 *
 * A new kind (meteors, traps, whirlpools, strikes) is one more type here, one more part of
 * `moments.ts`, one more picture in the page's `momentMarks.ts` and one in `effects/moments`.
 */

/** A front runs over the track every so many seconds, from the left and from the right in turn. */
export interface WaveMoment {
  kind: 'wave';
  every: number;
  /** Seconds from one end to the other. */
  crosses: number;
  seconds: number;
  /** How far it carries a fish that is off the bar towards it, as a share of the track. */
  carries: number;
  /** What it is, if not water: a gust with leaves in it. The rule is the same. */
  of?: 'leaves';
}

/** It fills while the fish is held. Full, a press of the second button fires it. */
export interface ChargeMoment {
  kind: 'charge';
  /** Seconds on the fish until it is full. */
  holds: number;
  seconds: number;
  /** Seconds that the fish smoulders, and goes at half its speed. */
  burns: number;
}

/** Things drop on the track near the fish. The bar over one that has landed catches it. */
export interface FallMoment {
  kind: 'falls';
  every: number;
  /** Seconds that it can be seen coming, and that it then lies there. */
  drops: number;
  stays: number;
  seconds: number;
  /** How far from the fish they come down, at the least and at the most. */
  near: number;
  far: number;
  /** What it is, if not a dumpling. The rule is the same. */
  of?: 'crumb' | 'petal' | 'parcel';
}

/** Things that come down on the bar itself: whoever has it under one as it lands loses some of the catch. */
export interface DodgeMoment {
  kind: 'dodge';
  every: number;
  /** Seconds that it can be seen coming, over the spot where it will land. */
  drops: number;
  /** What a hit costs: so many seconds on the fish. */
  seconds: number;
  /** How far from the fish they land, at the least and at the most. */
  near: number;
  far: number;
  of: 'conker';
}

/** Once so much of the catch is done the fish hears nothing any more: it stands still for as long as it is held. */
export interface TiptoeMoment {
  kind: 'tiptoe';
  from: number;
  /** What holds it, if not silence: it is frozen in. The rule is the same. */
  of?: 'ice';
}

/**
 * A second fish on the same track, with a meter of its own that fills while the bar is over it.
 * Full, it is in the pocket, and comes up with the first if that is landed. Where it swims says
 * nothing about what it is: it is the same dance on every cast, round the first fish.
 */
export interface PairMoment {
  kind: 'pair';
  /** How much of the time that the first fish takes the second one does. */
  share: number;
  /** How far it strays from the first, as a share of the track. */
  strays: number;
}

/** So many seconds on the fish, and a grapnel flies out over the water and hauls it in. */
export interface GrapnelMoment {
  kind: 'grapnel';
  holds: number;
  seconds: number;
  stops: number;
}

/**
 * A tune: notes run towards the fish, and a press of the second button as one is there, with the
 * bar on the fish, pulls it in and makes it sleepier. After `sleeps` of them it is asleep, and
 * stands still for as long as it is held. A note that is missed costs nothing.
 */
export interface TuneMoment {
  kind: 'tune';
  /** Seconds from one beat to the next, the beats of one round, and those among them that have a note, from 0. */
  beat: number;
  round: number;
  notes: readonly number[];
  /** Seconds to each side of a note that still count. */
  window: number;
  seconds: number;
  sleeps: number;
}

/** Lamps along the track that light one after another while the fish is held. All of them are a burst. */
export interface LampMoment {
  kind: 'lamps';
  look?: MomentLook;
  count: number;
  /** Seconds on the fish for each. A slip puts none of them out. */
  each: number;
  seconds: number;
  stops: number;
}

/** So many seconds on the fish without a slip, and something heavy comes down on it. */
export interface SlamMoment {
  kind: 'slam';
  /** What it is, if not a lid. The rule is the same. */
  of?: 'brick';
  holds: number;
  /** Seconds after one until it begins to rise for the next. */
  rests: number;
  seconds: number;
  stops: number;
}

/** A hand that goes round the fish and, after so many seconds on it, snatches. */
export interface HandMoment {
  kind: 'hand';
  holds: number;
  seconds: number;
  stops: number;
}

/**
 * Each press and each release of the reel itself, with the bar on the fish, brings it a little
 * nearer. No more than one in `apart` seconds counts, so that a quick finger or a machine gets
 * no further with it than whoever steers with an even hand.
 */
export interface TapMoment {
  kind: 'taps';
  apart: number;
  seconds: number;
  /** With so many of them the fish is wrung out, and stands still for a moment. */
  round: number;
  stops: number;
}

/** Curtains that are drawn over the fish the longer it is held. Closed, it is night in there, and it stands still. */
export interface DrapeMoment {
  kind: 'drapes';
  holds: number;
  seconds: number;
  stops: number;
  /** Drawn back instead, and it is broad day: the other half of the pair. The rule is the same. */
  of?: 'day';
}

/**
 * A whirlpool. After so many seconds on the fish it opens where the bar is, and for as long as it
 * `turns` the fish is drawn to the eye of it, however it means to swim, up to `pulls` of the track
 * from its way. With the bar on the fish as it closes it has gone down with it: `seconds`.
 */
export interface WhirlMoment {
  kind: 'whirl';
  holds: number;
  turns: number;
  seconds: number;
  pulls: number;
}

/**
 * Small fish out of the bag, shot at the big one. The room loads up to `most` before each fight.
 * After `aims` seconds on the fish a press of the second button fires the next of them. It is gone.
 */
export interface ShotMoment {
  kind: 'shots';
  aims: number;
  most: number;
  seconds: number;
  stops: number;
}

/**
 * A ring that closes round the fish, every so many seconds. A press of the second button as the two
 * meet, with the bar on the fish, is a hit. Hits in a row are worth more: `seconds` once for the
 * first, twice for the second, and so on up to `most`. One that is missed costs the row, and no more.
 */
export interface RingMoment {
  kind: 'ring';
  every: number;
  /** Seconds that it can be seen closing. */
  closes: number;
  /** Seconds to each side of the meeting that still count. */
  window: number;
  seconds: number;
  most: number;
}

/**
 * A great blow after every so many seconds on the fish, and with the last of its `blows` the rod is
 * in pieces. They lie on the track one after another, near the fish: the bar over one gathers it up,
 * and with the last of them the rod is whole and strikes again.
 */
export interface BreakMoment {
  kind: 'breaks';
  holds: number;
  blows: number;
  seconds: number;
  stops: number;
  pieces: number;
  /** Seconds that a piece lies in one place before it rolls to another. */
  stays: number;
  near: number;
  far: number;
}

/**
 * Something flies along the track from the far end to a mark near the fish. A press of the second
 * button as it is there, with the bar over the mark, sends it back into the fish. Whoever has the bar
 * there and does nothing is knocked: `costs` seconds of the catch. Elsewhere it goes by.
 */
export interface ParryMoment {
  kind: 'parry';
  every: number;
  /** Seconds that the slowest of them takes. Every second one comes in two thirds of it. */
  flies: number;
  window: number;
  seconds: number;
  costs: number;
  near: number;
  far: number;
}

/**
 * The steam of a rod with a tank (`GearGives.tank`). The room gives it to a fight only when the tank
 * is full, or while it is blowing off already. A press lets it go: from then on every second on the
 * fish brings so many `seconds` more, in this fight and in those of the minute that it `lasts`.
 */
export interface SteamMoment {
  kind: 'steam';
  lasts: number;
  seconds: number;
  /** Seconds of it that are left as the fight begins, if it was let go before. */
  left?: number;
}

/**
 * A ball in the air over the track. It comes down near the fish, `flies` seconds after the last time,
 * and one can see where. With the bar there it bounces, and each time in a row is worth more: `seconds`
 * once for the first, twice for the second, up to `most`. Elsewhere it is gone, and another is thrown
 * after `rests` seconds. It costs nothing else.
 */
export interface BounceMoment {
  kind: 'bounce';
  flies: number;
  rests: number;
  seconds: number;
  most: number;
  near: number;
  far: number;
}

/**
 * A small storm over the track, which drifts after the fish by `drifts` of the track a second. After
 * so many seconds with the fish on the bar and within `reach` of the cloud, lightning strikes it, and
 * the cloud starts and has to come after it again.
 */
export interface BoltMoment {
  kind: 'bolt';
  holds: number;
  drifts: number;
  reach: number;
  seconds: number;
  stops: number;
}

/**
 * A fine blade. After so many seconds on the fish it lunges, `count` times, `apart` seconds from one
 * to the next. Each finds the fish only if the bar is on it at that moment, and brings `seconds`.
 * The last of them, if it finds it, pins the fish for `stops`.
 */
export interface StabMoment {
  kind: 'stabs';
  look?: MomentLook;
  holds: number;
  count: number;
  apart: number;
  seconds: number;
  stops: number;
}

/**
 * A dark fish that swims round the light one and is not real. So many seconds on the light one, clear
 * of the dark one, bring `seconds`. Whoever has had the bar over the dark one for `fools` seconds has
 * been fooled: it costs `costs`, and what was held is gone. The dark one swims the same dance on
 * every cast, so it says nothing about the fish.
 */
export interface DecoyMoment {
  kind: 'decoy';
  holds: number;
  strays: number;
  fools: number;
  seconds: number;
  costs: number;
}

/**
 * Signs on the track, one, two and three, that want to be touched in their order with the middle of
 * the bar. A later one before its turn, and all of them go dark and begin again. The last of them in
 * its turn brings `seconds` and stops the fish. After `stays` they are gone, and others come after `rests`.
 */
export interface SignMoment {
  kind: 'signs';
  count: number;
  /** How far they lie from one another, as a share of the track. */
  apart: number;
  rests: number;
  stays: number;
  seconds: number;
  stops: number;
}

/**
 * A moon that goes before the sun for as long as the fish is held, and back again while it is not.
 * After `holds` seconds it is dark, with a ring of fire, for as long as it `lasts`: every second on
 * the fish then brings so many `seconds` more.
 */
export interface EclipseMoment {
  kind: 'eclipse';
  look?: MomentLook;
  holds: number;
  lasts: number;
  seconds: number;
}

/**
 * Lightning that comes again: each time the fish was held for `holds` seconds it strikes, every time
 * with one fork more, up to `count` of them, and each fork is worth so many `seconds`. The last stops
 * the fish, and it begins anew with one. Off the fish for `slips` seconds, and it does too.
 */
export interface StrikeMoment {
  kind: 'strikes';
  look?: MomentLook;
  holds: number;
  count: number;
  slips: number;
  seconds: number;
  stops: number;
}
/**
 * A bomb: the second key lays it where the bar is, and `fuse` seconds later it goes off. Is the fish
 * within `reach` of it by then, that is worth so many `seconds`, and it stops. Then the next one is
 * there after `rests` seconds. One that hits nothing costs nothing.
 */
export interface BombMoment {
  kind: 'bombs';
  fuse: number;
  rests: number;
  reach: number;
  seconds: number;
  stops: number;
}
/**
 * Only the middle of the bar counts: `from` of its width at first, growing to `to` of it in `grows`
 * seconds with the fish in there, where each second counts for so many `seconds` more. Beside it, the
 * fish is held and nothing is won, and the middle shrinks.
 */
export interface MiddleMoment {
  kind: 'middle';
  from: number;
  to: number;
  grows: number;
  seconds: number;
}
/**
 * The fish kicks: every so many seconds it darts aside by `far` within `darts` seconds, stays there for
 * `stays`, and comes back. Whoever still has it by then has won so many `seconds`.
 */
export interface KickMoment {
  kind: 'kicks';
  every: number;
  darts: number;
  stays: number;
  far: number;
  seconds: number;
}

/**
 * A trap that bars the way: each time the fish was held for `holds` seconds, two bars come up `reach`
 * to either side of it. For `stays` seconds it cannot get out between them, and it is worth so many
 * `seconds` that they shut at all.
 */
export interface GrateMoment {
  kind: 'grates';
  holds: number;
  stays: number;
  reach: number;
  seconds: number;
}
/**
 * A second wind: let the fish slip, and the rod is cross for `lasts` seconds. The bar is narrower by
 * that share, and every second on the fish counts for so many `seconds` more. Another slip, and it
 * is cross anew.
 */
export interface TemperMoment {
  kind: 'temper';
  lasts: number;
  narrower: number;
  seconds: number;
}
/**
 * Spells, good ones and cursed ones: every so many seconds one lies on the track for `stays`. The bar
 * over a good one is worth so many `seconds` and stops the fish; over a cursed one it `costs` as many.
 */
export interface SpellMoment {
  kind: 'spells';
  every: number;
  stays: number;
  seconds: number;
  costs: number;
  stops: number;
  near: number;
  far: number;
}
/**
 * Northern lights: for each `holds` seconds on the fish one more curtain of light hangs over the reel,
 * and each has every second count for so many `seconds` more. With `count` of them the sky is full: the
 * fish stops to look, and nothing falls for `lasts` seconds. Off the fish for `slips` seconds, one falls.
 */
export interface AuroraMoment {
  kind: 'aurora';
  look?: MomentLook;
  holds: number;
  count: number;
  slips: number;
  lasts: number;
  seconds: number;
  stops: number;
}

/**
 * A page that writes itself: every `holds` seconds on the fish put another line on it, and with
 * `count` of them it is full, which is worth so many `seconds`, and the fish stops. Off the fish for
 * `slips` seconds, and the last line is wiped away.
 */
export interface LinesMoment {
  kind: 'lines';
  holds: number;
  count: number;
  slips: number;
  seconds: number;
  stops: number;
}
/**
 * What it remembers: a pale fish swims along the track where the real one was about `lags` seconds ago.
 * With the bar over both of them each second counts for so many `seconds` more.
 */
export interface EchoMoment {
  kind: 'echo';
  look?: MomentLook;
  lags: number;
  seconds: number;
}
/**
 * Three places on the track light up, `every` so many seconds, and `warns` seconds later two of them
 * strike. The third is safe, and the fish knows which: it swims there. Whoever has it there by then has
 * won so many `seconds`, and it stops. A bar on one of the others loses `costs`.
 */
export interface ThreeMoment {
  kind: 'three';
  every: number;
  warns: number;
  seconds: number;
  costs: number;
  stops: number;
}
/**
 * A star falls beside the fish each time it was held for `holds` seconds, between `near` and `far` from
 * it. It is `drops` seconds on its way and lies there for `stays`; the bar over it is worth so many
 * `seconds`. The last of `count` brings the others with it: twice as much, and the fish stops.
 */
export interface StarsMoment {
  kind: 'stars';
  holds: number;
  drops: number;
  stays: number;
  count: number;
  near: number;
  far: number;
  seconds: number;
  stops: number;
}
/**
 * A hole in the water: after `holds` seconds on the fish it opens under the bar and stays there for
 * `lasts`. It draws the fish in by up to `pulls` of the track, and each second on it counts for so many
 * `seconds` more. Is the fish held as it shuts, it takes a `gulp` of so many seconds and stops the fish.
 */
export interface HoleMoment {
  kind: 'hole';
  holds: number;
  lasts: number;
  pulls: number;
  seconds: number;
  gulp: number;
  stops: number;
}
/**
 * Everything turns over, `every` so many seconds and for as long as it `lasts`, and the fish swims on
 * its back. The hand does what it always does. Whoever has the fish as it all comes down again has won
 * so many `seconds`, and the fish stops.
 */
export interface UpsideMoment {
  kind: 'upside';
  every: number;
  lasts: number;
  seconds: number;
  stops: number;
}
/**
 * A seam bursts near the fish `every` so many seconds and gapes for `stays`. The middle of the bar drawn
 * along it sews its `stitches`, which lie `apart`. A whole seam is worth so many `seconds`; the last of
 * `count` of them makes a doll: twice as much, and the fish stops. One left open costs nothing.
 */
export interface SeamMoment {
  kind: 'seams';
  every: number;
  stays: number;
  stitches: number;
  apart: number;
  count: number;
  seconds: number;
  stops: number;
}
/**
 * Seven colours, one after another, each after `holds` seconds on the fish, and none is lost again. The
 * first, third, fifth and last bring so many `seconds`; the second, fourth, sixth and last stop the fish.
 */
export interface ColourMoment {
  kind: 'colours';
  holds: number;
  seconds: number;
  stops: number;
}

/**
 * How a moment of one of the older rods looks and sounds, on the track, on the water and to others
 * (task 5.145). The rule is that of its kind; the picture, the model and the sound go by this.
 */
export const MOMENT_LOOKS = [
  'blocks',
  'stairway',
  'wish',
  'spate',
  'ladle',
  'coral',
  'bogwater',
  'strays',
  'ferry',
  'pins',
  'lamplight',
  'faces',
  'trail',
  'rake',
  'cradle',
  'whiteheat',
  'hush',
  'icing',
  'weather',
  'crown',
  'bell',
  'panes',
  'deep',
  'sleepers',
] as const;
export type MomentLook = (typeof MOMENT_LOOKS)[number];

/**
 * Each time the fish was held for so many seconds the rod does its work: it brings `seconds`, stops
 * the fish, and for `slows` after it goes at half its speed. It asks for no press.
 */
export interface WorkMoment {
  kind: 'works';
  look: MomentLook;
  holds: number;
  seconds: number;
  stops: number;
  slows?: number;
}
/**
 * Something closes in from both ends of the track while the fish is held, as far as `to` of it from
 * each, and the fish cannot swim into it. Off the fish it goes back half as fast. Closed it brings
 * `seconds`. With `stops` the fish is caught in it, and it begins anew; without, it stays. `frosts`:
 * on a rod that freezes its fish, so much of the fish is covered at once.
 */
export interface CloseMoment {
  kind: 'closes';
  look: MomentLook;
  holds: number;
  to: number;
  seconds: number;
  stops?: number;
  frosts?: number;
}
/**
 * The catch goes up a stair of so many steps, each worth `seconds`, and for somebody with a hand on
 * the reel it does not slip below the last one it has reached for `bears` seconds of each slip.
 */
export interface StairMoment {
  kind: 'stairs';
  look: MomentLook;
  count: number;
  bears: number;
  seconds: number;
}
/** Every so many seconds a ribbon floats by. As the bar with the fish on it meets it, it brings `seconds`, or stops the fish, by turns. */
export interface RibbonMoment {
  kind: 'ribbons';
  look: MomentLook;
  every: number;
  crosses: number;
  seconds: number;
  stops: number;
}
/** The first so many seconds on the fish each count for so many `seconds` more. */
export interface PourMoment {
  kind: 'pours';
  look: MomentLook;
  lasts: number;
  seconds: number;
}
/** The longer the fish is held the more each second counts, up to so many `seconds` more after `grows`. Off it, that fades half as fast. */
export interface StainMoment {
  kind: 'stains';
  look: MomentLook;
  grows: number;
  seconds: number;
}
/**
 * One small light for each clean catch in a row before this one, up to `most`. Each has every second
 * on the fish count for so many `seconds` more. They flee once the catch is clean no longer. `left`
 * is how many there are, which the room says.
 */
export interface WispMoment {
  kind: 'wisps';
  look: MomentLook;
  most: number;
  seconds: number;
  left?: number;
}
/** Every so many seconds the bar is pushed to the fish, by up to `pushes` of the track in `takes` seconds. On the fish, it brings `seconds`. */
export interface PoleMoment {
  kind: 'poles';
  look: MomentLook;
  every: number;
  pushes: number;
  takes: number;
  seconds: number;
}
/** As the fish turns round on the bar it is pricked, and stops: once in `rests` seconds at the most. */
export interface PrickMoment {
  kind: 'pricks';
  look: MomentLook;
  rests: number;
  seconds: number;
  stops: number;
}
/** Once so much of the catch is done, a lamp shows where the fish will be `ahead` seconds later, and every second on it counts for so many `seconds` more. */
export interface ForeseeMoment {
  kind: 'foresees';
  look: MomentLook;
  from: number;
  ahead: number;
  seconds: number;
}
/**
 * Three masks by turns, each for so many seconds on the fish. Under the calm one it goes at half its
 * speed, under the quick one each second counts for `quick` more, and the golden one brings `seconds` as it goes.
 */
export interface MaskMoment {
  kind: 'masks';
  look: MomentLook;
  each: number;
  quick: number;
  seconds: number;
}

export type RodMoment =
  | WorkMoment
  | CloseMoment
  | StairMoment
  | RibbonMoment
  | PourMoment
  | StainMoment
  | WispMoment
  | PoleMoment
  | PrickMoment
  | ForeseeMoment
  | MaskMoment
  | WaveMoment
  | ChargeMoment
  | FallMoment
  | LampMoment
  | SlamMoment
  | HandMoment
  | DodgeMoment
  | TiptoeMoment
  | PairMoment
  | GrapnelMoment
  | TuneMoment
  | TapMoment
  | DrapeMoment
  | WhirlMoment
  | ShotMoment
  | RingMoment
  | BreakMoment
  | ParryMoment
  | SteamMoment
  | BounceMoment
  | BoltMoment
  | StabMoment
  | DecoyMoment
  | SignMoment
  | EclipseMoment
  | StrikeMoment
  | BombMoment
  | MiddleMoment
  | KickMoment
  | GrateMoment
  | TemperMoment
  | SpellMoment
  | AuroraMoment
  | LinesMoment
  | EchoMoment
  | ThreeMoment
  | StarsMoment
  | HoleMoment
  | UpsideMoment
  | SeamMoment
  | ColourMoment;
export type RodMomentKind = RodMoment['kind'];
/**
 * What others are shown of a rod besides: what comes up under a cast, what it dreams of, the drink
 * that came with a catch, a parcel that lands on the shore, a copy of a neighbour's fish, two halves of a pair side by side, the
 * bell that answers a perfect cast, and two shadows of which one is to have the bait.
 */
export type RodSight =
  | RodMomentKind
  | MomentLook
  | 'ship'
  | 'parcel'
  | 'dream'
  | 'drink'
  | 'copy'
  | 'half'
  | 'gift'
  | 'find'
  | 'answer'
  | 'two';

/**
 * It fishes for itself, with the `hand` that goes round the bobber. After a fight in which that
 * hand has snatched, it has a fish of the same water in it so often, `most` of them at a time,
 * and gives one with each catch that comes after.
 */
export interface FishingHand {
  chance: number;
  most: number;
  who: string;
  /** So many clean catches in a row call its ship up under the next cast: the rarest of `looks` fish bites. */
  ship: { clean: number; looks: number };
}
