import type { FishDesign } from './design';

/**
 * Three test species for the visual demo, chosen to be as unlike each other
 * as the generator allows: a small slim one, a tall flat one and a long thin
 * one. Real species will be data in `packages/content`; these names are
 * placeholders.
 */
export const DEMO_FISH: readonly FishDesign[] = [
  {
    id: 'pier-darter',
    name: 'Pier Darter',
    length: 0.22,
    depth: 0.24,
    girth: 0.6,
    peak: 0.36,
    snout: 0.35,
    stalk: 0.24,
    belly: 0.54,
    tail: { shape: 'fork', length: 0.26, spread: 0.17 },
    dorsal: { shape: 'sail', from: 0.38, to: 0.6, height: 0.11 },
    anal: { shape: 'sail', from: 0.62, to: 0.78, height: 0.06 },
    pectoral: 0.13,
    pelvic: 0.07,
    eye: 0.3,
    colors: { back: 0x35618f, side: 0xb4cfdc, belly: 0xf3f5ee, fin: 0x7fb0c8, eye: 0x1a2028 },
    pattern: { kind: 'stripe', color: 0x24456b, amount: 1 },
  },
  {
    id: 'lantern-bream',
    name: 'Lantern Bream',
    length: 0.34,
    depth: 0.56,
    girth: 0.3,
    peak: 0.42,
    snout: 0.8,
    stalk: 0.2,
    belly: 0.5,
    tail: { shape: 'fan', length: 0.24, spread: 0.2 },
    dorsal: { shape: 'spikes', from: 0.26, to: 0.82, height: 0.15 },
    anal: { shape: 'low', from: 0.56, to: 0.84, height: 0.1 },
    pectoral: 0.17,
    pelvic: 0.11,
    eye: 0.15,
    colors: { back: 0xc25a2a, side: 0xf0a444, belly: 0xfbe4a8, fin: 0xd8483a, eye: 0x1a2028 },
    pattern: { kind: 'bars', color: 0x8a3420, amount: 3 },
  },
  {
    id: 'reed-lancer',
    name: 'Reed Lancer',
    length: 0.78,
    depth: 0.14,
    girth: 0.78,
    peak: 0.52,
    snout: 0.05,
    stalk: 0.34,
    belly: 0.5,
    tail: { shape: 'fan', length: 0.13, spread: 0.075 },
    dorsal: { shape: 'low', from: 0.7, to: 0.88, height: 0.055 },
    anal: { shape: 'low', from: 0.72, to: 0.88, height: 0.045 },
    pectoral: 0.06,
    pelvic: 0.045,
    eye: 0.22,
    colors: { back: 0x44663a, side: 0x86a656, belly: 0xe9e8c6, fin: 0xb06a3a, eye: 0x1a2028 },
    pattern: { kind: 'spots', color: 0xd9dc9c, amount: 0.3 },
  },
];
