import type { Boss } from '@fishly/content';
import type { BossRecord } from '@fishly/shared';
import { PALETTE } from '../ui/palette';
import { paint } from '../ui/pixelArt';
import { drawFaces } from './drawLine';

/** What the book says of a great boss, line by line: before it is beaten, and after. */
export function bossLines(boss: Boss, record: BossRecord | undefined): string[] {
  const { prizes, rod, shard, book } = boss;
  if (!record || record.wins === 0) {
    return [book.unmet, ...(record?.shards ? [`${shard.names}: ${record.shards}`] : [])];
  }
  const { wins, fewestHits, firstWon } = record;
  const hits = fewestHits === 1 ? 'once' : `${fewestHits} times`;
  const most = prizes.unhurt === 1 ? 'one hit' : `${prizes.unhurt} hits`;
  return [
    ...book.met,
    `Beaten ${wins === 1 ? 'once' : `${wins} times`}, first on ${new Date(firstWon).toLocaleDateString('en-GB')}`,
    fewestHits <= prizes.unhurt
      ? `Fewest hits: ${fewestHits}. The gold trophy is yours`
      : `Fewest hits: ${hits}. A gold trophy for ${most} at most`,
    `${shard.names}: ${record.shards}. ${rod.shards} of them make its rod`,
  ];
}

/** Its four faces side by side, or their shapes alone until it is beaten. */
export function bossPicture(met: boolean, pixel: number, ratio: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  paint(canvas, drawFaces(met), PALETTE, pixel, ratio);
  return canvas;
}
