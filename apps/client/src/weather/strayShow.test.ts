import { STRAYS } from '@fishly/content';
import { strayAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { type StrayFrame, StrayShow } from './StrayShow';

const TIME = 1_800_000_000;
const [first] = STRAYS.weathers;
if (!first) throw new Error('No stray weathers');

const camera = new THREE.OrthographicCamera(-20, 20, 12, -12, 0.1, 200);
const frame = (player: { x: number; z: number }, now: number, isOut = true): StrayFrame => ({
  now,
  delta: 0.05,
  seconds: now,
  player,
  isOut,
  share: 1,
  camera,
  distance: 60,
  pixelsPerMetre: 16,
  light: new THREE.Color(1, 1, 1),
});
const drawn = (show: StrayShow): number => show.group.children.filter((one) => one.visible).length;

describe('the stray weathers on the page', () => {
  it('are nowhere before the room has said the time', () => {
    const show = new StrayShow(() => {});
    show.hear(0, 1);
    show.update(frame({ x: 0, z: 0 }, 1));
    expect(show.spots).toEqual([]);
    expect(drawn(show)).toBe(0);
  });

  it('are where the room has them, and wander on between its words', () => {
    const show = new StrayShow(() => {});
    show.hear(TIME, 100);
    show.update(frame({ x: 0, z: 0 }, 130));
    expect(show.spots).toHaveLength(4);
    show.spots.forEach((spot, i) => {
      const stray = STRAYS.weathers[i];
      if (!stray) throw new Error('One too many');
      const at = strayAt(STRAYS, stray, TIME + 30);
      expect(Math.hypot(spot.x - at.x, spot.z - at.z)).toBeLessThan(0.1);
    });
  });

  it('are drawn near by alone, and greet a boat once each time it comes under them', () => {
    const said: string[] = [];
    const show = new StrayShow((words) => said.push(words));
    show.hear(TIME, 100);
    const at = strayAt(STRAYS, first, TIME);
    const under = { x: at.x, z: at.z };
    const beside = { x: at.x + STRAYS.radius + 10, z: at.z };
    show.update(frame(beside, 100));
    expect(drawn(show)).toBeGreaterThan(0);
    expect(said).toEqual([]);
    show.update(frame(under, 100.1));
    show.update(frame(under, 100.2));
    expect(said).toEqual([first.words]);
    show.update(frame(beside, 100.3));
    show.update(frame(under, 100.4));
    expect(said).toHaveLength(2);
    // Inside a house there is no weather.
    show.update(frame(under, 100.5, false));
    expect(drawn(show)).toBe(0);
  });
});
