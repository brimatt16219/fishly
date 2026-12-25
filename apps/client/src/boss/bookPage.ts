import type { Boss } from '@fishly/content';
import type { BossRecord } from '@fishly/shared';
import { PALETTE } from '../ui/palette';
import { paint } from '../ui/pixelArt';
import { drawHouses } from './bellArt';
import { drawFaces } from './drawLine';
import { drawFloors } from './hartArt';
import { drawWeathers } from './rayArt';
import { drawNight } from './stillArt';

const PICTURES: Readonly<Record<string, typeof drawFaces>> = {
  orrowen: drawFloors,
  weatherback: drawWeathers,
  clamorne: drawHouses,
  'still-on-line': drawNight,
};

/** What the book says of a great boss, line by line: before it is beaten, and after. `shards`: in the pouch. */
export function bossLines(boss: Boss, record: BossRecord | undefined, shards = 0): string[] {
  const { prizes, rod, shard, book } = boss;
  if (!record || record.wins === 0) return [book.unmet];
  const { wins, fewestHits, firstWon } = record;
  const most = prizes.unhurt === 1 ? 'one hit' : `${prizes.unhurt} hits`;
  return [
    ...book.met,
    `Beaten ${wins === 1 ? 'once' : `${wins} times`}, first on ${new Date(firstWon).toLocaleDateString('en-GB')}`,
    fewestHits <= prizes.unhurt
      ? `Fewest hits: ${fewestHits}. The ${prizes.trophy} is yours`
      : `Fewest hits: ${fewestHits}. A ${prizes.trophy} for ${most} at most`,
    `${shard.names} in your pouch: ${shards}. Its rod takes ${rod.shards}`,
  ];
}

/** What it is known by, piece by piece side by side, or their shapes alone until it is beaten. */
export function bossPicture(
  boss: Pick<Boss, 'id'>,
  met: boolean,
  pixel: number,
  ratio: number,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const draws = PICTURES[boss.id] ?? drawFaces;
  paint(canvas, draws(met), PALETTE, pixel, ratio);
  return canvas;
}
