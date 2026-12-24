import { BIRD } from '@fishly/content';
import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import type { ModelLibrary } from '../models/ModelLibrary';
import { lookWaits } from '../ui/BirdPanel';
import { BirdFigure } from './BirdFigure';
import { BIRD_PROBLEMS, DIVE_ENDS, nameOfBird, restWords } from './birdWords';

/** What the pixel font can draw. */
const DRAWABLE = /^[ -~]+$/;

describe('what is said of the bird', () => {
  it('fits a phone and the pixel font, whatever it is called', () => {
    const longest = [...BIRD.names].sort((a, b) => b.length - a.length)[0] ?? '';
    for (const name of [longest, nameOfBird(null)]) {
      for (const words of [...Object.values(BIRD_PROBLEMS), ...Object.values(DIVE_ENDS)]) {
        expect(words(name)).toMatch(DRAWABLE);
        expect(words(name).length).toBeLessThanOrEqual(80);
      }
    }
  });

  it('says how rested it is, and what a plumage still asks for', () => {
    expect(restWords({ left: 6 }, 6)).toBe('Rested, and looking at the water');
    expect(restWords({ left: 4 }, 6, 1.2)).toBe('Good for 4 of 6 dives. One more in 2 min');
    expect(restWords({ left: 0 }, 6, 0)).toBe('Wants to be left alone. One more in 1 min');
    const [plain, fog, brass] = BIRD.looks;
    if (!plain || !fog || !brass) throw new Error('It has too few plumages');
    expect(lookWaits(plain, 0, 0)).toBe('');
    expect(lookWaits(fog, 900, 0)).toBe('For 40 fish brought up: 40');
    expect(lookWaits(brass, 0, 3)).toBe('For 5 kinds from Off the Top: 3');
  });
});

it('drops, stays under, and comes home, with a tail in its bill if nobody called it', () => {
  const models = {
    spawn: (name: string) => Object.assign(new THREE.Group(), { name }),
  } as unknown as ModelLibrary;
  const figure = new BirdFigure(models);
  figure.wear('harbour');
  const perch = { x: 0, y: 1, z: 0, facing: 0 };
  const seen = (): string | undefined => figure.root.children.find(({ visible }) => visible)?.name;
  let now = 0;
  const pass = (seconds: number): void => {
    for (const end = now + seconds; now < end; now += 1 / 60)
      figure.update(now, perch, false, () => {});
  };
  pass(0.1);
  expect(figure.isHome).toBe(true);
  figure.leave();
  figure.drop(6, 0, 3, now);
  pass(0.3);
  expect(seen()).toBe('plummet-dives');
  pass(0.4);
  expect(figure.isUnder).toBe(true);
  expect(seen()).toBeUndefined();
  figure.goHome(now, true);
  pass(0.4);
  expect(['plummet-up', 'plummet-down']).toContain(seen());
  pass(0.7);
  expect(seen()).toBe('plummet-full');
  expect(figure.root.position.toArray()).toEqual([0, 1, 0]);
  pass(6);
  expect(seen()).not.toBe('plummet-full');
});
