import type { HuntSecret } from '../huntTypes.ts';
import { DREAMT, DREAMT_SHARE, NIGHT_FISH } from '../unquietNight.ts';
import { HUNT_SECRETS } from './hunts.ts';

/** Seconds somebody must have pulled at one not to have slept through it. */
const LANDS = 2;

/** How each great fish fights in the Unquiet Night: as ever, and not for as long. Server only. */
export const NIGHT_SECRETS: Readonly<Record<string, HuntSecret>> = Object.fromEntries(
  NIGHT_FISH.flatMap((hunt) => {
    const pull = HUNT_SECRETS[hunt.id]?.pull;
    if (!pull) return [];
    const seconds = pull.seconds * (DREAMT[hunt.id]?.(hunt).share ?? DREAMT_SHARE);
    return [[hunt.id, { baseXp: 1, works: 1, pull: { ...pull, seconds, lands: LANDS } }]];
  }),
);
