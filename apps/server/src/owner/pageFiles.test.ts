import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { pageHtml, readPageFiles } from './pageFiles.ts';

const CLIENT = fileURLToPath(new URL('../../../client/', import.meta.url));

describe("the owner's page as it is served", () => {
  it('has every file its code asks for, and no types left in them', () => {
    const files = readPageFiles();
    for (const [name, { type, text }] of files) {
      if (!type.startsWith('text/javascript')) continue;
      for (const [, wanted = ''] of text.matchAll(
        /^\s*(?:import|export)\s[^;]*?from '([^']+)'/gm,
      )) {
        expect(wanted, `${name} asks for`).toMatch(/^\..+\.js$/);
        expect(files.has(path.posix.join(path.posix.dirname(name), wanted)), wanted).toBe(true);
      }
    }
    expect([...files.keys()]).toContain('owner/page.js');
    expect(pageHtml('/game/owner')).toContain('src="/game/owner/code/owner/page.js"');
  });

  it('is no part of the game, whose code anybody can read', () => {
    const walk = (folder: string): string[] =>
      readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
        const at = path.join(folder, entry.name);
        if (entry.isDirectory()) return entry.name === 'owner' ? [] : walk(at);
        return /\.(ts|css|html)$/.test(entry.name) ? [at] : [];
      });
    for (const file of [...walk(path.join(CLIENT, 'src')), path.join(CLIENT, 'index.html')]) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/['"/]owner(\/|['"])/);
    }
    // Nor do the settings of the page's host, which reads /game/owner as any other address of the server.
    expect(readFileSync(path.join(CLIENT, 'vercel.json'), 'utf8')).not.toContain('owner');
  });
});
