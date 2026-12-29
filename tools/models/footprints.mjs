// Copies the ground each model covers from the model catalogue into the game
// data, so the room can tell where players may walk without loading a model:
// `node tools/models/footprints.mjs`. `pnpm models` runs it after every build.
//
// For each model, and each of its versions, the box that the parts of it a
// person could bump into fit in, seen from above: [lowest x, lowest z,
// highest x, highest z], in metres, before it is turned or scaled. Roofs and
// treetops overhead are left out, and so are character parts, bobbers and the ground.

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const catalogPath = path.join(root, 'apps', 'client', 'public', 'models', 'catalog.json');
const outPath = path.join(root, 'packages', 'content', 'src', 'maps', 'footprints.json');

const round = (value) => Math.round(value * 1000) / 1000;
const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'));
const footprints = {};
for (const model of [...catalog.models].sort((a, b) => a.name.localeCompare(b.name))) {
  const ground = model.name.startsWith('isle-');
  if (model.sits === 'joint' || ground || model.group === 'bobbers') continue;
  // What stands at body height, where the catalogue says; otherwise the whole box.
  footprints[model.name] = model.variants.map((version) =>
    (version.feet ?? [version.min[0], version.min[2], version.max[0], version.max[2]]).map(round),
  );
}
const lines = Object.entries(footprints).map(
  ([name, boxes]) => `  ${JSON.stringify(name)}: ${JSON.stringify(boxes)}`,
);
writeFileSync(outPath, `{\n${lines.join(',\n')}\n}\n`);
console.log(`Footprints of ${lines.length} models written to ${path.relative(root, outPath)}`);

// The colour each tall one has from above, for the maps in the game.
await import('./roofs.mjs');
