import { CALLS, type DaftId } from '@fishly/content';
import { rampOf } from '../effects/bursts';
import type { Sparks } from '../effects/Sparks';

/**
 * What is called out over a fish as it is held up, for its catcher and whoever is near: the
 * line that the room picked, in a bubble over their head, and the scene that a daft bait
 * makes of it. Nothing here decides anything.
 */
export interface Called {
  call?: number | undefined;
  daft?: DaftId | undefined;
}

export interface CallOutOptions {
  /** A bubble over somebody's head. */
  say: (words: string) => void;
  sparks: Sparks;
  sound: (name: 'hiccup' | 'sob' | 'squeak') => void;
}

const TEARS = rampOf([0xffffff, 0xa8dcf0, 0x5a9ac8]);
const FIZZ = rampOf([0xffffff, 0xf4b8e0, 0xc86ab0]);
const NOTES = rampOf([0xfff8c0, 0xffd84a, 0xe0a020]);
const SOUNDS = { tears: 'sob', hiccups: 'hiccup', squeaks: 'squeak' } as const;

/** How high over somebody's feet the fish in their hands is. */
const HELD = 2.1;

/** Calls out over a fish held up at a spot, which is where the feet of its catcher are. */
export function callOut(
  { call, daft }: Called,
  at: { x: number; y: number; z: number },
  { say, sparks, sound }: CallOutOptions,
): void {
  const line = call === undefined ? undefined : CALLS[call]?.line;
  if (line) say(line);
  if (!daft) return;
  sound(SOUNDS[daft]);
  scene(daft, at, sparks);
}

function scene(daft: DaftId, { x, y, z }: { x: number; y: number; z: number }, sparks: Sparks) {
  const many = sparks.howMany(daft === 'tears' ? 26 : 15);
  for (let i = 0; i < many; i++) {
    const turn = i * 2.4;
    const [across, along] = [Math.sin(turn), Math.cos(turn)];
    const share = i / many;
    if (daft === 'tears') {
      // Two fountains, as in a picture book, and for some time.
      sparks.add({
        x: x + across * 0.12,
        y: y + HELD,
        z: z + along * 0.12,
        vx: across * 0.9,
        vy: 1.5,
        vz: along * 0.9,
        gravity: 5,
        life: 0.9,
        delay: share * 2,
        ramp: TEARS,
        shapes: ['dot'],
      });
    } else if (daft === 'hiccups') {
      // Three puffs of fizz, with the three hiccups.
      const puff = i % 3;
      sparks.add({
        x: x + across * 0.2,
        y: y + HELD,
        z: z + along * 0.2,
        vx: across * 0.5,
        vy: 0.9 + (i % 4) * 0.2,
        vz: along * 0.5,
        gravity: -0.4,
        drag: 0.6,
        life: 1.3,
        delay: puff * 0.52,
        ramp: FIZZ,
        shapes: ['dot', 'dot', 'plus'],
      });
    } else {
      sparks.add({
        x,
        y: y + HELD,
        z,
        vx: across * 1.7,
        vy: 0.5,
        vz: along * 1.7,
        drag: 0.9,
        life: 0.5,
        delay: (i % 2) * 0.13,
        ramp: NOTES,
        shapes: ['plus', 'dot'],
      });
    }
  }
}
