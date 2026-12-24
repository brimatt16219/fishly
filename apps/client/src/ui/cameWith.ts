import { FISH, MARKET, tierOf, VARIANTS } from '@fishly/content';
import { type CaughtFish, fishName } from '@fishly/shared';
import { keepMoving } from '../effects/auras/picture';
import { formatWeight } from '../fishing/format';
import { GEAR_COLORS, gearIcon } from './gearIcons';
import { coins } from './ListPanel';
import { paint } from './pixelArt';
import { isRelic, thingInPouch } from './pouchWords';

/** A small line on the catch card for something that came up with the fish. */
export interface AlsoLine {
  picture?: HTMLElement;
  words: string;
  /** Its colour and its mark. */
  tier?: string | undefined;
}

/** The card stays one card for one bite, however much came with it. */
const MOST_LINES = 3;
const SCALE = 2;

/** A part's or a relic's picture for a line of words. */
export function smallIcon(id: string, scale = SCALE): HTMLCanvasElement | undefined {
  const sprite = gearIcon(id);
  if (!sprite) return undefined;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const ratio = window.devicePixelRatio;
  paint(canvas, sprite, GEAR_COLORS, Math.max(1, Math.round(scale * ratio)), ratio);
  return canvas;
}

/** A canvas that a model's picture is put on once it is drawn, at whole pixels. */
export function pictureOf(
  picture: Promise<ImageData>,
  { width, height }: { width: number; height: number },
  scale = 2,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.className = 'picture';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = width;
  canvas.height = height;
  canvas.style.width = `${width * scale}px`;
  canvas.style.height = `${height * scale}px`;
  // A picture that could not be drawn leaves its place empty.
  void picture.then(
    (image) => {
      canvas.getContext('2d')?.putImageData(image, 0, 0);
      keepMoving(canvas, image);
    },
    () => undefined,
  );
  return canvas;
}

/** Lava leaves gold on a fish. Those of the pool of Undersold have swallowed theirs. */
const goldWords = (fishId: string): string =>
  FISH.find(({ id }) => id === fishId)?.area === MARKET.swallowed.area
    ? 'It had swallowed'
    : 'And gold stuck to it';

/** What to say of it, a relic before a part. A second fish says all of itself on one line. */
export function cameWithWords({
  fishId,
  found = [],
  second,
  helper,
  gold,
}: CaughtFish): { id?: string; words: string }[] {
  const relicsFirst = [...found].sort((a, b) => Number(isRelic(b)) - Number(isRelic(a)));
  return [
    ...(second
      ? [
          {
            words: `${helper ? `${helper[0]?.toUpperCase()}${helper.slice(1)} brought` : 'And'} a ${fishName(second, { fish: FISH, variants: VARIANTS })}, ${formatWeight(second.grams)}, ${coins(second.value)}`,
          },
        ]
      : []),
    ...(gold ? [{ words: `${goldWords(fishId)}: ${coins(gold)}` }] : []),
    ...relicsFirst.map((id) => ({
      id,
      words: `Also: ${thingInPouch(id)?.name ?? id}`,
    })),
  ].slice(0, MOST_LINES);
}

export const cameWith = (fish: CaughtFish): AlsoLine[] =>
  cameWithWords(fish).map(({ id, words }) => {
    if (id === undefined) return { words };
    const picture = smallIcon(id);
    const tier = tierOf(isRelic(id) ? 'relic' : 'part', id);
    return { words, tier, ...(picture && { picture }) };
  });
