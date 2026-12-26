import { type HandHelp, handActOf } from '@fishly/content';
import { type Nudged, ROOM } from '@fishly/shared';
import type { Water } from '../fishing/FishingHost.ts';
import { everywhere } from '../social/everywhere.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How long after its landing a fish may still be nudged, in seconds: the card comes first on a slow page. */
const AFTER_LANDING = 16;
/** Past so many players the rests that are over are thrown out. */
const MANY = 2000;

/** What waits for a player's next cast, and until when. */
interface Waiting {
  help: Exclude<HandHelp, 'warm' | 'luck'>;
  fishId: string;
  until: number;
}

/**
 * When each player's help comes again, by player and kind, for every room of the game: going
 * to another sea and back brings none sooner.
 */
const rested = new Map<string, number>();
const restsElsewhere = everywhere('hands', (key, until) => rested.set(key, until));

/** What fish do in the hand (`packages/content/src/handActs.ts`): who holds one up, and what it helped them to. */
export class Hands {
  private readonly held = new Map<string, { fishId: string; until: number }>();
  private readonly waiting = new Map<string, Waiting[]>();
  private readonly lucky = new Map<string, number>();

  private readonly room: Around;
  private readonly warm: (seat: Seat) => void;
  private readonly now: () => number;

  constructor(room: Around, warm: (seat: Seat) => void, now: () => number = Date.now) {
    this.room = room;
    this.warm = warm;
    this.now = now;
  }

  /** Somebody holds a fish up, for so many seconds. */
  holds(id: string, fishId: string, seconds = AFTER_LANDING): void {
    this.held.set(id, { fishId, until: this.now() + seconds * 1000 });
  }

  left(id: string): void {
    for (const each of [this.held, this.waiting, this.lucky]) each.delete(id);
  }

  /** One nudge for each time that a fish is held up. */
  nudge(seat: Seat): void {
    const held = this.held.get(seat.id);
    this.held.delete(seat.id);
    const act = held && handActOf(held.fishId);
    if (!act || this.now() > held.until) return;
    const nudged: Nudged = { playerId: seat.id, act: act.id };
    for (const other of this.room.seats()) {
      if (other !== seat && !this.room.apart(seat, other)) {
        this.room.send(other, ROOM.nudged, nudged);
      }
    }
    const help = act.help && (this.helps(seat, act.help, held.fishId) ? 'given' : 'rests');
    this.room.send(seat, ROOM.nudged, { ...nudged, ...(help && { help }) });
  }

  private helps(seat: Seat, help: HandHelp, fishId: string): boolean {
    const { hands } = this.room.content;
    const now = this.now();
    const key = `${seat.playerId ?? seat.id} ${help}`;
    if ((rested.get(key) ?? 0) > now) return false;
    if (rested.size > MANY) {
      for (const [one, until] of rested) if (until <= now) rested.delete(one);
    }
    const again = now + hands.rests[help] * 60_000;
    rested.set(key, again);
    restsElsewhere(key, again);
    if (help === 'warm') this.warm(seat);
    else if (help === 'luck') this.lucky.set(seat.id, now + hands.luck.seconds * 1000);
    else {
      const others = (this.waiting.get(seat.id) ?? []).filter((one) => one.help !== help);
      const until = now + hands.waits * 1000;
      this.waiting.set(seat.id, [...others, { help, fishId, until }]);
    }
    return true;
  }

  /** What it does to the water of a cast. A great fish minds none of it. */
  water(
    id: string,
    { area, habitat, hunt, wait = 1, temporaryLuck = 1, giants = 1 }: Water,
  ): Pick<Water, 'wait' | 'temporaryLuck' | 'giants' | 'comes'> {
    const { hands, fish, secrets } = this.room.content;
    const now = this.now();
    if (hunt) return {};
    const waits = (this.waiting.get(id) ?? []).filter(({ until }) => until > now);
    const has = (help: HandHelp) => waits.find((one) => one.help === help);
    const greater = hands.fetches[has('fetch')?.fishId ?? ''];
    const lives =
      greater !== undefined &&
      fish.some((one) => one.id === greater && one.area === area) &&
      secrets[greater]?.habitats.includes(habitat);
    return {
      ...(has('hurry') && { wait: wait * hands.hurry }),
      ...(has('giant') && { giants: giants * hands.giant }),
      ...((this.lucky.get(id) ?? 0) > now && { temporaryLuck: temporaryLuck * hands.luck.times }),
      ...(lives && { comes: [{ fishId: greater, chance: hands.fetch }] }),
    };
  }

  /** A bobber is out: whatever waited for the next cast has had it. */
  cast(id: string): void {
    this.waiting.delete(id);
  }
}
