import { AQUARIUM, SEA_MAP, SOCIAL } from '@fishly/content';
import { glideIn, hallSeats, type SeatSpot, seatsOf } from '@fishly/shared';
import type { Character } from '../character/Character';

/** Every seat there is, by its id: benches and dock edges out of doors, and those of a hall. */
const SEATS: ReadonlyMap<string, SeatSpot> = new Map(
  [...hallSeats(AQUARIUM, SOCIAL.seats), ...seatsOf(SEA_MAP.obstacles, SOCIAL.seats)].map(
    (seat) => [seat.id, seat],
  ),
);

/** The seats of the furniture in the hall the player is in, by their ids. */
let placed: ReadonlyMap<string, SeatSpot> = new Map();
/** Those who sit on one that this page has not heard of yet. */
const waiting = new Set<Actor>();

/** Says where the seats of the furniture are, whenever the hall changes. */
export function setPlacedSeats(seats: readonly SeatSpot[]): void {
  placed = new Map(seats.map((seat) => [seat.id, seat]));
  const all = [...waiting];
  waiting.clear();
  for (const actor of all) actor.sitAgain();
}

const SIT = 'sit';

/** The seat in a pose as the room gives it, if it is one of sitting on a seat. */
export const seatIn = (pose: string): SeatSpot | undefined =>
  pose.startsWith(`${SIT}:`)
    ? (SEATS.get(pose.slice(SIT.length + 1)) ?? placed.get(pose.slice(SIT.length + 1)))
    : undefined;

/** Makes a character do what the room says its player does. */
export class Actor {
  private pose = '';
  private poses: number | undefined;

  constructor(private readonly character: Character) {}

  /**
   * Takes the room's word on what they do. Gives the emote that has just
   * begun, if one has: what somebody was doing before this page came is past,
   * but whoever sat is sitting still.
   */
  take(pose: string, poses: number): string | undefined {
    const first = this.poses === undefined;
    if (!first && pose === this.pose && poses === this.poses) return undefined;
    // Whoever hangs from a glider does so until they are down, and `Ride` sees to it.
    const wasGliding = glideIn(this.pose) !== undefined;
    this.pose = pose;
    this.poses = poses;
    if (glideIn(pose) !== undefined || (wasGliding && pose === '')) return undefined;
    const seat = seatIn(pose);
    if (!seat && pose.startsWith(`${SIT}:`)) waiting.add(this);
    else waiting.delete(this);
    const id = seat || pose === SIT ? SIT : pose;
    if (id === '') this.character.act(undefined);
    else if (id === SIT || !first) {
      this.character.act(id, seat);
      return first ? undefined : id;
    }
    return undefined;
  }

  /** Sits down after all, now that the seat may be known. */
  sitAgain(): void {
    const seat = seatIn(this.pose);
    if (seat) this.character.act(SIT, seat);
  }
}
