import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, it } from 'vitest';
import { TITLES } from './hidden.ts';
import type { Title } from './types.ts';

/** Every list of titles that a file here gives away, by its name. */
async function lists(): Promise<[name: string, titles: readonly Title[]][]> {
  const files = readdirSync(import.meta.dirname, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
    .map((file) => path.join(import.meta.dirname, file))
    .filter((file) => /export const \w+_TITLES\b/.test(readFileSync(file, 'utf8')));
  const all = await Promise.all(files.map((file) => import(pathToFileURL(file).href)));
  return all.flatMap((found: Record<string, unknown>) =>
    Object.entries(found).flatMap(([name, value]): [string, readonly Title[]][] =>
      name.endsWith('_TITLES') && Array.isArray(value) ? [[name, value]] : [],
    ),
  );
}

// Two branches that both add a list here have lost one of them in the joining before.
it('has every title that a place, a hunt or a tale gives, and each of them once', async () => {
  const ids = TITLES.map(({ id }) => id);
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  const missing = (await lists()).flatMap(([name, titles]) =>
    titles.filter(({ id }) => !ids.includes(id)).map(({ id }) => `${name}: ${id}`),
  );
  expect(missing).toEqual([]);
});
