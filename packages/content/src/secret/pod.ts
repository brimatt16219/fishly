import type { FishSecret } from '../types.ts';

/**
 * What bites behind the travelling whales and nowhere else (`pod.ts`). Server only. As under
 * a stray weather each comes beside what lives in the water anyway, by the odds of a stray
 * (`STRAY_ODDS`), at the cost of the Common fish alone.
 */
const behind = (
  behaviours: FishSecret['fight']['behaviours'],
  tempo: number,
  stamina: number,
  prefers: FishSecret['prefers'],
): FishSecret => ({
  habitats: ['in-the-wake'],
  share: 1,
  prefers,
  fight: { behaviours, tempo, stamina },
});

export const POD_SECRETS: Readonly<Record<string, FishSecret>> = {
  slipstreamer: behind(['darter', 'rider'], 0.62, 0.8, { bait: ['eel-strip'], time: ['day'] }),
  'hanger-on': behind(['sulker', 'circler'], 0.56, 0.9, {
    bait: ['shore-shrimp'],
    time: ['night'],
  }),
  'second-helping': behind(['doubler', 'diver'], 0.66, 0.95, {
    bait: ['peeler-crab'],
    weather: ['rain', 'fog'],
  }),
  'the-understudy': behind(['diver', 'rider', 'circler'], 0.72, 1, {
    bait: ['glow-grub'],
    time: ['dawn', 'dusk'],
  }),
};

/** Anything at all takes a line sooner there: what a wait is multiplied by. */
export const WAKE_WAIT = 0.8;
