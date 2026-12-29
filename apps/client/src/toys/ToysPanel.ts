import type { Toy, ToyRules } from '@fishly/content';
import { roomFor, type ToyRequest } from '@fishly/shared';
import { OWNED } from '../ui/cellWords';
import type { Kept } from '../ui/GameWindow';
import { coinCount } from '../ui/GameWindow';
import { coins, type ListPage, ListPanel, type Row } from '../ui/ListPanel';
import { TOY_PICTURES } from './pictures';

export interface ToysPanelOptions {
  rules: ToyRules;
  box: () => ReadonlyMap<string, number>;
  coins: () => number;
  ask: (request: ToyRequest) => void;
}

/** Where a toy box is, said wherever something goes into it. */
export const WHERE = 'your toy box: Emotes, then Toys';

/** The toy box, from which a firework or a toy is let off, and the same as a merchant sells them. */
export class ToysPanel extends ListPanel {
  private isShop = false;

  constructor(private readonly options: ToysPanelOptions) {
    super('toys', 'half');
  }

  protected override get page(): string {
    return this.isShop ? 'shop' : 'box';
  }

  protected override get purse(): number {
    return this.options.coins();
  }

  protected override get kept(): Kept {
    return { line: true, news: 2 };
  }

  open(as: 'box' | 'shop'): void {
    this.isShop = as === 'shop';
    this.show();
  }

  private pictureOf({ id }: Toy): HTMLElement | undefined {
    return this.iconPicture(TOY_PICTURES[id]);
  }

  protected override draw(): ListPage {
    return this.isShop ? this.shop() : this.box();
  }

  private box(): ListPage {
    const { rules, box, ask } = this.options;
    const has = box();
    const rows = rules.toys
      .filter(({ id }) => (has.get(id) ?? 0) > 0)
      .map((toy): Row => {
        const isToy = toy.kind === 'toy';
        const button = this.goButton(isToy ? 'Use' : 'Light', () => {
          // Out of the way, so that it is seen.
          this.close();
          ask({ type: 'use', toy: toy.id });
        });
        button.setAttribute('aria-label', `${isToy ? 'Use' : 'Light'} the ${toy.name}`);
        return {
          key: toy.id,
          picture: this.pictureOf(toy),
          name: toy.name,
          count: isToy ? 'Yours' : `${has.get(toy.id)} left`,
          details: [toy.words],
          buttons: [button],
        };
      });
    return {
      title: 'Toy box',
      line: 'Everybody near sees them.',
      sides: 1,
      body: rows.length > 0 ? rows : [this.text('Nothing in it. Petra and Nell sell them.')],
      hint: 'They do nothing for fishing. That is their charm.',
    };
  }

  private shop(): ListPage {
    const { rules, box, ask } = this.options;
    const has = box();
    const row = (toy: Toy): Row => {
      const own = has.get(toy.id) ?? 0;
      const space = roomFor(rules, toy, own);
      const buy = (count: number): HTMLButtonElement => {
        const name = count === 1 ? toy.name : `${count} ${toy.name}s`;
        const button = this.buyButton(
          rules.packs.length > 1 && toy.kind === 'firework' ? `Buy ${count}` : 'Buy',
          name,
          toy.price * count,
          () => ask({ type: 'buy', toy: toy.id, count }),
        );
        if (count > space) button.disabled = true;
        return button;
      };
      const isOwned = toy.kind === 'toy';
      const held = isOwned ? OWNED : `You have ${own} of ${rules.most}`;
      return {
        key: toy.id,
        picture: this.pictureOf(toy),
        name: toy.name,
        count: coinCount(toy.price),
        // One of the two: there is no room for both beside a picture.
        details:
          own > 0
            ? [{ words: held, as: isOwned ? ('owned' as const) : ('taken' as const) }]
            : [toy.words],
        spent: isOwned && own > 0,
        packs: toy.kind === 'toy' ? [buy(1)] : rules.packs.map(buy),
      };
    };
    const of = (kind: Toy['kind']): Row[] => rules.toys.filter((toy) => toy.kind === kind).map(row);
    return {
      title: 'Fireworks and toys',
      line: 'For fun, and nothing else.',
      purse: this.purse,
      sides: 0,
      body: [
        this.group('Fireworks, each once'),
        ...of('firework'),
        this.group('Toys, for good'),
        ...of('toy'),
      ],
      hint: `They go into ${WHERE}.`,
    };
  }

  bought(toy: Toy, count: number): void {
    const what = count > 1 ? `${count} ${toy.name}s are` : `The ${toy.name} is`;
    this.say(`${what} in ${WHERE}. ${coins(this.purse)} left.`);
  }
}
