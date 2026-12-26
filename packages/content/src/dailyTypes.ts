/** What a day of the seven brings. */
export interface DailyGift {
  /** Coins at level 0, and how many more for each level, up to the level where it stops growing. */
  coins?: { least: number; perLevel: number };
  bait?: { id: string; count: number };
  parts?: Readonly<Record<string, number>>;
}

/** A spot where two who stand together are both given a little. */
export interface TreatSpot {
  id: string;
  name: string;
  /** The place's id on the chart, and metres from its middle. */
  place: string;
  x: number;
  z: number;
  says: string;
}

export interface DailyRules {
  /** Seven gifts, one a day, the best of them last. Then they begin again. */
  gifts: readonly DailyGift[];
  /** Coins grow no more from this level on. */
  topLevel: number;
  /** What friends may give each other. */
  gift: {
    /** Days that two have to have been friends. */
    friendDays: number;
    /** The most pieces of bait in one. */
    mostBait: number;
  };
  treats: {
    reach: number;
    bait: { id: string; count: number };
    spots: readonly TreatSpot[];
  };
}
