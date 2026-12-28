import { INSIDE_ROOMS, QUESTS, SHELTER } from '@fishly/content';
import { ABOARD, newQuest } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import catalog from '../../public/models/catalog.json' with { type: 'json' };
import { LeadShow } from './LeadShow';
import { listOf, ShelterShow } from './ShelterShow';

const models = { holds: () => true, has: () => true, spawn: () => new THREE.Group() };
const met = (...hunts: string[]) => hunts.map((hunt) => ({ hunt, met: 1 }));
const room = INSIDE_ROOMS.find((one) => one.room.id === SHELTER.room);

function shelter() {
  const said: string[] = [];
  const read: string[][] = [];
  const show = new ShelterShow(SHELTER, models, {
    say: (words) => said.push(words),
    open: (_, lines) => read.push([...lines]),
    stopFishing: () => {},
  });
  return { show, said, read };
}

describe('the Lie-Down on the page', () => {
  it('has a model for every tired animal', () => {
    const names = new Set(catalog.models.map(({ name }) => name));
    for (const { hunt } of SHELTER.lodgers) expect(names.has(`tired-${hunt}`), hunt).toBe(true);
  });

  it('says who has come, but nothing of those who were there on joining', () => {
    const { show, said } = shelter();
    show.hear(met('yawnshell'));
    show.hear(met('yawnshell'));
    expect(said).toEqual([]);
    show.hear(met('yawnshell', 'old-douse'));
    expect(said).toHaveLength(1);
    expect(said[0]).toContain(SHELTER.where);
    expect(said[0]).toContain(`2 of ${SHELTER.lodgers.length}`);
    show.hear(met('yawnshell', 'old-douse'));
    expect(said).toHaveLength(1);
  });

  it('lets one listen to whoever is in, and read the label of an empty bed', () => {
    const { show, said, read } = shelter();
    const { x = 0, z = 0 } = room?.sea ?? {};
    const [first, second] = SHELTER.lodgers;
    show.hear(met(first?.hunt ?? ''));
    const by = (i: number) => {
      const bed = SHELTER.beds[i] ?? { x: 0, z: 0 };
      return show.use(x + bed.x, z + bed.z);
    };
    by(0)?.use();
    by(1)?.use();
    expect(said[0]).toContain(first?.line);
    expect(said[1]).toContain(second?.label);
    show.use(x + SHELTER.list.x, z + SHELTER.list.z)?.use();
    expect(read[0]).toEqual(listOf(SHELTER, new Set([first?.hunt ?? ''])));
    expect(read[0]).toHaveLength(SHELTER.lodgers.length + 1);
    expect(show.use(0, 0)).toBeUndefined();
  });
});

describe('something small at the heel', () => {
  it('waits with a button, comes along without one, and says so when it got wet', () => {
    const said: string[] = [];
    const asked: string[] = [];
    const show = new LeadShow(QUESTS, models, {
      say: (words) => said.push(words),
      ask: (quest) => asked.push(quest),
      stopFishing: () => {},
      roomAt: () => 0,
    });
    const task = QUESTS.find(({ id }) => id === 'not-quite-dry')?.steps[0]?.task;
    if (task?.by !== 'lead') throw new Error('Nobody to lead');
    const { x, y, z } = task.from;
    expect(show.use(x, z)).toBeUndefined();
    const waits = newQuest('not-quite-dry');
    show.set([waits]);
    show.use(x + 1, z)?.use();
    expect(asked).toEqual(['not-quite-dry']);
    expect(show.use(x + 9, z)).toBeUndefined();
    show.set([{ ...waits, found: [ABOARD] }]);
    expect(show.use(x, z)).toBeUndefined();
    show.update(0.1, 1, { x, y, z }, 0);
    expect(said).toEqual([expect.stringContaining(task.says[0]?.line ?? '')]);
    show.set([waits]);
    expect(said[1]).toBe(task.wet);
    // Home, it says nothing of water.
    show.set([{ ...waits, found: [ABOARD] }]);
    show.set([{ ...waits, step: 1 }]);
    expect(said).toHaveLength(2);
  });
});
