import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * The files of the owner's page. Its code lies with the page's
 * (`apps/client/src/owner`), so that it is checked with it and uses the same
 * font, frames and pictures, but nothing in the game's page imports it: were
 * it built and put on the web with the rest, anybody could find it. So the
 * game server hands it out, to the owner alone, a file at a time as a browser
 * loads modules, with the types taken out as Node does for the server itself.
 */

const CLIENT = fileURLToPath(new URL('../../../client/src/', import.meta.url));
/** What it may import from outside that folder, and under which name it is served. */
const SHARED: Readonly<Record<string, { file: string; name: string }>> = {
  '@fishly/shared/word': {
    file: fileURLToPath(new URL('../../../../packages/shared/src/word.ts', import.meta.url)),
    name: 'shared/word.js',
  },
};

const ENTRY = 'owner/page.js';
const STYLE = 'owner/page.css';

export interface PageFile {
  type: string;
  text: string;
}

/** The name of a module in an `import` or `export ... from`, at the start of a line. */
const IMPORTS = /^(\s*(?:import|export)\s[^;'"]*?from\s*|\s*import\s*)(['"])([^'"]+)\2/gm;

/** Reads the page's code from its entry on, by the names it is served under. */
export function readPageFiles(): Map<string, PageFile> {
  const files = new Map<string, PageFile>();
  files.set(STYLE, {
    type: 'text/css; charset=utf-8',
    text: readFileSync(path.join(CLIENT, STYLE), 'utf8'),
  });
  const waiting = [{ name: ENTRY, file: path.join(CLIENT, 'owner/page.ts') }];
  for (let next = waiting.pop(); next; next = waiting.pop()) {
    const { name, file } = next;
    if (files.has(name)) continue;
    const folder = path.posix.dirname(name);
    const text = stripTypeScriptTypes(readFileSync(file, 'utf8')).replace(
      IMPORTS,
      (_whole, before: string, quote: string, wanted: string) => {
        const shared = SHARED[wanted];
        const target = shared?.name ?? `${path.posix.join(folder, wanted)}.js`;
        // Anything else would be code of the game that has no business here, or a package.
        if (!shared && (!wanted.startsWith('.') || target.startsWith('..'))) {
          throw new Error(`The owner's page cannot import ${wanted}, as ${name} does`);
        }
        waiting.push({
          name: target,
          file: shared?.file ?? path.join(CLIENT, target.replace(/\.js$/, '.ts')),
        });
        const from = path.posix.relative(folder, target);
        return `${before}${quote}${from.startsWith('.') ? from : `./${from}`}${quote}`;
      },
    );
    files.set(name, { type: 'text/javascript; charset=utf-8', text });
  }
  return files;
}

/** The page itself. `base` is its own address, on the page's side of the host. */
export const pageHtml = (base: string): string => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Fishly: the owner's desk</title>
    <link rel="stylesheet" href="${base}/code/${STYLE}" />
    <script type="module" src="${base}/code/${ENTRY}"></script>
  </head>
  <body></body>
</html>
`;
