import { EFFECTS, type Effect } from '../audio/recipes';
import type { PlaceParts } from './places';

type PlaceSound = NonNullable<PlaceParts['sounds']>[number];

/** Nothing farther off than this is played, in metres: it would not be heard. */
const HEARD = 30;

const isEffect = (name: string): name is Effect => EFFECTS.some((effect) => effect === name);

/**
 * What a part of a large place is heard by, now and then: a drip, a creak
 * (`PlaceSound` in the game data). Only what stands near is asked about, so
 * they come and go with their part of the place.
 */
export class PlaceSounds {
  /** When each is heard next, in page seconds. */
  private readonly due = new Map<PlaceSound, number>();

  constructor(
    private readonly playAt: (effect: Effect, x: number, z: number, size: number) => void,
    private readonly random: () => number = Math.random,
  ) {}

  update(sounds: readonly PlaceSound[], seconds: number, x: number, z: number): void {
    for (const sound of sounds) {
      if (Math.hypot(sound.x - x, sound.z - z) > HEARD) continue;
      const { least, most } = sound.every;
      const due = this.due.get(sound);
      if (due !== undefined && seconds < due) continue;
      this.due.set(sound, seconds + least + (most - least) * this.random());
      // Coming near does not set off everything at once.
      if (due === undefined || !isEffect(sound.effect)) continue;
      this.playAt(sound.effect, sound.x, sound.z, sound.size ?? 1);
    }
    for (const sound of this.due.keys()) if (!sounds.includes(sound)) this.due.delete(sound);
  }
}
