import type { GuestManner, Hunt } from '@fishly/content';
import { anvilAt, type HuntMood, lampAt, ropeAt } from '@fishly/shared';

/**
 * What a player is told and may do under the rule of each hunt but the first
 * three: when there is work for them, and the few words under its name. The
 * room decides what comes of it.
 */

/** One of them as its player has it before them. */
export interface AtHand {
  hunt: Hunt;
  mood: HuntMood | '';
  /** Metres to its side, and seconds since the player last did its work, and since its mood began. */
  away: number;
  sinceWork: number;
  since: number;
  /** Where the player stands, and where its way begins. */
  x: number;
  z: number;
  start: { x: number; z: number };
  count: number;
  taken: readonly number[];
  /** How often the player has done its work well. */
  worked?: number;
  /** The player has landed theirs, where everybody lands one. */
  isDone?: boolean;
  /** What the one that goes visiting is doing where it is now. */
  stop?: GuestManner | undefined;
}

/** Seconds until a rope that holds can be hauled again. */
const HAULED = 5;

/** Whether there is work for the player where they stand. */
export function hasRuleWork(at: AtHand): boolean {
  const { hunt, mood, away, sinceWork, since, x, z, start, taken } = at;
  const { thing } = hunt;
  switch (thing.kind) {
    case 'windows':
      return mood === 'walks' && away <= thing.near && sinceWork > thing.again;
    case 'crust': {
      const anvil = anvilAt(thing, x, z);
      return mood === 'cools' && anvil !== undefined && taken[0] !== anvil && sinceWork > 0.35;
    }
    case 'gulps':
      return (
        mood === 'drinks' &&
        Math.hypot(start.x - x, start.z - z) <= thing.near &&
        // Once a mouthful.
        sinceWork > since
      );
    case 'ropes': {
      const rope = ropeAt(thing, x, z);
      if (rope === undefined || (mood !== 'pulls' && mood !== 'leans')) return false;
      return sinceWork > (taken.includes(rope) ? HAULED : 0.6);
    }
    case 'strikes':
      return mood === 'hums' && away <= thing.near && sinceWork > since;
    case 'robes':
      return (
        mood === 'marches' &&
        away <= thing.near &&
        (at.worked ?? 0) < thing.steps &&
        sinceWork > 0.4
      );
    case 'lamps': {
      const lamp = lampAt(thing, x, z);
      if (lamp === undefined || taken.includes(lamp) || sinceWork <= 0.6) return false;
      return mood === 'dark' || mood === 'basks' || mood === 'dithers';
    }
    case 'climbs':
      return mood === 'sits' && away <= thing.cheers.near && sinceWork > thing.cheers.again;
    case 'guest':
      return at.stop === 'dozes' && mood === 'sleeps' && away <= thing.near && sinceWork > 1;
    case 'depths':
      // Once at each place that it comes to.
      return mood === 'lies' && away <= thing.near && sinceWork > since;
    case 'lure': {
      if (away > thing.near) return false;
      if (mood === 'gapes') return sinceWork > thing.stays.again;
      return mood === 'poses' && sinceWork > thing.again;
    }
    default:
      return false;
  }
}

const VISITING: Readonly<Record<GuestManner, readonly [now: string, not: string]>> = {
  lid: ['The lid lifts. Cast under it!', 'The lid is on. Wait for it to lift.'],
  dozes: ['It is awake. Cast now!', 'It naps.'],
  mirror: ['That is only its picture. Cast where the rings go out!', ''],
  hops: ['It stands about in the rain. Cast!', 'It goes one puddle farther...'],
};

/** The words under its name, for somebody with no line on it. */
export function ruleWords(at: AtHand, isLight: boolean, canWork: boolean): string {
  const { hunt, mood, count, taken } = at;
  switch (hunt.thing.kind) {
    case 'windows':
      return canWork ? 'Cast at a lit window, or knock.' : 'Cast at a lit window.';
    case 'crust':
      if (mood === 'glows') return isLight ? '' : 'It glows. Throw your line!';
      if (canWork) return taken.length > 0 ? 'Your stroke!' : 'Strike!';
      return taken.length > 0 ? 'Now the other anvil.' : 'Strike the anvils by turns.';
    case 'candle':
      if (mood === 'looks') return 'It looks up. Let your line down!';
      return 'It stops at every hole on its way.';
    case 'gulps':
      if (mood === 'gulps') return isLight ? '' : 'Throw at the mouthful!';
      if (canWork) return 'Pour, and it swallows more.';
      return count > 0 ? 'Its mouth is full.' : 'It drinks.';
    case 'ropes': {
      const short = Math.max(0, count - taken.length);
      if (mood === 'slips') return 'It has slipped every line. A moment...';
      if (short > 0) {
        const ropes = short === 1 ? 'a rope' : `${short} ropes`;
        return mood === 'leans' ? `It leans! Haul ${ropes}!` : `Haul ${ropes} before it leans.`;
      }
      if (mood === 'leans') return 'It leans. The ropes hold.';
      return isLight ? 'The ropes hold.' : 'The ropes hold. Throw your line!';
    }
    case 'strikes':
      if (mood === 'hums') return canWork ? 'It hums. Hum along!' : 'It hums. Let go!';
      return isLight ? '' : 'Throw your line, and let go when it hums.';
    case 'robes': {
      const { steps } = hunt.thing;
      const worked = at.worked ?? 0;
      if (at.isDone) return 'One of them has gone with you. The rest walk on.';
      if (worked >= steps) {
        return isLight
          ? 'A hood has turned to you, and nods.'
          : 'A hood turns to you! Cast into the water beside them.';
      }
      if (at.away > hunt.thing.near) return 'Walk along beside them.';
      return `Step as the ring closes: ${worked} of ${steps}.`;
    }
    case 'lamps':
      if (canWork) return 'Light the lamp!';
      if (mood === 'dark') {
        return taken.length > 0
          ? 'It is coming to the light...'
          : 'Too dark. Light one of the lamps!';
      }
      if (isLight) return 'It lies at the lamp.';
      return mood === 'dithers' ? 'Two lamps! It cannot decide.' : 'There it is. Throw your line!';
    case 'climbs':
      if (mood === 'climbs') return 'Up it goes! Run up beside it.';
      if (mood === 'slides') return 'It slides one step down...';
      if (isLight) return 'Cheer it on from the rim.';
      return at.away > (hunt.within ?? 9) ? 'Go to the pool it sits in.' : 'Throw your line!';
    case 'guest': {
      const [now, not] = at.stop ? VISITING[at.stop] : ['', ''];
      if (canWork) return 'It naps. Say good day!';
      return mood === 'up' ? now : not;
    }
    case 'depths': {
      if (mood === 'sinks') return 'It sinks away, to another mark...';
      const left = hunt.thing.marks.filter((_, i) => !taken.includes(i));
      if (left.length === 1 && !isLight) return `It must be at ${left[0]?.name}!`;
      if (isLight) return canWork ? 'Listen: it rules a mark out for all.' : 'It lies at a mark.';
      return 'Hold, and let go at a mark.';
    }
    case 'lure':
      if (mood === 'under') return 'It took fright. It will come up farther on.';
      if (mood === 'shuts') return 'Its mouth is shut.';
      if (mood === 'gapes')
        return isLight ? 'Ring on, and it listens for longer.' : 'Throw your line in!';
      return `Ring for it: ${count} of ${hunt.thing.rings}.`;
    default:
      return '';
  }
}

/** What came of somebody's work, or nothing if that is plain to see. */
export function workedWords(
  { thing }: Pick<Hunt, 'thing'>,
  good: boolean,
  count: number,
): string | undefined {
  switch (thing.kind) {
    case 'windows':
      return good ? 'Somebody comes to the window.' : 'All are up on this side.';
    case 'crust':
      return good ? undefined : 'This anvil has had its stroke. The other one!';
    case 'gulps':
      return count === 1 ? 'A larger mouthful goes down slower.' : undefined;
    case 'strikes':
      return count === 1 ? 'It holds still for you, a little.' : undefined;
    case 'robes':
      if (!good) return 'Out of step. Wait for the next stroke.';
      return count >= thing.steps ? 'In step! A hood turns to you.' : undefined;
    case 'lamps':
      return good ? undefined : 'The wick still smokes. A moment...';
    case 'climbs':
      return count === 1 ? 'It heard you, and holds on a little longer.' : undefined;
    case 'depths':
      return 'You hear where it is not.';
    case 'guest':
      return 'It wakes, and lifts its hat.';
    default:
      return undefined;
  }
}

/** The small signs under its strength: how many there are, and how many of them are full. */
export function pipsOf(
  { thing, way }: Pick<Hunt, 'thing' | 'way'>,
  { count, taken, worked = 0 }: { count: number; taken: readonly number[]; worked?: number },
): { won: number; of: number } {
  if (thing.kind === 'meetings') return { won: count, of: thing.wins };
  if (thing.kind === 'robes') return { won: Math.min(worked, thing.steps), of: thing.steps };
  if (thing.kind === 'crust') return { won: count, of: thing.strokes };
  if (thing.kind === 'ropes') return { won: taken.length, of: thing.ropes.length };
  if (thing.kind === 'lamps') return { won: taken.length, of: thing.lamps.length };
  if (thing.kind === 'climbs') return { won: count, of: way.corners.length };
  if (thing.kind === 'lure') return { won: count, of: thing.rings };
  if (thing.kind === 'depths') return { won: taken.length, of: thing.marks.length - 1 };
  return { won: 0, of: 1 };
}
