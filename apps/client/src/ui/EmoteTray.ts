import type { Earn, Emote, FishPose } from '@fishly/content';
import { keyName } from '../input/bindings';
import { EMOTE_PICTURES, SMILE } from './emotePictures';
import { CREAM, DARK, GOLD, NAVY, PALETTE } from './palette';
import { blank, disc, fill, overlay, paint, type Sprite, stamp } from './pixelArt';

/** Interface pixels across a picture's button and the round one that opens the tray. */
const PICTURE_SIZE = 17;
const ROUND_SIZE = 17;

function pictureButton(id: string, lit: boolean): Sprite {
  const sprite = blank(PICTURE_SIZE, PICTURE_SIZE);
  fill(sprite, 0, 0, PICTURE_SIZE, PICTURE_SIZE, lit ? GOLD : NAVY);
  return stamp(sprite, EMOTE_PICTURES[id] ?? [], lit ? DARK : CREAM);
}

function roundButton(lit: boolean): Sprite {
  const sprite = disc(ROUND_SIZE, CREAM, DARK);
  const body = lit ? GOLD : NAVY;
  overlay(sprite, disc(ROUND_SIZE - 4, body, body), 2, 2);
  return stamp(sprite, SMILE, lit ? DARK : CREAM);
}

/** A camera, for the button that frames a picture. */
const CAMERA = [
  '....#####......',
  '...#######.....',
  '###############',
  '#.............#',
  '#....#####..#.#',
  '#...##...##...#',
  '#..##.....##..#',
  '#..#.......#..#',
  '#..##.....##..#',
  '#...##...##...#',
  '#....#####....#',
  '#.............#',
  '###############',
] as const;

/** A rocket, for the toy box. */
const ROCKET = [
  '......#......',
  '.....###.....',
  '....##.##....',
  '....#...#....',
  '....##.##....',
  '....#####....',
  '....#...#....',
  '...##...##...',
  '..#.#####.#..',
  '..#..#.#..#..',
  '.....#.#.....',
  '......#......',
  '......#......',
] as const;

const PAGES = [
  { id: 'usual', name: 'Usual' },
  { id: 'learnt', name: 'Learnt' },
  { id: 'rest', name: 'Rest' },
  { id: 'fish', name: 'Fish' },
  { id: 'spells', name: 'Spells' },
] as const;
type PageId = (typeof PAGES)[number]['id'];

/** Said where a page has nothing yet. */
const NOTHING: Partial<Record<PageId, string>> = {
  learnt: 'Big places, hunts and crews teach these.',
  fish: 'There is no fish in your bag to hold up.',
  spells: 'The castle school on Duskquill teaches these.',
};

export interface TrayWorld {
  emotes: readonly Emote[];
  /** Ways to hold up the heaviest fish in the bag. */
  fishPoses: readonly FishPose[];
  play: (id: string) => void;
  holdUp: (pose: string) => void;
  /** The small spells they know, and how one is said. */
  spells: () => readonly { id: string; name: string }[];
  saySpell: (id: string) => void;
  /** Whether it may open now, as with nothing on the line. */
  mayOpen: () => boolean;
  /** Whether the player has earned one that asks for it. */
  has: (earn: Earn) => boolean;
  /** Grams of that fish, or nothing without one. */
  heaviest: () => number | undefined;
}

interface Item {
  id: string;
  name: string;
  play: () => void;
}

/**
 * The emote tray, over the thumb that opens it on a phone and at the side on a computer:
 * what everybody can do, what was learnt far away, ways to rest, and ways to hold up a
 * fish. A press plays one and shuts the tray; the number keys pick one too.
 */
export class EmoteTray {
  readonly element = document.createElement('div');
  /** The round button for a thumb, beside those that turn the camera. */
  readonly button = document.createElement('canvas');
  private readonly tabs = document.createElement('div');
  private readonly things = document.createElement('div');
  private page: PageId = 'usual';
  /** Frames a picture: it stands last on the first page, as a pose is half of one. */
  photo: (() => void) | undefined;
  /** Opens the toy box, which stands beside it. */
  toys: (() => void) | undefined;
  private pixel = 3;
  private ratio = 1;

  constructor(private readonly world: TrayWorld) {
    this.element.id = 'emotes';
    this.element.hidden = true;
    this.element.setAttribute('role', 'dialog');
    this.element.setAttribute('aria-label', 'Emotes');
    this.tabs.className = 'pages';
    this.tabs.setAttribute('role', 'tablist');
    this.things.className = 'things';
    this.element.append(this.tabs, this.things);
    this.button.className = 'button';
    this.button.setAttribute('role', 'button');
    this.button.setAttribute('aria-label', 'Emotes');
    this.button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.toggle();
    });
    this.redraw();
  }

  get isOpen(): boolean {
    return !this.element.hidden;
  }

  toggle(): void {
    if (this.isOpen) this.close();
    else if (this.world.mayOpen()) {
      this.element.hidden = false;
      this.redraw();
    }
  }

  close(): void {
    if (!this.isOpen) return;
    this.element.hidden = true;
    this.paintButton();
  }

  /** What stands on the page that is open, in order. */
  private itemsNow(): Item[] {
    const { emotes, fishPoses, play, holdUp, has, heaviest } = this.world;
    const emote = ({ id, name }: Emote): Item => ({ id, name, play: () => play(id) });
    switch (this.page) {
      case 'usual':
        return emotes.filter(({ earn, rests }) => !earn && !rests).map(emote);
      case 'learnt':
        return emotes.filter(({ earn }) => earn && has(earn)).map(emote);
      case 'rest':
        return emotes.filter(({ id, rests }) => rests || id === 'sit').map(emote);
      case 'spells':
        return this.world
          .spells()
          .map(({ id, name }) => ({ id, name, play: () => this.world.saySpell(id) }));
      case 'fish': {
        const grams = heaviest();
        if (grams === undefined) return [];
        return fishPoses
          .filter(({ least = 0 }) => grams >= least)
          .map(({ id, name }) => ({ id: `fish-${id}`, name, play: () => holdUp(id) }));
      }
    }
  }

  /** Plays the one at a place on the page, and shuts the tray. */
  pick(index: number): void {
    const item = this.itemsNow()[index];
    if (!item) return;
    this.close();
    item.play();
  }

  setPixel(pixel: number, ratio: number): void {
    if (pixel === this.pixel && ratio === this.ratio) return;
    this.pixel = pixel;
    this.ratio = ratio;
    this.redraw();
  }

  private thing(name: string, title: string, picture: Sprite, press: () => void): HTMLElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.title = title;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    paint(canvas, picture, PALETTE, this.pixel, this.ratio);
    const words = document.createElement('span');
    words.textContent = name;
    button.append(canvas, words);
    button.addEventListener('click', press);
    return button;
  }

  private redraw(): void {
    this.paintButton();
    if (!this.isOpen) return;
    this.tabs.replaceChildren(
      ...PAGES.map(({ id, name }) => {
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.textContent = name;
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-selected', `${id === this.page}`);
        tab.addEventListener('click', () => {
          this.page = id;
          this.redraw();
        });
        return tab;
      }),
    );
    const things = this.itemsNow().map(({ id, name }, i) =>
      this.thing(name, `${name} (${i + 1})`, pictureButton(id, false), () => this.pick(i)),
    );
    if (things.length === 0) {
      const words = document.createElement('p');
      words.textContent = NOTHING[this.page] ?? '';
      things.push(words);
    }
    if (this.page === 'usual') {
      const camera = blank(PICTURE_SIZE, PICTURE_SIZE);
      fill(camera, 0, 0, PICTURE_SIZE, PICTURE_SIZE, NAVY);
      things.push(
        this.thing(
          'Photo',
          `Take a picture (${keyName('KeyP')})`,
          stamp(camera, CAMERA, GOLD),
          () => {
            this.close();
            this.photo?.();
          },
        ),
      );
      const box = blank(PICTURE_SIZE, PICTURE_SIZE);
      fill(box, 0, 0, PICTURE_SIZE, PICTURE_SIZE, NAVY);
      things.push(
        this.thing('Toys', 'Your toy box', stamp(box, ROCKET, GOLD), () => {
          this.close();
          this.toys?.();
        }),
      );
    }
    this.things.replaceChildren(...things);
  }

  private paintButton(): void {
    paint(this.button, roundButton(this.isOpen), PALETTE, this.pixel, this.ratio);
  }
}
