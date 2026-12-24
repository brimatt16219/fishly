import { FISH, type ShrineRules, VARIANTS, type WeatherRules, type Wish } from '@fishly/content';
import type { BagFish, BagView, ShrineMessage, ShrineProblem, ShrineRequest } from '@fishly/shared';
import { fishName, MOST_OFFERED } from '@fishly/shared';
import { coins, ListPanel } from './ListPanel';
import { PALETTE } from './palette';
import { rateRow } from './rarity';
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

  protected override draw(): void {
    if (this.wish) this.drawBowl(this.wish);
    else this.drawWishes();
  }

  private drawWishes(): void {
    this.panel.append(
      this.heading('Offering shrine'),
      this.text('What you wish for here comes to everybody. It takes coins or fish.', 'hint'),
    );
    const list = this.listBox();
    if (!this.view) list.append(this.text('Listening...'));
    const { stir } = this.view ?? {};
    if (stir) {
      const { price } = this.rules.stir;
      const give = this.button(coins(price), () => {
        this.choose({ id: 'stir', name: 'The Stir', price });
        this.render();
      });
      give.disabled = stir.gifts <= 0;
      const full = `${Math.floor(stir.full * 100)}% awake.`;
      const gifts = stir.gifts > 0 ? 'A gift here stirs what sleeps.' : SHRINE_PROBLEMS.full;
      list.append(this.row(undefined, 'The Stir', [full, gifts], give));
    }
    for (const wish of this.view ? this.rules.wishes : []) list.append(this.wishRow(wish));
    this.panel.append(list);
    if (this.note) this.panel.append(this.text(this.note, 'warning'));
    this.panel.append(this.actions(this.button('Close', () => this.close())));
  }

  private wishRow(wish: Wish): HTMLElement {
    const state = this.view?.wishes.find(({ id }) => id === wish.id);
    const lines: string[] = [];
    const icon =
      wish.by === 'hour' ? undefined : this.iconPicture(weatherIcon(wish.weather), PALETTE);
    if (wish.by !== 'hour') {
      lines.push(this.weather.kinds.find(({ id }) => id === wish.weather)?.note ?? '');
    }
    if (state?.problem) {
      const wait = state.seconds ? ` ${minutesWords(state.seconds)} more.` : '';
      lines.push(`${SHRINE_PROBLEMS[state.problem]}${wait}`);
      return this.lockedRow(icon, wish.name, lines);
    }
    if (state?.minutes) lines.push(`At once, for ${minutesWords(state.minutes * 60)}.`);
    else if (wish.by === 'rare') lines.push(`Comes at the next ${wish.part} that is free.`);
    else if (wish.by === 'hour') lines.push('The clock runs on to it.');
    const give = this.button(coins(wish.price), () => {
      this.choose(wish);
      this.render();
    });
    give.setAttribute('aria-label', `Wish for ${wish.name}, ${coins(wish.price)}`);
    return this.row(icon, wish.name, lines, give);
  }

  private drawBowl({ id, name, price }: NonNullable<ShrinePanel['wish']>): void {
    const { fishWorth } = this.rules;
    const all = [...(this.bag?.fish ?? [])]
      .filter(({ favourite }) => !favourite)
      .sort((a, b) => b.value - a.value);
    const laid = all.filter((fish) => this.laid.has(fish.id));
    const left = coinsLeft(price, laid, fishWorth);
    this.panel.append(
      this.heading(name),
      this.text(
        'A fish in the bowl is worth twice what the stall would pay. Coins make up the rest.',
        'hint',
      ),
    );
    const list = this.listBox();
    if (all.length === 0) list.append(this.text('No fish in your bag to give. Coins will do.'));
    for (const fish of all) {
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
      list.append(
        rateRow(
          this.row(undefined, species, [`Worth ${coins(fish.value * fishWorth)} here`], put),
          fish.fishId,
        ),
      );
    }
    this.panel.append(list);
    const summary =
      left === 0 ? 'The fish are enough.' : `${laid.length > 0 ? 'And ' : ''}${coins(left)}.`;
    this.panel.append(this.text(summary, 'summary'));
    if (this.note) this.panel.append(this.text(this.note, 'warning'));
    const back = this.button('Back', () => {
      this.choose(undefined);
      this.render();
    });
    const give = this.button('Offer', () => {
      this.request({ type: 'offer', wish: id, fish: laid.map((fish) => fish.id) });
    });
    give.className = 'go';
    give.disabled = left > this.purse;
    if (give.disabled) give.title = SHRINE_PROBLEMS.coins;
    this.panel.append(this.actions(back, give));
  }
}
