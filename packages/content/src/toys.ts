/**
 * Fireworks and toys (task 5.49): bought for coins from a merchant who stands already, seen
 * and heard by everybody near, and good for nothing at all. They never scare a fish, help a
 * catch or bring a coin. The room counts them and keeps its `limits`, so that nobody can fill
 * a harbour; how each is drawn is the page's (`apps/client/src/toys`).
 *
 * Ids are saved. Never change one.
 */
export interface Toy {
  id: string;
  name: string;
  /** What the merchant says of it. */
  words: string;
  /** Coins for one. */
  price: number;
  /** A firework goes off once and is gone. A toy is bought once, and kept. */
  kind: 'firework' | 'toy';
  /** Seconds from the match to the last of it. */
  seconds: number;
}

export interface ToyRules {
  toys: readonly Toy[];
  /** Who sells them, by id. */
  sellers: readonly string[];
  /** How many of a firework are sold at once, and how many of one a player may carry. */
  packs: readonly number[];
  most: number;
  /** Everybody within so many metres sees one. */
  seen: number;
  limits: {
    /** Seconds between two of one player's, and how many of theirs in `span` seconds. */
    rest: number;
    span: number;
    each: number;
    /** How many of everybody's within `near` metres of one spot in `span` seconds. */
    near: number;
    spot: number;
  };
}

export const TOYS: ToyRules = {
  sellers: ['petra', 'nell'],
  packs: [1, 5],
  most: 20,
  seen: 70,
  limits: { rest: 3, span: 30, each: 6, near: 30, spot: 12 },
  toys: [
    {
      id: 'harbour-rocket',
      name: 'Harbour Rocket',
      words: 'Up it goes, and round it opens. The one everybody means.',
      price: 40,
      kind: 'firework',
      seconds: 3.4,
    },
    {
      id: 'dandelion-clock',
      name: 'Dandelion Clock',
      words: 'Opens white, and then takes its time coming down. Do not blow.',
      price: 70,
      kind: 'firework',
      seconds: 5,
    },
    {
      id: 'lost-eel',
      name: 'Lost Eel',
      words: 'It has no idea where it is going, and it is very loud about it.',
      price: 60,
      kind: 'firework',
      seconds: 4,
    },
    {
      id: 'fish-supper',
      name: 'Fish Supper',
      words: 'It opens as a fish. Do look up in time, for there is only the one.',
      price: 150,
      kind: 'firework',
      seconds: 4.4,
    },
    {
      id: 'quay-fountain',
      name: 'Quay Fountain',
      words: 'Stays on the ground, which is more than I can say for the others.',
      price: 50,
      kind: 'firework',
      seconds: 8,
    },
    {
      id: 'patient-sparkler',
      name: 'Patient Sparkler',
      words: 'It goes out, and you may light it again. I have stopped asking how.',
      price: 600,
      kind: 'toy',
      seconds: 16,
    },
    {
      id: 'bubble-pipe',
      name: 'Bubble Pipe',
      words: 'No smoke, only soap. My uncle gave up the other sort with one of these.',
      price: 900,
      kind: 'toy',
      seconds: 14,
    },
    {
      id: 'pocket-weather',
      name: 'Pocket Weather',
      words: 'A handful of paper, thrown up. You need not sweep: it goes by itself.',
      price: 1_200,
      kind: 'toy',
      seconds: 5,
    },
    {
      id: 'firefly-jar',
      name: 'Jar of Fireflies',
      words: 'Take the lid off and they come out to look at you. They go home by themselves.',
      price: 2_500,
      kind: 'toy',
      seconds: 30,
    },
  ],
};
