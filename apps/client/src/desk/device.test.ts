import { expect, it } from 'vitest';
import { deviceKind } from './NotePanel';

it('tells a phone, a tablet and a computer apart, and nothing finer', () => {
  expect(deviceKind(true, 390)).toBe('phone');
  expect(deviceKind(true, 820)).toBe('tablet');
  expect(deviceKind(false, 390)).toBe('computer');
});
