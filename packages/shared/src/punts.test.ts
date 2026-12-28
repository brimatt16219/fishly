import { PUNTS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  isOpenCloud,
  nearLadder,
  type PuntDrift,
  puntFits,
  puntId,
  puntIndex,
  puntStep,
  readPuntRequest,
  sheetFor,
} from './punts.ts';

/** Goes for so many seconds, always pushed towards a spot. */
function poleTo(from: PuntDrift, to: { x: number; z: number }, seconds: number): PuntDrift {
  let at = from;
  for (let step = 0; step < seconds * PUNTS.steps; step++)
    at = puntStep(PUNTS, at, { x: to.x - at.x, z: to.z - at.z });
  return at;
}
const afloat = ({ x, z, facing }: { x: number; z: number; facing: number }): PuntDrift => ({
  x,
  z,
  vx: 0,
  vz: 0,
  facing,
});

/** Every spot a punt can come to from the jetty, on a grid of half metres. */
function reached(): { x: number; z: number }[] {
  const start = PUNTS.moors[0];
  const seen = new Set<string>();
  const out: { x: number; z: number }[] = [];
  const next: [number, number][] = [[0, 0]];
  for (let at = next.pop(); at; at = next.pop()) {
    const [i, j] = at;
    const key = `${i},${j}`;
    if (seen.has(key) || !start) continue;
    seen.add(key);
    const spot = { x: start.x + i / 2, z: start.z + j / 2 };
    if (!puntFits(PUNTS, spot)) continue;
    out.push(spot);
    next.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
  }
  return out;
}

describe('the punts of the sea of clouds', () => {
  it('lie clear of the jetty and of one another, within reach of the ladder', () => {
    for (const [i, moor] of PUNTS.moors.entries()) {
      expect(puntFits(PUNTS, moor)).toBe(true);
      expect(nearLadder(PUNTS, moor)).toBe(true);
      for (const other of PUNTS.moors.slice(i + 1))
        expect(Math.hypot(moor.x - other.x, moor.z - other.z)).toBeGreaterThan(PUNTS.body.beam);
    }
    expect(isOpenCloud(PUNTS, PUNTS.off)).toBe(false);
  });

  it('can come to every sheet, and to the chimney', () => {
    const spots = reached();
    const wanted = [
      ...PUNTS.sheets.spots.map(({ x, z }) => ({ x, z, reach: PUNTS.sheets.reach })),
      { ...PUNTS.chimney, reach: 4.5 },
    ];
    for (const { x, z, reach } of wanted)
      expect(spots.some((spot) => Math.hypot(spot.x - x, spot.z - z) < reach - 0.5)).toBe(true);
  });

  it('go no faster than they may, lose their way, and turn to where they go', () => {
    const { middle, speed } = PUNTS;
    let at = afloat({ x: PUNTS.chimney.x, z: PUNTS.chimney.z + 6, facing: 0 });
    for (let step = 0; step < PUNTS.steps; step++) at = puntStep(PUNTS, at, { x: -5, z: 0 });
    const pace = Math.hypot(at.vx, at.vz);
    expect(pace).toBeLessThanOrEqual(speed + 0.01);
    expect(pace).toBeGreaterThan(speed * 0.4);
    expect(Math.sin(at.facing)).toBeLessThan(-0.7);
    for (let step = 0; step < PUNTS.steps * 8; step++) at = puntStep(PUNTS, at, { x: 0, z: 0 });
    expect(Math.hypot(at.vx, at.vz)).toBeLessThan(PUNTS.still);
    expect(Math.hypot(at.x - middle.x, at.z - middle.z)).toBeLessThanOrEqual(PUNTS.radius);
  });

  it('never go through an isle or out of the cloud, whichever way they are pushed', () => {
    for (const moor of PUNTS.moors)
      for (let turn = 0; turn < 16; turn++) {
        const way = (turn / 16) * Math.PI * 2;
        const to = {
          x: PUNTS.middle.x + Math.sin(way) * 200,
          z: PUNTS.middle.z + Math.cos(way) * 200,
        };
        expect(puntFits(PUNTS, poleTo(afloat(moor), to, 40))).toBe(true);
      }
  });

  it('are known by their ids', () => {
    expect(puntIndex(PUNTS, puntId(PUNTS, 2))).toBe(2);
    expect(puntIndex(PUNTS, puntId(PUNTS, PUNTS.moors.length))).toBeUndefined();
    expect(puntIndex(PUNTS, undefined)).toBeUndefined();
  });
});

describe('the sheets', () => {
  const record = { quest: PUNTS.sheets.quest, step: 0, count: 0, done: false };
  it('lie out one after another, for whoever has the errand', () => {
    expect(sheetFor(PUNTS, [])).toBeUndefined();
    expect(sheetFor(PUNTS, [record])).toMatchObject({ ...PUNTS.sheets.spots[0], index: 0 });
    expect(sheetFor(PUNTS, [{ ...record, count: 3 }])?.index).toBe(3);
    expect(sheetFor(PUNTS, [{ ...record, step: 1 }])).toBeUndefined();
    expect(sheetFor(PUNTS, [{ ...record, done: true }])).toBeUndefined();
  });
});

describe('what a page may ask', () => {
  it('is read, and nothing else', () => {
    expect(readPuntRequest({ type: 'in' })).toEqual({ type: 'in' });
    expect(readPuntRequest({ type: 'in', punt: 1 })).toEqual({ type: 'in', punt: 1 });
    const helm = { type: 'helm', x: 1, z: 2, vx: 0, vz: 0, facing: 1 };
    expect(readPuntRequest({ ...helm, more: 1 })).toEqual(helm);
    expect(readPuntRequest({ ...helm, x: Number.NaN })).toBeUndefined();
    expect(readPuntRequest({ type: 'fly' })).toBeUndefined();
    expect(readPuntRequest(null)).toBeUndefined();
  });
});
