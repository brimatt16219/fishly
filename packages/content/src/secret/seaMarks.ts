/** A fish that is in plenty where a line comes down. */
export interface Plenty {
  fish: string;
  /** How many times likelier it is beside the others of its rarity, and how much likelier that rarity is, under its ceiling. */
  times: number;
  lift: number;
}

/**
 * Which fish is in plenty about each sea mark, and how much sooner anything
 * bites there. Each has to live in the water its mark stands in. A rarity is
 * hardly likelier than elsewhere, so a mark is for whoever wants that one fish
 * and not a better place to earn. Server only.
 */
export const SEA_MARK_ODDS: {
  readonly wait: number;
  readonly times: number;
  readonly lift: number;
  readonly fish: Readonly<Record<string, string>>;
} = {
  wait: 0.85,
  times: 14,
  lift: 1.4,
  fish: {
    post: 'wake-herring',
    doorframe: 'spindrift-flyer',
    nose: 'sabrejaw-barracuda',
    chain: 'longhaul-tuna',
    chair: 'fathom-eel',
    stair: 'hullhead-cod',
    signpost: 'ropeback-mackerel',
    tap: 'sailmaker-marlin',
    'ice-hole': 'moonbell-opah',
    weathercock: 'nightwake-shark',
    flowerpot: 'longhaul-tuna',
    egg: 'fathom-eel',
    'tuning-fork': 'sailmaker-marlin',
  },
};
