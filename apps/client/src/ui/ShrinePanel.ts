import { FISH, type ShrineRules, VARIANTS, type WeatherRules, type Wish } from '@fishly/content';
import type { BagFish, BagView, ShrineMessage, ShrineProblem, ShrineRequest } from '@fishly/shared';
import { fishName, MOST_OFFERED } from '@fishly/shared';
import { coinCount, type Kept } from './GameWindow';
import { coins, type ListPage, ListPanel, type Row } from './ListPanel';
import { PALETTE } from './palette';
import { weatherIcon } from './weatherIcons';

export const SHRINE_PROBLEMS: Readonly<Record<ShrineProblem, string>> = {
  away: 'Stand closer to the bowl.',
  rests: 'That wish has been granted already today.',
  held: 'Somebody has paid for this sky. Let them have it.',
  rare: 'The bowl takes nothing against a sky as rare as this. Let it finish.',
  already: 'It is so already.',
  busy: 'Not now. Something else is being listened to.',
  coins: 'Not enough coins.',
  fish: 'One of those fish is not there to give.',
  full: 'It takes no more gifts now.',
  unknown: 'The shrine does not know that wish.',
  trading: 'Finish your trade first.',
};

type View = Extract<ShrineMessage, { type: 'shrine' }>;

/** Whole minutes, at least one, in words. */
export const minutesWords = (seconds: number): string => {
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  return `${minutes} minute${minutes === 1 ? '' : 's'}`;
};

/** What a wish comes to in coins once these fish lie in the bowl. */
export const coinsLeft = (price: number, fish: readonly BagFish[], times: number): number =>
  Math.max(0, price - fish.reduce((sum, { value }) => sum + value * times, 0));

/**
 * The offering shrine: what can be wished for, and then the bowl, where fish
 * and coins are laid for it. The room says what may be asked and takes the
 * offering; this only shows it.
 */
export class ShrinePanel extends ListPanel {
  private view: View | undefined;
  private bag: BagView | undefined;
  /** The wish that is being paid for, and the fish laid in the bowl for it, by id. */
  private wish: { id: string; name: string; price: number } | undefined;
  private readonly laid = new Set<string>();

  constructor(
    private readonly rules: ShrineRules,
    private readonly weather: WeatherRules,
    private readonly request: (request: ShrineRequest) => void,
  ) {
    super('shrine');
  }

  protected override get page(): string {
    return this.wish?.id ?? 'wishes';
  }

  protected override get purse(): number {
    return this.bag?.coins ?? 0;
  }

  open(): void {
    this.view = undefined;
    this.choose(undefined);
    this.show();
    this.request({ type: 'look' });
  }

  setBag(bag: BagView): void {
    this.bag = bag;
    for (const id of this.laid) if (!bag.fish.some((fish) => fish.id === id)) this.laid.delete(id);
    this.refresh();
  }

  hear(message: ShrineMessage): void {
    if (message.type === 'shrine') {
      this.view = message;
      this.refresh();
    } else if (message.type === 'refused') this.say(SHRINE_PROBLEMS[message.problem]);
    else if (message.type === 'granted' && this.isOpen) this.close();
  }

  private choose(wish: ShrinePanel['wish']): void {
    this.wish = wish;
    this.laid.clear();
    this.note = '';
    this.fromTop();
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  protected override draw(): ListPage {
    return this.wish ? this.drawBowl(this.wish) : this.drawWishes();
  }

  private drawWishes(): ListPage {
    const rows: Row[] = [];
    const { stir } = this.view ?? {};
    if (stir) {
      const { price } = this.rules.stir;
      const give = this.button('Give', () => {
        this.choose({ id: 'stir', name: 'The Stir', price });
        this.render();
      });
      give.disabled = stir.gifts <= 0;
      const gifts = stir.gifts > 0 ? 'A gift here stirs what sleeps.' : SHRINE_PROBLEMS.full;
      rows.push({
        name: 'The Stir',
        count: coinCount(price),
        details: [`${Math.floor(stir.full * 100)}% awake`, gifts],
        buttons: [give],
      });
    }
    return {
      title: 'Offering shrine',
      purse: this.purse,
      sides: 1,
      body: this.view
        ? [...rows, ...this.rules.wishes.map((wish) => this.wishRow(wish))]
        : [this.text('Listening...')],
      hint: 'What you wish for here comes to everybody. It takes coins or fish.',
    };
  }

  private wishRow(wish: Wish): Row {
    const state = this.view?.wishes.find(({ id }) => id === wish.id);
    const { id, name, price } = wish;
    const picture =
      wish.by === 'hour' ? undefined : this.iconPicture(weatherIcon(wish.weather), PALETTE);
    const about =
      wish.by === 'hour'
        ? []
        : [this.weather.kinds.find((kind) => kind.id === wish.weather)?.note ?? ''];
    const count = coinCount(price);
    if (state?.problem) {
      const wait = state.seconds ? ` ${minutesWords(state.seconds)} more.` : '';
      const why = `${SHRINE_PROBLEMS[state.problem]}${wait}`;
      return { key: id, picture, name, count, details: [why, ...about], locked: true };
    }
    const when = state?.minutes
      ? [`At once, for ${minutesWords(state.minutes * 60)}.`]
      : wish.by === 'rare'
        ? [`Comes at the next ${wish.part} that is free.`]
        : wish.by === 'hour'
          ? ['The clock runs on to it.']
          : [];
    const give = this.button('Wish', () => {
      this.choose(wish);
      this.render();
    });
    give.setAttribute('aria-label', `Wish for ${name}, ${coins(price)}`);
    return { key: id, picture, name, count, details: [...when, ...about], buttons: [give] };
  }

  private drawBowl({ id, name, price }: NonNullable<ShrinePanel['wish']>): ListPage {
    const { fishWorth } = this.rules;
    const all = [...(this.bag?.fish ?? [])]
      .filter(({ favourite }) => !favourite)
      .sort((a, b) => b.value - a.value);
    const laid = all.filter((fish) => this.laid.has(fish.id));
    const left = coinsLeft(price, laid, fishWorth);
    const back = this.button('Back', () => {
      this.choose(undefined);
      this.render();
    });
    const give = this.goButton('Offer', () => {
      this.request({ type: 'offer', wish: id, fish: laid.map((fish) => fish.id) });
    });
    give.disabled = left > this.purse;
    if (give.disabled) give.title = SHRINE_PROBLEMS.coins;
    return {
      title: name,
      line:
        left === 0
          ? 'The fish are enough'
          : `${laid.length > 0 ? 'And ' : ''}${coins(left)} to pay`,
      purse: this.purse,
      sides: 1,
      body:
        all.length === 0
          ? [this.text('No fish in your bag to give. Coins will do.')]
          : all.map((fish) => this.offerRow(fish, left)),
      hint: 'A fish in the bowl is worth twice what the stall would pay. Coins make up the rest.',
      foot: [back, give],
    };
  }

  private offerRow(fish: BagFish, left: number): Row {
    const on = this.laid.has(fish.id);
    const species = fishName(fish, { fish: FISH, variants: VARIANTS });
    const put = this.button(on ? 'Take out' : 'Lay in', () => {
      if (on) this.laid.delete(fish.id);
      else this.laid.add(fish.id);
      this.render();
    });
    put.setAttribute('aria-label', `${on ? 'Take out' : 'Lay in'} ${species}`);
    put.setAttribute('aria-pressed', String(on));
    // Nothing more is needed once the bowl holds the price: the rest would be given for nothing.
    put.disabled = !on && (left === 0 || this.laid.size >= MOST_OFFERED);
    return {
      key: fish.id,
      name: species,
      fishId: fish.fishId,
      count: coinCount(fish.value * this.rules.fishWorth),
      details: ['Its worth here'],
      buttons: [put],
    };
  }
}
