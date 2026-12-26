import { GEODE, INSIDE_ROOMS } from '@fishly/content';
import { CRYSTALS, POINTS } from '@fishly/content/lanternquay';
import {
  arrivesAfter,
  crystalAt,
  type GeodeRun,
  geodeStage,
  geodeWater,
  lightLasts,
  type MidwayMessage,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import { levelOf } from '../hunts/glow';
import { underwaterLight } from '../lashings/light';
import { clock } from '../midway/clock';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import type { TrapUse } from '../traps/TrapDesk';

const PACK = 'inside-geode';
const DRAWN_WITHIN = 50;
const FLOOR = 1;
/** The height at which a light goes from crystal to crystal. */
const RUNS_AT = 2;
/** The light leaves this many flakes behind it, and each is so many seconds behind the last. */
const FLAKES = { count: 5, apart: 0.05 } as const;
/** The marks on the floor from each crystal towards the one it looks at: how far out they lie. */
const MARKS = [1.25, 1.65, 2.05] as const;
/** How many semitones over the lowest each crystal rings, from the way in to the back. */
const NOTES = [0, 3, 5, 7, 10, 12] as const;
/** For its last so many seconds the light on the pool is weaker. */
const LOW = 12;
const COLOURS = {
  violet: { lit: PALETTE.paneViolet, note: 12 },
  amber: { lit: PALETTE.paneAmber, note: 15 },
  green: { lit: PALETTE.reedGlow, note: 19 },
} as const;
const MIDDLE = INSIDE_ROOMS.find(({ room }) => room.id === GEODE.room)?.sea ?? { x: 0, z: 0 };

interface Spot {
  x: number;
  y: number;
  z: number;
}

/** Where a light may go by or come to rest: the crystals and the points, by id. */
const SPOTS = new Map<string, Spot>([
  ...CRYSTALS.map(({ id, x, z }) => [id, { x, y: RUNS_AT, z }] as const),
  ...POINTS.map(({ id, x, y, z }) => [id, { x, y: y + 0.8, z }] as const),
]);

export interface GeodeOptions {
  models: ModelLibrary;
  rest: (name: RestEffect, x: number, z: number, note?: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: { type: 'tap' }) => void;
  stopFishing: () => void;
}

const shining = (color: THREE.ColorRepresentation): THREE.MeshBasicNodeMaterial =>
  new THREE.MeshBasicNodeMaterial({ color, fog: false });

/**
 * The light in Dullstone. The room says how the crystals look and which way the last light
 * went; where it is now follows from the time since. All of it is drawn round the middle
 * of the hall.
 */
export class GeodeShow {
  readonly group = new THREE.Group();
  private ways: readonly number[] = GEODE.crystals.map(() => 0);
  private light: (GeodeRun & { at: number }) | undefined;
  private isBuilt = false;
  private readonly marks: THREE.Group[] = [];
  private readonly flakes: THREE.Mesh[] = [];
  private readonly pools: Record<string, THREE.Object3D> = {};
  private readonly level = levelOf(0);
  private readonly time = levelOf(0);
  private readonly lamp: THREE.Vector3 & { color: number } = Object.assign(new THREE.Vector3(), {
    color: PALETTE.glimGill as number,
  });
  /** How many of its crystals the light had come to, and what stage it was at, when last looked at. */
  private seen: { at: number; rung: number; stage: string } | undefined;

  constructor(private readonly options: GeodeOptions) {
    this.group.name = 'geode';
    this.group.position.set(MIDDLE.x, 0, MIDDLE.z);
    this.group.visible = false;
  }

  hear({ ways, run, ago = 0 }: Extract<MidwayMessage, { type: 'geode' }>): void {
    this.ways = ways;
    this.light = run && { ...run, at: clock() - ago };
    this.turnMarks();
  }

  clear(): void {
    this.light = undefined;
    this.seen = undefined;
  }

  private get stage(): 'runs' | 'lies' | 'gone' {
    return this.light ? geodeStage(GEODE, this.light, clock() - this.light.at) : 'gone';
  }

  /** What the pool is now, by the rule the room keeps. */
  water<W extends Parameters<typeof geodeWater>[1]>(water: W): W {
    return geodeWater(GEODE, water, this.stage === 'lies' ? this.light?.end : undefined);
  }

  get lamps(): readonly THREE.Vector3[] {
    return this.group.visible && this.stage !== 'gone' ? [this.lamp] : [];
  }

  use(x: number, z: number): TrapUse | undefined {
    const index = crystalAt(GEODE, x, z);
    const crystal = index === undefined ? undefined : GEODE.crystals[index];
    if (!crystal) return undefined;
    return {
      label: 'Tap the crystal',
      away: Math.hypot(crystal.x - x, crystal.z - z),
      use: () => {
        this.options.stopFishing();
        this.options.ask({ type: 'tap' });
      },
    };
  }

  private build(): boolean {
    if (this.isBuilt) return true;
    const { models } = this.options;
    if (!models.holds(PACK)) return false;
    this.isBuilt = true;
    POINTS.forEach(({ id, x, y, z }, i) => {
      const point = models.spawn('geode-point', i);
      point.position.set(x, y, z);
      this.group.add(point);
      this.group.add(this.pool(id, { x, y, z }));
    });
    const flake = new THREE.OctahedronGeometry(0.2);
    const bright = shining(PALETTE.glimGill);
    for (let i = 0; i < FLAKES.count; i++) {
      const mesh = new THREE.Mesh(flake, bright);
      mesh.scale.setScalar(1 - i * 0.17);
      this.group.add(mesh);
      this.flakes.push(mesh);
    }
    const mark = new THREE.BoxGeometry(0.16, 0.04, 0.16);
    const faint = shining(PALETTE.coralLavender);
    for (const { x, z } of CRYSTALS) {
      const row = new THREE.Group();
      row.position.set(x, FLOOR + 0.07, z);
      MARKS.forEach((out, i) => {
        const mesh = new THREE.Mesh(mark, faint);
        mesh.position.z = out;
        mesh.scale.setScalar(1.3 - i * 0.25);
        row.add(mesh);
      });
      this.group.add(row);
      this.marks.push(row);
    }
    this.turnMarks();
    return true;
  }

  /** A light at rest: rings of it on the pool, and what falls there from its point. */
  private pool(id: keyof typeof COLOURS, { x, y, z }: Spot): THREE.Object3D {
    const { lit } = COLOURS[id];
    const pool = new THREE.Group();
    const { geometry, material } = underwaterLight(lit, 4.6, this.level, this.time);
    const lies = new THREE.InstancedMesh(geometry, material, 1);
    lies.setMatrixAt(0, new THREE.Matrix4());
    lies.position.set(0, 0.68, -2.9);
    lies.frustumCulled = false;
    lies.renderOrder = 2;
    // One flat shaft within another.
    for (const [wide, opacity] of [
      [0.34, 0.16],
      [0.14, 0.3],
    ] as const) {
      const long = y - 0.7;
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(wide * 0.5, wide, long, 8, 1, true),
        Object.assign(shining(lit), { transparent: true, opacity, depthWrite: false }),
      );
      shaft.position.set(x, 0.7 + long / 2, z);
      shaft.renderOrder = 3;
      pool.add(shaft);
    }
    pool.add(lies);
    pool.visible = false;
    this.pools[id] = pool;
    return pool;
  }

  /** Lays the marks of every crystal towards the one it looks at now. */
  private turnMarks(): void {
    this.marks.forEach((row, i) => {
      const to = SPOTS.get(GEODE.crystals[i]?.ways[this.ways[i] === 1 ? 1 : 0] ?? '');
      if (to) row.rotation.y = Math.atan2(to.x - row.position.x, to.z - row.position.z);
    });
  }

  /** Where a light is so many seconds after it was sent. */
  private placeAt({ path, end }: GeodeRun, ago: number): Spot {
    const ids = [...path.map((i) => GEODE.crystals[i]?.id ?? ''), end];
    const along = Math.min(Math.max(ago, 0) / GEODE.step, ids.length - 1);
    const from = Math.min(Math.floor(along), ids.length - 2);
    const a = SPOTS.get(ids[from] ?? '') ?? { x: 0, y: 0, z: 0 };
    const b = SPOTS.get(ids[from + 1] ?? '') ?? a;
    // It rests a moment in each, and then goes all at once.
    const t = Math.max(0, (along - from - 0.3) / 0.7);
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      z: a.z + (b.z - a.z) * t,
    };
  }

  update(seconds: number, player: THREE.Vector3): void {
    this.group.visible =
      Math.hypot(player.x - MIDDLE.x, player.z - MIDDLE.z) < DRAWN_WITHIN && this.build();
    if (!this.group.visible) {
      this.seen = undefined;
      return;
    }
    this.time.value = seconds;
    const { light, stage } = this;
    const ago = light ? clock() - light.at : 0;
    this.flakes.forEach((flake, i) => {
      flake.visible = light !== undefined && stage === 'runs';
      if (!light || !flake.visible) return;
      const { x, y, z } = this.placeAt(light, ago - i * FLAKES.apart);
      flake.position.set(x, y, z);
      flake.rotation.y = seconds * 5;
    });
    for (const [id, pool] of Object.entries(this.pools)) {
      pool.visible = stage === 'lies' && light?.end === id;
    }
    if (light && stage !== 'gone') {
      const { x, y, z } = this.placeAt(light, ago);
      this.lamp.set(MIDDLE.x + x, stage === 'lies' ? 1.4 : y, MIDDLE.z + z);
      this.lamp.color = stage === 'lies' ? COLOURS[light.end].lit : PALETTE.glimGill;
      const left = arrivesAfter(GEODE, light) + lightLasts(GEODE, light) - ago;
      this.level.value = left < LOW ? 0.45 : 0.9;
    }
    this.tell(ago);
  }

  /** What is heard and said as the light goes by, comes to rest, and goes out. */
  private tell(ago: number): void {
    const { light, stage } = this;
    const { rest, say } = this.options;
    const rung = light ? Math.min(light.path.length, Math.floor(ago / GEODE.step + 0.7)) : 0;
    const before = this.seen;
    this.seen = { at: light?.at ?? 0, rung, stage };
    if (!before) return;
    if (!light) {
      if (before.stage === 'lies') say(GEODE.words.fades, 5);
      return;
    }
    const isSame = before.at === light.at;
    for (let i = isSame ? before.rung : 0; i < rung; i++) {
      const crystal = light.path[i] ?? 0;
      const at = GEODE.crystals[crystal];
      if (at) rest('crystalRing', at.x, at.z, NOTES[crystal]);
    }
    if (stage === 'lies' && !(isSame && before.stage === 'lies')) {
      const point = GEODE.points.find(({ id }) => id === light.end);
      if (!point) return;
      rest('crystalRing', point.x, point.z, COLOURS[light.end].note);
      say(point.words, 6);
    } else if (stage === 'gone' && isSame && before.stage === 'lies') say(GEODE.words.fades, 5);
  }
}
