import type { FishSecret } from '../types.ts';

/** How the fish that come once in a life fight (`onceFish.ts`), and how often one is there. */
const once = (
  behaviours: FishSecret['fight']['behaviours'],
  prefers: FishSecret['prefers'],
): FishSecret => ({
  habitats: ['once-in-a-life'],
  share: 1,
  prefers,
  // Nobody should lose it to their hands: it only comes again if it was not landed.
  fight: { behaviours, tempo: 0.5, stamina: 0.7 },
});

export const ONCE_SECRETS: Readonly<Record<string, FishSecret>> = {
  'last-years-snow': once(['drifter'], { season: ['winter'], bait: ['shore-shrimp'] }),
  'the-dry-day': once(['drifter', 'circler'], { weather: ['clear'], bait: ['lugworm'] }),
  'the-calm-before': once(['sulker', 'drifter'], { weather: ['storm'], bait: ['eel-strip'] }),
  'the-missing-note': once(['darter', 'drifter'], { time: ['dusk'], bait: ['glow-grub'] }),
  'the-way-back-up': once(['circler', 'drifter'], { time: ['dawn'], bait: ['glow-grub'] }),
};

/** The chance with each cast in its area, until it has come. What it likes does not count. */
export const ONCE_CHANCE = 1 / 300;
