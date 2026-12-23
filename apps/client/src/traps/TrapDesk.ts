import { INSIDE_ROOMS, KITE, TRAPS } from '@fishly/content';
import {
  type BagView,
  type CaughtFish,
  insideAt,
  type NetMessage,
  type NetRequest,
  type Pose,
  type TrapMessage,
  type TrapRequest,
  type TrapView,
  type WalkMap,
} from '@fishly/shared';
import { HaulPanel } from '../ui/HaulPanel';
import { emptyLabel, NET_PROBLEMS, TRAP_PROBLEMS, waitingWords } from '../ui/trapWords';
import type { TrapBook } from './TrapBook';

/** Seconds that what waits in the traps is told, on coming into the game. */
const TOLD_SECONDS = 7;
/** The most deck a trap is let down over, in metres, as the room has it. */
const MOST_DECK = 6;
/** Farther than anything else there is to do: a trap is only offered where there is nothing. */
const LAST = 1000;

/** A button in the world: what it says, how near the thing is, and what it does. */
export interface TrapUse {
  label: string;
  away: number;
  use: () => void;
  /** Where the trap would go is shown on the water. */
  ring?: true;
  /** A second thing to do there, on the other button. */
  also?: { label: string; use: () => void };
}

export interface TrapDeskOptions {
  book: TrapBook;
  /** How far a trap is from the player's feet, or the side of their boat. */
  away: (trap: TrapView) => number;
  ask: { trap: (request: TrapRequest) => void; net: (request: NetRequest) => void };
  bag: () => BagView | undefined;
  level: () => number;
  player: () => Pose;
  /** The boat the player is aboard, if any. */
  boat: () =>
    | { at: Pose; isMoving: boolean; atHelm: boolean; covers: (x: number, z: number) => boolean }
    | undefined;
  walk: () => WalkMap | undefined;
  shoalAt: (x: number, z: number) => string | undefined;
  /** A small picture of a fish as it came out. */
  picture: (fish: CaughtFish) => HTMLElement | undefined;
  say: (words: string, lasts?: number) => void;
  sound: (name: 'plunk' | 'haul' | 'nibble') => void;
  splash: (x: number, z: number, droplets: number) => void;
  /** Brings an idle line in. */
  stopFishing: () => void;
  /** The card of a haul is about to open. */
  beforeCard: () => void;
  /** How the traps stand now, for the chart and the bag. */
  changed: (traps: { x: number; z: number; fish: number; holds: number }[]) => void;
}

/**
 * Everything about traps and nets that the page does between the room and the player:
 * it tells what the room said, and offers what can be done from where the player is.
 */
export class TrapDesk {
  readonly panel: HaulPanel;
  /** The bait each trap had before it was emptied last. */
  private baited: { place: number; baitId: string }[] = [];
  /** Whether what waits has been told, once a visit. */
  private told = false;
  /** The net that is out: the fish in it, the most it holds, and the shoal it went down in. */
  private towing: { fish: number; holds: number; shoal: string | undefined } | undefined;
  private readonly hauled = new Set<string>();

  constructor(private readonly options: TrapDeskOptions) {
    this.panel = new HaulPanel({
      picture: options.picture,
      baitAgain: () => {
        for (const one of this.baited) options.ask.trap({ type: 'bait', ...one });
      },
    });
  }

  /** The connection is gone, and with it whatever was in the water behind a boat. */
  left(): void {
    this.towing = undefined;
    this.told = false;
  }

  hearTrap(message: TrapMessage): void {
    const { book, say, sound, splash, changed } = this.options;
    switch (message.type) {
      case 'traps': {
        const before = book.all;
        book.hear(message.traps);
        // One more than there was has just gone in.
        const added = message.traps.find((trap) => !before.some((one) => one.place === trap.place));
        if (added && this.told) {
          sound('plunk');
          splash(added.x, added.z, 10);
        }
        const words = this.told ? undefined : waitingWords(message.traps);
        this.told = true;
        if (words) say(words, TOLD_SECONDS);
        changed(
          message.traps.map(({ kindId, x, z, fish }) => {
            const holds = TRAPS.kinds.find(({ id }) => id === kindId)?.holds ?? fish;
            return { x, z, fish, holds };
          }),
        );
        break;
      }
      case 'emptied': {
        const places = new Set(message.fish.map(({ place }) => place));
        const emptied = book.all.filter(({ place }) => places.has(place));
        this.baited = emptied.flatMap(({ place, baitId }) => (baitId ? { place, baitId } : []));
        for (const { x, z } of emptied) splash(x, z, 12);
        sound('haul');
        this.options.beforeCard();
        const baits = this.options.bag()?.baits ?? [];
        const mayBait = this.baited.some(({ baitId }) => baits.some(({ id }) => id === baitId));
        this.panel.open(
          message.fish.map(({ fish }) => fish),
          { traps: places.size, left: message.left, mayBait: mayBait && message.left === 0 },
        );
        break;
      }
      case 'refused':
        say(TRAP_PROBLEMS[message.problem]);
        break;
    }
  }

  hearNet(message: NetMessage): void {
    const { say, sound, shoalAt, boat } = this.options;
    switch (message.type) {
      case 'down': {
        const at = boat()?.at;
        this.towing = { fish: 0, holds: message.holds, shoal: at && shoalAt(at.x, at.z) };
        sound('plunk');
        break;
      }
      case 'holding':
        if (this.towing) this.towing.fish = message.fish;
        sound('nibble');
        break;
      case 'haul':
        if (this.towing?.shoal !== undefined) this.hauled.add(this.towing.shoal);
        this.towing = undefined;
        sound('haul');
        if (message.fish.length > 0) {
          this.options.beforeCard();
          this.panel.open(message.fish);
        } else say('The net came in empty. Sail farther through the shoal.');
        break;
      case 'refused':
        say(NET_PROBLEMS[message.problem]);
        break;
    }
  }

  /** At the helm under way in a shoal, with a net on: letting it down, or pulling it in. */
  netUse(): TrapUse | undefined {
    const { boat, bag, ask, shoalAt } = this.options;
    const under = boat();
    if (!under?.atHelm || !bag()?.net) return undefined;
    if (this.towing) {
      const { fish, holds } = this.towing;
      return {
        label: `Pull in (${fish}/${holds})`,
        away: 0,
        use: () => ask.net({ type: 'pull' }),
      };
    }
    const shoal = under.isMoving ? shoalAt(under.at.x, under.at.z) : undefined;
    if (shoal === undefined || this.hauled.has(shoal)) return undefined;
    return { label: 'Drop the net', away: 0, use: () => ask.net({ type: 'drop' }) };
  }

  /** Emptying the traps in reach, or else letting down one more like the last, if there is a place. */
  use(): TrapUse | undefined {
    const { book, away, bag, ask, level, boat, stopFishing } = this.options;
    if (boat()?.isMoving) return undefined;
    const near = book.inReach(away).filter(({ fish }) => fish > 0);
    if (near.length > 0) {
      return {
        label: emptyLabel(near),
        // They float a little way off, and are not to lose to whoever stands behind the player.
        away: Math.max(0, Math.min(...near.map(away)) - 1.5),
        use: () => {
          stopFishing();
          ask.trap({ type: 'empty' });
        },
      };
    }
    const { last } = book;
    const held = bag();
    if (!last || !held?.traps.includes(last.kindId)) return undefined;
    if (!book.hasFreePlace(level()) || !this.spot().good) return undefined;
    const baitId = held.baits.some(({ id }) => id === last.baitId) ? last.baitId : null;
    return {
      label: 'Set a trap',
      away: LAST,
      ring: true,
      use: () => {
        stopFishing();
        ask.trap({ type: 'set', kindId: last.kindId, ...(baitId && { baitId }) });
      },
    };
  }

  /** Where a trap let down here would go, and whether the room would let it lie there. */
  spot(): { x: number; z: number; good: boolean } {
    const { player, boat, walk, book } = this.options;
    const { x, z, facing } = player();
    const under = boat();
    const at = (far: number) => ({ x: x + Math.sin(facing) * far, z: z + Math.cos(facing) * far });
    let spot = at(TRAPS.ahead);
    for (let far = TRAPS.ahead; under && far <= TRAPS.ahead + MOST_DECK; far += 0.5) {
      spot = at(far);
      if (!under.covers(spot.x, spot.z)) break;
    }
    const map = walk();
    const water = map?.waterAt(spot.x, spot.z);
    const good =
      map !== undefined &&
      water !== undefined &&
      // A trap would only fall through a cloud.
      water.habitat !== KITE.habitat &&
      !map.inLava(spot.x, spot.z) &&
      // None is let down indoors.
      !insideAt(INSIDE_ROOMS, spot.x, spot.z) &&
      (under !== undefined || map.castReaches(x, z, spot.x, spot.z)) &&
      book.all.every((trap) => Math.hypot(trap.x - spot.x, trap.z - spot.z) >= TRAPS.apart);
    return { ...spot, good };
  }
}
