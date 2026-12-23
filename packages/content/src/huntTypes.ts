import type { BossLineRules, LineAttackKind } from './bossTypes.ts';
import type { AreaId, Behaviour, Corner, Weather } from './types.ts';

/**
 * The shape of the hunts' data. In a hunt a great fish comes by at a time that
 * anybody can know, everybody near may join, and everybody who lands their
 * part has one of their own. Nobody can end it for the others.
 *
 * Time, way, look, price, words and numbers are data. The one thing that each
 * has to itself is a rule of its own in `packages/shared/src/hunt/things`.
 */

/** What brings it. Every way is certain: none is a chance. */
export type HuntBegins =
  /** Its turn in the rota, the same on every server. */
  | { by: 'clock' }
  /** Catches in its area fill a meter: for one player fishing there, and for each one more. */
  | { by: 'meter'; catches: number; eachMore: number }
  /** The first time this weather comes after a rest, in minutes. */
  | { by: 'weather'; weather: Weather; rest: number }
  /** Something done so many times, by anybody. The room says when (`Hunts.deed`). */
  | { by: 'deed'; deed: string; times: number }
  /** Somebody asks for it, and pays. Then it rests, in minutes. */
  | { by: 'call'; coins: number; rest: number };

/** The one thing that no other hunt has. `kind` is the rule, and the rest its numbers. */
export type HuntThing =
  /** A chain of lights, one for whoever lands it. */
  | {
      kind: 'lanterns';
      /** Lights for one player, for each one more, and the most. */
      least: number;
      each: number;
      most: number;
      /** Metres from one light to the next. */
      gap: number;
    }
  /** It sleeps, and can be held only while it yawns. Yawning is catching. */
  | {
      kind: 'yawn';
      /** Seconds from one yawn to the next if nobody helps, and the least with help. */
      sleeps: number;
      soonest: number;
      /** What a yawn at it leaves of the time still to wait. Each player's counts once a sleep. */
      wakes: number;
      /** Seconds it draws breath, lies open, and takes to shut. */
      draws: number;
      opens: number;
      shuts: number;
      /** How near somebody has to be to yawn at it, in metres. */
      near: number;
    }
  /** It is met again and again on its way, and gives up something at each meeting. */
  | {
      kind: 'meetings';
      /** How many it takes, and how far apart it comes up, in metres. */
      wins: number;
      every: number;
      /** How long it stays up, in seconds, and how fast it goes there: alone, and with a line on it. */
      up: number;
      drifts: number;
      held: number;
      /**
       * It hums: a ring goes out every so many seconds, this fast. Whoever answers
       * as the ring reaches them, within `slack` seconds, keeps it up for longer.
       */
      hums: { every: number; speed: number; reach: number; slack: number };
      longer: { seconds: number; most: number };
    };
export type HuntThingKind = HuntThing['kind'];

/** Coins and XP. */
export interface HuntPay {
  coins: number;
  xp: number;
}

export interface Hunt {
  /** Saved with players. Never change one. */
  id: string;
  /** What fishermen call it. A page shows it to whoever has landed one. */
  name: string;
  /** Whose waters it comes to. The price of its fish follows what an hour there brings. */
  area: AreaId;
  /** Advice, and never a lock. */
  level: number;
  /** Its fish, on the page of the great ones. */
  fish: string;
  begins: HuntBegins;
  /** The corners of its way, in the sea. They are rounded off. A single one is a spot where it stays. */
  way: { corners: readonly Corner[]; closed?: true; speed: number };
  /** Seconds from its coming up until it goes. */
  stays: number;
  /**
   * `each`: everybody fights one of their own, on the usual reel. `together`:
   * all pull at one great body, on the line of the boss fights.
   */
  form: 'each' | 'together';
  thing: HuntThing;
  /** Its body as rounds along it, `[across, ahead, radius]` in metres: lines take hold there, and boats keep off. */
  body: readonly (readonly [number, number, number])[];
  /** A bobber this near its body takes hold, in metres. */
  reach: number;
  words: {
    /** Where, for the notice board. */
    where: string;
    /** For the whole sea, before it comes. It says where, and not what. */
    news: string;
    /** What it is called by somebody who never landed one, on the chart, the arrow and over the fight. */
    unknown: string;
    /** Said to whoever comes near, and what there is to do. */
    near: string;
    /** To somebody whose rod is too weak, with what they can do instead. */
    weak: string;
    /** What the button for its other work says. */
    work?: string;
    /** As it goes with nobody having landed it, and with it landed. */
    gone: string;
    landed: string;
    /** Lines of its page in the book, once it is met. */
    book: readonly string[];
  };
  /** For whoever helped but landed none: with it landed, and if it got away. The fish is the pay of the others. */
  pays: { helped: HuntPay; gone: HuntPay };
}

export interface HuntRules {
  /** The rota of the clock: one of its hunts every so many minutes, whose news comes this many seconds before it. */
  clock: { minutes: number; notice: number };
  /** The most about at once in one sea. */
  most: number;
  /** Nobody below this level is told of them. */
  level: number;
  /** How near a page has to be to be told which it is, in metres. */
  near: number;
  /** The bar of the hunts that all pull at together. */
  line: BossLineRules;
  /** A great fish landed counts for its area's boss like this many catches. */
  stirs: number;
  hunts: readonly Hunt[];
}

// ---------------------------------------------------------------- secret

export interface HuntSecret {
  /** Milliseconds until its fish takes the hook, for the form `each`. */
  bites?: { least: number; most: number };
  /** XP for its fish is this, times what its rarity gives. */
  baseXp: number;
  /** For the form `together`: how it moves on the bar and what it does there. */
  pull?: {
    tempo: number;
    behaviours: readonly Behaviour[];
    attacks: readonly LineAttackKind[];
    gap: { least: number; most: number };
    /** Seconds of one player's pulling that tire it, once or for each meeting. */
    seconds: number;
    /** The share of that for somebody alone, and how much each one more adds. */
    alone: number;
    eachMore: number;
    /** Seconds somebody must have pulled to land one. */
    lands: number;
  };
  /** How often its other work must be done to be paid for it. */
  works: number;
}
