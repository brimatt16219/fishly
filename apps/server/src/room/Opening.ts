import { OPENING } from '@fishly/content';
import { OPENING_CATCH } from '@fishly/content/secret';
import { type Pose, toBoat } from '@fishly/shared';
import type { SavedPlayer } from '../db/PlayerStore.ts';
import type { Water } from '../fishing/FishingHost.ts';
import { Carrier } from './Carrier.ts';
import type { Seat } from './IslandRoom.ts';

const RADIANS = Math.PI / 180;
const { x, z, facing } = OPENING.rests;
const RESTS: Pose = { x, z, facing: facing * RADIANS };

/** The boat as whoever sits in it has it: something that carries them, as the Dawdler does. */
class DawnBoat extends Carrier {
  constructor() {
    super({
      id: OPENING.id,
      name: OPENING.boat.name,
      note: OPENING.boat.description,
      radius: 0,
      area: OPENING_CATCH.area,
      body: OPENING.boat,
      girths: [],
      climb: -1,
      ledge: -1,
      hitches: [],
      bell: { x: 0, z: 0, reach: -1 },
      people: [],
    });
  }

  /** For the room it always lies where they fish: the way there is only shown. */
  override get at(): Pose {
    return RESTS;
  }

  override waterAt(): undefined {
    return undefined;
  }

  override covers(overX: number, overZ: number): boolean {
    const spot = toBoat(RESTS, overX, overZ);
    const { beam, length } = OPENING.boat;
    return Math.abs(spot.x) < beam / 2 && Math.abs(spot.z) < length / 2;
  }

  override canClimb(): boolean {
    return false;
  }

  override atBell(): boolean {
    return false;
  }
}

/**
 * The story opening, as the room has it: everybody new sits in the same boat at the same
 * spot, each alone in it, since pages show nobody who is `arriving` (`showPlace`).
 * How far they are is their step in the guide, which is saved, so nothing is kept here.
 */
export class Opening {
  readonly back = new DawnBoat();
  /** Where they are sat down in the stern: looking out over its side, away from the pier. */
  readonly sits: Pose = { ...OPENING.boat.helm, facing: 100 * RADIANS };
  readonly ashore: Pose = { ...OPENING.ashore, facing: OPENING.ashore.facing * RADIANS };

  isIn(seat: Seat | undefined): boolean {
    return seat?.aboard?.ownerId === OPENING.id;
  }

  /** Somebody who has never done anything at all: not a player from before there was a boat. */
  isNew(saved: SavedPlayer | undefined): boolean {
    return (
      saved !== undefined &&
      saved.guideStep === 0 &&
      saved.xp === 0 &&
      saved.book.length === 0 &&
      !saved.whereabouts
    );
  }

  /** What is in the water round the boat: one fish, whatever else swims there. */
  water(
    seat: Seat | undefined,
    spot: { x: number; z: number },
    sky: Pick<Water, 'weather' | 'season'>,
  ): Water | null | undefined {
    if (!this.isIn(seat)) return undefined;
    if (this.back.covers(spot.x, spot.z)) return null;
    const { fishId, area, habitat, wait } = OPENING_CATCH;
    return {
      ...sky,
      area,
      habitat,
      wait,
      time: 'dawn',
      lone: true,
      comes: [{ fishId, chance: 1 }],
    };
  }
}
