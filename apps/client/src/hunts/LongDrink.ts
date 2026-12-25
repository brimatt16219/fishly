import { wayOf } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { Beast, type BeastWorld, ease, rampOf, type Sighted, towards } from './beast';
import { levelOf, ON_WATER, Rings } from './glow';

/** From one length to the next, in metres, and how many of them go on up into the trees. */
const LENGTH = 1.5;
const CLIMBS = 7;
/** A dream has no trees: there so many go down into the water instead. */
const DIVES = 2;
/** How far a mouthful swells the neck to both sides, and by how much. */
const SWELLS = 1.7;
const FAT = 0.95;
/** The versions of a length: green, the light band of the mouthful, and grown over. */
const VERSIONS = { plain: 0, full: 1, overgrown: 2 } as const;
const DROPS = rampOf('sparkWhite', 'steamVein', 'steamLime');
/** Where a copy goes that is not to be seen. */
const NOWHERE = new THREE.Matrix4().makeScale(0, 0, 0);

/** The Long Drink: a neck forty metres long, its mouth in the river and the rest of it still in the trees. */
export class LongDrink extends Beast {
  private readonly head = new THREE.Group();
  private readonly versions: THREE.InstancedMesh[][] = [];
  private count = 0;
  private readonly dummy = new THREE.Object3D();
  private readonly round = levelOf(0);
  private glow: THREE.Mesh | undefined;
  private rings: Rings | undefined;
  private poured = 0;
  private nextMote = 0;

  constructor(world: BeastWorld) {
    super(world, 0.22);
  }

  protected build(): void {
    this.head.add(this.dressed('drink-head'));
    this.group.add(this.head);
    this.glow = this.pool(PALETTE.steamLime, 3.4, this.round);
    this.rings = new Rings(PALETTE.steamVein, { every: 1.6, speed: 2.2, reach: 6, thick: 0.18 });
    this.rings.level.value = 0;
    this.light.add(this.rings.mesh);
  }

  private lay({ hunt }: Sighted): void {
    if (this.versions.length > 0) return;
    this.count = Math.ceil(wayOf(hunt).length / LENGTH) + (hunt.dreamt ? DIVES : CLIMBS);
    for (const version of Object.values(VERSIONS)) {
      this.versions.push(
        this.world.models.partsOf('drink-length', version).map(({ geometry }) => {
          const mesh = new THREE.InstancedMesh(geometry, this.body, this.count);
          mesh.castShadow = true;
          mesh.frustumCulled = false;
          this.group.add(mesh);
          return mesh;
        }),
      );
    }
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { hunt, mood, since, along, at, count } = sees;
    this.lay(sees);
    this.there.value = 1;
    const river = hunt.lies ?? 0;
    const way = wayOf(hunt);
    const isOver = mood === 'lands' || mood === 'leaves';
    const goes = isOver ? ease((since - (mood === 'lands' ? 5 : 1)) / 6) : 0;
    const comes = ease(this.age / 4);
    const isFull = mood === 'gulps' || (mood === 'lands' && since < 3);
    const lift = (1 - comes) * 9 + goes * 11;
    const pull = (sees.pull ?? 0.5) - 0.5;

    const mouth = way.at(0);
    const sips = mood === 'drinks' ? Math.sin(seconds * 5) * 0.05 : 0;
    this.head.position.set(mouth.x, river + 0.12 + lift + sips * 0.6, mouth.z);
    this.head.rotation.set(0.2 + sips, mouth.heading + Math.PI, 0, 'YXZ');

    const { dummy } = this;
    const end = way.at(way.length);
    for (let i = 0; i < this.count; i++) {
      const from = i * LENGTH;
      const past = Math.max(0, from - way.length);
      const here = way.at(from);
      const next = way.at(from + 0.8);
      const heading = past > 0 ? end.heading : Math.atan2(next.x - here.x, next.z - here.z);
      const sway = Math.sin(seconds * 0.8 - i * 0.5) * 0.12;
      // Past the bank it goes up, to where nobody has looked.
      const rises = hunt.dreamt ? -0.7 : 0.82;
      dummy.position.set(
        here.x + Math.sin(heading) * past * 0.55 + Math.cos(heading) * sway,
        river + 0.16 + past * rises + lift,
        here.z + Math.cos(heading) * past * 0.55 - Math.sin(heading) * sway,
      );
      const away = Math.abs(from + LENGTH / 2 - along);
      const swell = isFull ? ease(1 - away / SWELLS) : 0;
      const fat = 1 + swell * FAT * (1 + Math.min(4, count) * 0.12);
      // A length lies behind its joint, so its front looks back to the mouth.
      dummy.rotation.set(
        past > 0 ? (hunt.dreamt ? -0.8 : 0.95) : 0,
        heading + Math.PI,
        swell * pull * 0.5,
        'YXZ',
      );
      dummy.scale.set(fat, fat, 1.06);
      dummy.updateMatrix();
      const isWild = i > this.count - CLIMBS - 3;
      const { plain, full, overgrown } = VERSIONS;
      const version = swell > 0.1 ? full : isWild ? overgrown : plain;
      this.versions.forEach((meshes, which) => {
        for (const mesh of meshes) mesh.setMatrixAt(i, which === version ? dummy.matrix : NOWHERE);
      });
    }
    for (const mesh of this.versions.flat()) mesh.instanceMatrix.needsUpdate = true;

    this.round.value = towards(this.round.value, isFull && !isOver ? 0.95 : 0, 6, delta);
    this.glow?.position.set(at.x, river + ON_WATER, at.z);
    if (this.rings) {
      const { mesh, level, since: rung } = this.rings;
      mesh.position.set(mouth.x, river + ON_WATER, mouth.z);
      rung.value = seconds % 160;
      level.value = towards(level.value, mood === 'drinks' ? comes : 0, 4, delta);
    }
    if (count > this.poured && mood === 'drinks') {
      this.world.playAt('huntPour', mouth.x, mouth.z, Math.min(7, count));
      this.world.splash(mouth.x, mouth.z, 10, 1.4);
    }
    this.poured = count;
    if (!isFull || seconds < this.nextMote) return;
    this.nextMote = seconds + 0.1;
    this.sparks(DROPS, at.x, river + 0.9, at.z, 1);
  }

  protected override turned({ mood, at, hunt }: Sighted): void {
    const { playAt, shake } = this.world;
    if (mood === 'gulps') playAt('huntGulp', at.x, at.z);
    else if (mood === 'lands') {
      playAt('huntHiccup', at.x, at.z);
      shake(3, 0.4);
      const mouth = wayOf(hunt).at(0);
      for (const out of [1, 2.2, 3.4]) this.splashes(mouth, out, 8);
    } else if (mood === 'leaves') playAt('huntCreak', at.x, at.z);
  }

  hook({ at, hunt }: Sighted, _from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    return out.set(at.x, (hunt.lies ?? 0) + 0.9, at.z);
  }
}
