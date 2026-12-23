import { chooseInterfacePixel } from '../render/resolution';
import { buildFontFile, PIXELS_PER_EM } from './fontFile';
import { FONTS } from './fonts';

/** The family name HTML text is set in. */
export const FONT_FAMILY = 'Fishly';
/** Screen points per font pixel for ordinary text, and for titles. */
export const TEXT_POINTS = 2;
const TITLE_POINTS = 3;

let points = TEXT_POINTS;
/** Screen points per font pixel for ordinary text, at the size the player chose. */
export const textPoints = (): number => points;

/**
 * Builds Fishly's Regular font as a font file and hands it to the page, so
 * every HTML screen uses it. Resolves once it is ready; text waits for it.
 */
export async function loadInterfaceFont(): Promise<void> {
  const regular = FONTS.find((font) => font.name === 'Regular');
  if (!regular) throw new Error('The Regular font is missing');
  const face = new FontFace(FONT_FAMILY, buildFontFile(regular, FONT_FAMILY));
  document.fonts.add(await face.load());
}

/**
 * Sets the CSS text sizes for this screen: `--text` and `--title` are font
 * sizes at which each font pixel covers a whole number of screen pixels, and
 * `--px` is one interface pixel, for borders and spacing, and `--dot` one
 * pixel of ordinary text at the size the player chose. Each step of
 * `textSize` above 1 adds a screen point to every pixel of the font.
 */
export function setTextSizes(root: HTMLElement, devicePixelRatio: number, textSize = 1): void {
  const larger = Math.max(0, Math.round(textSize) - 1);
  points = TEXT_POINTS + larger;
  const cssPixels = (points: number) =>
    chooseInterfacePixel(devicePixelRatio, points) / devicePixelRatio;
  root.style.setProperty('--text', `${cssPixels(TEXT_POINTS + larger) * PIXELS_PER_EM}px`);
  root.style.setProperty('--dot', `${cssPixels(TEXT_POINTS + larger)}px`);
  root.style.setProperty('--title', `${cssPixels(TITLE_POINTS + larger) * PIXELS_PER_EM}px`);
  root.style.setProperty('--px', `${cssPixels(TEXT_POINTS)}px`);
}
