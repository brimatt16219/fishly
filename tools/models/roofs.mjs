// Writes the colour each tall model has from above, for the maps in the game:
// `node tools/models/roofs.mjs`. `footprints.mjs` runs it as well.
// It also writes the colours of the ground of the big islands, `grounds.json`, by its height.
//
// A roof is the colour that most of what faces up in the upper half of the model
// has, as red, green and blue in hexadecimal. The maps give a house the one of
// their few roof colours that is nearest to it (`apps/client/src/map/things.ts`).

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const models = path.join(root, 'apps', 'client', 'public', 'models');
const outPath = path.join(root, 'apps', 'client', 'src', 'map', 'roofs.json');
const groundsPath = path.join(root, 'apps', 'client', 'src', 'map', 'grounds.json');
/** Lower than this, in metres, or smaller in square metres, a map draws nothing of it. */
const LEAST_TALL = 1.6;
const LEAST_WIDE = 2.5;
/** Ground within so many metres of height is one level; and less of it, in square metres, is no level. */
const LEVEL = 0.12;
const LEAST_GROUND = 40;

const catalog = JSON.parse(readFileSync(path.join(models, 'catalog.json'), 'utf8'));
const KINDS = {
  5120: Int8Array,
  5121: Uint8Array,
  5122: Int16Array,
  5123: Uint16Array,
  5125: Uint32Array,
  5126: Float32Array,
};
const SIZES = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const files = new Map();

/** A file of models: its description, and a way to read the numbers of any part of it. */
function read(file) {
  const known = files.get(file);
  if (known) return known;
  const bytes = readFileSync(path.join(models, file));
  const words = bytes.readUInt32LE(12);
  const told = JSON.parse(bytes.subarray(20, 20 + words).toString('utf8'));
  const data = 28 + words;
  const numbers = (index) => {
    const {
      bufferView,
      byteOffset = 0,
      componentType,
      count,
      type,
      normalized,
    } = told.accessors[index];
    const view = told.bufferViews[bufferView];
    const Kind = KINDS[componentType];
    const wide = SIZES[type];
    const stride = view.byteStride ?? wide * Kind.BYTES_PER_ELEMENT;
    const most = normalized ? 2 ** (Kind.BYTES_PER_ELEMENT * 8) - 1 : 1;
    const at = data + (view.byteOffset ?? 0) + byteOffset;
    return Array.from({ length: count }, (_, i) => {
      const from = bytes.byteOffset + at + i * stride;
      const one = new Kind(bytes.buffer.slice(from, from + wide * Kind.BYTES_PER_ELEMENT));
      return Array.from(one, (value) => value / most);
    });
  };
  const made = { told, numbers };
  files.set(file, made);
  return made;
}

/** Light as a model file has it, as a screen has it. */
const onScreen = (light) =>
  Math.round(255 * (light <= 0.0031308 ? light * 12.92 : 1.055 * light ** (1 / 2.4) - 0.055));

/** Each triangle of a model by its height, its colour and how much of the ground it covers, seen from above. */
function* facesOf({ group, variants: [first] }) {
  const { told, numbers } = read(catalog.packs[group].file ?? catalog.packs[group]);
  const node = told.nodes.find(({ name }) => name === first.node);
  if (node?.mesh === undefined) return;
  for (const { attributes, indices } of told.meshes[node.mesh].primitives) {
    if (attributes.COLOR_0 === undefined) continue;
    const spots = numbers(attributes.POSITION);
    const colours = numbers(attributes.COLOR_0);
    const corners = indices === undefined ? spots.map((_, i) => [i]) : numbers(indices);
    for (let i = 0; i + 2 < corners.length; i += 3) {
      const [a, b, c] = [corners[i][0], corners[i + 1][0], corners[i + 2][0]];
      const [p, q, r] = [spots[a], spots[b], spots[c]];
      const covers = Math.abs((q[0] - p[0]) * (r[2] - p[2]) - (r[0] - p[0]) * (q[2] - p[2])) / 2;
      const colour = colours[a]
        .slice(0, 3)
        .map((light) => onScreen(light).toString(16).padStart(2, '0'))
        .join('');
      const heights = [p[1], q[1], r[1]];
      yield {
        y: (p[1] + q[1] + r[1]) / 3,
        isFlat: Math.max(...heights) - Math.min(...heights) < 0.01,
        colour,
        covers,
      };
    }
  }
}

const most = (seen) => [...seen].sort((a, b) => b[1] - a[1])[0]?.[0];

function roofOf(model) {
  const [first] = model.variants;
  const half = (first.min[1] + first.max[1]) / 2;
  const seen = new Map();
  for (const { y, colour, covers } of facesOf(model)) {
    if (y >= half) seen.set(colour, (seen.get(colour) ?? 0) + covers);
  }
  return most(seen);
}

/** Ground that is blue in the evening light of its island, and on a chart would be taken for water: the moss it is made of. */
const ON_A_CHART = { '2f4f68': '376a58', '36437c': '54548c' };

/**
 * Each level of a ground, the lowest first: its height, the colour of the most of what lies flat
 * there, and how much there is of it in square metres. Its patches and ways lie a finger's breadth higher and count for the same level.
 */
function groundOf(model) {
  const levels = [];
  const flat = [...facesOf(model)].filter(({ isFlat, y }) => isFlat && y > 0);
  for (const { y, colour, covers } of flat.sort((a, b) => a.y - b.y)) {
    const last = levels.at(-1);
    const level = last && y - last.y < LEVEL ? last : { y, all: 0, seen: new Map() };
    if (level !== last) levels.push(level);
    level.all += covers;
    level.seen.set(colour, (level.seen.get(colour) ?? 0) + covers);
  }
  return levels
    .filter(({ all }) => all >= LEAST_GROUND)
    .map(({ y, all, seen }) => [
      Math.round(y * 100) / 100,
      ON_A_CHART[most(seen)] ?? most(seen),
      Math.round(all),
    ]);
}

const roofs = {};
for (const model of [...catalog.models].sort((a, b) => a.name.localeCompare(b.name))) {
  const [{ min, max }] = model.variants;
  const isIndoors = model.group.startsWith('inside-');
  if (model.sits === 'joint' || model.name.startsWith('isle-') || isIndoors) continue;
  if (max[1] - min[1] < LEAST_TALL || (max[0] - min[0]) * (max[2] - min[2]) < LEAST_WIDE) continue;
  const roof = roofOf(model);
  if (roof) roofs[model.name] = roof;
}
writeFileSync(outPath, `${JSON.stringify(roofs, null, 2)}\n`);
console.log(
  `Roofs of ${Object.keys(roofs).length} models written to ${path.relative(root, outPath)}`,
);

// The ground of a big island comes in parts, each in a file of its own (`tools/models/big_ground.py`).
const grounds = {};
for (const model of catalog.models) {
  if (model.group !== model.name.replace(/^isle-/, 'islet-')) continue;
  const levels = groundOf(model);
  if (levels.length > 0) grounds[model.name] = levels;
}
const lines = Object.entries(grounds)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([name, levels]) => `  ${JSON.stringify(name)}: ${JSON.stringify(levels)}`);
writeFileSync(groundsPath, `{\n${lines.join(',\n')}\n}\n`);
console.log(`Grounds of ${lines.length} models written to ${path.relative(root, groundsPath)}`);
