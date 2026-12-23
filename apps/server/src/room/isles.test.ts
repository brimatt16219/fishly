import { ORCHARD } from '@fishly/content';
import type { IslesMessage } from '@fishly/shared';
import { ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The rules of the small places through real room connections. */
const pages = new TestPages();
beforeAll(() => pages.open(), 60_000);
afterAll(() => pages.close());

type Fell = Extract<IslesMessage, { type: 'fell' }>;
type Refused = Extract<IslesMessage, { type: 'refused' }>;

/** What the room says of the water at a spot, as it does for a cast from beside it. */
const waterAt = (page: Page, x: number, z: number): Water | undefined => {
  const { host } = page.seat as unknown as {
    host: { options: { waterAt: (x: number, z: number, from: { x: number; z: number }) => Water } };
  };
  return host.options.waterAt(x, z, { x, z });
};

describe('Windfall Orchard', () => {
  const tree = ORCHARD.trees.find(({ bears }) => bears === 'pear');
  if (!tree) throw new Error('No pear tree');

  it('drops the fruit of a shaken tree for everybody, once, until it bears again', async () => {
    const [ann, bob] = [await pages.join('orchard-ann'), await pages.join('orchard-bob')];
    const far = await ann.ask<Refused>(ROOM.isles, { type: 'shake', tree: tree.id }, 'refused');
    expect(far.problem).toBe('away');
    expect(waterAt(ann, tree.drop.x, tree.drop.z)?.fruit).toBeUndefined();

    ann.stand(tree.x + 1.2, tree.z);
    const fell = await ann.ask<Fell>(ROOM.isles, { type: 'shake', tree: tree.id }, 'fell');
    expect(fell).toMatchObject({ tree: tree.id, fruit: 'pear', ago: 0 });
    await until(() => bob.last(ROOM.isles, 'fell') !== undefined, 'the other to see it');

    // Whoever casts there, and nowhere else, casts among pears.
    for (const page of [ann, bob]) {
      expect(waterAt(page, tree.drop.x, tree.drop.z)).toMatchObject({
        area: 'midway-isles',
        habitat: 'windfall-stream',
        fruit: 'pear',
      });
    }
    const other = ORCHARD.trees.find(({ bears }) => bears === 'apple');
    expect(waterAt(ann, other?.drop.x ?? 0, other?.drop.z ?? 0)?.fruit).toBeUndefined();

    bob.stand(tree.x + 1.2, tree.z);
    const bare = await bob.ask<Refused>(ROOM.isles, { type: 'shake', tree: tree.id }, 'refused');
    expect(bare.problem).toBe('bare');

    // Somebody who comes later is told what lies there already.
    const late = await pages.join('orchard-late');
    await until(() => late.last(ROOM.isles, 'fell') !== undefined, 'the late one to be told');
    expect(late.last<Fell>(ROOM.isles, 'fell')?.tree).toBe(tree.id);
  });

  it('takes no nonsense', async () => {
    const page = await pages.join('orchard-odd');
    const before = page.heard[ROOM.isles]?.length ?? 0;
    for (const odd of [null, 7, {}, { type: 'shake' }, { type: 'shake', tree: 'X'.repeat(99) }]) {
      page.room.send(ROOM.isles, odd);
    }
    const last = await page.ask<Refused>(ROOM.isles, { type: 'shake', tree: 'no-such' }, 'refused');
    expect(last.problem).toBe('away');
    expect((page.heard[ROOM.isles]?.length ?? 0) - before).toBe(1);
  });
});
