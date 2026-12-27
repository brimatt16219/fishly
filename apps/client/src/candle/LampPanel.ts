import type { CandleLamp, CandleLampId, CandleRules } from '@fishly/content';
import type { CandleRequest } from '@fishly/shared';
import type { Kept } from '../ui/GameWindow';
import { type ListPage, ListPanel, type Row } from '../ui/ListPanel';
import { lampColors, lampPicture } from './words';

export interface LampPanelOptions {
  rules: CandleRules;
  ask: (request: CandleRequest) => void;
  lamps: () => { owned: readonly CandleLampId[]; hung: CandleLampId };
  coins: () => number;
}

/** The lamps for one's boat: on the shelf in the Drip to be bought, and aboard to be changed. */
export class LampPanel extends ListPanel {
  private isShop = false;

  constructor(private readonly options: LampPanelOptions) {
    super('lamps');
  }

  protected override get page(): string {
    return this.isShop ? 'shelf' : 'boat';
  }

  protected override get purse(): number {
    return this.options.coins();
  }

  open(isShop: boolean): void {
    this.isShop = isShop;
    this.show();
  }

  /** The lamps or the purse are not what they were. */
  changed(): void {
    this.refresh();
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  protected override draw(): ListPage {
    const { rules } = this.options;
    return {
      title: this.isShop ? 'Lamps for boats' : 'The lamp on your boat',
      line: this.isShop
        ? 'Each is yours to keep.'
        : 'Other light, other fish. Which is for you to find out.',
      sides: 1,
      body: rules.lamps.map((lamp) => this.lampRow(lamp)),
      hint: this.isShop
        ? 'A lamp is changed aboard your own boat, in any hall.'
        : 'New glass is on the blue shelf in the Drip.',
    };
  }

  private lampRow(lamp: CandleLamp): Row {
    const { ask, lamps } = this.options;
    const { owned, hung } = lamps();
    const has = owned.includes(lamp.id);
    const isHung = hung === lamp.id;
    const button = has
      ? this.button(isHung ? 'Hung' : 'Hang', () => ask({ type: 'hang', lamp: lamp.id }))
      : this.buyButton('Buy', `the ${lamp.name} lamp`, lamp.price, () =>
          ask({ type: 'buy', lamp: lamp.id }),
        );
    if (has) {
      button.disabled = isHung;
      button.setAttribute('aria-label', `Hang the ${lamp.name} lamp, with ${lamp.shape} on it`);
    }
    return {
      key: lamp.id,
      picture: this.iconPicture(lampPicture(lamp.mark), lampColors(lamp)),
      name: lamp.name,
      ...(!has && { count: `${lamp.price} coins` }),
      details: [`Marked with ${lamp.shape}.`, lamp.says],
      ...(has || this.isShop ? { buttons: [button] } : { locked: true }),
    };
  }
}
