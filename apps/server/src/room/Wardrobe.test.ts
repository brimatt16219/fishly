import { LOOKS } from '@fishly/content';
import { ROOM } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import { Wardrobe, type WardrobeRoom } from './Wardrobe.ts';

const [quay] = LOOKS.wardrobes;
const dabney = LOOKS.wardrobes.find(({ of }) => of === 'dabney');
if (!quay || !dabney) throw new Error('A wardrobe is missing');

/** Buys a thing while standing somewhere, and says what the room answered. */
function buyAt(place: { x: number; z: number }, thing: string, coins = 100_000) {
  const answers: unknown[] = [];
  const room = {
    content: { looks: LOOKS },
    isTrading: () => false,
    isOff: () => false,
    run: (_: string, work: () => void) => work(),
    send: (_: Seat, channel: string, answer: unknown) => {
      expect(channel).toBe(ROOM.wardrobe);
      answers.push(answer);
    },
  } as unknown as Around;
  const own = {
    sell: (_seat, _ware, check, done, refused) => {
      const why = check();
      if (why) refused(why);
      else done();
    },
    tellWorn: () => {},
    open: () => {},
  } satisfies WardrobeRoom;
  const seat = {
    placed: { x: place.x, z: place.z },
    bag: { coins },
    guildThings: new Set<string>(),
  } as unknown as Seat;
  new Wardrobe(room, own).receive(seat, { type: 'buy', thing });
  return answers;
}

describe('the wardrobe of somebody', () => {
  it('sells what only it has, and nowhere else', () => {
    expect(buyAt(dabney, 'drowned')).toEqual([{ type: 'bought', thing: 'drowned' }]);
    expect(buyAt(quay, 'drowned')).toEqual([{ type: 'refused', problem: 'away' }]);
  });

  it('sells what every other sells too', () => {
    const common = Object.values(LOOKS.styles)
      .flat()
      .map(({ earn }) => earn)
      .find((earn) => earn?.by === 'wardrobe' && earn.at === undefined);
    if (common?.by !== 'wardrobe') throw new Error('Nothing is sold at every wardrobe');
    for (const place of [quay, dabney]) {
      expect(buyAt(place, common.thing)).toEqual([{ type: 'bought', thing: common.thing }]);
    }
  });

  it('sells nothing on credit', () => {
    expect(buyAt(dabney, 'drowned', 10)).toEqual([{ type: 'refused', problem: 'coins' }]);
  });
});
