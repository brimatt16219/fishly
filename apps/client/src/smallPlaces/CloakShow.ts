import { AQUARIUM, CLOAKROOM, ENCHANTS, type Enchant, INSIDE_ROOMS } from '@fishly/content';
import { PEGS } from '@fishly/content/lanternquay';
import type { MidwayMessage } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import { clock } from '../midway/clock';
import { PALETTE } from '../models/palette';
import type { TrapUse } from '../traps/TrapDesk';

const DRAWN_WITHIN = 40;
const MIDDLE = INSIDE_ROOMS.find(({ room }) => room.id === CLOAKROOM.room)?.sea ?? { x: 0, z: 0 };
/** What each pool of the altar's whispers looks like on its peg. */
const COLOURS: Readonly<Record<Enchant['pool'], number>> = {
  plain: PALETTE.lantern,
  strong: PALETTE.sparkAqua,
  bargain: PALETTE.coralRed,
  second: PALETTE.sunGold,
  unwritten: PALETTE.sparkWhite,
};
/** The pool that they swim in: its middle, how far round they go, and the height of its water. */
const POOL = { x: 3.2, z: 0, wide: 2, deep: 1.35, y: 0.78 } as const;
/** Seconds from a peg into the water or back, and how long after the first the last one goes. */
const LEAP = { takes: 1.1, over: 1.6 } as const;
/** Rounds of the pool in a second. */
const PACE = 0.045;

interface Light {
  mesh: THREE.Mesh;
  id: string;
  x: number;
  y: number;
}

export interface CloakOptions {
  rest: (name: RestEffect, x: number, z: number, note?: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: { type: 'ring' }) => void;
  stopFishing: () => void;
  talkTo: (person: string) => TrapUse['also'];
}

/** The player's own old whispers in the Cloakroom: on their pegs, or in the pool. Nobody else sees them. */
export class CloakShow {
  readonly group = new THREE.Group();
  private readonly lights: Light[] = [];
  private met = new Set<string>();
  /** When they went into the pool and when they climb out, by the page's clock. */
  private swim: { from: number; until: number } | undefined;
  private readonly lamp = Object.assign(new THREE.Vector3(), {
    color: PALETTE.sparkAqua as number,
  });
  private readonly shape = new THREE.OctahedronGeometry(0.24);
  private readonly paints = new Map<number, THREE.MeshBasicNodeMaterial>();

  constructor(private readonly options: CloakOptions) {
    this.group.name = 'cloakroom';
    this.group.position.set(MIDDLE.x, 0, MIDDLE.z);
    this.group.visible = false;
  }

  hear(message: Extract<MidwayMessage, { type: 'cloaks' | 'whisper' }>): void {
    if (message.type === 'whisper') {
      this.meets(message);
      return;
    }
    this.met = new Set(message.met);
    const had = new Set(this.lights.map(({ id }) => id));
    for (const id of message.hung) if (!had.has(id)) this.hang(id);
    if (message.swim === undefined) return;
    const until = clock() + message.swim;
    if (this.swim) {
      this.swim.until = until;
      return;
    }
    // Rung for just now, or on coming back to the page in the middle of a swim.
    const isNew = CLOAKROOM.swims - message.swim < 2;
    this.swim = { from: isNew ? clock() : until - CLOAKROOM.swims, until };
    if (!isNew) return;
    const { bell } = CLOAKROOM;
    this.options.rest('crystalRing', bell.x, bell.z, 12);
    this.options.say(`${CLOAKROOM.words.swim} ${this.count}`, 7);
  }

  private get count(): string {
    const all = this.lights.length;
    return `${this.met.size} of ${all} ${all === 1 ? 'has' : 'have'} said hello.`;
  }

  private meets({ enchant, first, decor }: Extract<MidwayMessage, { type: 'whisper' }>): void {
    const { say, rest } = this.options;
    const name = ENCHANTS.find(({ id }) => id === enchant)?.name ?? enchant;
    rest('crystalRing', MIDDLE.x + POOL.x, MIDDLE.z + POOL.z, 19);
    if (!first) {
      say(`${name} came up with it again. ${CLOAKROOM.words.again}`, 6);
      return;
    }
    const { coins, xp } = CLOAKROOM.met;
    const gift = AQUARIUM.decor.find(({ id }) => id === decor)?.name;
    say(
      `${name} came up with it, and is glad to see you. ${coins} coins, ${xp} XP.${
        gift ? ` They have put together for a keepsake: ${gift}.` : ''
      }`,
      gift ? 10 : 7,
    );
  }

  clear(): void {
    for (const { mesh } of this.lights) this.group.remove(mesh);
    this.lights.length = 0;
    this.swim = undefined;
  }

  /** Each enchant has a peg of its own, the same for everybody. */
  private hang(id: string): void {
    const index = ENCHANTS.findIndex((one) => one.id === id);
    const pool = ENCHANTS[index]?.pool;
    if (!pool) return;
    const mesh = new THREE.Mesh(this.shape, this.paint(COLOURS[pool]));
    const x = PEGS.x + (index % PEGS.across) * PEGS.apart;
    const y = PEGS.y - Math.floor(index / PEGS.across) * PEGS.down;
    this.group.add(mesh);
    this.lights.push({ mesh, id, x, y });
  }

  private paint(color: number): THREE.MeshBasicNodeMaterial {
    const had = this.paints.get(color);
    if (had) return had;
    const made = new THREE.MeshBasicNodeMaterial({ color, fog: false });
    this.paints.set(color, made);
    return made;
  }

  use(x: number, z: number): TrapUse | undefined {
    const { bell } = CLOAKROOM;
    const away = Math.hypot(bell.x - x, bell.z - z);
    if (away > bell.reach || this.swim) return undefined;
    // Its keeper stands behind the same counter.
    const also = this.options.talkTo(CLOAKROOM.keeper);
    return {
      label: 'Ring the bell',
      away,
      ...(also && { also }),
      use: () => {
        this.options.stopFishing();
        this.options.ask({ type: 'ring' });
      },
    };
  }

  get lamps(): readonly THREE.Vector3[] {
    return this.group.visible && this.lights.length > 0 ? [this.lamp] : [];
  }

  update(seconds: number, player: THREE.Vector3): void {
    const now = clock();
    const { swim } = this;
    if (swim && now > swim.until + LEAP.takes + LEAP.over) this.swim = undefined;
    const isNear = Math.hypot(player.x - MIDDLE.x, player.z - MIDDLE.z) < DRAWN_WITHIN;
    if (swim && !this.swim && isNear) this.options.say(CLOAKROOM.words.back, 6);
    this.group.visible = isNear;
    if (!isNear) return;
    const count = this.lights.length;
    this.lights.forEach(({ mesh, id, x, y }, i) => {
      const late = (i / Math.max(1, count)) * LEAP.over;
      // How far it is on its way from its peg, 0, into the pool, 1.
      const into = this.swim ? (now - this.swim.from - late) / LEAP.takes : 0;
      const out = this.swim ? (now - this.swim.until - late) / LEAP.takes : 0;
      const t = Math.min(Math.max(into, 0), 1) * (1 - Math.min(Math.max(out, 0), 1));
      const a = (seconds * PACE + i / Math.max(1, count)) * Math.PI * 2;
      const ring = 0.55 + 0.45 * ((i * 5) % 4) * (1 / 3);
      const toX = POOL.x + Math.sin(a) * POOL.wide * ring;
      const toZ = POOL.z + Math.cos(a) * POOL.deep * ring;
      mesh.position.set(
        x + (toX - x) * t,
        y + (POOL.y - y) * t + Math.sin(t * Math.PI) * 0.9,
        PEGS.z + (toZ - PEGS.z) * t,
      );
      // One that has not said hello yet is a little restless on its peg.
      const stirs = this.met.has(id) ? 0 : 0.03;
      mesh.position.y += Math.sin(seconds * 2 + i * 1.7) * stirs;
      mesh.rotation.y = seconds * 0.8 + i;
      mesh.scale.setScalar(this.met.has(id) ? 0.8 : 1);
    });
    const swims = this.swim !== undefined && now < this.swim.until;
    if (swims) this.lamp.set(MIDDLE.x + POOL.x, 1.3, MIDDLE.z + POOL.z);
    else this.lamp.set(MIDDLE.x, 3, MIDDLE.z - 3.4);
    this.lamp.color = swims ? PALETTE.sparkAqua : PALETTE.lampPaper;
  }
}
