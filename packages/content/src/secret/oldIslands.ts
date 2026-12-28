import type { FishSecret } from '../types.ts';

/**
 * How the fish that came to the two oldest islands later are caught
 * (`fish/oldIslands.ts`). Server only. The pond has a Common fish that wishes
 * for no hour, an Uncommon one for the day and one for the evening, and a Rare
 * one that shows on clear nights. Each fish of the steps lives in the pools of
 * one step alone.
 */
export const OLD_ISLANDS_SECRETS: Readonly<Record<string, FishSecret>> = {
  samaret: {
    habitats: ['pond'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.35, stamina: 0.15 },
  },
  'puddle-tench': {
    habitats: ['pond'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.4, stamina: 0.4 },
  },
  'serenade-goby': {
    habitats: ['pond'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.45, stamina: 0.35 },
  },
  'second-moon': {
    habitats: ['pond'],
    share: 1,
    prefers: { time: ['night'], weather: ['clear'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.5, stamina: 0.55 },
  },
  'bootscrape-sole': {
    habitats: ['pools'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.45, stamina: 0.4 },
  },
  'handrail-pipefish': {
    habitats: ['second-step'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.5, stamina: 0.35 },
  },
  'landing-grouper': {
    habitats: ['third-step'],
    share: 1,
    prefers: { time: ['day'], bait: ['peeler-crab'] },
    fight: { behaviours: ['thrasher', 'diver'], tempo: 0.5, stamina: 0.65 },
  },
  'topstair-lanternfish': {
    habitats: ['top-step'],
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'darter'], tempo: 0.55, stamina: 0.55 },
  },
};
