import {
  ASIDE,
  BOATS,
  CLOTHES,
  CLOTHES_POWERS,
  type ClothesPower,
  type Earn,
  LOOKS,
  type LookStylePart,
  powerKey,
  RODS,
  VARIANTS,
} from '@fishly/content';
import { actOf, type Sails } from '@fishly/shared';
import type { Kept, TabLook } from '../ui/GameWindow';
import { earnWords } from '../ui/gear';
import { givesWords } from '../ui/givesWords';
import { type ListPage, ListPanel, modelPicture, ofThing, type Row } from '../ui/ListPanel';

const TABS = [
  { id: 'clothes', name: 'Clothes', picture: 'hat' },
  { id: 'aside', name: 'By itself', picture: 'rods' },
  { id: 'boat', name: 'Boats', picture: 'boats' },
] as const satisfies readonly TabLook<string>[];
export type KitTab = (typeof TABS)[number]['id'];

const TITLES: Readonly<Record<KitTab, string>> = {
  clothes: 'Clothes that help',
  aside: 'By itself',
  boat: 'Boats and sails',
};
const PICTURE = { width: 40, height: 40 } as const;

export interface KitFacts {
  level: number;
  /** The pieces that count, by name (`hat:crab`). */
  on: readonly string[];
  /** Whether a piece is to be seen on the player now. */
  isShown: (power: ClothesPower) => boolean;
  rods: readonly string[];
  inHand: string | undefined;
  prop: { rodId: string; caught: number } | undefined;
  animal: { name: string } | undefined;
  /** Whether a fish has been landed by hand a short while ago. */
  isAwake: boolean;
  boats: readonly string[];
  sails: Sails;
  /** The coats of the fish in the bag. */
  coats: readonly string[];
  races: { sailed: number; won: number };
}

export interface KitPanelOptions {
  facts: () => KitFacts;
  progress: (earn: Earn) => { have: number; need: number };
  clothes: (part: LookStylePart, style: string) => Promise<ImageData | undefined>;
  rod: (id: string) => HTMLElement | undefined;
  boat: (id: string) => HTMLElement | undefined;
  power: (key: string, on: boolean) => void;
  prop: (rodId: string | null) => void;
  coat: (coat: string | null) => void;
}

const nameOf = (id: string, list: readonly { id: string; name: string }[]): string =>
  list.find((one) => one.id === id)?.name ?? id;

/**
 * What helps without being held (tasks 5.110 and 5.50): two pieces of clothing that count,
 * seen or not; a rod propped up at the water, and what the animal does; and what the
 * player's boats have of their own. The room decides all of it.
 */
export class KitPanel extends ListPanel {
  private tab: KitTab = 'clothes';

  constructor(private readonly options: KitPanelOptions) {
    super('kit');
  }

  protected override get page(): string {
    return this.tab;
  }

  protected override get purse(): number {
    return 0;
  }

  protected override get kept(): Kept {
    return { tabs: true };
  }

  open(tab?: KitTab): void {
    if (tab) this.tab = tab;
    this.show();
  }

  protected override draw(): ListPage {
    const facts = this.options.facts();
    return {
      title: TITLES[this.tab],
      tabs: this.turns(TABS, this.tab, (id) => {
        this.tab = id;
      }),
      sides: 1,
      ...this.pageOf(facts),
    };
  }

  private pageOf(facts: KitFacts): Pick<ListPage, 'body' | 'hint' | 'lines'> {
    switch (this.tab) {
      case 'clothes':
        return this.clothes(facts);
      case 'aside':
        return this.aside(facts);
      case 'boat':
        return this.boats(facts);
    }
  }

  // ---------------------------------------------------------------- clothes

  private clothes(facts: KitFacts): Pick<ListPage, 'body' | 'hint' | 'lines'> {
    const all = CLOTHES_POWERS.map((power) => {
      const style = LOOKS.styles[power.part].find(({ id }) => id === power.style);
      const { have, need } = style?.earn ? this.options.progress(style.earn) : { have: 1, need: 1 };
      return { power, style, have, need, isOn: facts.on.includes(powerKey(power)) };
    });
    const row = ({ power, style, have, need, isOn }: (typeof all)[number]): Row => {
      const { part, gives, why } = power;
      const name = style?.name ?? power.style;
      const isTheirs = have >= need;
      const key = powerKey(power);
      const press = this.button(isOn ? 'Off' : 'On', () => this.options.power(key, !isOn));
      press.disabled = !isOn && facts.on.length >= CLOTHES.slots;
      press.setAttribute('aria-label', isOn ? `Stop using the ${name}` : `Use the ${name}`);
      const worn = facts.isShown(power) ? 'On, for all to see' : 'On, underneath';
      return {
        key,
        name,
        picture: modelPicture(this.options.clothes(part, power.style), PICTURE),
        details: [
          ...(isOn ? [{ words: worn, as: 'taken' as const }] : []),
          givesWords(gives).join('. '),
          ...(isTheirs
            ? [why]
            : [
                ...(style?.earn ? [earnWords(style.earn)] : []),
                { words: `${have} of ${need}`, as: 'todo' as const },
              ]),
        ],
        ...(isTheirs ? { buttons: [press] } : { locked: true }),
      };
    };
    const on = all.filter(({ isOn }) => isOn);
    const theirs = all.filter(({ isOn, have, need }) => !isOn && have >= need);
    const later = all.filter(({ isOn, have, need }) => !isOn && have < need);
    return {
      body: [
        this.group(`Helping now: ${on.length} of ${CLOTHES.slots}`),
        ...(on.length > 0 ? on.map(row) : [this.text('Nothing yet. Choose from your clothes.')]),
        ...(theirs.length > 0 ? [this.group('Yours'), ...theirs.map(row)] : []),
        ...(later.length > 0 ? [this.group('Still to be earned'), ...later.map(row)] : []),
      ],
      lines: 5,
      hint: 'It helps underneath as well as on show. What is seen on you, you choose at a wardrobe.',
    };
  }

  // ---------------------------------------------------------------- by itself

  private aside(facts: KitFacts): Pick<ListPage, 'body' | 'hint' | 'lines'> {
    const { level, prop, rods, inHand, animal, isAwake } = facts;
    const { rod: rules } = ASIDE;
    const stands = prop && {
      ...ofThing('rod', prop.rodId, {
        key: 'prop',
        name: nameOf(prop.rodId, RODS),
        picture: this.options.rod(prop.rodId),
        details: [
          prop.caught === 1 ? 'Has brought in 1 fish' : `Has brought in ${prop.caught} fish`,
          isAwake ? 'Its line is out' : 'It waits until you land a fish yourself',
        ],
        buttons: [this.button('Take in', () => this.options.prop(null))],
      }),
    };
    const others = [...rods].reverse().filter((id) => id !== inHand && id !== prop?.rodId);
    const choice = others.map((id): Row => {
      const name = nameOf(id, RODS);
      const put = this.button('Prop up', () => this.options.prop(id));
      put.setAttribute('aria-label', `Prop up the ${name}`);
      return ofThing('rod', id, {
        key: id,
        name,
        picture: this.options.rod(id),
        details: [`Holds ${RODS.find((rod) => rod.id === id)?.stats.strength ?? 0} kg`],
        buttons: [put],
      });
    });
    return {
      body: [
        this.group('Your animal'),
        {
          key: 'animal',
          name: animal?.name ?? 'Nobody at your heel',
          details: [
            animal
              ? 'Finds a small fish or a bit of bait now and then, while you fish'
              : 'One that goes along finds a small fish or a bit of bait now and then',
          ],
        },
        this.group('A second rod'),
        ...(level < rules.level
          ? [this.text(`From level ${rules.level} you may prop up a second rod at the water.`)]
          : [
              ...(stands ? [stands] : []),
              ...(choice.length > 0
                ? choice
                : stands
                  ? []
                  : [this.text('You need a second rod for that.')]),
            ]),
      ],
      lines: 4,
      hint: 'Plain fish, at half the XP, and only while you fish yourself. Stand at the water to prop one up.',
    };
  }

  // ---------------------------------------------------------------- boats

  private boats(facts: KitFacts): Pick<ListPage, 'body' | 'hint' | 'lines'> {
    const { sails, coats, races } = facts;
    const { known, worn } = sails;
    const held = VARIANTS.coats.filter(({ id }) => coats.includes(id) && !known.includes(id));
    const coatRow = (id: string, isNew: boolean): Row => {
      const name = nameOf(id, VARIANTS.coats);
      const isOn = worn === id;
      const press = this.button(isOn ? 'Take off' : isNew ? 'Hold out' : 'Hoist', () =>
        this.options.coat(isOn ? null : id),
      );
      press.setAttribute(
        'aria-label',
        isOn ? 'Take the coat off your sails' : `Dye your sails ${name}`,
      );
      return {
        key: `coat ${id}`,
        name,
        picture: swatch(id),
        details: [
          isOn
            ? { words: 'On your sails', as: 'taken' }
            : isNew
              ? 'A fish in your bag wears it. Held out to the sail, it stays yours'
              : 'Your sails have learnt it',
        ],
        buttons: [press],
      };
    };
    const own = [...facts.boats].reverse().flatMap((id): Row[] => {
      const act = actOf(id);
      return act
        ? [
            {
              key: id,
              name: nameOf(id, BOATS),
              picture: this.options.boat(id),
              details: [
                act.name,
                act.words,
                ...(act.helps ? ['Fish near by bite a little sooner for a minute'] : []),
              ],
            },
          ]
        : [];
    });
    return {
      body: [
        this.group('Sails'),
        ...(worn ? [coatRow(worn, false)] : []),
        ...held.map(({ id }) => coatRow(id, true)),
        ...known.filter((id) => id !== worn).map((id) => coatRow(id, false)),
        ...(known.length + held.length === 0
          ? [
              this.text(
                'Catch a fish in a coat, and hold it out to the sail. A boat without one flies a pennant.',
              ),
            ]
          : []),
        this.group('What yours do, at the helm'),
        ...(own.length > 0 ? own : [this.text('Each boat does something no other does.')]),
        this.group('Races'),
        {
          key: 'races',
          name: 'At the Whistling Arches',
          count: `${races.won} won`,
          details: [
            races.sailed === 1 ? '1 race sailed' : `${races.sailed} races sailed`,
            'Two boats or more. The slower starts sooner, and each has one gust',
          ],
        },
      ],
      lines: 4,
      hint: 'A race costs nothing and pays nothing but the having won.',
    };
  }
}

/** The colours of a coat as three stripes, drawn pixel by pixel. */
function swatch(id: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.className = 'picture';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = 20;
  canvas.height = 20;
  canvas.style.width = '40px';
  canvas.style.height = '40px';
  const paper = canvas.getContext('2d');
  const colors = VARIANTS.coats.find((coat) => coat.id === id)?.look.colors;
  if (!paper || !colors) return canvas;
  const hex = (color: number): string => `#${color.toString(16).padStart(6, '0')}`;
  // A small sail on its mast: every row a little wider than the one above.
  paper.fillStyle = '#8a5f3a';
  paper.fillRect(4, 1, 2, 18);
  for (let y = 2; y < 17; y++) {
    const { back, side, belly } = colors;
    paper.fillStyle = hex(y < 6 ? back : y < 13 ? side : belly);
    paper.fillRect(6, y, 2 + Math.floor(y * 0.65), 1);
  }
  return canvas;
}
