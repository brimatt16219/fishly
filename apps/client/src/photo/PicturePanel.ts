import { FONTS } from '../ui/fonts';
import { GameWindow, type Kept } from '../ui/GameWindow';
import { CREAM, DARK, PALETTE } from '../ui/palette';
import { blank, overlay, paint, type Sprite } from '../ui/pixelArt';
import { drawText, measureText } from '../ui/pixelFont';
import { cutOf, fileName, previewTimes } from './frame';

const MARK = 'Fishly';
/** Game pixels between the mark and the corner of the picture. */
const MARK_IN = 4;

/** What was taken: the canvas as it stood, and how many of its pixels a game pixel has. */
export interface Taken {
  picture: HTMLCanvasElement;
  scale: number;
  at: Date;
}

/** Copies whole game pixels off the game's canvas. Only right after a frame was drawn is there anything on it. */
export function take(canvas: HTMLCanvasElement, scale: number): Taken {
  const { width, height } = cutOf(canvas.width, canvas.height, scale);
  const picture = document.createElement('canvas');
  picture.width = width;
  picture.height = height;
  picture.getContext('2d')?.drawImage(canvas, 0, 0, width, height, 0, 0, width, height);
  return { picture, scale, at: new Date() };
}

/** The name of the game in its own letters, with a dark line round them. */
function markSprite(): Sprite {
  const [font] = FONTS;
  if (!font) return blank(1, 1);
  const letters = (colour: number): Sprite => {
    const sprite = blank(measureText(font, MARK) + 2, 11);
    drawText(sprite, font, MARK, 1, 1, colour);
    return sprite;
  };
  const sprite = blank(measureText(font, MARK) + 4, 13);
  for (const [x, y] of [
    [0, 1],
    [2, 1],
    [1, 0],
    [1, 2],
  ] as const) {
    overlay(sprite, letters(DARK), x, y);
  }
  return overlay(sprite, letters(CREAM), 1, 1);
}

/** The picture as it is saved: larger by a whole number, with the mark in its corner if it has one. */
function finished({ picture, scale }: Taken, isMarked: boolean): HTMLCanvasElement {
  const { times } = cutOf(picture.width, picture.height, scale);
  const canvas = document.createElement('canvas');
  canvas.width = picture.width * times;
  canvas.height = picture.height * times;
  const context = canvas.getContext('2d');
  if (!context) return canvas;
  context.imageSmoothingEnabled = false;
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  if (isMarked) {
    const mark = document.createElement('canvas');
    paint(mark, markSprite(), PALETTE, scale * times, 1);
    const inset = MARK_IN * scale * times;
    context.drawImage(mark, canvas.width - mark.width - inset, canvas.height - mark.height - inset);
  }
  return canvas;
}

/** Whether this device has a sheet of its own to send a picture on with, as phones do. */
function canShare(file: File): boolean {
  try {
    return navigator.canShare?.({ files: [file] }) === true;
  } catch {
    return false;
  }
}

/**
 * The picture just taken: with the game's mark or without, saved by the
 * browser or handed to the device's own share sheet. It never leaves the page
 * in any other way, and is gone when the window shuts.
 */
export class PicturePanel extends GameWindow {
  private taken: Taken | undefined;
  private isMarked = true;
  private file: File | undefined;
  private note = '';

  /** `closed`: back to framing. */
  constructor(private readonly closed: () => void) {
    super('picture', 'wide');
  }

  protected override get kept(): Kept {
    return { news: 2 };
  }

  open(taken: Taken): void {
    this.taken = taken;
    this.note = '';
    this.element.hidden = false;
    this.render();
    this.panel.querySelector<HTMLButtonElement>('.go')?.focus({ preventScroll: true });
  }

  close(): void {
    if (!this.isOpen) return;
    this.element.hidden = true;
    this.taken = undefined;
    this.file = undefined;
    this.scroller.replaceChildren();
    this.closed();
  }

  private render(): void {
    const { taken } = this;
    if (!taken) return;
    const whole = finished(taken, this.isMarked);
    const { times } = cutOf(taken.picture.width, taken.picture.height, taken.scale);
    void this.prepare(whole, taken);
    const mark = this.button('', () => {
      this.isMarked = !this.isMarked;
      this.render();
    });
    mark.append('Mark');
    mark.setAttribute('aria-label', 'The mark of Fishly in the corner');
    mark.setAttribute('aria-pressed', String(this.isMarked));
    const save = this.goButton('Save', () => this.save());
    const share = this.button('Share', () => void this.share());
    const probe = new File([], 'fishly.png', { type: 'image/png' });
    const canvas = document.createElement('canvas');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'The picture you took');
    this.put({
      title: 'Your picture',
      body: [canvas],
      news: this.note,
      hint: 'It is kept nowhere but where you save it.',
      foot: [
        this.button('Back', () => this.close()),
        mark,
        ...(canShare(probe) ? [share] : []),
        save,
      ],
    });
    this.show(canvas, whole, taken.scale * times);
  }

  /** The small picture: one pixel for each game pixel, or as many as there is room for. */
  private show(canvas: HTMLCanvasElement, whole: HTMLCanvasElement, pixel: number): void {
    const ratio = window.devicePixelRatio;
    const small = { width: whole.width / pixel, height: whole.height / pixel };
    const { clientWidth, clientHeight } = this.scroller;
    const n = previewTimes(small, { width: clientWidth * ratio, height: clientHeight * ratio });
    canvas.width = small.width * n;
    canvas.height = small.height * n;
    canvas.style.width = `${canvas.width / ratio}px`;
    canvas.style.height = `${canvas.height / ratio}px`;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.imageSmoothingEnabled = false;
    context.drawImage(whole, 0, 0, canvas.width, canvas.height);
  }

  /** The file is made at once: a share sheet opens only within a moment of the press. */
  private async prepare(whole: HTMLCanvasElement, taken: Taken): Promise<void> {
    this.file = undefined;
    const blob = await new Promise<Blob | null>((done) => whole.toBlob(done, 'image/png'));
    if (this.taken !== taken || !blob) return;
    this.file = new File([blob], fileName(taken.at), { type: 'image/png' });
  }

  private say(words: string): void {
    this.note = words;
    this.newsWords = words;
  }

  private save(): void {
    const { file } = this;
    if (!file) {
      this.say('One moment: the picture is still being made.');
      return;
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = file.name;
    link.click();
    // The browser reads it after the press, and some take their time.
    window.setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
    this.say('Saved with your downloads.');
  }

  private async share(): Promise<void> {
    const { file } = this;
    if (!file) {
      this.say('One moment: the picture is still being made.');
      return;
    }
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      // Put away without a choice, which is an answer too.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      this.say('Your device would not take it. Try Save.');
    }
  }
}
