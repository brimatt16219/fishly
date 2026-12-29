import { describe, expect, it } from 'vitest';
import { facingOn, northOn, onMap, spotAt, TURNS, toRim, turnStep, viewOn } from './view';

const SIZE = { width: 101, height: 101, scale: 2 };
const at = { x: 40, z: -300 };

describe('the view of a map', () => {
  it('has east on the right and south below, seen from above, while north is up', () => {
    const view = viewOn(at, { ...SIZE, turn: 0 });
    expect(onMap(view, at)).toEqual({ x: 50, y: 50 });
    expect(onMap(view, { x: 50, z: -300 })).toEqual({ x: 70, y: 50 });
    expect(onMap(view, { x: 40, z: -290 })).toEqual({ x: 50, y: 70 });
  });

  it('has at the top what the camera looks at, however far it has gone round', () => {
    for (let turn = 0; turn < TURNS; turn++) {
      const yaw = (turn / TURNS) * 2 * Math.PI;
      const ahead = { x: at.x - Math.sin(yaw) * 20, z: at.z - Math.cos(yaw) * 20 };
      const { x, y } = onMap(viewOn(at, { ...SIZE, turn: turnStep(yaw) }), ahead);
      expect(Math.abs(x - 50)).toBeLessThanOrEqual(1);
      expect(Math.abs(y - 10)).toBeLessThanOrEqual(1);
    }
  });

  it('finds the spot under a pixel again', () => {
    for (const turn of [0, 5, 8, 33]) {
      const view = viewOn(at, { ...SIZE, turn });
      expect(onMap(view, spotAt(view, { x: 12, y: 80 }))).toEqual({ x: 12, y: 80 });
    }
  });

  it('counts the steps of a turn round and round', () => {
    expect(turnStep(Math.PI / 4)).toBe(TURNS / 8);
    expect(turnStep(-Math.PI / 4)).toBe(TURNS - TURNS / 8);
    expect(turnStep(2 * Math.PI)).toBe(0);
  });

  it('puts the N where north is', () => {
    const north = (turn: number) => northOn(viewOn(at, { ...SIZE, turn }), 6);
    expect(north(0)).toEqual({ x: 50, y: 6 });
    // The camera as the game begins: south is to the lower left, so north is to the upper right.
    expect(north(TURNS / 8)).toEqual({ x: 94, y: 6 });
    expect(north(TURNS / 2)).toEqual({ x: 50, y: 94 });
  });

  it('brings to the rim only what is beyond it', () => {
    expect(toRim(SIZE, { x: 60, y: 20 }, 5)).toEqual({ x: 60, y: 20, isOut: false });
    expect(toRim(SIZE, { x: 500, y: 50 }, 5)).toEqual({ x: 95, y: 50, isOut: true });
  });

  it('turns the arrow with the map', () => {
    // Facing +z is down with north up, and up once the camera has gone half round.
    expect(facingOn(0, 0, 32)).toBe(0);
    expect(facingOn(0, TURNS / 2, 32)).toBe(16);
    expect(facingOn(Math.PI / 2, 0, 32)).toBe(8);
  });
});
