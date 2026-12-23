import { readFileSync } from 'node:fs';
import { ROOM } from '@fishly/shared';
import { expect, it } from 'vitest';

/** Channels that only the page speaks on. */
const NEVER_HEARD: readonly string[] = ['act', 'clock', 'isle'];

// A message nobody listens for is dropped without a word, and no type says so.
it('listens on every channel the room speaks on', () => {
  const source = readFileSync(new URL('./Connection.ts', import.meta.url), 'utf8');
  const heard = Object.keys(ROOM).filter((channel) => source.includes(`on(ROOM.${channel},`));
  expect(heard).toEqual(Object.keys(ROOM).filter((channel) => !NEVER_HEARD.includes(channel)));
});
