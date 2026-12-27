import { type Earn, LONG_BENCH_SEAT } from '@fishly/content';
import {
  HALL_AT,
  hallSeats,
  isIndoors,
  pieceSeats,
  ROOM,
  readActRequest,
  type SeatSpot,
  type Shown,
  seatNear,
  seatsOf,
  variantOf,
} from '@fishly/shared';
import { Often } from '../social/Often.ts';
import type { Around } from './around.ts';
import { sameIndoors } from './Halls.ts';
import { Hands } from './Hands.ts';
import type { Seat } from './IslandRoom.ts';

/** Metres somebody may be moved, as by a report that turns them round, and still be sitting. */
export const STIRS = 0.05;

/** Emotes, sitting down, and holding up a fish from the bag. The room passes on what it allows. */
export class Acts {
  /** What the fish does that somebody holds up. */
  readonly hands: Hands;
  private readonly room: Around;
  private readonly seats: readonly SeatSpot[];
  private readonly inHalls: readonly SeatSpot[];
  private readonly isThere: (seat: string) => boolean;
  private readonly emotes: Often;
  private readonly shows: Often;
  /** Told of every emote on its way out, for a quest that asks for one. */
  private readonly did: (seat: Seat, emote: string) => void;
  /** Whether somebody has earned what an emote asks for. */
  private readonly has: (seat: Seat, earn: Earn) => boolean;

  constructor(
    room: Around,
    did: (seat: Seat, emote: string) => void = () => undefined,
    has: (seat: Seat, earn: Earn) => boolean = () => false,
    warm: (seat: Seat) => void = () => undefined,
    /** Whether this seat is there yet: the bench that everybody builds is not until it is done. */
    isThere: (seat: string) => boolean = () => true,
  ) {
    this.hands = new Hands(room, warm);
    this.room = room;
    this.did = did;
    this.isThere = isThere;
    this.has = has;
    const { seats, friends } = room.content.social;
    this.seats = seatsOf(room.walk.map.obstacles, seats);
    this.inHalls = hallSeats(room.content.aquarium, seats);
    this.emotes = new Often(friends.emotes.most, friends.emotes.seconds * 1000);
    this.shows = new Often(1, friends.show.rest * 1000);
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readActRequest(raw);
    const player = this.room.player(seat.id);
    if (!request || !player) return;
    if (request.type === 'stop') player.pose = '';
    else if (request.type === 'show') this.show(seat, request.itemId, request.pose);
    else if (request.type === 'nudge') this.hands.nudge(seat);
    else if (request.id === 'sit') this.sit(seat);
    else this.emote(seat, request.id);
  }

  /** They walked: whatever they were doing ends. Turning on the spot does not count. */
  moved(seat: Seat, metres: number): void {
    if (metres > STIRS) seat.stillSince = performance.now();
    const player = this.room.player(seat.id);
    if (player?.pose && metres > STIRS) player.pose = '';
  }

  /** They cast: nobody fishes lying down. On a seat one may. */
  casts(seat: Seat): void {
    const player = this.room.player(seat.id);
    if (!player?.pose) return;
    const { emotes } = this.room.content.social;
    if (emotes.some(({ id, rests }) => rests && id === player.pose)) player.pose = '';
  }

  private emote(seat: Seat, id: string): void {
    const player = this.room.player(seat.id);
    const emote = this.room.content.social.emotes.find((one) => one.id === id);
    // One with a tool in it is for whoever was given the tool.
    const known = emote && (!emote.earn || this.has(seat, emote.earn));
    if (!player || !known || !seat.host.idle || this.room.isAtHelm(seat)) return;
    if (!this.emotes.did(seat.id)) return;
    player.pose = id;
    player.poses = (player.poses + 1) % 65536;
    this.did(seat, id);
  }

  private sit(seat: Seat): void {
    const player = this.room.player(seat.id);
    if (!player || seat.host.busy || this.room.isAtHelm(seat) || !this.emotes.did(seat.id)) return;
    const spot = seat.aboard ? undefined : this.nearest(seat);
    player.pose = spot ? `sit:${spot.id}` : 'sit';
    player.poses = (player.poses + 1) % 65536;
    this.did(seat, 'sit');
  }

  /** The nearest seat that nobody here sits on, by where the room has the player. */
  private nearest(seat: Seat): SeatSpot | undefined {
    const { x, z } = seat.placed;
    const taken = new Set<string>();
    for (const other of this.room.seats()) {
      if (other === seat || !sameIndoors(other.inside, seat.inside)) continue;
      const pose = this.room.player(other.id)?.pose ?? '';
      if (pose.startsWith('sit:')) taken.add(pose.slice(4));
    }
    // There is nothing to sit on at the altar, or in the hold, but the floor.
    if (typeof seat.inside === 'string') return undefined;
    const walk = seat.inside?.hall.walk ?? this.room.walk;
    const placed = seat.inside?.hall.placed ?? [];
    const { aquarium } = this.room.content;
    return seatNear(
      isIndoors(z) ? [...this.inHalls, ...pieceSeats(aquarium, placed, HALL_AT)] : this.seats,
      { x, z },
      taken,
      this.room.content.social.seats,
      (spot) =>
        this.isThere(spot.id) &&
        // It stands past the last step that anybody takes on that shore.
        (spot.id.startsWith(LONG_BENCH_SEAT) || !walk.crossesWall(x, z, spot.x, spot.z, 0)),
    );
  }

  private show(seat: Seat, itemId: string, how?: string): void {
    const fish = seat.bag.fishOf(itemId);
    if (!fish || !seat.host.idle || !this.shows.did(seat.id)) return;
    const player = this.room.player(seat.id);
    // Nobody holds up a fish with the hands that clap. Whoever sits may go on sitting.
    if (player && !player.pose.startsWith('sit')) player.pose = '';
    const { friends, fishPoses } = this.room.content.social;
    const { seconds } = friends.show;
    const pose = fishPoses.find(({ id, least = 0 }) => id === how && fish.grams >= least)?.id;
    this.hands.holds(seat.id, fish.fishId, seconds);
    const shown: Shown = {
      playerId: seat.id,
      fishId: fish.fishId,
      grams: fish.grams,
      size: fish.size,
      ...variantOf(fish),
      ...(pose && { pose }),
      seconds,
    };
    for (const other of this.room.seats()) {
      // Their own page holds it up when it hears so, too: then all see the same.
      if (!this.room.apart(seat, other)) this.room.send(other, ROOM.shown, shown);
    }
  }
}
