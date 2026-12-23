import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * What a page must never hold: where, when and how often a fish bites, the
 * answers to puzzles, and the server's own code (CLAUDE.md rule 3). Whatever it
 * imports, anybody can read.
 */
const FOLDERS = ['../', '../../../../packages/shared/src/', '../../../../packages/content/src/'];
const FORBIDDEN =
  /^(?!import type|export type)(?:import|export)\s[^;]*?from\s*'(@fishly\/server[^']*|@fishly\/content\/secret|[^']*\/secret(?:\/[^']*)?(?:\.ts)?)'/gm;

describe('the page', () => {
  it('imports nothing of the secret half or of the server', () => {
    const found: string[] = [];
    for (const folder of FOLDERS) {
      const root = fileURLToPath(new URL(folder, import.meta.url));
      for (const file of readdirSync(root, { recursive: true, encoding: 'utf8' })) {
        const name = file.replaceAll('\\', '/');
        if (!/\.tsx?$/.test(name) || /\.test\.ts$/.test(name)) continue;
        // The secret half itself.
        if (folder.includes('content') && /^(secret\.ts|secret\/|check|validate)/.test(name))
          continue;
        const text = readFileSync(`${root}${name}`, 'utf8');
        for (const [, wanted] of text.matchAll(FORBIDDEN))
          found.push(`${folder}${name}: ${wanted}`);
      }
    }
    expect(found).toEqual([]);
  });
});
