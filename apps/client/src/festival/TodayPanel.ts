import { type DailyRules, type DoorsDeed, FISH, lookId, type MarketWare } from '@fishly/content';
import type { festivalNext } from '@fishly/shared';
import {
  type BagFish,
  type BagView,
  type DailyMessage,
  type DailyRequest,
  type FestivalNow,
  type FestivalRequest,
  type FriendView,
  giftAt,
  giftCoins,
  nextSeat,
  type PeopleRequest,
  type TogetherView,
  whyNotDo,
  whyNotSold,
} from '@fishly/shared';
import { lookPartOf, MARKET_PROBLEMS } from '../market/words';
import { levelWords } from '../ui/BagPanel';
import { shortWeight } from '../ui/cellWords';
import { coinCount, type Kept, spriteCanvas, type TabLook } from '../ui/GameWindow';
import { drawnWith, GEAR_COLORS } from '../ui/gearIcons';
import { coin } from '../ui/icons';
import { coins, type ListPage, ListPanel, type Row } from '../ui/ListPanel';
import { PALETTE } from '../ui/palette';
import type { TodayTab } from './FestivalDesk';
import { baitName, dayWords, FESTIVAL_PROBLEMS, giftWords, stepName, stillWords } from './words';

const TABS = [
  { id: 'gifts', name: 'Today', picture: 'parcel' },
  { id: 'friend', name: 'A friend', picture: 'friends' },
  { id: 'festival', name: 'Festival', picture: 'high-days' },
] as const satisfies readonly TabLook<string>[];

const TITLES: Readonly<Record<TodayTab, string>> = {
  gifts: 'For coming by',
  friend: 'For a friend',
  festival: 'High days',
  doors: 'High days',
};

/** What the page knows of the day. */
export interface TodayFacts {
  gifts: Extract<DailyMessage, { type: 'gifts' }> | undefined;
  /** Seconds until the next day begins. */
  untilTomorrow: number;
  level: number;
  now: FestivalNow | undefined;
  next: ReturnType<typeof festivalNext>;
  together: TogetherView | undefined;
  /** Seconds that a finished one still stands. */
  stands: number;
  isAtStall: boolean;
  /** What they have done of what only this festival has, and whether they stand by it. */
  deed: readonly string[] | undefined;
  isAtDoors: boolean;
  /** The clothes that are theirs, by id. */
  looks: readonly string[];
  /** The fish they have a page for in the book. */
  caught: readonly string[];
}

export interface TodayPanelOptions {
  rules: DailyRules;
  facts: () => TodayFacts;
  askDaily: (request: DailyRequest) => void;
  askFestival: (request: FestivalRequest) => void;
  /** The list of friends comes while it is looked at. */
  askPeople: (request: Extract<PeopleRequest, { type: 'look' | 'close' }>) => void;
  /** A small picture of a bait or a part. */
  stuff: (id: string) => HTMLElement | undefined;
  fish: (fish: BagFish, isBig: boolean) => HTMLElement | undefined;
  ware: (ware: Pick<MarketWare, 'kind' | 'id'>, isBig: boolean) => HTMLElement | undefined;
}

/**
 * What there is today (tasks 5.53 and 5.81): the seven gifts, something for a friend, and
 * the festival that is on or comes next. Nothing is decided in it: each button asks the room.
 */
export class TodayPanel extends ListPanel {
  private tab: TodayTab = 'gifts';
  private bag: BagView | undefined;
  private friends: readonly FriendView[] | undefined;
  /** Whom something is chosen for. */
  private to: string | undefined;

  constructor(private readonly options: TodayPanelOptions) {
    super('today');
  }

  protected override get page(): string {
    return `${this.tab} ${this.tab === 'friend' ? (this.to ?? '') : ''}`;
  }

  protected override get purse(): number {
    return this.bag?.coins ?? 0;
  }

  protected override get kept(): Kept {
    return { tabs: true, line: true };
  }

  open(tab: TodayTab = 'gifts', friend?: string): void {
    this.tab = tab;
    this.to = friend;
    this.options.askPeople({ type: 'look' });
    this.show();
  }

  override close(): void {
    if (this.isOpen) this.options.askPeople({ type: 'close' });
    super.close();
  }

  setBag(bag: BagView): void {
    this.bag = bag;
    this.refresh();
  }

  setFriends(friends: readonly FriendView[]): void {
    this.friends = friends;
    if (this.tab === 'friend') this.refresh();
  }

  protected override draw(): ListPage {
    const facts = this.options.facts();
    this.size = this.tab === 'doors' ? 'wide' : 'tall';
    return {
      title: TITLES[this.tab],
      tabs: this.turns(TABS, this.tab === 'doors' ? 'festival' : this.tab, (id) => {
        this.tab = id;
        this.to = undefined;
      }),
      ...(this.tab === 'gifts'
        ? this.gifts(facts)
        : this.tab === 'friend'
          ? this.friend(facts)
          : this.tab === 'doors'
            ? (this.doors(facts) ?? this.festival(facts))
            : this.festival(facts)),
    };
  }

  // ------------------------------------------------------------ the seven gifts

  private gifts({ gifts, level, untilTomorrow }: TodayFacts): Omit<ListPage, 'title'> {
    const { rules } = this.options;
    if (!gifts) return { body: [this.text('Nobody has looked yet.')] };
    const next = giftAt(rules, { count: gifts.count, day: '' });
    const later = `In ${stillWords(untilTomorrow)}`;
    const rows = rules.gifts.map((gift, i): Row => {
      const isNext = i === next;
      const words = giftWords(giftCoins(gift, level, rules), gift.bait, gift.parts);
      const icon = gift.bait?.id ?? Object.keys(gift.parts ?? {})[0];
      const take = this.goButton('Take it', () => this.options.askDaily({ type: 'take' }));
      return {
        key: `gift ${i}`,
        name: `The ${NTH[i] ?? `${i + 1}th`}`,
        picture: icon && !gift.coins ? this.options.stuff(icon) : this.iconPicture(coin(), PALETTE),
        details: words,
        ...(i < next && { count: 'Had', locked: true }),
        ...(isNext && gifts.today && { count: later }),
        ...(isNext && !gifts.today && { buttons: [take] }),
      };
    });
    return {
      sides: 1,
      line: gifts.today
        ? `The next comes in ${stillWords(untilTomorrow)}.`
        : 'Something was left for you.',
      body: [
        ...rows,
        this.group('For two'),
        {
          key: 'treat',
          name: 'A bench, and somebody beside you',
          ...(gifts.treated && { count: 'Had today' }),
          details: [
            `${giftWords(0, rules.treats.bait).join('')} for each of you, once a day`,
            rules.treats.spots.map(({ name }) => name).join('. '),
          ],
        },
      ],
      hint: 'A day you are not here is not counted. The next one waits for you.',
    };
  }

  // ------------------------------------------------------------ something for a friend

  private friend({ gifts, untilTomorrow }: TodayFacts): Omit<ListPage, 'title'> {
    const { friends, to, bag } = this;
    const { gift } = this.options.rules;
    const hint = `One thing a day, to a friend of ${gift.friendDays} days or more. Never coins.`;
    if (gifts?.given) {
      const again = stillWords(untilTomorrow);
      return {
        body: [this.text(`You have given something today. In ${again} you may again.`)],
        hint,
      };
    }
    if (!friends || !bag) return { body: [this.text('Looking...')], hint };
    const here = friends.filter(({ where }) => where === 'here');
    const chosen = here.find(({ id }) => id === to);
    if (chosen) return this.things(chosen, bag, hint);
    if (here.length === 0) {
      return {
        body: [this.text('None of your friends is in this sea now. It will keep.')],
        hint,
      };
    }
    return {
      sides: 1,
      line: 'For whom?',
      body: here.map(({ id, name }): Row => {
        const choose = this.button('Choose', () => {
          this.to = id;
          this.refresh();
        });
        choose.setAttribute('aria-label', `Choose something for ${name}`);
        return { key: id, name, details: ['In this sea'], buttons: [choose] };
      }),
      hint,
    };
  }

  /** What may be given: some pieces of any bait, or one fish that has no star. */
  private things(
    { id: friend, name }: FriendView,
    bag: BagView,
    hint: string,
  ): Omit<ListPage, 'title'> {
    const { mostBait } = this.options.rules.gift;
    const give = (what: string, gift: Extract<DailyRequest, { type: 'give' }>['gift']) => {
      const button = this.button('Give', () =>
        this.ask(`Give ${name} ${what}? It is theirs for good.`, () =>
          this.options.askDaily({ type: 'give', friend, gift }),
        ),
      );
      button.setAttribute('aria-label', `Give ${name} ${what}`);
      return button;
    };
    const baits = bag.baits.map(({ id, count: held }): Row => {
      const count = Math.min(held, mostBait);
      const words = `${count} ${baitName(id)}`;
      return {
        key: `bait ${id}`,
        thing: { kind: 'bait', id },
        name: baitName(id),
        details: [`You have ${held}`, `${count} at a time`],
        buttons: [give(words, { kind: 'bait', id, count })],
        cell: { art: `bait ${id}`, now: true, held, draw: () => this.options.stuff(id) },
      };
    });
    const fish = bag.fish
      .filter(({ favourite }) => !favourite)
      .map((one): Row => {
        const species = FISH.find(({ id }) => id === one.fishId)?.name ?? one.fishId;
        const kilos = `${(one.grams / 1000).toLocaleString('en-GB', { maximumFractionDigits: 2 })} kg`;
        return {
          key: `fish ${one.id}`,
          fishId: one.fishId,
          name: species,
          count: kilos,
          tell: () => ({ buttons: [give(`your ${species}`, { kind: 'fish', id: one.id })] }),
          cell: {
            art: `fish ${one.id}`,
            foot: shortWeight(one.grams),
            draw: (isBig) => this.options.fish(one, isBig),
          },
        };
      });
    if (baits.length + fish.length === 0) {
      return { body: [this.text('You have nothing to give, but it is the thought.')], hint };
    }
    return { line: `For ${name}`, sides: 1, grid: {}, body: [...baits, ...fish], hint };
  }

  // ------------------------------------------------------------ the festival

  private festival(facts: TodayFacts): Omit<ListPage, 'title'> {
    const { now, next } = facts;
    if (!now) {
      if (!next) return { body: [this.text('Nothing is planned.')] };
      const { festival, days } = next;
      return {
        body: [
          {
            key: 'next',
            name: festival.name,
            count: days === 1 ? 'Tomorrow' : `In ${days} days`,
            details: [
              `${dayWords(festival.from)} to ${dayWords(festival.to)}, on Lanternquay`,
              days <= festival.soon.days ? festival.soon.line : 'Nobody has begun to get ready',
            ],
          },
        ],
        hint: 'What you had from one before is yours for good.',
      };
    }
    const { festival, day, days, secondsLeft } = now;
    const { stall, fish } = festival;
    const says = stall.says[(day - 1) % stall.says.length];
    return {
      title: festival.name,
      sides: 1,
      lines: 4,
      purse: this.purse,
      body: [
        this.text(festival.line),
        {
          key: 'days',
          name: `Day ${day} of ${days}`,
          details: [`${stillWords(secondsLeft)} left`, capital(festival.where)],
        },
        ...this.built(facts, now),
        ...this.deed(facts, now),
        this.group(stall.name),
        this.text(facts.isAtStall ? `"${says}"` : stall.at),
        ...stall.wares.map((ware) => this.ware(ware, facts)),
        this.group('In the water'),
        {
          key: 'fish',
          name: 'Fish that come only now',
          count: `${fish.filter((one) => facts.caught.includes(one.fish)).length}/${fish.length}`,
          details: ['In the waters round Lanternquay', 'No page and no rod asks for them'],
        },
      ],
      hint: 'What you catch, buy or are given here is yours for good.',
    } as Omit<ListPage, 'title'>;
  }

  /** What everybody builds, and what comes of having helped. */
  private built({ together: view, stands }: TodayFacts, { festival }: FestivalNow): Row[] {
    const { together } = festival;
    if (!view) return [];
    const step = together.steps.find(({ day }) => day > view.days);
    return [
      {
        key: 'together',
        name: together.name,
        count: stands > 0 ? 'Done' : `${view.loads}/${view.needs}`,
        details: [
          `You carry ${view.mine} of ${together.carries}`,
          stands > 0 ? `Gone in ${stillWords(stands)}` : together.goal,
          ...(view.helped && stands === 0 ? ['You have had a hand in this one'] : []),
        ],
      },
      {
        key: 'days of help',
        name: 'Your days of help',
        count: `${view.days}`,
        details: [
          view.today ? 'Today is counted' : 'Help finish one today',
          ...(step ? [`After ${step.day}: ${stepName(step)}`] : ['You have it all']),
        ],
      },
    ];
  }

  // ------------------------------------------------------------ what only this one has

  private deed({ deed: done, isAtDoors }: TodayFacts, { festival }: FestivalNow): Row[] {
    const { deed } = festival;
    if (!deed || !done) return [];
    const spots = deed.kind === 'pass' ? deed.seats : deed.doors;
    const look = this.button('Look', () => this.turnTo('doors'));
    look.setAttribute('aria-label', `Look at ${deed.name}`);
    const missing = deed.kind === 'knocks' && deed.doors.find(({ id }) => !done.includes(id));
    const next = deed.kind === 'pass' && nextSeat(deed, done);
    return [
      {
        key: 'deed',
        name: deed.name,
        count: `${done.length}/${spots.length}`,
        details: [
          deed.goal,
          ...(missing ? [missing.where] : []),
          ...(next ? [next.who] : []),
          ...(deed.kind !== 'doors' && !missing && !next ? ['Done for today'] : []),
          ...(deed.kind === 'doors' && !isAtDoors ? ['On the south lawn'] : []),
        ],
        ...(deed.kind === 'doors' && { buttons: [look] }),
      },
    ];
  }

  private turnTo(tab: TodayTab): void {
    this.tab = tab;
    this.refresh();
  }

  /** The cupboard, door by door. */
  private doors(facts: TodayFacts): Omit<ListPage, 'title'> | undefined {
    const { now, deed: done } = facts;
    const deed = now?.festival.deed;
    if (!now || !done || deed?.kind !== 'doors') return undefined;
    const left = Math.max(0, now.day - done.length);
    return {
      title: deed.name,
      sides: 1,
      line: !facts.isAtDoors
        ? 'One has to stand before it to open one.'
        : left === 0
          ? 'That is all for today.'
          : left === 1
            ? 'You may open one.'
            : `You may open ${left}.`,
      grid: {},
      body: deed.doors.map((door, i) => this.door(deed, door, i, facts, done, now.day)),
      hint: 'A day you were not here is not lost. Its door waits for you.',
    } as Omit<ListPage, 'title'>;
  }

  private door(
    deed: DoorsDeed,
    { id, says, bait }: DoorsDeed['doors'][number],
    i: number,
    { isAtDoors }: TodayFacts,
    done: readonly string[],
    day: number,
  ): Row {
    const isOpen = done.includes(id);
    const why = whyNotDo(deed, done, id, { day });
    const name = `Door ${i + 1}`;
    const open = this.goButton('Open', () => this.options.askFestival({ type: 'do', id }));
    open.setAttribute('aria-label', `Open door ${i + 1}`);
    return {
      key: id,
      name,
      tell: () => ({
        details: isOpen
          ? [says, `It had ${giftWords(0, bait).join('')}`]
          : [why ? FESTIVAL_PROBLEMS[why] : 'Shut. Something rattles'],
        ...(isAtDoors && !why && { buttons: [open] }),
      }),
      cell: {
        art: `${id} ${isOpen}`,
        now: true,
        foot: `${i + 1}`,
        said: [isOpen ? 'open' : 'shut'],
        draw: (isBig) =>
          spriteCanvas(
            drawnWith(isOpen ? OPEN : (SHUT[i % SHUT.length] ?? OPEN), 'k'),
            GEAR_COLORS,
            isBig ? 5 : 3,
          ),
      },
    };
  }

  private ware(ware: MarketWare, { level, looks, isAtStall }: TodayFacts): Row {
    const { kind, id, price, says } = ware;
    const part = kind === 'look' ? lookPartOf(id) : undefined;
    const name = stepName({ kind: kind as 'look', id });
    const problem = whyNotSold(ware, 1, {
      level,
      coins: this.purse,
      owns: () =>
        (kind === 'look' && looks.includes(id)) ||
        (kind === 'bobber' && this.bag?.bobbers.includes(id) === true),
      roomFor: () => 1,
    });
    const isOwn = problem === 'owned';
    const buy = this.buyButton('Buy', name, price, () =>
      this.options.askFestival({ type: 'buy', ware: id }),
    );
    if (problem) buy.disabled = true;
    return {
      key: `ware ${id}`,
      thing: { kind, id: part ? lookId(part, id) : id },
      name,
      picture: this.options.ware(ware, false),
      count: isOwn ? 'Yours' : coinCount(price),
      details: [
        ...(problem === 'level' ? [levelWords(ware.level ?? 0)] : []),
        ...(isAtStall && problem === 'coins'
          ? [`${MARKET_PROBLEMS.coins} ${coins(price - this.purse)} to go`]
          : []),
        ...(says ? [says] : []),
      ],
      ...(isAtStall && !isOwn && { buttons: [buy] }),
    };
  }
}

const capital = (words: string): string => `${words.charAt(0).toUpperCase()}${words.slice(1)}`;

/** The doors of the cupboard, as somebody painted them, and one that is open. */
const SHUT: readonly (readonly string[])[] = [
  [
    'wwwwwwwwww',
    'wrrrrrrrrw',
    'wrrrrrrrrw',
    'wrrrwrrrrw',
    'wrrwwwrrrw',
    'wrrrwrrrrw',
    'wrrrrrrrrw',
    'wrrrrrryrw',
    'wrrrrrrrrw',
    'wrrrrrrrrw',
    'wrrrrrrrrw',
    'wrrrrrrrrw',
  ],
  [
    'wwwwwwwwww',
    'wbbbbbbbbw',
    'wbbbbbbbbw',
    'wbbbwbbbbw',
    'wbbwwwbbbw',
    'wbbbwbbbbw',
    'wbbbbbbbbw',
    'wbbbbbbybw',
    'wbbbbbbbbw',
    'wbbbbbbbbw',
    'wbbbbbbbbw',
    'wbbbbbbbbw',
  ],
  [
    'ssssssssss',
    'swwwwwwwws',
    'swwwwwwwws',
    'swwwgwwwws',
    'swwgggwwws',
    'swwwnwwwws',
    'swwwwwwwws',
    'swwwwwwyws',
    'swwwwwwwws',
    'swwwwwwwws',
    'swwwwwwwws',
    'swwwwwwwws',
  ],
  [
    'wwwwwwwwww',
    'wggggggggw',
    'wggggggggw',
    'wgggyggggw',
    'wgggbggggw',
    'wggbbbgggw',
    'wggggggggw',
    'wggggggygw',
    'wggggggggw',
    'wggggggggw',
    'wggggggggw',
    'wggggggggw',
  ],
  [
    'wwwwwwwwww',
    'wttttttttw',
    'wttttttttw',
    'wtttrttttw',
    'wtttwttttw',
    'wtttrrtttw',
    'wttttttttw',
    'wttttttytw',
    'wttttttttw',
    'wttttttttw',
    'wttttttttw',
    'wttttttttw',
  ],
];
const OPEN: readonly string[] = [
  '.wwwwwwwwww',
  'nwiiiiiiiiw',
  'nnwiiiiiiiw',
  'nnwiiiyiiiw',
  'nnwiiyyyiiw',
  'nnwiiiyiiiw',
  'nnwiiiiiiiw',
  'nnywiiiiiiw',
  'nnwiiiiiiiw',
  'nnwiiiiiiiw',
  'nnwiiiiiiiw',
  'nwiiiiiiiiw',
];
const NTH = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'];
