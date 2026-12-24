import { BAITS, type BarrowWare, HAGGLE, PARTS } from '@fishly/content';
import {
  type BagView,
  type CrewMessage,
  type CrewProblem,
  type CrewRequest,
  type HaggleView,
  type Mood,
  offered,
} from '@fishly/shared';
import { coinCount, type Kept, spriteCanvas } from '../ui/GameWindow';
import { drawnWith, GEAR_COLORS, gearIcon } from '../ui/gearIcons';
import { coins, type ListPage, ListPanel, type Row } from '../ui/ListPanel';
import { CREW_PROBLEMS } from './CrewPanel';

/** How he bears it, in words. What he can still stand he keeps to himself, but not very well. */
const MOOD_WORDS: Readonly<Record<Mood, string>> = {
  fine: 'He is enjoying himself',
  cross: 'He has stopped smiling',
  worn: 'His lip is shaking',
  last: 'One more word, and he covers the barrow',
  covered: 'The barrow is covered',
};

/** His face, from the hat to the moustache: brows, eyes and mouth change with what he hears. */
const HAT = ['....rrrrrr....', '...rrrrrrrr...', '..eeeeeeeeee..'];
const FACES: Readonly<Record<Mood, readonly string[]>> = {
  fine: [
    '..nkkttttkkn..',
    '..ntkttttktn..',
    '..ntkttttktn..',
    '..ttttnnttttt.',
    '..tkkktttkkk..',
    '..ttkkkkkktt..',
    '...ttwwwwtt...',
    '....tttttt....',
  ],
  cross: [
    '..ntttttttttn.',
    '..nkkkttkkktn.',
    '..ntkttttktt..',
    '..ttttnnttttt.',
    '..tkkkkkkkkt..',
    '..tktttttktt..',
    '...tttkkttt...',
    '....tttttt....',
  ],
  worn: [
    '..nttkttktttn.',
    '..nkktttttkkn.',
    '..ntkattttkan.',
    '..tttannttttat',
    '..ttkkkkkkttt.',
    '..tkkttttkkt..',
    '...tttkktkt...',
    '....tttttt....',
  ],
  last: [
    '..rttttttttr..',
    '..rkkttttkkr..',
    '..rtkkttkktr..',
    '..rrttnnttrr..',
    '..rtkkkkkktr..',
    '..rkkttttkkr..',
    '...rkwkwkwr...',
    '....rrrrrr....',
  ],
  covered: [
    '..wwwwwwwwww..',
    '.wwwwwwwwwwww.',
    '.wsswwwwwwssw.',
    '.wswwwwwwwwsw.',
    'wwswwwwwwwwsww',
    'wwswwwwwwwwsww',
    'wsswwwwwwwwssw',
    'wwwwwwwwwwwwww',
  ],
};

/** Screen pixels, in CSS terms, to each pixel of his face. */
const FACE_SCALE = 5;

type Barrowed = Extract<CrewMessage, { type: 'barrow' }>;

const goodOf = (id: string): BarrowWare | undefined => HAGGLE.goods.find((one) => one.id === id);

/** What one really gets, such as "40 Glow Grubs". */
export function giftOf({ gives: { kind, id, count } }: BarrowWare): string {
  const list = kind === 'bait' ? BAITS : PARTS;
  return `${count} ${list.find((one) => one.id === id)?.name ?? ''}`;
}

/**
 * Jethro's barrow: three things and what he wants for each, and then the haggling over
 * one of them. He says what he thinks of every offer. The room decides all of it, and
 * has the barrow as it was for whoever comes back.
 */
export class HagglePanel extends ListPanel {
  private bag: BagView | undefined;
  private barrow: HaggleView | undefined;
  /** The thing being haggled over. */
  private ware: string | undefined;
  /** His last words. */
  private says = '';
  /** Until the room has answered: an offer is made once. */
  private isWaiting = false;

  constructor(private readonly request: (request: CrewRequest) => void) {
    super('haggle');
  }

  protected override get page(): string {
    return this.ware ?? 'barrow';
  }

  protected override get purse(): number {
    return this.bag?.coins ?? 0;
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  open(): void {
    this.ware = undefined;
    this.barrow = undefined;
    this.says = '';
    this.isWaiting = false;
    this.show();
    this.request({ type: 'barrow' });
  }

  setBag(bag: BagView): void {
    this.bag = bag;
    this.refresh();
  }

  hear({ barrow, says, sold }: Barrowed): void {
    this.isWaiting = false;
    this.barrow = barrow;
    if (says) this.says = says;
    // Shaken on, or covered: there is nothing more to say of that one.
    if (sold || barrow.mood === 'covered') this.ware = undefined;
    this.refresh();
  }

  refused(problem: CrewProblem): void {
    if (!this.isOpen) return;
    this.isWaiting = false;
    this.say(CREW_PROBLEMS[problem]);
    if (problem === 'changed' || problem === 'covered') this.request({ type: 'barrow' });
  }

  private speak(what: CrewRequest): void {
    if (this.isWaiting) return;
    this.isWaiting = true;
    this.note = '';
    this.request(what);
  }

  protected override draw(): ListPage {
    const { barrow } = this;
    if (!barrow) return { title: 'Haggling', body: [this.text('He looks at your purse...')] };
    const one = barrow.wares.find(({ ware }) => ware === this.ware);
    const good = one && goodOf(one.ware);
    return one && good ? this.drawTalk(barrow, one, good) : this.drawBarrow(barrow);
  }

  /** Him, and what he has just said. */
  private him({ mood }: HaggleView): HTMLElement {
    const box = document.createElement('div');
    box.className = 'haggler';
    const rows = mood === 'covered' ? FACES.covered : [...HAT, ...FACES[mood]];
    const face = spriteCanvas(drawnWith(rows, 'k'), GEAR_COLORS, FACE_SCALE);
    face.className = 'picture';
    box.append(face);
    box.append(this.text(`"${this.says}"`));
    return box;
  }

  private drawBarrow(barrow: HaggleView): ListPage {
    const isCovered = barrow.mood === 'covered';
    const rows = barrow.wares.flatMap(({ ware, price, sold }): Row[] => {
      const good = goodOf(ware);
      if (!good) return [];
      const talk = this.button('Haggle', () => {
        this.ware = ware;
        this.says = good.pitch;
        this.note = '';
        this.fromTop();
        this.render();
      });
      talk.setAttribute('aria-label', `Haggle over ${good.name}`);
      return [
        {
          key: ware,
          picture: this.iconPicture(gearIcon(good.gives.id)),
          name: good.name,
          count: sold ? 'Sold' : coinCount(price),
          details: [giftOf(good), `"${good.pitch}"`],
          locked: sold || isCovered,
          ...(!sold && !isCovered && { buttons: [talk] }),
        },
      ];
    });
    const hours = Math.max(1, Math.round(barrow.secondsLeft / 3600));
    return {
      title: 'Haggling',
      line: MOOD_WORDS[barrow.mood],
      purse: this.purse,
      sides: 1,
      body: [this.him(barrow), ...rows],
      hint: `Other things in ${hours === 1 ? 'about an hour' : `${hours} hours`}. Till then he remembers every word.`,
    };
  }

  private drawTalk(
    barrow: HaggleView,
    one: HaggleView['wares'][number],
    good: BarrowWare,
  ): ListPage {
    const { ware, price, called } = one;
    const offers = HAGGLE.offers.map(({ id, label, share }) =>
      this.offerButton(label.replace('{n}', coins(offered({ share }, price))), () =>
        this.speak({ type: 'offer', ware, offer: id, price }),
      ),
    );
    const shake = this.offerButton(`Shake hands on ${coins(price)}`, () =>
      this.speak({ type: 'buy', ware, price }),
    );
    shake.disabled = price > this.purse;
    if (shake.disabled) shake.title = CREW_PROBLEMS.coins;
    const go = this.offerButton('Turn to go', () => {
      if (called) {
        this.ware = undefined;
        this.render();
      } else this.speak({ type: 'leave', ware });
    });
    const back = this.button('Back', () => {
      this.ware = undefined;
      this.render();
    });
    return {
      title: good.name,
      line: MOOD_WORDS[barrow.mood],
      purse: this.purse,
      body: [
        this.him(barrow),
        this.text(`${giftOf(good)}. He wants ${coins(price)}.`),
        this.choicesOf(shake, ...offers, go),
      ],
      hint: 'The lower you go, the more he gives way, and the less he can bear.',
      foot: [back, this.closing()],
    };
  }

  private offerButton(words: string, use: () => void): HTMLButtonElement {
    return this.button(words, use);
  }
}
