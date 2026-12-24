import type { Boat } from '@fishly/content';
import {
  type BoatRequest,
  DRIFT,
  EMPTY_WATER,
  HELM_REACH,
  keepsToLane,
  type Mist,
  type Move,
  mistAt,
  oneTurn,
  type Pose,
  type Sailing,
  type SeaMap,
  type Steer,
  sail,
  steerOut,
  type Waters,
  walkDeck,
} from '@fishly/shared';

/** Slower than this with nobody pushing, a boat is brought to a stop. */
const STOPS_UNDER = 0.08;
/** After the room says a boat may not set off, seconds before it is asked again. */
const HELD_SECONDS = 1;
/** Slowed to a stop, a boat lies still this long before it backs, so that stopping to fish is easy. */
const BACKS_AFTER = 0.6;

export interface CrewWorld {
  ownId(): string | undefined;
  /** A player's boat, as drawn. */
  boat(ownerId: string): { boat: Boat; at: Pose } | undefined;
  ask(request: BoatRequest): void;
  sea: SeaMap;
  mists: readonly Mist[];
  /** Whether the mist lets a player's boat through, as the room has it. */
  letIn(ownerId: string): boolean;
  /** The mist has just taken the helm, to turn the boat round. */
  turnedBack(mist: Mist): void;
  walkSpeed: number;
  /** Where the player's own boat lies tied up beside the Dawdler, or nothing if it is not. */
  tiedAt(ownerId: string): Pose | undefined;
  /** Where a boat in the Dawdler's way is moved to, or nothing if it is clear of it. */
  keepOff(boat: Boat, at: Pose): Pose | undefined;
  /** Where the boat gets to while something draws it: a line to it, or water that moves. Else nothing. */
  drawn?(boat: Boat, at: Sailing, steer: Steer, seconds: number, sea: Waters): Sailing | undefined;
}

/**
 * The page's own player aboard a boat: at the helm of their own, or walking
 * about on a deck. The room says when they board and step ashore; between,
 * this moves them at once, by the rules the room checks with.
 */
export class Crew {
  /** Whose boat they are aboard, and where on it, facing as on the boat. */
  aboard: { ownerId: string; x: number; z: number; facing: number } | undefined;
  atHelm = false;
  /** Their own boat while they are aboard it, sailed here. */
  private sailing: Sailing | undefined;
  private sent: Pose | undefined;
  private wantsHelm = false;
  private heldFor = 0;
  /** Seconds since the boat last went ahead. */
  private rested = BACKS_AFTER;
  /** Cast off from the Dawdler by this page, though the room has yet to say so. */
  private castOff = false;
  /** The mist that is steering the boat out again. */
  private turning: Mist | undefined;

  /** The sea as a boat that was let in may sail it: in the mist it keeps to the way through. */
  private readonly waters: Waters;

  constructor(private readonly world: CrewWorld) {
    const { sea, mists } = world;
    this.waters = {
      clearance: (boat, at) => sea.clearance(boat, at),
      allows: (boat, from, to, there) =>
        keepsToLane(mists, from, to) && sea.allows(boat, from, to, there),
    };
  }

  /** Whether the mist has the helm. */
  get isTurnedBack(): boolean {
    return this.turning !== undefined;
  }

  /** The player's own boat, where this page has it, while they are aboard. */
  get own(): { id: string; at: Pose } | undefined {
    // Tied up, it is drawn where the Dawdler has it.
    if (!this.sailing || !this.aboard || this.tied) return undefined;
    return { id: this.aboard.ownerId, at: this.sailing };
  }

  private get tied(): Pose | undefined {
    return this.aboard && !this.castOff ? this.world.tiedAt(this.aboard.ownerId) : undefined;
  }

  /** The room says where the player is: on a deck, or ashore when no boat is named. */
  placed(move: Move): void {
    const { aboard: ownerId, x, z, facing } = move;
    if (ownerId === undefined) {
      this.leave();
      return;
    }
    const mine = ownerId === this.world.ownId();
    const boarding = this.aboard?.ownerId !== ownerId;
    this.aboard = { ownerId, x, z, facing };
    if (!mine) {
      this.atHelm = false;
      this.sailing = undefined;
      return;
    }
    if (boarding || this.wantsHelm) this.atHelm = this.isHelm(x, z);
    this.wantsHelm = false;
    if (boarding || !this.sailing) {
      this.sailing = undefined;
      this.start();
    }
  }

  /** The room has the player's boat elsewhere. It stops there. */
  corrected(at: Pose): void {
    if (this.sailing) this.sailing = { ...at, vx: 0, vz: 0, spin: 0 };
    this.sent = { ...at };
    // Not let go from beside the Dawdler, it is still tied up there.
    this.castOff = false;
  }

  /** The room would not let the boat set off: someone aboard has a fish on. */
  held(): void {
    this.heldFor = HELD_SECONDS;
  }

  leave(): void {
    this.aboard = undefined;
    this.atHelm = false;
    this.sailing = undefined;
    this.sent = undefined;
    this.wantsHelm = false;
    this.castOff = false;
    this.turning = undefined;
  }

  /** Aboard their own boat, near enough to its helm to take it. */
  get canTakeHelm(): boolean {
    const { aboard } = this;
    if (!aboard || this.atHelm || aboard.ownerId !== this.world.ownId()) return false;
    const helm = this.world.boat(aboard.ownerId)?.boat.helm;
    return helm !== undefined && Math.hypot(aboard.x - helm.x, aboard.z - helm.z) < HELM_REACH;
  }

  takeHelm(): void {
    this.wantsHelm = true;
    this.world.ask({ type: 'helm' });
  }

  leaveHelm(): void {
    this.atHelm = false;
  }

  /**
   * One frame. On deck, `push` is the way the player pushes over the island,
   * up to 1 long, or nothing; at the helm, `steer` is what they ask of the
   * boat. Gives how far they walked.
   */
  step(
    delta: number,
    push: { x: number; z: number } | undefined,
    turnRate: number,
    steer: Steer = DRIFT,
  ): number {
    const { aboard } = this;
    if (!aboard) return 0;
    this.heldFor = Math.max(0, this.heldFor - delta);
    this.start();
    const found = this.world.boat(aboard.ownerId);
    if (!found) return 0;
    const { boat } = found;
    if (this.sailing) {
      const asked = this.atHelm && this.heldFor === 0 ? steer : DRIFT;
      const astern = this.rested >= BACKS_AFTER;
      const tied = this.world.tiedAt(aboard.ownerId);
      if (!tied) this.castOff = false;
      else if (asked.ahead !== 0 || asked.turn !== 0) this.castOff = true;
      if (tied && !this.castOff) {
        // Tied up it goes where the Dawdler goes, and there is nothing to tell the room.
        this.sailing = { ...tied, vx: 0, vz: 0, spin: 0 };
        this.sent = { x: tied.x, z: tied.z, facing: tied.facing };
      } else this.sailOn(boat, aboard.ownerId, this.sailing, asked, astern, delta);
    }
    if (this.atHelm || !push) return 0;
    // Pushed across the island; the deck is turned as the boat is.
    const bow = (this.sailing ?? found.at).facing;
    const strength = Math.min(1, Math.hypot(push.x, push.z));
    const wanted = oneTurn(Math.atan2(push.x, push.z) - bow);
    const stride = this.world.walkSpeed * strength * delta;
    const to = walkDeck(boat, aboard, {
      x: aboard.x + Math.sin(wanted) * stride,
      z: aboard.z + Math.cos(wanted) * stride,
    });
    const moved = Math.hypot(to.x - aboard.x, to.z - aboard.z);
    aboard.x = to.x;
    aboard.z = to.z;
    aboard.facing = oneTurn(
      aboard.facing + oneTurn(wanted - aboard.facing) * Math.min(1, delta * turnRate),
    );
    return moved;
  }

  /** Sails the player's own boat for one frame. */
  private sailOn(
    boat: Boat,
    ownerId: string,
    from: Sailing,
    asked: Steer,
    astern: boolean,
    delta: number,
  ): void {
    this.meetMist(ownerId, from);
    const next = this.turning
      ? sail(boat, from, steerOut(this.turning, from), delta, EMPTY_WATER)
      : (this.world.drawn?.(boat, from, { ...asked, astern }, delta, this.waters) ??
        sail(boat, from, { ...asked, astern }, delta, this.waters));
    this.sailing = next;
    const { vx, vz, facing } = next;
    const goingAhead = vx * Math.sin(facing) + vz * Math.cos(facing) > STOPS_UNDER;
    this.rested = goingAhead ? 0 : this.rested + delta;
    const stopping = !this.turning && (asked.ahead === 0 || (asked.ahead < 0 && !astern));
    const isStill = stopping && Math.hypot(vx, vz) < STOPS_UNDER;
    if (isStill) Object.assign(next, { vx: 0, vz: 0 });
    // The Dawdler stops for nobody: a boat in its way is moved along its side.
    const there = this.world.keepOff(boat, next);
    if (!there) return;
    const slow = Math.max(0, 1 - 2 * delta);
    Object.assign(next, there, { vx: next.vx * slow, vz: next.vz * slow });
    // The room moves a boat that lies still by the same rule, and need not hear of it.
    if (isStill) this.sent = { x: there.x, z: there.z, facing: there.facing };
  }

  /** Lets the mist take the helm of a boat it does not know, until it is out again. */
  private meetMist(ownerId: string, at: Pose): void {
    const found = mistAt(this.world.mists, at);
    if (!found || this.world.letIn(ownerId)) {
      this.turning = undefined;
      return;
    }
    if (this.turning || found.far >= found.mist.turns) return;
    this.turning = found.mist;
    this.world.turnedBack(found.mist);
  }

  /** Metres a second the player's own boat makes, and which way. */
  get way(): { x: number; z: number } {
    return { x: this.sailing?.vx ?? 0, z: this.sailing?.vz ?? 0 };
  }

  /** Tells the room where the boat has got to, if it has moved. Called a few times a second. */
  report(): void {
    const { sailing, sent } = this;
    if (!sailing) return;
    const { x, z, facing } = sailing;
    if (sent && sent.x === x && sent.z === z && sent.facing === facing) return;
    this.sent = { x, z, facing };
    this.world.ask({ type: 'sail', x, z, facing });
  }

  private isHelm(x: number, z: number): boolean {
    const helm = this.world.boat(this.aboard?.ownerId ?? '')?.boat.helm;
    return helm !== undefined && Math.hypot(x - helm.x, z - helm.z) < 0.05;
  }

  /** Takes over the player's own boat from where the room has it lying. */
  private start(): void {
    const { aboard } = this;
    if (this.sailing || !aboard || aboard.ownerId !== this.world.ownId()) return;
    const found = this.world.boat(aboard.ownerId);
    if (!found) return;
    const { x, z, facing } = found.at;
    this.sailing = { x, z, facing, vx: 0, vz: 0, spin: 0 };
    this.rested = BACKS_AFTER;
    this.sent = { x, z, facing };
    // The boat may have been heard of only after the player was put on it.
    if (this.isHelm(aboard.x, aboard.z)) this.atHelm = true;
  }
}
