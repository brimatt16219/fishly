import {
  BREWERS,
  DRINKS,
  type Drink,
  drinkPrice,
  FROM_THE_STRAW,
  type LessonId,
  PARTS,
  POURERS,
} from '@fishly/content';
import type { DrinkMessage, DrinkProblem, DrinkRequest } from '@fishly/shared';
import type { TalkExtra } from '../quests/QuestTalk';

const PROBLEMS: Readonly<Record<DrinkProblem, string>> = {
  trading: 'Finish your trade first.',
  away: 'Nobody pours anything here.',
  coins: 'You have not the coins for that.',
  parts: 'You have not all that goes into it.',
  busy: 'Finish what you are doing first.',
  lesson: 'Pass the lesson for it first, in Duskquill Castle.',
  rests: 'Not again so soon. A small spell needs ten minutes to come back.',
};

const OFFERED = 'All of it is made here, and most of it on purpose. What will you have?';

export interface DrinkSideOptions {
  ask: (request: DrinkRequest) => void;
  say: (words: string, seconds?: number) => void;
  play: (effect: 'fightGives') => void;
  /** Whether they have passed a lesson of the castle school. */
  hasPassed: (lesson: LessonId) => boolean;
  /** They said a small spell: something is to be seen of it. */
  said: () => void;
  level: () => number;
  coins: () => number;
  /** What parts the player has, by id. */
  parts: () => Readonly<Record<string, number>>;
  /** One came up with a catch: which of them it is. */
  came: (n: number) => void;
  /** What helps now is another than before. */
  changed: () => void;
}

/** What one can order. The others only ever come up with a fish. */
const POURED = DRINKS.filter(({ byRod, spell }) => !byRod && !spell);

const drinkOf = (id: string): Drink | undefined => DRINKS.find((one) => one.id === id);

const overWords = (drink: Drink | undefined): string =>
  drink?.spell
    ? `${drink.name} is over. It was only a small one.`
    : `The ${drink?.name ?? 'drink'} has worn off.`;

const number = (count: number): string => count.toLocaleString('en-GB');

/** `1 Sea Oak and 1 Harbour Amber`. */
export const brewWords = (brew: Readonly<Record<string, number>>): string =>
  Object.entries(brew)
    .map(([id, count]) => `${count} ${PARTS.find((part) => part.id === id)?.name ?? id}`)
    .join(' and ');

/** Potions and daft drinks as the page has them: the talk in which they are ordered, and which help now. */
export class DrinkSide {
  private helps: { drink: string; until: number }[] = [];
  private readonly options: DrinkSideOptions;
  private readonly now: () => number;

  constructor(options: DrinkSideOptions, now: () => number = () => performance.now() / 1000) {
    this.options = options;
    this.now = now;
  }

  /** What helps now, for the window that says what helps. */
  get on(): { name: string; words: string; left: number }[] {
    const now = this.now();
    return this.helps.flatMap(({ drink, until }) => {
      const one = drinkOf(drink);
      return one && until > now ? [{ name: one.name, words: one.words, left: until - now }] : [];
    });
  }

  extras(person: string): TalkExtra[] {
    if (!POURERS.includes(person)) return [];
    const lesson = BREWERS[person];
    if (lesson && !this.options.hasPassed(lesson)) return [];
    return [
      {
        label: 'Something to drink?',
        say: () => ({ lines: [OFFERED], choices: POURED.map((drink) => this.offer(drink)) }),
      },
    ];
  }

  private offer(drink: Drink): TalkExtra {
    const { id, name, words, brew } = drink;
    return {
      label: name,
      say: () => {
        const price = drinkPrice(drink, this.options.level());
        const has = this.options.parts();
        const canBrew = brew && Object.entries(brew).every(([part, n]) => (has[part] ?? 0) >= n);
        const lines = [words, `${number(price)} coins. You have ${number(this.options.coins())}.`];
        if (brew && !canBrew) lines.push(`Or bring me ${brewWords(brew)}.`);
        const order = (label: string, request: DrinkRequest): TalkExtra => ({
          label,
          say: () => {
            this.options.ask(request);
            return { lines: ['Down in one, now.'] };
          },
        });
        const choices = [
          ...(this.options.coins() >= price
            ? [order(`Drink it for ${number(price)} coins`, { drink: id })]
            : []),
          ...(brew && canBrew
            ? [order(`Brew it from ${brewWords(brew)}`, { drink: id, brew: true })]
            : []),
        ];
        return { lines, choices };
      },
    };
  }

  hear(message: DrinkMessage): void {
    switch (message.type) {
      case 'on': {
        const now = this.now();
        this.helps = message.helps.map(({ drink, left }) => ({ drink, until: now + left }));
        this.options.changed();
        break;
      }
      case 'drank': {
        const drink = drinkOf(message.drink);
        if (!drink) break;
        if (drink.byRod) this.options.came(FROM_THE_STRAW.indexOf(drink.id));
        else this.options.play('fightGives');
        if (drink.spell) this.options.said();
        this.options.say(`${drink.name}. ${drink.words}`, 5);
        break;
      }
      case 'over':
        this.helps = this.helps.filter(({ drink }) => drink !== message.drink);
        this.options.say(overWords(drinkOf(message.drink)), 4);
        this.options.changed();
        break;
      case 'refused':
        this.options.say(PROBLEMS[message.problem]);
        break;
    }
  }
}
