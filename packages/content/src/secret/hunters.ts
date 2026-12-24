import type { HunterRules, OutlineId } from '../passerTypes.ts';

/**
 * Fish that live on others, and the outlines of those: where such a school swims, each of
 * its hunters is a little likelier (`HUNTERS`). One is never told which it is.
 */
const EATS: Readonly<Record<string, readonly OutlineId[]>> = {
  'moonscale-gar': ['fry'],
  'reed-lancer': ['fry'],
  undertread: ['fry', 'fish'],
  dreambrow: ['fry', 'fish'],
  'rafter-catfish': ['fry'],
  hushabye: ['fry', 'fish'],
  firedog: ['fry', 'fish'],
  ladlejaw: ['fry', 'fish'],
  'muffler-shark': ['fry', 'fish'],
  'longdrop-sculpin': ['fry', 'fish'],
  rootwhisker: ['fry', 'fish'],
  'sabrejaw-barracuda': ['fry', 'fish'],
  'longhaul-tuna': ['fry'],
  'sailmaker-marlin': ['fry', 'fish'],
  'nightwake-shark': ['fry', 'fish'],
  'blinker-shark': ['fry', 'fish'],
  'tuning-gar': ['fry', 'fish'],
  ropewalker: ['fry', 'fish'],
  croakwader: ['fry', 'fish'],
  'pierglass-pike': ['fry', 'fish'],
  fluebrush: ['fry', 'fish'],
};

export const HUNTERS: HunterRules = {
  eats: EATS,
  /** How many times likelier a hunter bites beside a school of its prey. */
  likelier: 1.35,
  /** Within this many metres of the bobber, from the middle of the school. */
  within: 9,
  /** And how many times as often a great outline comes by where a school is about. */
  comes: 2,
};
