import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { ToonMaterial } from '../render/toon';
import { CREST_MARKS } from './crestPictures';
import { crestColors, crestOf } from './crests';

/**
 * What wears a guild's crest or colours in the world. A crest there is its
 * symbol of 7 by 7, made of flat squares and not of a picture, so that it is
 * lit, and drawn in whole pixels, like everything round it.
 */

const painted = new ToonMaterial({ vertexColors: true });
/** Off the surface it lies on, so that the two never fight for a pixel. */
export const OFF_SURFACE = 0.012;

const colour = new THREE.Color();

/**
 * A symbol as squares in one colour, `size` metres across, in the middle of
 * the origin and facing +z. Neighbours in a row are one piece.
 */
export function markShape(symbol: string, size: number, color: number): THREE.BufferGeometry {
  const rows = CREST_MARKS[symbol] ?? [];
  const cell = size / 7;
  const corners: number[] = [];
  const index: number[] = [];
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/#+/g)) {
      const left = run.index * cell - size / 2;
      const right = left + run[0].length * cell;
      const top = size / 2 - y * cell;
      const at = corners.length / 3;
      corners.push(left, top - cell, 0, right, top - cell, 0, right, top, 0, left, top, 0);
      index.push(at, at + 1, at + 2, at, at + 2, at + 3);
    }
  });
  return shapeOf(corners, index, color);
}

/** Corners and faces in one colour, facing +z. */
function shapeOf(corners: number[], index: number[], color: number): THREE.BufferGeometry {
  const count = corners.length / 3;
  const shape = new THREE.BufferGeometry();
  const normals = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  colour.setHex(color);
  for (let i = 0; i < count; i++) {
    normals[i * 3 + 2] = 1;
    colour.toArray(colors, i * 3);
  }
  shape.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3));
  shape.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  shape.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  shape.setIndex(index);
  return shape;
}

/** The first colour as a square with the symbol on it in the second. For a plate, a flag or a banner. */
export function crestPlate(crest: string, wide: number, high: number, size: number): THREE.Group {
  const group = new THREE.Group();
  const known = crestOf(crest);
  if (!known) return group;
  const { field, mark } = crestColors(crest);
  const [x, y] = [wide / 2, high / 2];
  const ground = shapeOf([-x, -y, 0, x, -y, 0, x, y, 0, -x, y, 0], [0, 1, 2, 0, 2, 3], field);
  const symbol = new THREE.Mesh(markShape(known.symbol, size, mark), painted);
  symbol.position.z = OFF_SURFACE;
  group.add(new THREE.Mesh(ground, painted), symbol);
  return group;
}

/** Lets go of the shapes made here. Shapes of the library, which others share, stay. */
export function dropCrest(object: THREE.Object3D): void {
  object.removeFromParent();
  object.traverse((child) => {
    if (child instanceof THREE.Mesh && child.material === painted) child.geometry.dispose();
  });
}

/**
 * A copy of a model whose surfaces for a player's colours are painted in a
 * guild's: cream and navy for somebody in none.
 */
export function inColors(models: ModelLibrary, name: string, crest: string): THREE.Group {
  const { field, mark } = crestColors(crest);
  const group = models.spawn(name);
  models.partsOf(name).forEach(({ slot, geometry }, i) => {
    const mesh = group.children[i];
    if ((slot !== 'tint' && slot !== 'trim') || !(mesh instanceof THREE.Mesh)) return;
    const own = geometry.clone();
    const count = own.getAttribute('position').count;
    const colors = new Float32Array(count * 3);
    colour.setHex(slot === 'tint' ? field : mark);
    for (let at = 0; at < count; at++) colour.toArray(colors, at * 3);
    own.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    mesh.geometry = own;
    mesh.material = painted;
  });
  return group;
}

/** The banner of a guild's hall, as `tools/models/guilds.py` hangs it, with the guild's symbol on it. */
export function crestBanner(models: ModelLibrary, crest: string): THREE.Group {
  const banner = inColors(models, 'guild-banner', crest);
  const known = crestOf(crest);
  if (known) {
    const symbol = new THREE.Mesh(markShape(known.symbol, 0.62, crestColors(crest).mark), painted);
    symbol.position.set(0, 0.95, 0.045 + OFF_SURFACE);
    banner.add(symbol);
  }
  return banner;
}

/** The flag at the stern of a boat: a staff, and cloth in three pieces that wave one after another. */
export class CrestFlag {
  readonly object = new THREE.Group();
  private readonly pieces: THREE.Group[] = [];

  constructor(models: ModelLibrary, crest: string) {
    this.object.add(models.spawn('guild-flag-staff'));
    const { field, mark } = crestColors(crest);
    const known = crestOf(crest);
    // Seven squares and a border of one on every side, in pieces of three.
    const cell = 0.08;
    const symbol = known ? (CREST_MARKS[known.symbol] ?? []) : [];
    let hung: THREE.Object3D = this.object;
    for (let piece = 0; piece < 3; piece++) {
      const cloth = new THREE.Group();
      const [ground, drawn]: [number[], number[]] = [[], []];
      const [groundFaces, drawnFaces]: [number[], number[]] = [[], []];
      const square = (corners: number[], faces: number[], x: number, y: number, z: number) => {
        const at = corners.length / 3;
        const [left, top] = [x * cell, -y * cell];
        corners.push(left, top - cell, z, left + cell, top - cell, z);
        corners.push(left + cell, top, z, left, top, z);
        // Seen from both sides.
        faces.push(at, at + 1, at + 2, at, at + 2, at + 3, at + 2, at + 1, at, at + 3, at + 2, at);
      };
      for (let x = 0; x < 3; x++) {
        for (let y = 0; y < 9; y++) {
          const isMark = symbol[y - 1]?.[piece * 3 + x - 1] === '#';
          if (isMark) square(drawn, drawnFaces, x, y, 0);
          else square(ground, groundFaces, x, y, 0);
        }
      }
      for (const shape of [
        shapeOf(ground, groundFaces, field),
        ...(drawn.length > 0 ? [shapeOf(drawn, drawnFaces, mark)] : []),
      ]) {
        const mesh = new THREE.Mesh(shape, painted);
        mesh.castShadow = true;
        cloth.add(mesh);
      }
      cloth.position.set(piece === 0 ? 0.03 : cell * 3, piece === 0 ? 1.42 : 0, 0);
      hung.add(cloth);
      hung = cloth;
      this.pieces.push(cloth);
    }
  }

  /** Waves it. `rush`: how fast the boat goes, from 0 to 1, which pulls the cloth straight. */
  update(seconds: number, rush: number): void {
    // By whole steps, as everything else that moves in the world does.
    const beat = Math.floor(seconds * 8) / 8;
    this.pieces.forEach((piece, i) => {
      const swing = Math.sin(beat * (3.4 + rush * 4) - i * 1.1) * (0.26 - rush * 0.1);
      piece.rotation.y = i === 0 ? Math.PI / 2 + swing * 0.5 : swing;
    });
  }

  drop(): void {
    dropCrest(this.object);
  }
}
