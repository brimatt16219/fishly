import { OFFERINGS, type Offering } from '@fishly/content';
import { newQuest, type QuestRecord, ROOM, type RodMessage, type RodProblem } from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.5;
/** What a player has laid in and has not had a door open for yet, as a quest without an end. */
export const OFFERED_RECORD = 'offered';

const key = (door: string, place: number): string => `${door}:${place}`;

/**
 * Doors that ask for something and then stand open for everybody near (task 5.136).
 *
 * What lies in one is what those who are here have laid in it: whoever goes takes theirs
 * along, and whoever comes back finds it laid again. So nobody's fish is ever lost to a
 * room that closed, and none is taken twice.
 */
export class Offerings {
  private readonly laid = new Map<string, Set<string>>();
  private readonly until = new Map<string, number>();
  private readonly room: Around;
  /** Seconds, by the room's clock. */
  private readonly now: () => number;

  constructor(room: Around, now: () => number) {
    this.room = room;
    this.now = now;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const saved = quests.find(({ quest }) => quest === OFFERED_RECORD)?.found ?? [];
    this.laid.set(seat.id, new Set(saved));
    if (saved.length > 0) for (const door of OFFERINGS) this.tellAll(door);
    else this.greet(seat);
  }

  greet(seat: Seat): void {
    for (const door of OFFERINGS) this.tell(seat, this.view(door));
  }

  left(seat: Seat): void {
    const had = this.laid.get(seat.id);
    this.laid.delete(seat.id);
    if (had?.size) for (const door of OFFERINGS) this.tellAll(door);
  }

  isOpen(id: string): boolean {
    return (this.until.get(id) ?? Number.NEGATIVE_INFINITY) > this.now();
  }

  /** Which places of a door are filled by somebody who is here. */
  private filled({ id, fish }: Offering): number[] {
    return fish.flatMap((_, place) =>
      [...this.laid.values()].some((own) => own.has(key(id, place))) ? place : [],
    );
  }

  /** The player lays in every fish they carry that is still wanted: the cheapest plain one of each kind. */
  lay(seat: Seat, id: string): RodProblem | undefined {
    const door = OFFERINGS.find((one) => one.id === id);
    if (!door || seat.aboard || seat.inside) return 'away';
    if (!this.room.stands(seat, door, door.reach + SLACK)) return 'away';
    if (this.room.isTrading(seat)) return 'trading';
    if (!seat.host.idle || this.isOpen(id)) return 'busy';
    // Whoever has its key in hand needs nothing else.
    if (door.key !== undefined && seat.host.rodInHand.id === door.key) {
      this.open(door);
      this.tellAll(door, this.room.player(seat.id)?.name);
      return undefined;
    }
    const filled = this.filled(door);
    const given: { place: number; item: string }[] = [];
    door.fish.forEach((fishId, place) => {
      if (filled.includes(place)) return;
      const [fish] = seat.bag
        .view()
        .fish.filter((one) => one.fishId === fishId && isPlain(one))
        .sort((a, b) => a.value - b.value);
      if (fish) given.push({ place, item: fish.id });
    });
    if (given.length === 0) return 'fish';
    const own = new Set(this.laid.get(seat.id));
    for (const { place } of given) own.add(key(id, place));
    const items = given.map(({ item }) => item);
    seat.bag.handOver(items);
    this.keep(seat, own, items);
    this.room.bagChanged(seat);
    if (this.filled(door).length === door.fish.length) this.open(door);
    this.tellAll(door, this.room.player(seat.id)?.name);
    return undefined;
  }

  private open(door: Offering): void {
    this.until.set(door.id, this.now() + door.stays);
    // One of each is spent. Where two have the same place filled, the other keeps theirs.
    door.fish.forEach((_, place) => {
      const one = key(door.id, place);
      for (const seat of this.room.seats()) {
        const own = this.laid.get(seat.id);
        if (!own?.has(one)) continue;
        own.delete(one);
        this.keep(seat, own);
        return;
      }
    });
  }

  private keep(seat: Seat, own: Set<string>, given: readonly string[] = []): void {
    this.laid.set(seat.id, own);
    const record = { ...newQuest(OFFERED_RECORD), found: [...own] };
    // The fish go in the write that says they were laid in, so that neither is without the other.
    this.room.write(seat, (store, who) =>
      store.setQuest(who, record, given.length > 0 ? { given: [...given] } : {}),
    );
  }

  /** Once a second: a door whose time is over shuts. */
  tick(): void {
    for (const door of OFFERINGS) {
      if (!this.until.has(door.id) || this.isOpen(door.id)) continue;
      this.until.delete(door.id);
      this.tellAll(door);
    }
  }

  /** For looking at it: the door stands open now. */
  force(id = OFFERINGS[0]?.id): void {
    const door = OFFERINGS.find((one) => one.id === id);
    if (!door) return;
    this.until.set(door.id, this.now() + door.stays);
    this.tellAll(door);
  }

  private view(door: Offering, by?: string): RodMessage {
    const until = this.until.get(door.id);
    const isOpen = until !== undefined && this.isOpen(door.id);
    return {
      type: 'door',
      door: door.id,
      laid: isOpen ? door.fish.map((_, place) => place) : this.filled(door),
      ...(isOpen && { open: Math.max(0, until - this.now()) }),
      ...(by !== undefined && { by }),
    };
  }

  private tellAll(door: Offering, by?: string): void {
    const view = this.view(door, by);
    for (const seat of this.room.seats()) this.tell(seat, view);
  }

  private tell(seat: Seat, message: RodMessage): void {
    this.room.send(seat, ROOM.rods, message);
  }
}

const isPlain = ({
  favourite,
  shiny,
  blessed,
  coat,
}: {
  favourite?: boolean | undefined;
  shiny?: boolean | undefined;
  blessed?: boolean | undefined;
  coat?: string | undefined;
}): boolean => !favourite && !shiny && !blessed && coat === undefined;
