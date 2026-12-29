import { HIDDEN_PLACES, TOWNSFOLK } from '@fishly/content';
import { SEA_MAP } from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { WalkMap } from './walk.ts';

const walk = new WalkMap(SEA_MAP);
/** The end of its long jetty. */
const ashore = { x: 321, z: 195 };
/** Whether somebody who came ashore gets within reach of a spot. */
const isReached = (x: number, z: number, reach: number): boolean =>
  Array.from({ length: 16 }, (_, k) => ({
    x: x + Math.cos((k * Math.PI) / 8) * (reach - 0.4),
    z: z + Math.sin((k * Math.PI) / 8) * (reach - 0.4),
  })).some((spot) => walk.fits(spot.x, spot.z) && walk.route(ashore, spot, 0.5, 220));

describe('Owlight', () => {
  it('lets one walk to everybody that its tale and its secret ask for', () => {
    for (const id of ['nodd', 'eiderdown', 'amabel', 'hoole', 'mim', 'the-night', 'hollis']) {
      const person = TOWNSFOLK.people.find((one) => one.id === id);
      if (!person) throw new Error(id);
      expect(isReached(person.x, person.z, person.reach), id).toBe(true);
    }
  }, 20_000);

  it('lets one walk to every spot of them, and to what is hidden there', () => {
    const quests = CONTENT.quests.filter(({ id }) =>
      ['a-chair-for-the-night', 'past-bedtime'].includes(id),
    );
    expect(quests).toHaveLength(2);
    for (const { id, steps } of quests) {
      for (const { task } of steps) {
        const spots =
          task.by === 'find'
            ? task.spots
            : task.by === 'still' || task.by === 'emote'
              ? [task]
              : [];
        for (const { x, z } of spots) {
          const reach = 'reach' in task ? task.reach : 2;
          expect(isReached(x, z, reach), `${id}: ${x}, ${z}`).toBe(true);
        }
      }
    }
    const hidden = HIDDEN_PLACES.filter(({ island }) => island === 'owlight');
    expect(hidden).toHaveLength(4);
    for (const { id, x, z, reach } of hidden) expect(isReached(x, z, reach), id).toBe(true);
  }, 20_000);

  it('has the river and the pool of the sun to fish in, and nobody walks into either', () => {
    const waters: { at: readonly [number, number]; habitat: string }[] = [
      { at: [296, 65], habitat: 'afterglow-pool' },
      { at: [327.5, 130], habitat: 'dimwater' },
    ];
    for (const { at, habitat } of waters) {
      expect(walk.waterAt(...at)?.habitat).toBe(habitat);
      expect(walk.route(ashore, { x: at[0], z: at[1] }, 0.5, 220)).toBeUndefined();
    }
  }, 20_000);
});
