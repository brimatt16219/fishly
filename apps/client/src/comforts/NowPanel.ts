import { AREAS, BAITS, COMFORTS, type SeaPlace, WEATHER } from '@fishly/content';
import { type BookEntry, type EverySeaView, seaGoalOf, weekAt } from '@fishly/shared';
import type { Kept, TabLook } from '../ui/GameWindow';
import { type ListPage, ListPanel, type Row } from '../ui/ListPanel';
import { metresAway } from '../ui/SeaMarks';
import { type Biting, bitingNow, either, type Moment, nextPage, nextPlace, nextRod } from './now';

const TABS = [
  { id: 'next', name: 'Next', picture: 'places' },
  { id: 'biting', name: 'Biting', picture: 'fish' },
  { id: 'helps', name: 'Helps', picture: 'star' },
  { id: 'everySea', name: 'Every sea', picture: 'boats' },
] as const satisfies readonly TabLook<string>[];
export type NowTab = (typeof TABS)[number]['id'];

const TITLES: Readonly<Record<NowTab, string>> = {
  next: 'What next?',
  biting: 'Biting now',
  helps: 'What helps now',
  everySea: 'Every sea',
};

/** What the page knows of the player and the moment. */
export interface NowFacts extends Moment {
  /** The potions that help now, and for how many seconds more. */
  drinks: readonly { name: string; words: string; left: number }[];
  /** The clothes that help, with what they give. */
  clothes: readonly { name: string; words: string }[];
  level: number;
  coins: number;
  rods: readonly string[];
  bait: { id: string; count: number } | undefined;
  /** What the player does now, by the goal line of the quest they follow. */
  goal: string | undefined;
  /** What the next level opens. */
  opens: readonly string[];
  records: readonly BookEntry[];
  /** Whose waters the player is by, if any. */
  area: string | undefined;
  at: { x: number; z: number };
  places: readonly SeaPlace[];
  visited: readonly string[];
  shoal: { away: number; wind: string } | undefined;
  star: string | undefined;
  washed: readonly string[];
  run: { run: number; best: number };
  everySea: EverySeaView | undefined;
  /** Whether the gift of the day waits, and the festival that is on or comes next. */
  today: { waits: boolean; name: string; words: string };
  /** What the whole sea shares just now (`smallPlaces/seaEvents.ts`). */
  events: readonly { name: string; words: string }[];
}

export interface NowPanelOptions {
  facts: () => NowFacts;
  picture: (fishId: string) => HTMLElement | undefined;
  ask: () => void;
  /** Opens the window of the day. */
  openToday: (tab: 'gifts' | 'festival') => void;
}

const number = (value: number): string => value.toLocaleString('en-GB');

/** So many days or hours, in words. */
const longWords = (seconds: number): string => {
  const hours = Math.max(1, Math.round(seconds / 3600));
  if (hours < 48) return `${hours} hour${hours === 1 ? '' : 's'}`;
  return `${Math.round(hours / 24)} days`;
};

/**
 * What now? One window with four answers (task 5.106): what is nearest to
 * being done, which of one's own fish bite at this moment, what helps just
 * now, and the goal that every sea shares. It only tells what the player
 * could find out in their book, on their chart and by looking up.
 */
export class NowPanel extends ListPanel {
  private tab: NowTab = 'next';

  constructor(private readonly options: NowPanelOptions) {
    super('now');
  }

  protected override get page(): string {
    return this.tab;
  }

  protected override get purse(): number {
    return this.options.facts().coins;
  }

  protected override get kept(): Kept {
    return { tabs: true };
  }

  open(tab?: NowTab): void {
    if (tab) this.tab = tab;
    this.options.ask();
    this.show();
  }

  protected override draw(): ListPage {
    const facts = this.options.facts();
    return {
      title: TITLES[this.tab],
      tabs: this.turns(TABS, this.tab, (id) => {
        this.tab = id;
      }),
      sides: 0,
      ...this.pageOf(facts),
    };
  }

  private pageOf(facts: NowFacts): Pick<ListPage, 'body' | 'hint' | 'lines' | 'sides'> {
    switch (this.tab) {
      case 'next':
        return { body: this.next(facts), lines: 4, sides: 1 };
      case 'biting':
        return this.biting(facts);
      case 'helps':
        return { body: this.helps(facts), lines: 5 };
      case 'everySea':
        return this.sea(facts);
    }
  }

  /** The gift of the day, and the festival that is on or comes next. */
  private today({ today }: NowFacts): Row[] {
    const { openToday } = this.options;
    const see = (tab: 'gifts' | 'festival', what: string, isNew = false): HTMLButtonElement => {
      const open = (): void => openToday(tab);
      const button = isNew ? this.goButton('See', open) : this.button('See', open);
      button.setAttribute('aria-label', what);
      return button;
    };
    return [
      {
        key: 'today',
        name: 'For coming by',
        details: [today.waits ? 'Something waits for you' : 'You have had what there was today'],
        buttons: [see('gifts', 'See what there is today', today.waits)],
      },
      {
        key: 'festival',
        name: today.name,
        details: [today.words],
        buttons: [see('festival', 'See about the festival')],
      },
    ];
  }

  private next(facts: NowFacts): Row[] {
    const { goal, level, coins, rods, opens, records, places, visited, at, washed, events } = facts;
    const rod = nextRod(rods, level, coins);
    const page = nextPage(records);
    const place = nextPlace(places, visited, at);
    const lacks = rod && [
      ...(rod.levels > 0 ? [`From level ${rod.rod.level}`] : []),
      rod.coins > 0 ? `${number(rod.coins)} coins to go` : 'You have the coins',
    ];
    const missing = page ? page.of - page.caught : 0;
    return [
      ...(goal ? [{ key: 'goal', name: 'Your quest', details: [goal] }] : []),
      ...events.map(({ name, words }) => ({ key: `event ${name}`, name, details: [words] })),
      ...this.today(facts),
      ...(washed.length > 0
        ? [
            {
              key: 'shore',
              name: 'Washed up today',
              details: [`On the shore of ${listed(washed)}`],
            },
          ]
        : []),
      ...(rod && lacks ? [{ key: 'rod', name: rod.rod.name, details: lacks }] : []),
      ...(page
        ? [
            {
              key: 'page',
              name: `The page of ${page.name}`,
              count: `${page.caught}/${page.of}`,
              details: [`${missing} still dark`],
            },
          ]
        : []),
      ...(place
        ? [
            {
              key: 'place',
              name: 'Somewhere new',
              details: [`${metresAway(place.away)} to the ${place.wind}`],
            },
          ]
        : []),
      {
        key: 'level',
        name: `Level ${level + 1}`,
        details: opens.length > 0 ? opens.slice(0, 3) : ['Opens nothing. It suits you, though'],
      },
    ];
  }

  private biting(facts: NowFacts): Pick<ListPage, 'body' | 'hint' | 'lines'> {
    const { area, records } = facts;
    const name = AREAS.find(({ id }) => id === area)?.name;
    if (!area || !name) return { body: [this.text('Stand by some water, and ask again.')] };
    const { now, later, untold, dark } = bitingNow(records, area, facts);
    const row = ({ species, entry, waits }: Biting): Row => {
      const { bait, weather } = entry.prefers ?? {};
      const baits = BAITS.filter(({ id }) => bait?.includes(id)).map((one) => one.name);
      return {
        key: species.id,
        thing: { kind: 'fish', id: species.id },
        name: species.name,
        picture: this.options.picture(species.id),
        details: [
          ...(waits.length > 0 ? [`Waits for ${waits.join(', ')}`] : []),
          ...(baits.length > 0 ? [`Likes ${either(baits)}`] : []),
          ...(waits.length === 0 && !weather ? ['Its weather is not told yet'] : []),
        ],
      };
    };
    const left = [
      ...(untold > 0 ? [`${untold} more keep their hours to themselves so far.`] : []),
      ...(dark > 0 ? [`${dark} on this page are still dark.`] : []),
    ].join(' ');
    return {
      body: [
        this.group(`${name}, now`),
        ...(now.length > 0
          ? now.map(row)
          : [this.text('None of those whose hours your book tells.')]),
        ...(later.length > 0 ? [this.group('Another time'), ...later.map(row)] : []),
        ...(left ? [this.text(left)] : []),
      ],
      // Its hours, and three baits by their whole names.
      lines: 5,
      hint: 'As your own book tells it. A fish tells its hours at 4 caught.',
    };
  }

  private helps(facts: NowFacts): Row[] {
    const { weather, season, bait, shoal, star, run, everySea, drinks, clothes } = facts;
    const sky = WEATHER.kinds.find(({ id }) => id === weather);
    const year = WEATHER.seasons.find(({ id }) => id === season);
    const on = BAITS.find(({ id }) => id === bait?.id);
    return [
      ...drinks.map(({ name, words, left }) => ({
        key: name,
        name,
        details: [`For another ${Math.max(1, Math.ceil(left / 60))} min`, words],
      })),
      ...clothes.map(({ name, words }) => ({ key: `on ${name}`, name, details: [words] })),
      ...(everySea?.good
        ? [
            {
              key: 'good',
              name: 'A good day in every sea',
              details: ['Stars fall every night', `For another ${longWords(everySea.good)}`],
            },
          ]
        : []),
      ...(star
        ? [{ key: 'star', name: 'A fallen star', details: [`On ${star}, until dawn`] }]
        : []),
      ...(sky ? [{ key: 'sky', name: sky.name, details: [sky.note] }] : []),
      ...(shoal
        ? [
            {
              key: 'shoal',
              name: 'A shoal',
              details: [
                `${metresAway(shoal.away)} to the ${shoal.wind}`,
                'Bites come sooner in it',
              ],
            },
          ]
        : []),
      ...(year
        ? [{ key: 'season', name: year.name, details: ['Some fish are about only for a season'] }]
        : []),
      {
        key: 'bait',
        name: on?.name ?? 'No bait on the hook',
        ...(on && bait && { count: `${number(bait.count)} left` }),
        details: [on ? 'On your hook' : 'Any bait brings a bite sooner than none'],
      },
      {
        key: 'run',
        name: 'Clean catches in a row',
        count: number(run.run),
        details: [
          run.best > 0 ? `Your best: ${number(run.best)}` : 'Keep the fish in the bar throughout',
        ],
      },
    ];
  }

  private sea({ everySea }: NowFacts): Pick<ListPage, 'body' | 'hint' | 'lines'> {
    if (!everySea) return { body: [this.text('Nobody has counted yet.')] };
    const { count, needs, helpers, left, helped, good } = everySea;
    const { everySea: rules } = COMFORTS;
    const { thanks } = rules;
    const goal = seaGoalOf(rules, everySea.week);
    const isDone = count >= needs;
    const bait = BAITS.find(({ id }) => id === thanks.bait.id)?.name ?? 'bait';
    return {
      lines: 5,
      body: [
        {
          key: 'goal',
          name: goal.name,
          count: `${number(Math.max(0, Math.min(count, needs)))}/${number(needs)}`,
          details: [
            goal.goal,
            isDone ? 'Done, all together' : `${number(needs - count)} to go`,
            `${number(helpers)} have helped. ${longWords(left)} left`,
          ],
        },
        {
          key: 'you',
          name: helped ? 'You have helped' : 'You have yet to help',
          details: [helped ? 'Your thanks come once it is done' : 'One such fish is enough'],
        },
        {
          key: 'then',
          name: 'And then',
          details: [
            `Stars fall every night for ${rules.goodHours} hours`,
            `For whoever helped: ${thanks.bait.count} ${bait}, star iron and glass`,
          ],
        },
        ...(good
          ? [{ key: 'good', name: 'It is a good day', details: [`For another ${longWords(good)}`] }]
          : []),
      ],
      hint: 'One goal a week, shared by every sea there is.',
    };
  }
}

/** The goal of the week now, before the room has said how it stands: for the made-up player of `pnpm windows`. */
export const thisWeek = (): number => weekAt(Date.now()).week;

const listed = (names: readonly string[]): string =>
  names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
