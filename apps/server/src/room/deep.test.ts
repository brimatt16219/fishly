import { GODSDEEP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { answerAt, ROOM, type ServerMessage, xpToReach } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Deep } from './Deep.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The line let down over an edge of the Godsdeep, through real room connections. */
const pages = new TestPages();
beforeAll(() => pages.open(), 60_000);
afterAll(() => pages.close());

/** A step outside the first side of an edge, beyond which there is floor. */
function beside(id: string): { x: number; z: number } {
  const outline = GODSDEEP.line.lips.find((lip) => lip.id === id)?.outline ?? [];
  const mid = outline.reduce((all, [x, z]) => ({ x: all.x + x, z: all.z + z }), { x: 0, z: 0 });
  const [x, z] = [mid.x / outline.length, mid.z / outline.length];
  const top = Math.min(...outline.map(([, side]) => side));
  return { x, z: Math.min(z, top) - 1 };
}

const cast = async (page: Page, facing: number, power: number): Promise<string> => {
  const { x, z } = page.seat.placed;
  type Heard = Extract<ServerMessage, { type: 'fishing' | 'refused' }>;
  const heard = await page.ask<Heard>(
    ROOM.fishing,
    { type: 'cast', x, z, facing, power },
    'fishing',
    'refused',
  );
  return heard.type === 'fishing' ? heard.habitat : heard.reason;
};
const pullIn = async (page: Page): Promise<void> => {
  page.room.send(ROOM.fishing, { type: 'cancel' });
  await until(() => page.seat.host.idle, 'the line to be in');
};

describe('a line let down', () => {
  it('stops in the water that its share of the gauge reaches, whichever way one faces', async () => {
    await pages.player('deep-ann', 'Ann', { xp: xpToReach(240, CONTENT.levels) });
    const page = await pages.join('deep-ann');
    page.seat.bag.gotGear('rod', 'night-light-rod');
    await page.ask(ROOM.fishing, { type: 'equip', rodId: 'night-light-rod' }, 'equipped');
    // On the ledges nobody casts who has no coat against the weight of the sea.
    const ledge = beside('lip');
    page.stand(ledge.x, ledge.z);
    expect(await cast(page, 0, 0.5)).toBe('You cannot hold your breath and a rod.');
    page.seat.bag.made('key', 'pressure-suit', 1);
    for (const [edge, power, habitat] of [
      ['hole', 0, 'first-rope'],
      ['hole', 1, 'last-daylight'],
      ['lip', 0.1, 'last-daylight'],
      ['lip', 0.5, 'table-water'],
      ['lip', 1, 'the-ink'],
      ['brink', 0.2, 'the-ink'],
      ['brink', 1, 'his-water'],
    ] as const) {
      const { x, z } = beside(edge);
      page.stand(x, z);
      expect(await cast(page, power * 5, power), `${edge} at ${power}`).toBe(habitat);
      // It hangs from no kite.
      expect(page.server.state.players.get(page.id)?.kite).toBe(0);
      await pullIn(page);
    }
  }, 30_000);
});

describe('the Godsdeep in the room', () => {
  const deep = new Deep(() => GODSDEEP);
  const ashore = {};

  it('asks more of a line the deeper it goes, and nothing from a deck', () => {
    const from = beside('lip');
    expect(deep.costs(ashore, from, 0)).toEqual({ wait: 1, longer: 0 });
    const most = deep.costs(ashore, from, 1);
    expect(most?.wait).toBeGreaterThan(1);
    expect(most?.longer).toBeGreaterThan(0);
    expect(deep.costs({ aboard: {} }, from, 1)).toBeUndefined();
    expect(deep.lands({ aboard: {} }, from.x, from.z)).toBeUndefined();
  });

  it('answers a line beside the light, in the Ink alone', () => {
    const { x, z } = answerAt(GODSDEEP, 12);
    expect(deep.wait('the-ink', x, z, 12)).toBe(GODSDEEP.answer.wait);
    expect(deep.wait('the-ink', x + 9, z, 12)).toBeUndefined();
    expect(deep.wait('his-water', x, z, 12)).toBeUndefined();
  });
});
