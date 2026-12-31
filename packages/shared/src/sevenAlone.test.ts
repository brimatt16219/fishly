import { FISH, TOWNSFOLK } from '@fishly/content';
import {
  SEA_MAP,
  SEVEN_ALONE,
  SEVEN_NETS,
  SEVEN_QUEST,
  SEVEN_ROCKS,
} from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { openWays } from './bell.ts';
import { castLanding, castRulesWith } from './cast.ts';
import {
  hasReached,
  mayGiveUp,
  newQuest,
  type QuestEvent,
  type QuestRecord,
  questAfter,
  whereNow,
} from './quests.ts';
import { WalkMap } from './walk.ts';

const walk = new WalkMap(SEA_MAP);
const { sea, dock } = SEVEN_ALONE;
const ashore = { x: sea.x + dock.x, z: sea.z + dock.z };
const quest = CONTENT.quests.find(({ id }) => id === SEVEN_QUEST);
if (!quest) throw new Error('No post');

/** The map as somebody walks it who has got so far with the post. */
const mapOf = (record: QuestRecord): WalkMap =>
  walk.with(
    openWays(SEA_MAP.ways, {
      bell: false,
      reached: (id, step) => hasReached([record], id, step),
      quests: record.done ? [record.quest] : [],
      puzzles: [],
    }),
  );
const personOf = (id: string) => {
  const person = TOWNSFOLK.people.find((one) => one.id === id);
  if (!person) throw new Error(id);
  return person;
};
/** Metres between two spots that are tried, and how far from the middle of the ring anybody goes. */
const GRID = 0.4;
const ROUND = 46;
/**
 * All that can be walked to from its landing without going up to the palace, from where nothing
 * leads back to another of the rocks.
 */
const walkedOn = (map: WalkMap): ((x: number, z: number) => boolean) => {
  const been = new Set<string>();
  const queue: [number, number][] = [[0, 0]];
  const open = (i: number, j: number) => {
    const [x, z] = [ashore.x + i * GRID, ashore.z + j * GRID];
    return Math.hypot(x - sea.x, z - sea.z) < ROUND && map.fits(x, z);
  };
  for (let here = queue.pop(); here; here = queue.pop()) {
    const [i, j] = here;
    if (been.has(`${i} ${j}`) || !open(i, j)) continue;
    been.add(`${i} ${j}`);
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
  }
  return (x, z) =>
    been.has(`${Math.round((x - ashore.x) / GRID)} ${Math.round((z - ashore.z) / GRID)}`);
};
/** Somewhere to stand within reach of a spot that can be walked to, if there is one. */
const comesNear = (map: WalkMap, x: number, z: number, reach: number): boolean => {
  const isWalkedOn = walkedOn(map);
  return Array.from({ length: 16 }, (_, k) => ({
    x: x + Math.cos((k * Math.PI) / 8) * (reach - 0.4),
    z: z + Math.sin((k * Math.PI) / 8) * (reach - 0.4),
  })).some((spot) => isWalkedOn(spot.x, spot.z));
};

describe('Seven Alone', () => {
  it('is seven rocks with nothing between them but water, for whoever has carried no letter', () => {
    expect(SEVEN_ROCKS).toHaveLength(7);
    const map = mapOf(newQuest(SEVEN_QUEST));
    const wilfred = personOf('wilfred');
    expect(comesNear(map, wilfred.x, wilfred.z, wilfred.reach)).toBe(true);
    for (const id of ['constance', 'jorum', 'dilys', 'ferris', 'nib', 'ignace']) {
      const { x, z, reach } = personOf(id);
      expect(comesNear(map, x, z, reach), id).toBe(false);
    }
  });

  it('is gone round by post: every letter can be thrown from where one has got to, and lays the next plank', {
    timeout: 30_000,
  }, () => {
    let record = newQuest(SEVEN_QUEST);
    const rules = castRulesWith(CONTENT.cast, CONTENT.rods[0]);
    for (const { task } of quest.steps) {
      const map = mapOf(record);
      let event: QuestEvent;
      if (task.by === 'post') {
        const isWalkedOn = walkedOn(map);
        // From some spot one can walk to, with some strength, a line comes down well inside the net.
        const from = Array.from({ length: 24 * 8 }, (_, k) => {
          const a = ((k % 24) / 24) * Math.PI * 2;
          const far = 4 + Math.floor(k / 24) * 0.6;
          return { x: task.x + Math.sin(a) * far, z: task.z + Math.cos(a) * far, way: a + Math.PI };
        }).find((spot) => map.fits(spot.x, spot.z) && isWalkedOn(spot.x, spot.z));
        if (!from) throw new Error('Nowhere to throw it from');
        const spots = Array.from({ length: 21 }, (_, k) =>
          castLanding(from.x, from.z, from.way, k / 20, rules),
        );
        const good = spots.filter(({ x, z }) => Math.hypot(x - task.x, z - task.z) < task.reach);
        // A good part of the whole charge will do, for a beginner.
        expect(good.length).toBeGreaterThanOrEqual(6);
        event = { type: 'posted', x: task.x + 0.6, z: task.z };
        const wide = { type: 'posted', x: task.x + task.reach + 0.1, z: task.z } as const;
        expect(questAfter(quest, record, wide, CONTENT)).toBeUndefined();
      } else if (task.by === 'talk') {
        const { x, z, reach } = personOf(task.person);
        expect(comesNear(map, x, z, reach), task.person).toBe(true);
        event = { type: 'told', person: task.person };
      } else throw new Error(task.by);
      const next = questAfter(quest, record, event, CONTENT);
      if (!next) throw new Error('It did not move on');
      record = next;
      // Nobody is left on a far rock by thinking better of it.
      expect(mayGiveUp(quest, record)).toBe(false);
    }
    expect(record.done).toBe(true);
  });

  it('has all seven at the table once the last letter is home, for good', () => {
    const map = mapOf({ ...newQuest(SEVEN_QUEST), done: true });
    const seven = TOWNSFOLK.people.filter(({ later }) => later?.quest === SEVEN_QUEST);
    expect(seven).toHaveLength(7);
    for (const person of seven) {
      const now = whereNow(person, [SEVEN_QUEST]);
      expect(Math.hypot(now.x - sea.x, now.z - sea.z), person.id).toBeLessThan(3);
      expect(comesNear(map, now.x, now.z, person.reach), person.id).toBe(true);
      expect(whereNow(person, [])).toBe(person);
    }
  });

  it('has its nets in water that is fished, clear of the planks', () => {
    for (const { x, z } of SEVEN_NETS) {
      expect(walk.waterAt(sea.x + x, sea.z + z)).toEqual({
        area: 'midway-isles',
        habitat: 'between-neighbours',
      });
    }
    const page = FISH.filter(({ id }) =>
      CONTENT.secrets[id]?.habitats.includes('between-neighbours'),
    );
    expect(page).toHaveLength(7);
  });

  it('shows the boat to whoever walks to the captain, and to nobody before', () => {
    const place = CONTENT.hidden.find(({ id }) => id === 'seven-seats');
    if (!place) throw new Error('No boat');
    const at = (step: number) => mapOf({ ...newQuest(SEVEN_QUEST), step });
    expect(comesNear(at(0), place.x, place.z, place.reach)).toBe(false);
    expect(comesNear(at(7), place.x, place.z, place.reach)).toBe(true);
  });
});
