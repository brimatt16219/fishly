import { LAMP_ROUND } from '@fishly/content';
import type { LampRequest } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { LampShow } from './LampShow';

function setUp(knowsTenth = false) {
  const asked: LampRequest[] = [];
  const heard: string[] = [];
  const announced: string[][] = [];
  const show = new LampShow({
    models: { spawn: () => new THREE.Object3D() } as unknown as ModelLibrary,
    sparks: { add: () => undefined, share: 1 } as unknown as Sparks,
    playAt: (effect) => heard.push(effect),
    play: (effect) => heard.push(effect),
    say: () => undefined,
    announce: (heading, title, lines) => announced.push([heading, title, ...lines]),
    ask: (request) => asked.push(request),
    knowsTenth: () => knowsTenth,
  });
  const at = { x: LAMP_ROUND.start.x, z: LAMP_ROUND.start.z };
  const frame = (seconds: number, bits = 0) => show.update(seconds, bits, at, at, undefined);
  return { show, asked, heard, announced, frame };
}
const ROUND = { type: 'round', left: 24, whole: 24, since: 0 } as const;

describe('the round of the old lamps, as the page has it', () => {
  it('takes the pole and puts it down, by the same button', () => {
    const { show, asked, frame } = setUp();
    frame(1);
    show.take();
    show.hear({ ...ROUND, lit: [] });
    expect(show.carries).toBe(true);
    show.take();
    expect(asked).toEqual([{ type: 'take' }, { type: 'leave' }]);
    show.hear({ type: 'out', lit: 0, put: true });
    expect(show.carries).toBe(false);
  });

  it('counts the seconds and the lamps, and names the next', () => {
    const { show, frame } = setUp();
    frame(1);
    show.hear({ ...ROUND, lit: [1] });
    frame(5.5);
    expect(show.goal).toBe('Flame 20  Lamps 1/9  Next: on the market street');
    expect(show.at?.x).toBe(LAMP_ROUND.lamps[0]?.x);
    // Every one of them lit, and the last word of the room still on its way.
    show.hear({ ...ROUND, lit: LAMP_ROUND.lamps.map((_, i) => i) });
    expect(show.at).toBeUndefined();
  });

  it('offers the lamp that nobody counts to whoever has found it', () => {
    for (const knows of [false, true]) {
      const { show, frame } = setUp(knows);
      frame(1);
      expect(show.open).toEqual([]);
      show.hear({ ...ROUND, lit: [] });
      expect(show.open).toHaveLength(LAMP_ROUND.lamps.length + (knows ? 1 : 0));
    }
  });

  it('lets a lamp catch as it is lit, but not those that burnt already', () => {
    const { show, heard, frame } = setUp();
    frame(1, 0b10);
    expect(heard).toEqual([]);
    frame(2, 0b11);
    expect(heard).toEqual(['lampCatch']);
    expect(show.spots).toHaveLength(2);
    expect(show.isLit).toBe(false);
    frame(3, 2 ** LAMP_ROUND.lamps.length - 1);
    expect(show.isLit).toBe(true);
  });

  it('says what a round brought, and how long until the next wage', () => {
    const { show, announced, frame } = setUp();
    frame(1);
    show.hear({ type: 'done', seconds: 71.3, coins: 90, xp: 70, quick: true });
    show.hear({ type: 'done', seconds: 83, coins: 0, xp: 0, quick: false, best: 71.3, rest: 18 });
    expect(announced[0]).toEqual([
      'A quick round',
      'Nine lamps, 1:11',
      '90 coins and 70 XP',
      'Fish bite sooner while they burn',
    ]);
    expect(announced[1]?.[2]).toBe('The next wage is in 18 min');
  });
});
