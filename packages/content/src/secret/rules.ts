import { SMALL_COATS } from '../smallCoats.ts';
import type { CatchRules } from '../types.ts';

/** The numbers behind a catch. First-pass targets. Server only. */
export const CATCH_RULES: CatchRules = {
  // A fifth shorter than at first, on the owner's word (2026-12-29).
  wait: { least: 11, most: 21, floor: 2.4 },
  weight: { skew: 1.5, tinyChance: 0.02, tinyLeast: 0.5, giantChance: 0.02, giantMost: 2 },
  mostTemporaryLuck: 2,
  cleanXp: 1.5,
  mostSaleMultiplier: 25,
  variants: {
    blessed: 0.005,
    clean: 1.25,
    famous: 1 / 300,
    coats: {
      mossback: { chance: 0.006 },
      rustbitten: { chance: 0.006 },
      inkdipped: { chance: 0.006 },
      porcelain: { chance: 0.006 },
      patchwork: { chance: 0.006 },
      glass: { chance: 0.003 },
      pearlwash: { chance: 0.003 },
      sunbaked: { chance: 0.01, time: ['day'] },
      dawnstruck: { chance: 0.01, time: ['dawn'] },
      duskveil: { chance: 0.01, time: ['dusk'] },
      nightsilver: { chance: 0.01, time: ['night'] },
      frozen: { chance: 0.002 },
      toxic: { chance: 0.002 },
      electric: { chance: 0.0015, favours: { storm: 8 } },
      ember: { chance: 0.0015 },
      crystalline: { chance: 0.0015 },
      abyssal: { chance: 0.001 },
      cursed: { chance: 0.001 },
      aurora: { chance: 0.003, time: ['night'], favours: { aurora: 10 } },
      solar: { chance: 0.0015, time: ['day'], favours: { eclipse: 20 } },
      spectral: { chance: 0.0007 },
      galaxy: { chance: 0.0015, time: ['night'] },
      angelic: { chance: 0.0004 },
      hollow: { chance: 0.0005 },
      rainglazed: { chance: 0.01, weather: ['rain'] },
      fogwoven: { chance: 0.01, weather: ['fog'] },
      windcombed: { chance: 0.01, weather: ['wind'] },
      stormglass: { chance: 0.008, weather: ['storm'] },
      reefgrown: { chance: 0.008, area: 'coral-steps' },
      bogwrapped: { chance: 0.008, area: 'mistmere-fen' },
      quenched: { chance: 0.008, area: 'emberjaw-caldera' },
      rimeclad: { chance: 0.008, area: 'frostspire-reach' },
      barnacled: { chance: 0.008, area: 'lashings' },
      pitcherlit: { chance: 0.008, area: 'swelter' },
      thundermarked: { chance: 0.003, area: 'stormcrown-isles' },
      choirglass: { chance: 0.003, area: 'sunken-choir' },
      nightlit: { chance: 0.003, area: 'godsdeep' },
      // What is landed at a small place wears its coat now and then, whatever page the fish is on.
      ...Object.fromEntries(
        Object.entries(SMALL_COATS).map(([place, { id }]) => [id, { chance: 0.0025, place }]),
      ),
      petalfall: { chance: 0.004, season: ['spring'] },
      highsummer: { chance: 0.004, season: ['summer'] },
      harvestgilt: { chance: 0.004, season: ['autumn'] },
      snowdusted: { chance: 0.004, season: ['winter'] },
      rainbow: { chance: 0.03, weather: ['rainbow'] },
      stardust: { chance: 0.03, weather: ['stars'] },
    },
  },
  // Covers a round trip of about 2 seconds with a quick press, the same as the reel's allowance (task 1.17).
  bite: { lateSeconds: 1, wary: 7.5 },
  nibbles: { most: 2, earliest: 0.2, latest: 0.8, gapSeconds: 2 },
  splashGrams: [400, 3000],
  // One fish in five, about 20 coins a cast: a fifth on top of what the best rod's fish bring, and more
  // beside a lesser one's. It is what makes lava worth a rod that is good at nothing else (task 4.13).
  slag: { chance: 0.2, coins: { least: 40, most: 160 } },
};
