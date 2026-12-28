import { type Corner, DANGLES, SEA } from '@fishly/content';
import { ISLETS, LANTERNQUAY_MAP } from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import { PALETTE, type Paint } from '../models/palette';
import { boxPaint, painted } from '../placetest/boxes';
import { createRandom } from '../util/random';

/**
 * The whole sea as it is seen from the Dangles: a chart of it far below, every island where it
 * belongs, painted once from the same outlines that people walk on; and over that a floor of
 * cloud with holes in it. Both lie still in the world and are drawn with hard edges, and the
 * cloud drifts by whole squares of its picture, so that nothing in it shimmers.
 */

/** Metres of the sea to one metre of the chart, and squares of the picture to a metre. */
const SCALE = 21;
const FINE = 4;
const SEA_Y = -10;
const CLOUD_Y = -6;
/** How wide the chart is, in metres. */
const WIDE = 170;
/** Where the Dangles' own place in the sea lies under them: a little away, as one looks down at a slant. */
const FROM = { x: -20, z: -20 };
/** The picture of the cloud, which is laid over and over: so many squares of so many to a metre. */
const TILE = 160;
const CLOUD_FINE = 4;
const DRIFTS = 0.5;
/** Steps in one turn of the light of Lanternquay, and seconds to each. */
const BEAMS = 16;
const BEAM_EVERY = 0.5;

/** What grows on the large ones, if not grass. */
const TOPS: Readonly<Record<string, Paint>> = {
  'frostspire-reach': 'snow',
  'emberjaw-caldera': 'ashDark',
  'coral-steps': 'coralPink',
  'mistmere-fen': 'fenMoss',
  swelter: 'steamGreen',
  'stormcrown-isles': 'stormSlateLight',
  'old-daylight': 'dawnFrond',
  'sunken-choir': 'choirPale',
};

type Rgb = readonly [number, number, number];
const rgb = (paint: Paint): Rgb => {
  const hex = Number(PALETTE[paint]);
  return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
};

/** A picture with hard squares. */
function pictureOf(data: Uint8Array, size: number): THREE.DataTexture {
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/** A sheet that lies flat, its picture's first row at the far side. */
function sheet(wide: number, texture: THREE.Texture, order: number): THREE.Mesh {
  const geometry = new THREE.PlaneGeometry(wide, wide);
  geometry.rotateX(-Math.PI / 2);
  const material = new THREE.MeshBasicNodeMaterial({ map: texture, alphaTest: 0.5 });
  material.fog = false;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = order;
  return mesh;
}

/** A spot of the sea on the chart, in metres from the middle of the isles. */
const onChart = (x: number, z: number): { x: number; z: number } => {
  const home = SEA.places.find(({ id }) => id === DANGLES.place) ?? { x: 0, z: 0 };
  return { x: FROM.x + (x - home.x) / SCALE, z: FROM.z + (z - home.z) / SCALE };
};

/** Which squares of the chart are land, by the place they are of: 0 is water. */
function landOf(size: number): { land: Uint8Array; tops: Paint[] } {
  const land = new Uint8Array(size * size);
  const tops: Paint[] = ['grass'];
  const lay = (outline: readonly Corner[], top: number): void => {
    const spots = outline.map(([x, z]) => {
      const at = onChart(x, z);
      return [(at.x + WIDE / 2) * FINE, (at.z + WIDE / 2) * FINE] as const;
    });
    const rows = spots.map(([, z]) => z);
    const from = Math.max(0, Math.floor(Math.min(...rows)));
    const to = Math.min(size - 1, Math.ceil(Math.max(...rows)));
    for (let row = from; row <= to; row++) {
      // Where the middle of the row crosses the outline.
      const z = row + 0.5;
      const cuts: number[] = [];
      spots.forEach(([ax, az], i) => {
        const [bx, bz] = spots[(i + 1) % spots.length] ?? [ax, az];
        if (az > z !== bz > z) cuts.push(ax + ((z - az) / (bz - az)) * (bx - ax));
      });
      cuts.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cuts.length; i += 2) {
        const first = Math.max(0, Math.round(cuts[i] ?? 0));
        const last = Math.min(size, Math.max(first + 1, Math.round(cuts[i + 1] ?? 0)));
        for (let column = first; column < last; column++) land[row * size + column] = top + 1;
      }
    }
  };
  for (const outline of Object.values(LANTERNQUAY_MAP.land)) lay(outline, 0);
  for (const islet of ISLETS) {
    const name = islet.part?.of ?? islet.id;
    // Rooms and what lies past the edge of the sea are on nobody's chart.
    const place = SEA.places.find(({ id }) => id === name);
    if (!place || islet.sides || Math.hypot(place.x, place.z) > 1400) continue;
    const paint = TOPS[name] ?? 'grass';
    if (!tops.includes(paint)) tops.push(paint);
    for (const outline of Object.values(islet.land)) lay(outline, tops.indexOf(paint));
  }
  return { land, tops };
}

function paintChart(): THREE.DataTexture {
  const size = WIDE * FINE;
  const { land, tops } = landOf(size);
  const isEdgeAt = (row: number, column: number): boolean =>
    !land[(row - 1) * size + column] ||
    !land[(row + 1) * size + column] ||
    !land[row * size + column - 1] ||
    !land[row * size + column + 1];
  // From every edge of land outwards, as a search about each spot of sea took a third of a second.
  const [isReef, isShoal] = [2, 5].map((reach) => {
    const near = new Uint8Array(size * size);
    for (let row = 0; row < size; row++) {
      for (let column = 0; column < size; column++) {
        if (!land[row * size + column] || !isEdgeAt(row, column)) continue;
        for (let dz = -reach; dz <= reach; dz++) {
          for (let dx = -reach; dx <= reach; dx++) {
            if (dx * dx + dz * dz > reach * reach + 1) continue;
            const [r, c] = [row + dz, column + dx];
            if (r >= 0 && c >= 0 && r < size && c < size) near[r * size + c] = 1;
          }
        }
      }
    }
    return near;
  }) as [Uint8Array, Uint8Array];
  const inks = tops.map(rgb);
  const [sand, reef, shoal, deep, dark, crest] = (
    ['lagoonSand', 'poolTurquoise', 'choirShallow', 'choirSea', 'paintBlue', 'fishBlue'] as const
  ).map(rgb) as [Rgb, Rgb, Rgb, Rgb, Rgb, Rgb];
  const data = new Uint8Array(size * size * 4);
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const top = land[row * size + column] ?? 0;
      let ink: Rgb;
      if (top > 0) {
        ink = isEdgeAt(row, column) ? sand : (inks[top - 1] ?? sand);
      } else if (isReef[row * size + column]) ink = reef;
      else if (isShoal[row * size + column]) ink = shoal;
      else {
        // Long low swells, and now and then a crest on one.
        const swell = Math.sin(row * 0.11 + Math.sin(column * 0.045) * 2.2);
        const isCrest = (row * 7 + column * 3) % 53 < 4 && row % 9 === 0;
        ink = isCrest ? crest : swell > 0.35 ? dark : deep;
      }
      // The first row of the data is the near side of the sheet.
      data.set([...ink, 255], ((size - 1 - row) * size + column) * 4);
    }
  }
  return pictureOf(data, size);
}

/** Cloud with holes, that meets itself at every side, or with `isWhole` in heaps without any. */
function paintCloud(isWhole = false): THREE.DataTexture {
  const random = createRandom(68);
  const layers = [5, 10, 20].map((cells) => ({
    cells,
    values: Array.from({ length: cells * cells }, () => random()),
  }));
  const at = (row: number, column: number): number => {
    let sum = 0;
    let weight = 0.6;
    for (const { cells, values } of layers) {
      const [u, v] = [(column / TILE) * cells, (row / TILE) * cells];
      const [i, j] = [Math.floor(u), Math.floor(v)];
      const ease = (t: number): number => t * t * (3 - 2 * t);
      const [s, t] = [ease(u - i), ease(v - j)];
      const value = (a: number, b: number): number =>
        values[((b + cells) % cells) * cells + ((a + cells) % cells)] ?? 0;
      const upper = value(i, j) * (1 - s) + value(i + 1, j) * s;
      const lower = value(i, j + 1) * (1 - s) + value(i + 1, j + 1) * s;
      sum += (upper * (1 - t) + lower * t) * weight;
      weight /= 2;
    }
    return sum / 1.05;
  };
  const [white, blue, shade] = (['cloudWhite', 'cloudBlue', 'cloudShade'] as const).map(rgb) as [
    Rgb,
    Rgb,
    Rgb,
  ];
  const data = new Uint8Array(TILE * TILE * 4);
  for (let row = 0; row < TILE; row++) {
    for (let column = 0; column < TILE; column++) {
      const value = at(row, column);
      const isCloud = value > 0.5;
      // Its near edge is in its own shade.
      const under = at((row + TILE - 3) % TILE, column) <= 0.5;
      const ink = under ? shade : value > 0.62 ? white : blue;
      const heap = isCloud ? (under ? shade : white) : blue;
      const seen = isWhole ? [...heap, 255] : [...ink, isCloud ? 255 : 0];
      data.set(seen, (row * TILE + column) * 4);
    }
  }
  const texture = pictureOf(data, TILE);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  const times = isWhole ? CLOUD_FINE / TILE : (WIDE * 1.3) / (TILE / CLOUD_FINE);
  texture.repeat.set(times, times);
  return texture;
}

/** A floor of cloud that far across from its middle, with a rim in heads. */
export function cloudFloor(radius: number): THREE.Mesh {
  const heads = 30;
  const rim = Array.from({ length: heads * 8 }, (_, i) => {
    const angle = (i / (heads * 8)) * Math.PI * 2;
    const out = Math.abs(Math.sin((angle * heads) / 2)) * 2.4 + Math.sin(angle * 5) * 1.2;
    return new THREE.Vector2(Math.cos(angle) * (radius + out), Math.sin(angle) * (radius + out));
  });
  // What it is painted with goes by metres, which a shape has for its picture as it is.
  const geometry = new THREE.ShapeGeometry(new THREE.Shape(rim));
  geometry.rotateX(-Math.PI / 2);
  const material = new THREE.MeshBasicNodeMaterial({ map: paintCloud(true) });
  material.fog = false;
  return new THREE.Mesh(geometry, material);
}

/** The cloud drifts by whole squares of its picture. */
export function driftCloud({ material }: THREE.Mesh, seconds: number): void {
  const { map } = material as THREE.MeshBasicNodeMaterial;
  if (map) map.offset.x = (Math.floor(seconds * DRIFTS * CLOUD_FINE) % TILE) / TILE;
}

/** Night comes over a sheet in eight flat steps, down to a share of its light. */
export function tintByNight(mesh: THREE.Mesh, dark: number, least: number): void {
  const night = Math.round(dark * 8) / 8;
  const light = 1 - night * (1 - least);
  const material = mesh.material as THREE.MeshBasicNodeMaterial;
  const { day = material.color.clone() } = material.userData as { day?: THREE.Color };
  material.userData.day = day;
  material.color.setRGB(light * (1 - night * 0.3), light * (1 - night * 0.16), light).multiply(day);
}

export class SeaBelow {
  readonly group = new THREE.Group();
  private chart: THREE.Mesh | undefined;
  private cloud: THREE.Mesh | undefined;
  private readonly lamps = new THREE.Group();
  private readonly beam: THREE.Mesh;

  constructor() {
    this.group.name = 'sea below';
    const wedge = new THREE.BufferGeometry();
    const corners = [0, 0, 0, -1.5, 0, 11, 1.5, 0, 11];
    wedge.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3));
    const light = new THREE.MeshBasicNodeMaterial({ transparent: true, opacity: 0.4 });
    light.color.set(PALETTE.lantern);
    light.fog = false;
    light.depthWrite = false;
    light.side = THREE.DoubleSide;
    this.beam = new THREE.Mesh(wedge, light);
    const home = onChart(0, 0);
    this.beam.position.set(home.x, SEA_Y + 0.1, home.z);
    this.group.add(this.beam, this.lamps);
  }

  /** What is under a spot of the isles, for shadows that fall on the cloud. */
  static readonly cloudY = CLOUD_Y;

  /** Painted ahead of the first look at it, with the isles themselves. */
  build(): void {
    if (this.chart) return;
    this.chart = sheet(WIDE, paintChart(), -3);
    this.chart.position.y = SEA_Y;
    this.cloud = sheet(WIDE * 1.3, paintCloud(), -2);
    this.cloud.position.y = CLOUD_Y;
    this.group.add(this.chart, this.cloud);
    // Everywhere that somebody lives there is a lamp at night.
    for (const { x, z, radius } of SEA.places) {
      if (Math.hypot(x, z) > 1400 || radius < 30) continue;
      const at = onChart(x, z);
      for (const [dx, dz] of [
        [0, 0],
        [0.9, 0.4],
        [-0.5, 0.8],
      ] as const) {
        const lamp = new THREE.Mesh(
          painted(new THREE.BoxGeometry(0.25, 0.1, 0.25), Number(PALETTE.windowLit)),
          boxPaint(),
        );
        lamp.position.set(at.x + dx, SEA_Y + 0.1, at.z + dz);
        this.lamps.add(lamp);
      }
    }
  }

  /** `dark`: how much of the night there is, 0 to 1. */
  update(seconds: number, dark: number): void {
    this.build();
    const { chart, cloud } = this;
    if (!chart || !cloud) return;
    tintByNight(chart, dark, 0.26);
    tintByNight(cloud, dark, 0.36);
    driftCloud(cloud, seconds);
    this.lamps.visible = Math.round(dark * 8) / 8 > 0.4;
    this.beam.visible = this.lamps.visible;
    this.beam.rotation.y = ((Math.floor(seconds / BEAM_EVERY) % BEAMS) / BEAMS) * Math.PI * 2;
  }
}
