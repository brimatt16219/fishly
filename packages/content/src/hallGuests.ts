import type { Decor } from './types.ts';

/**
 * Townsfolk who come to look at a player's aquarium (task 5.57): one a day, chosen by the day
 * and the player, who walks about by a tank and says something of a fish that is really in it.
 * They want nothing and bring nothing. `{fish}` is what that fish is called.
 */
export type HallGuestTopic =
  /** What is so of the fish. They speak of one they have a line for, if there is one. */
  'shiny' | 'coat' | 'great' | 'rare' | 'large' | 'tiny' | 'kept' | 'any';

export interface HallGuest {
  /** The townsperson, by id. */
  person: string;
  /** They come only to whoever has set foot in this place. Without it, to anybody. */
  from?: string;
  /** What they call out as somebody comes near. */
  greeting: string;
  lines: Readonly<Partial<Record<HallGuestTopic, readonly string[]>>> & {
    any: readonly string[];
  };
}

export const HALL_GUESTS: readonly HallGuest[] = [
  {
    person: 'bascombe',
    greeting: 'I wiped my feet.',
    lines: {
      rare: ['The {fish}. I had one on for an hour once. We parted as friends.'],
      large: ['That {fish} has a look of my brother. He never paid for a drink either.'],
      any: [
        'So that is what the {fish} does all day. Nothing. And they call ME idle.',
        'I have caught a good many like that {fish}. It is the first I have been introduced to.',
      ],
    },
  },
  {
    person: 'petra',
    greeting: 'Do not get up. I am only looking.',
    lines: {
      shiny: ['I know what that {fish} would fetch. I am not saying it aloud. It might hear.'],
      rare: ['You have that {fish} and you LOOK at it. I should not be able to sleep.'],
      any: ['That {fish} just turned round and saw me. I sell those. I may need a day.'],
    },
  },
  {
    person: 'gideon',
    greeting: 'It is damp in here. I like it.',
    lines: {
      large: ['That {fish} would want a deal of room at a table.'],
      any: [
        'The {fish} goes round and round. I had a saw like that.',
        'I told the {fish} about my axe. It is a good listener, or it is deaf.',
      ],
    },
  },
  {
    person: 'nell',
    greeting: 'Look what washed up in here!',
    lines: {
      tiny: ['Such a small {fish}! I nearly missed it. I looked twice, so that it would not mind.'],
      any: ['I find what the sea has finished with. Your {fish} is not finished at all. Lovely.'],
    },
  },
  {
    person: 'morwen',
    greeting: 'I have an hour until dusk.',
    lines: {
      coat: ['That {fish} has a light on it that I did not light. I shall not ask.'],
      any: ['From the lamp I see only backs. It is good to see that {fish} from the front.'],
    },
  },
  {
    person: 'hattie',
    greeting: 'Sound joinery, these tanks.',
    lines: {
      large: ['If the {fish} leans on that glass, stand to the left. I would.'],
      any: ['What is that {fish} but a hull that built itself? I try not to be jealous.'],
    },
  },
  {
    person: 'linus',
    greeting: 'No post. I just came.',
    lines: {
      kept: ['That {fish} is your favourite, I see. Does it know? Somebody ought to write.'],
      any: ['The {fish} looked up when I came in. Nobody looks up when I come in.'],
    },
  },
  {
    person: 'ida',
    greeting: 'Is this one in the register?',
    lines: {
      rare: ['One {fish}, rare, content. I have written it down. It did not sign.'],
      any: ['I asked the {fish} its trade. It opened its mouth, and thought better of it.'],
    },
  },
  {
    person: 'marisol',
    from: 'coral-steps',
    greeting: 'It is so flat here!',
    lines: {
      coat: ['In my town that {fish} would be on a wall by now. As a painting! As a painting.'],
      any: ['Your {fish} has never climbed a stair in its life. How restful.'],
    },
  },
  {
    person: 'tobias',
    from: 'coral-steps',
    greeting: 'I shall only be a minute.',
    lines: {
      great: ['There is more of the {fish} than there is of me, and all of it calmer.'],
      any: ['The {fish} and I looked at each other for a while. I blinked. It cannot, I am told.'],
    },
  },
];

/**
 * A second prize to choose from (task 5.57): whoever has finished the quest takes one of two
 * things for a tank from the keeper of the aquarium, and may buy the other after it, so that
 * both can be had in the end. `price` is for that other one, and for any more of either.
 */
export interface PrizeChoice {
  quest: string;
  of: readonly [string, string];
  price: number;
}

export const PRIZE_CHOICES: readonly PrizeChoice[] = [
  { quest: 'the-curators-eye', of: ['small-port-mark', 'small-starboard-mark'], price: 1_500 },
  { quest: 'what-the-tide-took', of: ['ball-that-sank', 'castle-that-stayed'], price: 1_000 },
  { quest: 'nine-lamps', of: ['small-ninth-lamp', 'small-tenth-lamp'], price: 3_000 },
];

const NAMES: Readonly<Record<string, string>> = {
  'small-port-mark': 'Small Red Mark',
  'small-starboard-mark': 'Small Green Mark',
  'ball-that-sank': 'Ball That Sank',
  'castle-that-stayed': 'Castle That Stayed',
  'small-ninth-lamp': 'Small Ninth Lamp',
  'small-tenth-lamp': 'Small Tenth Lamp',
};

/** They are things that stand about the island, made small (`apps/client/src/hall/decorModel.ts`). */
export const CHOICE_DECOR: readonly Decor[] = PRIZE_CHOICES.flatMap(({ quest, of, price }) =>
  of.map((id): Decor => ({ id, name: NAMES[id] ?? id, kind: 'ornament', price, choice: quest })),
);
