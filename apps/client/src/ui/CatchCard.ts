import { VARIANTS } from '@fishly/content';
import { type FishVariant, variantWords } from '@fishly/shared';
import { AuraPicture } from '../aura/AuraPicture';
import type { Aura } from '../aura/painter';
import type { TarLump } from '../daylight/TarLump';
import { PORTRAIT_HEIGHT, PORTRAIT_WIDTH } from '../fish/FishPortraits';
import { rarityNamed, rate } from './rarity';

/** Largest whole-number scale for the portrait. */
const MAX_SCALE = 3;

/**
 * The card shown when a fish is caught: its portrait, its name, its rarity,
 * what is special about it, and what the server said about the catch.
 */
export class CatchCard {
  private readonly canvas = document.createElement('canvas');
  private readonly context: CanvasRenderingContext2D;
  private readonly title = document.createElement('div');
  private readonly tag = document.createElement('div');
  private readonly details = document.createElement('div');
  /** What there is to say of its kind. */
  private readonly line = document.createElement('div');
  /** What the fish brought the player's guild. */
  private readonly brought = document.createElement('div');
  private readonly stamp = document.createElement('div');
  private readonly special = document.createElement('div');
  private readonly also = document.createElement('div');
  /** Draws the fish with its aura, if it has one. */
  private picture: AuraPicture | undefined;
  /** The tar it is still in, if it came out of that. */
  private lump: TarLump | undefined;
  /** Slower lightning and flashes, for players who ask for less flashing. */
  calm = false;

  constructor(private readonly element: HTMLElement) {
    this.canvas.width = PORTRAIT_WIDTH;
    this.canvas.height = PORTRAIT_HEIGHT;
    const context = this.canvas.getContext('2d');
    if (!context) throw new Error('This browser cannot draw the catch card');
    this.context = context;
    this.title.className = 'catch-name';
    this.tag.className = 'catch-tag';
    this.special.className = 'catch-special';
    this.details.className = 'catch-details';
    this.line.className = 'catch-line';
    this.brought.className = 'catch-brought';
    this.stamp.className = 'catch-stamp';
    this.also.className = 'catch-also';
    this.stamp.hidden = true;
    element.append(
      this.canvas,
      this.stamp,
      this.special,
      this.title,
      this.tag,
      this.line,
      this.details,
      this.brought,
      this.also,
    );
    const rub = (event: PointerEvent): void => {
      if (!this.lump || this.lump.isClean) return;
      const { left, top, width, height } = this.canvas.getBoundingClientRect();
      this.lump.rub(
        ((event.clientX - left) / width) * this.canvas.width,
        ((event.clientY - top) / height) * this.canvas.height,
      );
      event.stopPropagation();
      event.preventDefault();
    };
    this.canvas.addEventListener('pointerdown', rub);
    this.canvas.addEventListener('pointermove', rub);
    window.addEventListener('resize', () => this.fit());
    // The short notice stands over the card, however tall it is (`#note` in the page's style).
    new ResizeObserver(() => {
      document.body.style.setProperty('--card-tall', `${element.offsetHeight}px`);
    }).observe(element);
    this.fit();
    this.hide();
  }

  get visible(): boolean {
    return !this.element.hidden;
  }

  /** The stamp on the card, if any. */
  get stamped(): string {
    return this.stamp.hidden ? '' : (this.stamp.textContent ?? '');
  }

  /**
   * `details` are further lines, such as the weight and what the fish is
   * worth. `stamp` lands on the card in steps, for a fish new to the book.
   * `aura` is what surrounds it, for a special one. `also` is what came up with it:
   * small lines with a picture each.
   */
  show(
    name: string,
    rarity: string,
    variant: FishVariant,
    details: readonly string[] = [],
    stamp?: string,
    aura?: Aura,
    also: readonly {
      picture?: HTMLElement | undefined;
      words: string;
      tier?: string | undefined;
    }[] = [],
  ): void {
    this.also.replaceChildren(
      ...also.map(({ picture, words, tier }) => {
        const line = document.createElement('div');
        if (picture) line.append(picture);
        line.append(words);
        return rate(line, tier);
      }),
    );
    this.lump = undefined;
    this.uncover();
    this.stamp.hidden = !stamp;
    this.stamp.textContent = stamp ?? '';
    this.picture = aura && new AuraPicture(aura);
    // An aura needs room round the fish, so its card is larger.
    this.canvas.width = this.picture?.width ?? PORTRAIT_WIDTH;
    this.canvas.height = this.picture?.height ?? PORTRAIT_HEIGHT;
    this.fit();
    // Said in words and with a mark, not by colour alone.
    const words = variantWords(variant, VARIANTS).join(' ');
    this.special.textContent = words ? `✦ ${words} ✦` : '';
    this.title.textContent = name;
    this.details.textContent = details.join('\n');
    this.line.textContent = '';
    this.brought.textContent = '';
    this.tag.textContent = rarity;
    rate(this.tag, rarityNamed(rarity));
    // The name wears the colour alone: one mark is enough.
    this.title.dataset.rarity = rarityNamed(rarity) ?? '';
    this.element.hidden = false;
    // Rises into place in steps; started again for each fish.
    this.element.classList.remove('arriving');
    void this.element.offsetWidth;
    this.element.classList.add('arriving');
  }

  /** What is on the card is still a black lump, until it has been rubbed clean. */
  cover(lump: TarLump): void {
    this.lump = lump;
    this.element.classList.add('in-tar');
  }

  /** It is clean: its name and all the rest may be read. */
  uncover(): void {
    this.element.classList.remove('in-tar');
  }

  /** The fish's own line, under its name. */
  tell(words: string): void {
    this.line.textContent = words;
  }

  /** One line more under the rest: what the fish brought the player's guild. */
  bring(words: string): void {
    const { textContent } = this.brought;
    this.brought.textContent = textContent ? `${textContent}\n${words}` : words;
  }

  hide(): void {
    this.element.hidden = true;
  }

  /** Puts a new portrait on the card, with its aura as it is at a moment. */
  paint(image: ImageData, seconds: number): void {
    const whole = this.picture?.draw(image, seconds, this.calm) ?? image;
    this.context.putImageData(this.lump?.over(whole, seconds) ?? whole, 0, 0);
  }

  /** Scales the portrait by a whole number so its pixels stay square. */
  private fit(): void {
    const scale = Math.max(
      1,
      Math.min(MAX_SCALE, Math.floor((window.innerWidth * 0.86) / this.canvas.width)),
    );
    this.canvas.style.width = `${this.canvas.width * scale}px`;
    this.canvas.style.height = `${this.canvas.height * scale}px`;
  }
}
