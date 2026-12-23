import { describe, expect, it } from 'vitest';
import { Keys } from './Keys';

type Hear = (event: { code: string; repeat: boolean }) => void;

/**
 * A window with a panel in it that may keep keys to itself, as every panel
 * here does while it is open. An event goes down from the window to the panel
 * and then back up, unless the panel stops it there.
 */
function page() {
  const down: [string, Hear][] = [];
  const up: [string, Hear][] = [];
  const target = {
    addEventListener: (type: string, hear: Hear, onWayDown = false) =>
      (onWayDown ? down : up).push([type, hear]),
  };
  const panel = { isOpen: false };
  const send = (type: string, code = ''): void => {
    const listeners = panel.isOpen ? down : [...down, ...up];
    for (const [heard, hear] of listeners) if (heard === type) hear({ code, repeat: false });
  };
  return { keys: new Keys(target as unknown as Window), panel, send };
}

describe('the keys held', () => {
  it('are held until they are let go, and pressed once', () => {
    const { keys, send } = page();
    send('keydown', 'KeyW');
    expect([keys.isHeld('KeyW'), keys.wasPressed('KeyW')]).toEqual([true, true]);
    keys.endFrame();
    expect([keys.isHeld('KeyW'), keys.wasPressed('KeyW')]).toEqual([true, false]);
    send('keyup', 'KeyW');
    expect(keys.isHeld('KeyW')).toBe(false);
  });

  it('are let go while a panel is open too, or a player would walk off as it shuts', () => {
    const { keys, panel, send } = page();
    send('keydown', 'KeyW');
    panel.isOpen = true;
    send('keyup', 'KeyW');
    expect(keys.isHeld('KeyW')).toBe(false);
  });

  it('are not those pressed in a panel', () => {
    const { keys, panel, send } = page();
    panel.isOpen = true;
    send('keydown', 'KeyW');
    expect([keys.isHeld('KeyW'), keys.wasPressed('KeyW')]).toEqual([false, false]);
  });

  it('are all let go as the window loses the keys', () => {
    const { keys, send } = page();
    send('keydown', 'KeyW');
    send('blur');
    expect(keys.isHeld('KeyW')).toBe(false);
  });
});
