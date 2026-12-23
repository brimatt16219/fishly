import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  INSIDE_ROOMS,
  OFF_CHART,
  PUZZLES,
  type Puzzle,
  QUESTS,
  type QuestSight,
  type QuestSpot,
  SEA,
} from '@fishly/content';
import { insideAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { ROUND_EVERY } from '../effects/bursts';
import type { Spark, Sparks } from '../effects/Sparks';
import type { Catalog, ModelLibrary } from '../models/ModelLibrary';
import type { QuestPiece, QuestThing } from '../quests/QuestLog';
import { DARK_WITHIN, faceAfter, QuestThings, SHOWN_WITHIN, TURN_SECONDS } from './QuestThings';
import { placesWanted } from './SeaScene';

const catalog = JSON.parse(
  readFileSync(fileURLToPath(new URL('../../public/models/catalog.json', import.meta.url)), 'utf8'),
) as Catalog;
const models = new Map(catalog.models.map((model) => [model.name, model]));

const never = (what: string): never => {
  throw new Error(`No ${what}`);
};
const puzzleOf = (id: string): Puzzle => PUZZLES.find((puzzle) => puzzle.id === id) ?? never(id);
const owls = puzzleOf('old-watchers');
const bowls = puzzleOf('jugs-song');
const spotOf = (puzzle: Puzzle, index: number): QuestSpot =>
  puzzle.pieces[index] ?? never(`piece ${index}`);
const finds = QUESTS.flatMap(({ steps }) =>
  steps.flatMap(({ task }) => (task.by === 'find' ? [task] : [])),
);

const FRAME = 1 / 60;
const FLOAT: QuestThing = {
  key: 'a/float',
  quest: 'a',
  spot: { id: 'float', x: 10, y: 0.5, z: 4, turn: 90 },
  reach: 1.5,
  label: 'Pick it up',
  model: 'glass-float',
  open: true,
};
const thing = (key: string, change: Partial<QuestThing> = {}): QuestThing => ({
  ...FLOAT,
  key,
  ...change,
});
/** The pieces of a puzzle, facing these ways, with these lit. */
const pieces = (puzzle: Puzzle, lit: readonly number[], facing: readonly number[] = []) =>
  puzzle.pieces.map(
    (spot, index): QuestPiece => ({
      puzzle,
      index,
      spot,
      facing: facing[index] ?? 0,
      lit: lit.includes(index),
      open: true,
    }),
  );
/** A puzzle whose pieces all stand within a few metres, to have them in view at once. */
const close = (puzzle: Puzzle): Puzzle => ({
  ...puzzle,
  pieces: puzzle.pieces.map((spot, i) => ({ ...spot, x: i * 3, y: 0.5, z: 0 })),
});

/** The things over a stand-in library, sparks and ground, with the clock and the player in the test's hands. */
function world(player = { x: 0, z: 0 }) {
  const spawned: string[] = [];
  const sparks: Spark[] = [];
  const ground = { height: 0.5 as number | undefined, asked: 0 };
  /** Files of models that have not come yet. */
  const missing = new Set<string>();
  const quests = new QuestThings({
    models: {
      entry: (name: string) => models.get(name) ?? never(name),
      holds: (group: string) => !missing.has(group),
      spawn: (name: string, variant = 0) => {
        const object = new THREE.Group();
        object.name = `${name} ${variant}`;
        spawned.push(object.name);
        return object;
      },
    } as unknown as ModelLibrary,
    sparks: {
      add: (spark: Spark) => sparks.push(spark),
      howMany: (count: number) => count,
    } as unknown as Sparks,
    groundAt: () => {
      ground.asked++;
      return ground.height;
    },
  });
  let seconds = 100;
  const run = (time: number, lights?: readonly QuestSight[]): void => {
    for (let gone = 0; gone < time - FRAME / 2; gone += FRAME) {
      seconds += FRAME;
      quests.update(FRAME, seconds, player, lights && (() => lights));
    }
  };
  /** The models drawn now, by name and version. */
  const drawn = (): string[] => {
    const names: string[] = [];
    quests.group.traverseVisible(({ name }) => {
      if (/ \d$/.test(name)) names.push(name);
    });
    return names;
  };
  /** What stands at a spot, and the part of it that moves if it is a piece of a puzzle. */
  const at = ({ x, z }: { x: number; z: number }) => {
    const root = quests.group.children.find(({ position }) => position.x === x && position.z === z);
    const top = root?.children[1];
    return {
      root: root ?? never(`thing at ${x}, ${z}`),
      lit: top?.children[1]?.visible ?? false,
      /** In eighths of a turn. */
      turned: (top?.rotation.y ?? 0) / (Math.PI / 4),
      tipped: top?.rotation.z ?? 0,
    };
  };
  return { quests, spawned, sparks, ground, player, run, drawn, at, missing };
}

describe('what quests put in the world', () => {
  it('names only models and versions that are in the catalogue', () => {
    for (const { model, leaves } of finds) {
      for (const name of [model, leaves]) if (name) expect(models.has(name), name).toBe(true);
    }
    for (const { model } of PUZZLES) {
      expect(models.has(`${model}-base`), model).toBe(true);
      // One as it stands, and one lit up.
      expect(models.get(model)?.variants.length, model).toBe(2);
    }
  });

  it('stands a thing at its spot, turned as the game data says', () => {
    const { quests, run, drawn, at } = world();
    quests.set([FLOAT], []);
    run(FRAME);
    expect(drawn()).toEqual(['glass-float 0']);
    const { root } = at(FLOAT.spot);
    expect(root.position.y).toBe(0.5);
    expect(root.rotation.y).toBeCloseTo(Math.PI / 2);
  });

  it('puts up a thing whose file is still to come once it is here', () => {
    const { quests, run, drawn, missing } = world();
    missing.add('quests');
    quests.set([FLOAT], pieces(owls, []));
    run(FRAME);
    expect(drawn()).toEqual([]);
    missing.clear();
    run(FRAME);
    run(FRAME);
    expect(drawn()).toContain('glass-float 0');
  });

  it('builds only what changed', () => {
    const { quests, spawned, run, drawn } = world();
    const all = [thing('a/one'), thing('a/two'), thing('a/bare', { model: undefined })];
    quests.set(all, pieces(owls, []));
    // Two floats, and for each owl a foot and its two versions.
    expect(spawned).toHaveLength(2 + 5 * 3);
    quests.set(
      all.map((one) => ({ ...one })),
      pieces(owls, [1], [3]),
    );
    expect(spawned).toHaveLength(17);
    // One seen to, which leaves something behind, and one gone.
    quests.set([thing('a/one', { model: 'tied-ribbon', open: false })], pieces(owls, [1], [3]));
    expect(spawned.slice(17)).toEqual(['tied-ribbon 0']);
    run(1);
    expect(drawn().filter((name) => !name.startsWith('stone-owl'))).toEqual(['tied-ribbon 0']);
  });

  it('draws nothing far from the player, nor before its island is built', () => {
    const { quests, ground, player, run } = world({ x: 10 + SHOWN_WITHIN + 1, z: 4 });
    quests.set([FLOAT], []);
    run(1);
    expect(quests.shown).toEqual([]);
    expect(ground.asked).toBe(0);
    // Near enough, but there is no ground there yet: it is felt for only now and then.
    ground.height = undefined;
    player.x -= 10;
    run(2);
    expect(quests.shown).toEqual([]);
    expect(ground.asked).toBeLessThanOrEqual(5);
    ground.height = 0.5;
    run(0.6);
    expect(quests.shown).toEqual(['a/float']);
    // Once known it is not felt for again, until the island was left behind.
    const { asked } = ground;
    run(1);
    expect(ground.asked).toBe(asked);
    player.x += 30;
    run(FRAME);
    expect(quests.shown).toEqual([]);
  });

  it('feels for no more than one spot of ground in a frame', () => {
    const { quests, ground, run } = world();
    quests.set([FLOAT, thing('a/two'), thing('a/three')], []);
    for (let frame = 1; frame <= 3; frame++) {
      run(FRAME);
      expect(ground.asked).toBe(frame);
    }
    expect(quests.shown).toHaveLength(3);
  });

  it('keeps to the height in the game data, unless that is under the ground', () => {
    const { quests, ground, run, at } = world();
    // On a dock's rail, with the land far below.
    ground.height = -1;
    const rail = thing('a/rail', { spot: { id: 'rail', x: 1, y: 1.2, z: 0 } });
    quests.set([rail], []);
    run(FRAME);
    expect(at(rail.spot).root.position.y).toBe(1.2);
    ground.height = 3;
    const buried = thing('a/buried', { spot: { id: 'buried', x: 2, y: 1.2, z: 0 } });
    quests.set([rail, buried], []);
    run(FRAME);
    expect(at(buried.spot).root.position.y).toBe(3);
  });

  it('has the island built, or being built, wherever something is near enough to draw', () => {
    const spots = [...finds.flatMap(({ spots }) => spots), ...PUZZLES.flatMap((one) => one.pieces)];
    // And in the places that no chart shows.
    const places = [...SEA.places, ...OFF_CHART];
    for (const { id, x, z } of spots) {
      // A room of an inside stands whenever anybody is in it.
      if (insideAt(INSIDE_ROOMS, x, z)) continue;
      const home = places.find((place) => Math.hypot(place.x - x, place.z - z) <= place.radius);
      expect(home, id).toBeDefined();
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 8) {
        const from = [x + Math.cos(angle) * SHOWN_WITHIN, z + Math.sin(angle) * SHOWN_WITHIN];
        const [fromX = 0, fromZ = 0] = from;
        expect(
          placesWanted(places, () => false, fromX, fromZ),
          id,
        ).toContain(home?.id);
      }
    }
  });

  it('glints over what is still to be seen to, while the player is near', () => {
    const { quests, sparks, player, run } = world();
    quests.set([FLOAT, thing('a/done', { open: false })], []);
    run(20);
    expect(sparks.length).toBeGreaterThan(6);
    expect(sparks.length).toBeLessThan(16);
    for (const { x, y, z } of sparks) {
      expect(Math.hypot(x - 10, z - 4)).toBeLessThan(0.7);
      // Just over the top of it, where it can be seen.
      expect(y).toBeGreaterThan(0.5 + (models.get('glass-float')?.variants[0]?.max[1] ?? 9));
    }
    sparks.length = 0;
    player.x = -10;
    run(20);
    expect(sparks).toEqual([]);
  });

  it('marks a spot where nothing stands with glints alone', () => {
    const { quests, sparks, run, drawn } = world();
    quests.set([thing('a/print', { model: undefined })], []);
    run(20);
    expect(drawn()).toEqual([]);
    expect(sparks.length).toBeGreaterThan(6);
    for (const { x, y, z } of sparks) {
      expect(Math.hypot(x - 10, z - 4)).toBeLessThan(0.9);
      expect(y).toBeGreaterThan(0.7);
      expect(y).toBeLessThan(2);
    }
  });

  it('bursts where a spot was seen to, whether or not something still stands there', () => {
    const { quests, sparks, run } = world();
    quests.set([thing('a/high', { spot: { id: 'high', x: 10, y: 6, z: 4 }, open: false })], []);
    run(FRAME);
    quests.used(10, 4);
    expect(sparks.length).toBeGreaterThan(0);
    for (const { y } of sparks) expect(y).toBeGreaterThan(6);
    sparks.length = 0;
    quests.used(3, 3);
    for (const { x, y } of sparks) {
      expect(Math.abs(x - 3)).toBeLessThan(1);
      expect(y).toBeLessThan(2);
    }
  });

  it('sends small lights slowly round where there are some to see, while they are on the screen', () => {
    const { sparks, player, run } = world();
    const lights: QuestSight[] = [{ kind: 'lights', x: 6, y: 0.85, z: -3 }];
    run(4);
    expect(sparks).toEqual([]);
    run(4, lights);
    const round = 5;
    expect(sparks.length % round).toBe(0);
    expect(sparks.length).toBeGreaterThan(round * 8);
    for (const { x, y, z, life } of sparks) {
      expect(Math.hypot(x - 6, z + 3)).toBeCloseTo(1.5);
      expect(Math.abs(y - 0.85)).toBeLessThanOrEqual(0.25);
      // It is still there as the next one takes its place.
      expect(life).toBeGreaterThan(ROUND_EVERY + FRAME);
    }
    // Each goes on from where the last has got to, to a pixel or so, and so seems to be one light.
    sparks.slice(round).forEach((next, i) => {
      const last = sparks[i] ?? never('light before it');
      const on = (at: number, speed = 0): number => at + speed * ROUND_EVERY;
      const [x, y, z] = [on(last.x, last.vx), on(last.y, last.vy), on(last.z, last.vz)];
      expect(Math.hypot(next.x - x, next.y - y, next.z - z)).toBeLessThan(0.1);
      expect(Math.hypot(next.x - last.x, next.z - last.z)).toBeGreaterThan(0.1);
    });
    sparks.length = 0;
    player.x = 60;
    run(4, lights);
    expect(sparks).toEqual([]);
  });

  it('bursts in the air where a step has a light of its own', () => {
    const { quests, sparks } = world();
    quests.flare(37, 9.3, -1);
    expect(sparks.length).toBeGreaterThan(20);
    for (const { x, y, z } of sparks) {
      expect(Math.hypot(x - 37, z + 1)).toBeLessThan(0.01);
      expect(y).toBeGreaterThanOrEqual(9.3);
    }
  });

  it('takes the things away as the room is left, and leaves the pieces where the walk map has them', () => {
    const { quests, run, drawn } = world(spotOf(owls, 0));
    quests.set([FLOAT], pieces(owls, [0]));
    run(1);
    quests.clear();
    run(1);
    expect(drawn()).not.toContain('glass-float 0');
    expect(drawn()).toContain('stone-owl-base 0');
    expect(drawn()).toContain('stone-owl 1');
  });
});

describe('the stones that turn', () => {
  const START = owls.pieces.map(({ turn = 0 }) => turn);
  const turnOn = (index: number): number[] =>
    START.map((facing, i) => (i === index ? (facing + 1) % 8 : facing));

  it('goes the short way round, and forwards when both ways are as long', () => {
    expect(faceAfter(2, 3)).toBe(3);
    expect(faceAfter(7, 0)).toBe(8);
    expect(faceAfter(8, 7)).toBe(7);
    expect(faceAfter(0, 7)).toBe(-1);
    expect(faceAfter(-1, 0)).toBe(0);
    expect(faceAfter(3, 7)).toBe(7);
    expect(faceAfter(17, 1)).toBe(17);
  });

  it('turns by steps with dust at its foot, and lights up once it is round', () => {
    // The first faces 7, so its next turn goes past a whole one.
    const { quests, sparks, run, at } = world(spotOf(owls, 0));
    const spot = spotOf(owls, 0);
    quests.set([], pieces(owls, [], START));
    run(1);
    expect(at(spot).turned).toBeCloseTo(7);
    quests.set([], pieces(owls, [0], turnOn(0)));
    quests.touched(owls.id, 0, {});
    const seen = new Set<number>();
    let last = 7;
    for (let gone = FRAME; gone < TURN_SECONDS - FRAME; gone += FRAME) {
      run(FRAME);
      const { turned, lit } = at(spot);
      expect(turned).toBeGreaterThanOrEqual(last);
      expect(lit).toBe(false);
      last = turned;
      seen.add(turned);
    }
    // Twelve pictures a second, not one a frame.
    expect(seen.size).toBeLessThanOrEqual(5);
    expect(last).toBeCloseTo(8);
    const seam = spot.y + owls.lift;
    expect(sparks.length).toBeGreaterThan(5);
    for (const { y } of sparks) expect(Math.abs(y - seam)).toBeLessThan(0.1);
    sparks.length = 0;
    run(0.1);
    expect(at(spot).lit).toBe(true);
    expect(sparks.length).toBeGreaterThan(5);
    for (const { y } of sparks) expect(y).toBeGreaterThan(seam + 1);
  });

  it('is dark as soon as it turns away again', () => {
    const { quests, run, at } = world(spotOf(owls, 1));
    quests.set([], pieces(owls, [1], START));
    run(1);
    expect(at(spotOf(owls, 1)).lit).toBe(true);
    quests.touched(owls.id, 1, {});
    quests.set([], pieces(owls, [], turnOn(1)));
    run(FRAME);
    expect(at(spotOf(owls, 1)).lit).toBe(false);
  });

  it('stands as the room has it on joining, with no turn and no light thrown', () => {
    const { quests, sparks, run, at } = world(spotOf(owls, 2));
    quests.set([], pieces(owls, [], START));
    run(1);
    quests.set([], pieces(owls, [0, 1, 2, 3, 4], [3, 2, 2, 0, 1]));
    run(FRAME);
    // From 6 to 2 is half way round, so by now it has counted past a whole turn.
    expect(at(spotOf(owls, 2)).turned % 8).toBeCloseTo(2);
    expect(at(spotOf(owls, 2)).lit).toBe(true);
    run(1);
    expect(sparks).toEqual([]);
  });

  it('keeps up with a player who turns it again before it has come round', () => {
    const { quests, run, at } = world(spotOf(owls, 0));
    quests.set([], pieces(owls, [], [0]));
    run(1);
    for (let facing = 1; facing <= 3; facing++) {
      const before = at(spotOf(owls, 0)).turned;
      quests.set([], pieces(owls, [], [facing]));
      quests.touched(owls.id, 0, {});
      run(0.15);
      const { turned } = at(spotOf(owls, 0));
      expect(turned).toBeGreaterThan(before);
      expect(turned).toBeLessThan(facing);
    }
    run(1);
    expect(at(spotOf(owls, 0)).turned).toBeCloseTo(3);
  });
});

describe('the bowls that ring', () => {
  const near = close(bowls);
  /** The pieces that sparks came from, by their place in the row. */
  const thrownFrom = (sparks: readonly Spark[]): Set<number> =>
    new Set(sparks.map(({ x }) => Math.round(x / 3)));

  it('lights up as it is struck, shakes, and comes to rest', () => {
    const { quests, sparks, run, at } = world();
    quests.set([], pieces(near, []));
    run(1);
    quests.set([], pieces(near, [2]));
    quests.touched(near.id, 2, {});
    run(FRAME);
    const { lit, tipped } = at(spotOf(near, 2));
    expect(lit).toBe(true);
    expect(Math.abs(tipped)).toBeGreaterThan(0.05);
    expect(sparks.length).toBeGreaterThan(10);
    for (const { vy = 0 } of sparks) expect(vy).toBeGreaterThan(0);
    expect(thrownFrom(sparks)).toEqual(new Set([2]));
    run(1);
    expect(at(spotOf(near, 2)).tipped).toBe(0);
    expect(at(spotOf(near, 2)).lit).toBe(true);
  });

  it('puts every light out in turn when one is struck wrongly, the struck one first', () => {
    const { quests, run, at } = world();
    quests.set([], pieces(near, [4, 3, 2]));
    run(1);
    quests.set([], pieces(near, []));
    quests.touched(near.id, 0, { wrong: true });
    const lit = (): number[] => near.pieces.flatMap((spot, i) => (at(spot).lit ? [i] : []));
    const order: number[] = [];
    run(FRAME);
    let before = lit();
    // The one that was struck rings for a moment too.
    expect(before).toEqual([0, 2, 3, 4]);
    for (let gone = FRAME; gone < DARK_WITHIN + FRAME; gone += FRAME) {
      run(FRAME);
      const now = lit();
      order.push(...before.filter((i) => !now.includes(i)));
      before = now;
    }
    expect(before).toEqual([]);
    expect(order).toEqual([0, 2, 3, 4]);
  });

  it('lets a bowl be struck rightly while the others are still going out', () => {
    const { quests, run, at } = world();
    quests.set([], pieces(near, [4]));
    run(1);
    quests.set([], pieces(near, []));
    quests.touched(near.id, 3, { wrong: true });
    run(0.1);
    quests.set([], pieces(near, [4]));
    quests.touched(near.id, 4, {});
    for (let gone = 0; gone < 1; gone += FRAME) {
      run(FRAME);
      expect(at(spotOf(near, 4)).lit).toBe(true);
    }
    expect(at(spotOf(near, 3)).lit).toBe(false);
  });

  it('bursts with light from one piece after another once solved', () => {
    const { quests, sparks, run } = world();
    quests.set([], pieces(near, [1, 2, 3, 4]));
    run(1);
    quests.set([], pieces(near, [0, 1, 2, 3, 4]));
    quests.touched(near.id, 0, { solved: true });
    // The last bowl's own ring comes first.
    run(0.5);
    expect(thrownFrom(sparks)).toEqual(new Set([0]));
    sparks.length = 0;
    const order: number[] = [];
    for (let gone = 0; gone < 1; gone += FRAME) {
      run(FRAME);
      order.push(...thrownFrom(sparks));
      sparks.length = 0;
    }
    expect(order).toEqual([0, 1, 2, 3, 4]);
  });

  it('throws nothing from a piece that is not drawn', () => {
    const { quests, sparks, run } = world({ x: 400, z: 0 });
    quests.set([], pieces(near, []));
    run(1);
    quests.set([], pieces(near, [0, 1, 2, 3, 4]));
    quests.touched(near.id, 0, { solved: true });
    run(3);
    expect(sparks).toEqual([]);
  });

  it('comes out the same whether the touch or the new state is heard first', () => {
    const looks = [true, false].map((stateFirst) => {
      const { quests, sparks, run, at } = world();
      quests.set([], pieces(near, [4]));
      run(1);
      if (stateFirst) quests.set([], pieces(near, []));
      quests.touched(near.id, 2, { wrong: true });
      if (!stateFirst) quests.set([], pieces(near, []));
      return Array.from({ length: 40 }, () => {
        run(FRAME);
        return [sparks.length, ...near.pieces.map((spot) => at(spot).lit)];
      });
    });
    expect(looks[0]).toEqual(looks[1]);
  });
});
