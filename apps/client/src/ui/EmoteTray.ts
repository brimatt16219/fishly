import type { Earn, Emote } from '@fishly/content';
import { bindings, keyName } from '../input/bindings';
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

/**
 * The emote tray: nine pictures in three rows of three, and under them the tools of the
 * crews of Lashings that the player has been given, over the thumb that
 * opens it on a phone and at the side on a computer. A press plays one and
 * shuts the tray; the number keys pick one too.
 */
export class EmoteTray {
  readonly element = document.createElement('div');
  /** The round button for a thumb, beside those that turn the camera. */
  readonly button = document.createElement('canvas');
  private readonly pictures: {
    id: string;
    canvas: HTMLCanvasElement;
    button: HTMLButtonElement;
  }[] = [];
  private readonly camera = document.createElement('canvas');
  /** Frames a picture: it stands last in the tray, as a pose is half of one. */
  photo: (() => void) | undefined;
  private pixel = 3;
  private ratio = 1;

  constructor(
    private readonly emotes: readonly Emote[],
    private readonly play: (id: string) => void,
    /** Whether it may open now, as with nothing on the line. */
    private readonly mayOpen: () => boolean,
    /** Whether the player has earned one that asks for it. */
    private readonly has: (earn: Earn) => boolean,
  ) {
    this.element.id = 'emotes';
    this.element.hidden = true;
    this.element.setAttribute('role', 'menu');
    this.element.setAttribute('aria-label', 'Emotes');
    emotes.forEach(({ id, name }, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('role', 'menuitem');
      button.title = `${name} (${index + 1})`;
      const canvas = document.createElement('canvas');
      const words = document.createElement('span');
      words.textContent = name;
      button.append(canvas, words);
      button.addEventListener('click', () => this.pick(index));
      this.element.append(button);
      this.pictures.push({ id, canvas, button });
    });
    const camera = document.createElement('button');
    camera.type = 'button';
    camera.setAttribute('role', 'menuitem');
    bindings.onChange(() => {
      camera.title = `Take a picture (${keyName('KeyP')})`;
    });
    const words = document.createElement('span');
    words.textContent = 'Photo';
    camera.append(this.camera, words);
    camera.addEventListener('click', () => {
      this.close();
      this.photo?.();
    });
    this.element.append(camera);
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
    else if (this.mayOpen()) {
      this.emotes.forEach(({ earn }, i) => {
        const { button } = this.pictures[i] ?? {};
        if (button) button.hidden = earn !== undefined && !this.has(earn);
      });
      this.element.hidden = false;
      this.paintButton();
    }
  }

  close(): void {
    if (!this.isOpen) return;
    this.element.hidden = true;
    this.paintButton();
  }

  /** Plays the emote at a place in the tray, and shuts it. */
  pick(index: number): void {
    const emote = this.emotes[index];
    if (!emote || (emote.earn && !this.has(emote.earn))) return;
    this.close();
    this.play(emote.id);
  }

  setPixel(pixel: number, ratio: number): void {
    if (pixel === this.pixel && ratio === this.ratio) return;
    this.pixel = pixel;
    this.ratio = ratio;
    this.redraw();
  }

  private redraw(): void {
    const camera = blank(PICTURE_SIZE, PICTURE_SIZE);
    fill(camera, 0, 0, PICTURE_SIZE, PICTURE_SIZE, NAVY);
    paint(this.camera, stamp(camera, CAMERA, GOLD), PALETTE, this.pixel, this.ratio);
    for (const { id, canvas } of this.pictures) {
      paint(canvas, pictureButton(id, false), PALETTE, this.pixel, this.ratio);
    }
    this.paintButton();
  }

  private paintButton(): void {
    paint(this.button, roundButton(this.isOpen), PALETTE, this.pixel, this.ratio);
  }
}
