import { describe, expect, it } from 'vitest';
import { Bindings, KEY_ACTIONS } from './bindings';

describe('the keys one can change', () => {
  it('leaves every key as it was until one is chosen', () => {
    const keys = new Bindings();
    for (const { code } of KEY_ACTIONS) expect(keys.meant(code)).toBe(code);
    expect(keys.meant('Digit1')).toBe('Digit1');
  });

  it('reads a new key as the old one, and lets the old one do nothing', () => {
    const keys = new Bindings();
    expect(keys.bind('KeyE', 'KeyK')).toBeUndefined();
    expect(keys.meant('KeyK')).toBe('KeyE');
    expect(keys.meant('KeyE')).toBeUndefined();
    expect(keys.name('KeyE')).toBe('K');
  });

  it('never has two things on one key: they change places', () => {
    const keys = new Bindings();
    expect(keys.bind('KeyE', 'Space')).toBe('Space');
    expect(keys.meant('Space')).toBe('KeyE');
    expect(keys.meant('KeyE')).toBe('Space');
    expect(new Set(KEY_ACTIONS.map(({ code }) => keys.keyOf(code))).size).toBe(KEY_ACTIONS.length);
  });

  it('keeps what was chosen, and puts all back', () => {
    const keys = new Bindings();
    keys.bind('KeyI', 'Comma');
    const again = new Bindings();
    again.read(keys.text());
    expect(again.name('KeyI')).toBe(',');
    again.reset();
    expect(again.isChanged).toBe(false);
  });

  it('takes nothing from a damaged store', () => {
    for (const stored of ['nonsense', '{"KeyE":"KeyH"}', '{"KeyE":"Escape"}', '[1]']) {
      const keys = new Bindings();
      keys.read(stored);
      expect(keys.isChanged).toBe(false);
    }
  });

  it('gives no action the keys that work the page', () => {
    const keys = new Bindings();
    for (const code of ['Enter', 'Escape', 'Tab', 'Digit1', 'ShiftLeft', 'ArrowUp']) {
      keys.bind('KeyE', code);
      expect(keys.keyOf('KeyE')).toBe('KeyE');
    }
  });
});
