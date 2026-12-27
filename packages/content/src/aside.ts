/**
 * What comes in by itself (task 5.110): a second rod propped up at the water's edge, and the
 * animal at one's heel, which finds something now and then.
 *
 * Both bring little, and only to somebody who is there. The room counts from the last fish
 * the player landed with their own hands: once that is longer ago than `awake`, the rod
 * stands and the animal sleeps. What comes is plain and small, at half the XP, as out of a
 * trap; it is never Shiny, Blessed or in a coat, and counts towards nothing that asks for a
 * clean catch. Whoever the watch for scripts has limited gets none of it.
 */
export const ASIDE = {
  record: 'by-themselves',
  /** Seconds since the last fish on one's own line. */
  awake: 300,
  rod: {
    /** Metres from the player to the water before them at which a rod is propped, and how far off they may go. */
    reach: 4,
    leave: 30,
    /** Seconds from one fish to the next. */
    every: [75, 135],
    takes: ['common', 'uncommon'],
    xp: 0.5,
    /** From this level: before it, everything is new enough. */
    level: 12,
  },
  animal: {
    every: [420, 720],
    /** The share of what it brings that is a fish. The rest is bait, one piece. */
    fish: 0.5,
    takes: ['common'],
    xp: 0.5,
    bait: ['lugworm', 'bread-crust', 'silver-minnow', 'sugared-fly', 'shore-shrimp'],
  },
} as const;
