import { MOTHS } from '@fishly/content';
import { type MothSeen, mothAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { Moths } from './Moths';

const [lamp] = MOTHS.lamps;
if (!lamp) throw new Error('No lamps');
const PLAYER = new THREE.Vector3(lamp.x, 1, lamp.z);

function moths(isBuilt: () => boolean = () => true): Moths {
  const models = {
    has: isBuilt,
    holds: isBuilt,
    spawn: () => new THREE.Group(),
  } as unknown as ModelLibrary;
  return new Moths({
    rules: MOTHS,
    models,
    sparks: { howMany: () => 0 } as unknown as Sparks,
    sound: () => undefined,
    groundAt: () => 1,
    hasNet: () => true,
    facing: () => 0,
    swing: () => undefined,
    swingOther: () => undefined,
    whereIs: () => undefined,
    ask: () => undefined,
  });
}

describe('the moths on the page', () => {
  afterEach(() => void vi.restoreAllMocks());

  const seen: MothSeen = { id: '1', kind: 'paper', seed: 41, ago: 12 };
  /** How far the page has it from where the room has it, `later` seconds after it was told. */
  const off = (page: Moths, later: number): number => {
    const [drawn] = page.about;
    const real = mothAt(MOTHS, seen, seen.ago + later);
    if (!drawn) throw new Error('Not drawn');
    return Math.hypot(drawn.x - real.x, drawn.z - real.z);
  };

  it('are where the room has them, though it told of them before the first frame', () => {
    const now = vi.spyOn(performance, 'now').mockReturnValue(5000);
    const page = moths();
    page.hear([seen], true);
    // The first frame comes three seconds later, as while the world is built.
    now.mockReturnValue(8000);
    page.update(8, 0.016, PLAYER);
    expect(off(page, 3)).toBeLessThan(0.01);
  });

  it('are so too when their models came after the news', () => {
    const now = vi.spyOn(performance, 'now').mockReturnValue(5000);
    let isBuilt = false;
    const page = moths(() => isBuilt);
    page.hear([seen], true);
    now.mockReturnValue(9000);
    isBuilt = true;
    page.update(4, 0.016, PLAYER);
    expect(off(page, 4)).toBeLessThan(0.01);
  });
});
