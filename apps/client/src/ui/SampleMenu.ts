import { chooseInterfacePixel } from '../render/resolution';
import { FONTS } from './fonts';
import { BLUE, CREAM, DARK, GOLD, GREEN, LIFT, MUTED, NAVY, PALETTE, SHADE } from './palette';
import { blank, fill, paint, type Sprite, stamp } from './pixelArt';
import { CAP_HEIGHT, drawText, measureText, type PixelFont, wrapText } from './pixelFont';

/** Sizes of one text pixel to compare, in screen points. */
const TEXT_POINTS = [1.5, 2, 3] as const;
/** The size the menu opens at. */
const START_POINTS = 2;
/** The widest the panel gets, in its own pixels. */
const PANEL_MAX_WIDTH = 210;
/** Empty pixels kept between the panel and the edge of the screen. */
const SCREEN_MARGIN = 3;
const PAD = 5;

// Rarity is shown by shape and word as well as colour.
const SHAPES = {
  Common: ['.###.', '#####', '#####', '#####', '.###.'],
  Uncommon: ['..#..', '.###.', '#####', '.###.', '..#..'],
  Rare: ['..#..', '..#..', '.###.', '.###.', '#####'],
} as const;
const RARITY_COLOUR = { Common: SHADE, Uncommon: GREEN, Rare: BLUE } as const;

/** Made-up entries, only to fill the menu with real-looking text. */
const ITEMS = [
  {
    name: 'Pier Darter',
    rarity: 'Common',
    weight: '0.42 kg',
    coins: 12,
    shiny: false,
    text: 'A quick silver fish that hunts in the shade of the dock. Easy to hook, hard to keep still.',
  },
  {
    name: 'Lantern Bream',
    rarity: 'Uncommon',
    weight: '1.30 kg',
    coins: 48,
    shiny: true,
    text: 'Its sides catch the evening light like the lamps along the dock. This one is Shiny.',
  },
  {
    name: 'Reed Lancer',
    rarity: 'Rare',
    weight: '3.75 kg',
    coins: 210,
    shiny: false,
    text: 'Long, spotted and patient. It waits among the reeds and strikes at dusk.',
  },
] as const;

const CHECK_LINES = [
  '0123456789  .,:;!?\'"-+=%&()/',
  'Jovial fishers quickly net big waxy zander, pumping them up.',
] as const;

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * One sample menu, drawn entirely in pixel art, for choosing the font and the
 * smallest text size in the visual demo. It is a bag with three fish: a list
 * to pick from, details that wrap over several lines, and two buttons.
 */
export class SampleMenu {
  readonly element = document.createElement('canvas');

  private fontIndex = 0;
  private sizeIndex = 0;
  private selected = 0;
  private screenWidth = 0;
  private screenHeight = 0;
  private devicePixelRatio = 1;
  /** Screen pixels per text pixel. 0 until the screen size is known. */
  private pixel = 0;
  private rows: Box[] = [];
  private closeButton: Box = { left: 0, top: 0, width: 0, height: 0 };
  private fontButton: Box = { left: 0, top: 0, width: 0, height: 0 };
  private sizeButton: Box = { left: 0, top: 0, width: 0, height: 0 };

  constructor() {
    this.element.id = 'menu';
    this.element.hidden = true;
    this.element.setAttribute('role', 'dialog');
    this.element.setAttribute('aria-label', 'Sample menu: bag');
    this.element.addEventListener('pointerdown', (event) => this.tap(event));
  }

  get visible(): boolean {
    return !this.element.hidden;
  }

  get font(): PixelFont {
    return FONTS[this.fontIndex] ?? (FONTS[0] as PixelFont);
  }

  /** What is on show, for the readout: the font and the size of one text pixel. */
  get summary(): string {
    return `${this.font.name}, ${this.pixel} screen pixels (${this.points} points) per text pixel`;
  }

  toggle(): void {
    this.element.hidden = !this.element.hidden;
    this.draw();
  }

  nextFont(): void {
    this.fontIndex = (this.fontIndex + 1) % FONTS.length;
    this.draw();
  }

  /** Steps through the text sizes that differ on this screen. */
  nextSize(): void {
    const sizes = this.sizes();
    this.sizeIndex = (sizes.indexOf(this.pixel) + 1) % sizes.length;
    this.draw();
  }

  select(step: number): void {
    this.selected = (this.selected + step + ITEMS.length) % ITEMS.length;
    this.draw();
  }

  /** Tells the menu the size of the window in screen points, and the screen's pixel ratio. */
  setScreen(width: number, height: number, devicePixelRatio: number): void {
    const current = this.pixel > 0 ? this.pixel / this.devicePixelRatio : START_POINTS;
    this.screenWidth = width;
    this.screenHeight = height;
    this.devicePixelRatio = devicePixelRatio;
    // Keep the size nearest the one in use, since the choices change with the screen.
    const sizes = this.sizes();
    const nearest = sizes.reduce((best, size) =>
      Math.abs(size / devicePixelRatio - current) < Math.abs(best / devicePixelRatio - current)
        ? size
        : best,
    );
    this.sizeIndex = sizes.indexOf(nearest);
    this.draw();
  }

  private get points(): string {
    return (this.pixel / this.devicePixelRatio).toFixed(2).replace(/\.?0+$/, '');
  }

  private sizes(): number[] {
    const all = TEXT_POINTS.map((points) => chooseInterfacePixel(this.devicePixelRatio, points));
    return [...new Set(all)];
  }

  private draw(): void {
    const sizes = this.sizes();
    this.pixel = sizes[Math.min(this.sizeIndex, sizes.length - 1)] ?? 3;
    if (!this.visible || this.screenWidth === 0) return;

    const perPoint = this.devicePixelRatio / this.pixel;
    const screenWide = Math.floor(this.screenWidth * perPoint);
    const screenTall = Math.floor(this.screenHeight * perPoint);
    const width = Math.min(PANEL_MAX_WIDTH, screenWide - SCREEN_MARGIN * 2);
    const sprite = this.compose(width);
    // A panel taller than the screen is cut off at the bottom: that is what
    // the largest text size costs on a small phone.
    const height = Math.min(sprite.height, screenTall - SCREEN_MARGIN * 2);
    const shown = blank(width, height);
    shown.cells.set(sprite.cells.subarray(0, width * height));
    paint(this.element, shown, PALETTE, this.pixel, this.devicePixelRatio);

    const snap = (points: number): number =>
      Math.round(points * this.devicePixelRatio) / this.devicePixelRatio;
    this.element.style.left = `${snap((this.screenWidth - width / perPoint) / 2)}px`;
    this.element.style.top = `${snap((this.screenHeight - height / perPoint) / 2)}px`;
  }

  /** Lays the whole menu out in its own pixels and draws it. */
  private compose(width: number): Sprite {
    const font = this.font;
    const line = font.lineHeight;
    const inner = width - PAD * 2;
    const item = ITEMS[this.selected] ?? ITEMS[0];
    const detail = wrapText(font, item.text, inner);
    const checks = CHECK_LINES.flatMap((text) => wrapText(font, text, inner));
    const rowHeight = line + 2;
    const buttonHeight = CAP_HEIGHT + 6;

    const height =
      PAD +
      line + // title
      4 + // rule
      ITEMS.length * rowHeight +
      4 +
      line * (2 + detail.length) +
      4 +
      line * checks.length +
      3 +
      buttonHeight +
      8 + // rule
      buttonHeight +
      PAD;

    const sprite = blank(width, height);
    fill(sprite, 0, 0, width, height, DARK);
    fill(sprite, 1, 1, width - 2, height - 2, CREAM);
    fill(sprite, 2, 2, width - 4, height - 4, NAVY);

    const right = (text: string, y: number, colour: number): void => {
      drawText(sprite, font, text, width - PAD - measureText(font, text), y, colour);
    };
    const rule = (y: number): void => {
      fill(sprite, PAD, y, inner, 1, LIFT);
    };

    let y = PAD;
    drawText(sprite, font, 'Bag', PAD, y, GOLD);
    right(`${ITEMS.length} of 40`, y, MUTED);
    y += line;
    rule(y);
    y += 4;

    this.rows = [];
    ITEMS.forEach((entry, index) => {
      this.rows.push({ left: 2, top: y - 2, width: width - 4, height: rowHeight });
      if (index === this.selected) fill(sprite, 3, y - 2, width - 6, rowHeight, LIFT);
      const icon = blank(5, 5);
      stamp(icon, SHAPES[entry.rarity], RARITY_COLOUR[entry.rarity]);
      for (let cell = 0; cell < 25; cell++) {
        const colour = icon.cells[cell] ?? 0;
        if (colour)
          sprite.cells[(y + 1 + Math.floor(cell / 5)) * width + PAD + (cell % 5)] = colour;
      }
      const end = drawText(sprite, font, entry.name, PAD + 8, y, CREAM);
      if (entry.shiny) drawText(sprite, font, '*', end + 2, y, GOLD);
      right(entry.weight, y, MUTED);
      y += rowHeight;
    });
    y += 1;
    rule(y);
    y += 3;

    drawText(sprite, font, item.name, PAD, y, CREAM);
    right(`${item.coins} coins`, y, GOLD);
    y += line;
    drawText(sprite, font, `${item.rarity}, ${item.weight}`, PAD, y, RARITY_COLOUR[item.rarity]);
    y += line;
    for (const text of detail) {
      drawText(sprite, font, text, PAD, y, SHADE);
      y += line;
    }
    y += 1;
    rule(y);
    y += 3;

    for (const text of checks) {
      drawText(sprite, font, text, PAD, y, MUTED);
      y += line;
    }
    y += 3;

    const button = (label: string, left: number, body: number, ink: number): Box => {
      const box = { left, top: y, width: measureText(font, label) + 12, height: buttonHeight };
      fill(sprite, box.left, box.top, box.width, box.height, CREAM);
      fill(sprite, box.left + 1, box.top + 1, box.width - 2, box.height - 2, body);
      drawText(sprite, font, label, box.left + 6, box.top + 3, ink);
      return box;
    };
    button(`Sell for ${item.coins}`, PAD, GOLD, DARK);
    const closeWidth = measureText(font, 'Close') + 12;
    this.closeButton = button('Close', width - PAD - closeWidth, NAVY, CREAM);
    y += buttonHeight + 3;
    rule(y);
    y += 5;

    // Not part of a real menu: these switch what is being compared.
    this.fontButton = button(`Font: ${font.name}`, PAD, LIFT, CREAM);
    const sizeLabel = `Size: ${this.points}`;
    const sizeWidth = measureText(font, sizeLabel) + 12;
    this.sizeButton = button(sizeLabel, width - PAD - sizeWidth, LIFT, CREAM);

    return sprite;
  }

  private tap(event: PointerEvent): void {
    event.preventDefault();
    const bounds = this.element.getBoundingClientRect();
    const perPoint = this.devicePixelRatio / this.pixel;
    const x = (event.clientX - bounds.left) * perPoint;
    const y = (event.clientY - bounds.top) * perPoint;
    const inside = (box: Box): boolean =>
      x >= box.left && x < box.left + box.width && y >= box.top && y < box.top + box.height;
    if (inside(this.closeButton)) {
      this.toggle();
      return;
    }
    if (inside(this.fontButton)) {
      this.nextFont();
      return;
    }
    if (inside(this.sizeButton)) {
      this.nextSize();
      return;
    }
    const row = this.rows.findIndex(inside);
    if (row >= 0 && row !== this.selected) {
      this.selected = row;
      this.draw();
    }
  }
}
