import type { BossLineRules, LineAttackKind } from './bossTypes.ts';
import type { NibbleRules } from './danglesTypes.ts';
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
  /** Its turn in a rota, the same on every server. The far ones have a rota of their own. */
  | { by: 'clock'; far?: true }
  /**
   * Catches in its area fill a meter: for one player fishing there, and for each one more.
   * After it was here nothing fills it for `rest` minutes.
   */
  | { by: 'meter'; catches: number; eachMore: number; rest?: number }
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
    }
  /**
   * A house on legs, with lit windows that change. Only behind a lit one is somebody to
   * take the hook. A knock has one more light up, on the side one knocks at.
   */
  | {
      kind: 'windows';
      /** The windows, `[across, ahead]` from its middle, in metres. */
      windows: readonly (readonly [number, number])[];
      /** How many are lit on each side, for how many seconds, and seconds until one may knock again. */
      lit: number;
      burns: { least: number; most: number };
      again: number;
      near: number;
    }
  /**
   * Its skin cools to a crust that holds no hook. Strokes on two anvils by turns shake
   * it off, and it glows. For somebody alone a smith is at the other.
   */
  | {
      kind: 'crust';
      anvils: readonly [Corner, Corner];
      reach: number;
      /** Strokes that count until the crust is off, seconds it glows, and until the smith strikes. */
      strokes: number;
      glows: number;
      smith: number;
    }
  /**
   * It goes by under ice, and only a hole somebody has sawn lets a line down to it. It
   * stops at each hole on its way to look up.
   */
  | {
      kind: 'candle';
      /** A hole this near its way is on it, in metres; seconds it looks up, and until it does so there again. */
      sees: number;
      looks: number;
      again: number;
    }
  /**
   * It lies along a river and drinks. Each mouthful goes down its neck as a lump, and
   * lines take hold there alone. What is poured for it makes the mouthful larger, and slower.
   */
  | {
      kind: 'gulps';
      /** Seconds it drinks, and how fast a mouthful goes down with nothing poured, in metres a second. */
      drinks: number;
      falls: number;
      /** What each who pours leaves of that speed, and the slowest. */
      pours: number;
      slowest: number;
      near: number;
    }
  /**
   * It leans on the town. Unless enough ropes are held as it does, it slips every line.
   * A rope is held for a while after somebody hauled it.
   */
  | {
      kind: 'ropes';
      ropes: readonly Corner[];
      reach: number;
      /** Seconds from one lean to the next, how long it shows before, and how long a rope holds. */
      every: number;
      warns: number;
      holds: number;
      /** Players have to hold one, and one more for each so many of them. The town holds the others. */
      eachMore: number;
      /** Seconds until lines hold again after it slipped them, and what it gets back of its strength. */
      slips: number;
      gains: number;
    }
  /**
   * It draws lightning, again and again. Whoever holds the button down as one comes down
   * loses the line. Before that it hums, with three marks that go out one after another.
   */
  | {
      kind: 'strikes';
      /** Seconds from one to the next, how long it hums before, and the marks it shows. */
      every: number;
      warns: number;
      marks: number;
      /** Metres to its side from which humming along steadies it, and what of its strength the first to do so takes off. */
      near: number;
      helps: number;
    }
  /**
   * It cannot bear a lamp, and in the dark it is not there to be held. Whoever lights one
   * of the lamps brings it to that lamp, where it lies until it has blown it out. With
   * another one lit by then it cannot make up its mind, and lies there for longer.
   */
  | {
      kind: 'lamps';
      /** The lamps. For each it lies at the corner of its way that has the same place in the list. */
      lamps: readonly Corner[];
      reach: number;
      /** Seconds it lies at a lamp, how many more with another one lit, and how long a lamp burns if it does not come. */
      basks: number;
      dithers: number;
      burns: number;
      /** Seconds until one that it blew out can be lit again. */
      rests: number;
    }
  /**
   * It climbs from pool to pool, the corners of its way. In each it has to be tired anew,
   * or it slides down again, but never more than one below the highest it has been in.
   */
  | {
      kind: 'climbs';
      /** Seconds it sits in a pool, and what is left of its strength where it has slid down to. */
      sits: number;
      keeps: number;
      /** Cheering keeps it there for longer: from how near, seconds between two cheers of one player, and what each gives. */
      cheers: { near: number; again: number; seconds: number; most: number };
    }
  /**
   * It is on a tour of the isles, and at each it does as things are done there: another
   * stop at each visit, by turns. The corners of its way are the spots of all its stops.
   */
  | {
      kind: 'guest';
      stops: readonly GuestStop[];
      /** Seconds: shut and lifted as a lid; awake once greeted; at one spot, and from there to the next. */
      shuts: number;
      lifts: number;
      wakes: number;
      stands: number;
      moves: number;
      /** How near one has to be to greet it, in metres. */
      near: number;
    }
  /**
   * It pretends to be a ship. Bells rung beside it are answered, and with enough of them it
   * opens its mouth, and holds lines until that shuts. A hook before that startles it, once.
   */
  | {
      kind: 'lure';
      /** Rings until it opens, and seconds between two of one player. */
      rings: number;
      again: number;
      near: number;
      /** Seconds it stays open, and takes to be a ship again. */
      gapes: number;
      shuts: number;
      /** Ringing on beside its open mouth keeps it open: seconds for each, the most, and until the same player may again. */
      stays: { seconds: number; most: number; again: number };
      /** How far off it comes up again if it was startled, in metres, and in how many seconds. */
      flees: { metres: number; seconds: number };
    }
  /**
   * A line of robes that goes to a drum, with a fish in each hood. It minds nobody, unless
   * somebody goes beside it for so many steps in time: then one of the hoods turns to them.
   */
  | {
      kind: 'robes';
      /** Robes for one player, for each one more, and the most; and metres from one to the next. */
      least: number;
      each: number;
      most: number;
      gap: number;
      /** Seconds from one stroke to the next, and how near it a step has to be. */
      drum: { every: number; slack: number };
      steps: number;
      /** How near one has to be to walk along, in metres. */
      near: number;
    }
  /**
   * It lies at one of these marks, at another every so many seconds, and nobody sees at which.
   * Only a line let down to that mark holds. One that finds nothing says whether it is deeper.
   */
  | {
      kind: 'depths';
      marks: readonly { name: string; metres: number }[];
      /** Seconds of holding from one mark to the next. */
      runs: number;
      /** Seconds it lies at one, and until it lies at the next. */
      lies: number;
      sinks: number;
      /** How near its side one has to be to listen for it, in metres. */
      near: number;
    }
  /**
   * A flight of rays that comes down on a shore, glowing. They cool: whoever takes longer to land
   * theirs than it stays warm has one of stone.
   */
  | {
      kind: 'flight';
      /** Rays for one player, for each one more, and the most. */
      least: number;
      each: number;
      most: number;
      /** The line in the water along which they come down, and where in the air they come from, `[x, height, z]`. */
      shore: readonly Corner[];
      from: readonly [number, number, number];
      /** Seconds one glides, and until the last of them has set out. */
      glides: number;
      follows: number;
      /** Seconds from the start of the fight until one is stone, and the fish that is then on the hook. */
      cools: number;
      stone: string;
    }
  /**
   * Two of them, each with a strength of its own, and a line is on whichever was nearer. If one falls
   * too far behind the other, the strong one gives it a bite, and it recovers.
   */
  | {
      kind: 'quarrel';
      /** Where the two heads are, `[across, ahead]` from the middle, and what they are called. */
      heads: readonly [readonly [number, number], readonly [number, number]];
      names: readonly [string, string];
      /** How far one may fall behind, as a share of its strength; and for somebody alone. */
      apart: number;
      alone: number;
      /** Seconds the bite is on its way, and what it gives back. */
      feeds: number;
      gives: number;
      /** Whoever scolds them keeps them from it for so many seconds. Then they do not listen for so many. */
      hush: number;
      deaf: number;
      near: number;
    }
  /**
   * It tires only while lines hold it on both of its sides. An anchor thrown over its back stands for
   * one line on the far side, until it rolls.
   */
  | {
      kind: 'sides';
      /** Seconds from one roll to the next, how long it shows before, and how long it takes. */
      every: number;
      warns: number;
      rolls: number;
      /** Of so many lines one has to be on the weaker side, and one always. */
      eachMore: number;
      near: number;
    }
  /**
   * It is not landed but led: along its way, as far as its strength is gone, with a line on the
   * side it is to turn to. That side changes on the way. With nobody there it swings out again.
   */
  | {
      kind: 'leads';
      /** Shares of its way at which it is to be turned to its other side. It never falls back behind one. */
      turns: readonly number[];
      /** Of so many lines one has to be on the side it is to turn to, and one always. */
      eachMore: number;
      /** Seconds without that until it swings out, and what share of its way it then loses in one. */
      minds: number;
      swings: number;
      /** A boat with a lamp can be sent to that side, where it stands for one line, for so many seconds. */
      boat: number;
      near: number;
    }
  /**
   * It goes from one of the corners of its way to another and plays with a line there. Twitches
   * are nothing; whoever pulls at the bite has it on that line for a while, and longer for each
   * who pulled as well.
   */
  | ({
      kind: 'nibbles';
      /** Seconds that it can be held: for one who pulled, for each more, and at the most. */
      holds: number;
      eachMore: number;
      most: number;
      /** Seconds until it is at another line. */
      moves: number;
      near: number;
    } & NibbleRules);
/**
 * How the guest behaves at a stop. `lid`: it shuts and lifts, and takes a hook only lifted.
 * `dozes`: asleep until somebody greets it. `mirror`: it is seen at the first spot and is at
 * the second. `hops`: it goes from spot to spot.
 */
export type GuestManner = 'lid' | 'dozes' | 'mirror' | 'hops';
export interface GuestStop {
  as: GuestManner;
  spots: readonly Corner[];
  /** The height of its water. */
  y: number;
  /** These stand for those of the hunt's `words` at this stop. */
  where: string;
  news: string;
  near: string;
}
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
  /**
   * The corners of its way, in the sea. They are rounded off, but with `stops`, where each
   * is a place it lies at, in water as high as `heights` says. A single one is a spot where it stays.
   */
  way: {
    corners: readonly Corner[];
    closed?: true;
    speed: number;
    stops?: true;
    heights?: readonly number[];
  };
  /** The height of the water it is in, if that is not the sea's. */
  lies?: number;
  /** It is in lava, and only a rod that lava takes holds it. */
  heat?: true;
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
  /** However far a rod throws, one has to be this near its side for it, in metres. */
  within?: number;
  /** Only those this near are told its news, in metres, and it takes no place of those that the whole sea hears of. */
  tells?: number;
  /** It is dreamt, in the Unquiet Night: any rod holds it, and it leaves no fish. */
  dreamt?: true;
  /** A throw is for it only if the player faces it, since others fish beside it. */
  faced?: true;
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
  /**
   * The two rotas of the clock: one hunt of each every so many minutes, whose news comes this many
   * seconds before it. That of the far ones goes half a turn after the other.
   */
  clock: { minutes: number; notice: number };
  /** The most about at once in one sea. */
  most: number;
  /** Nobody below this level is told of them, nor of one that is advised for so many levels above theirs. */
  level: number;
  ahead: number;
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
