import { BEDS, FISH, type QuestSpot } from '@fishly/content';
import { type BedView, stageOf } from '@fishly/shared';
import { float, vertexColor } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { glows } from '../render/glow';
import { ToonMaterial } from '../render/toon';
import type { LampLevel } from '../sky/lamps';

/** Farther than this from the bed nothing of it is drawn. */
const SEEN_WITHIN = 60;
/** How high the soil lies in the kerb. */
const SOIL = 0.14;

/**
 * What grows in the player's own bed at Cinderbloom Beds. Everybody sees their
 * own there and nobody else's. The petals are in the colours of the fish the
 * scale came from, and after dark they give light.
 */
export class OwnBed {
  readonly group = new THREE.Group();
  /** The bed as the room last told it, and when that was, on the page's clock. */
  private view: BedView | null = null;
  private toldAt = 0;
  private built = '';
  private plant: THREE.Group | undefined;
  private readonly petals: ToonMaterial;
  /** The lumps still to be lifted out of it, by the quest that clears it. */
  private readonly lumps = new Map<string, THREE.Object3D>();
  private readonly owned: THREE.BufferGeometry[] = [];

  constructor(
    private readonly models: ModelLibrary,
    lampLevel: LampLevel,
  ) {
    this.group.name = 'own bed';
    this.group.position.set(BEDS.spot.x, BEDS.spot.y + SOIL, BEDS.spot.z);
    this.group.rotation.y = (BEDS.spot.turn * Math.PI) / 180;
    this.group.updateMatrixWorld();
    this.petals = new ToonMaterial({ vertexColors: true });
    const light = vertexColor().rgb.mul(lampLevel.mul(float(0.75)));
    this.petals.emissiveNode = light;
    glows(this.petals, light.mul(0.9));
  }

  hear(view: BedView | null, now: number): void {
    this.view = view;
    this.toldAt = now;
  }

  /** Draws the clinker that is still in the bed: the spots of the quest that clears it, as far as not seen to. */
  private litter(spots: readonly QuestSpot[]): void {
    for (const [id, lump] of this.lumps) {
      if (spots.some((spot) => spot.id === id)) continue;
      lump.removeFromParent();
      this.lumps.delete(id);
    }
    for (const { id, x, y, z, turn = 0 } of spots) {
      if (this.lumps.has(id)) continue;
      const lump = this.models.spawn('bed-clinker');
      lump.position.set(x, y, z);
      this.group.worldToLocal(lump.position);
      lump.rotation.y = (turn * Math.PI) / 180;
      this.lumps.set(id, lump);
      this.group.add(lump);
    }
  }

  /** What is in it now, with the time still to go. */
  now(now: number): BedView | null {
    if (!this.view) return null;
    return { ...this.view, left: Math.max(0, this.view.left - (now - this.toldAt)) };
  }

  get isFlowering(): boolean {
    return this.built.endsWith('flower');
  }

  /** Says once that it has just come into flower while somebody looked on. */
  update(
    now: number,
    player: { x: number; z: number },
    clinker: readonly QuestSpot[],
  ): 'opened' | undefined {
    const isNear = Math.hypot(player.x - BEDS.spot.x, player.z - BEDS.spot.z) < SEEN_WITHIN;
    this.group.visible = isNear;
    if (!isNear || !this.models.holds('islet-cinderbloom-beds')) return undefined;
    this.litter(clinker);
    const view = this.now(now);
    const flower = BEDS.flowers.find(({ id }) => id === view?.flower);
    const stage = view && flower ? stageOf(flower, view.left) : undefined;
    const wanted = view ? `${view.fishId} ${view.flower} ${stage}` : '';
    if (wanted === this.built) return undefined;
    const before = this.built;
    this.clear();
    this.built = wanted;
    if (!view || !stage) return undefined;
    const index = Math.max(
      0,
      BEDS.flowers.findIndex(({ id }) => id === view.flower),
    );
    const [model, version] =
      stage === 'flower'
        ? (['own-flower', index] as const)
        : (['own-sprout', ['scale', 'sprout', 'bud'].indexOf(stage)] as const);
    this.plant = this.inColours(model, version, view.fishId);
    this.group.add(this.plant);
    return stage === 'flower' && before !== '' && !before.endsWith('flower') ? 'opened' : undefined;
  }

  private clear(): void {
    this.plant?.removeFromParent();
    this.plant = undefined;
    for (const shape of this.owned.splice(0)) shape.dispose();
  }

  /** A model with its petals in the colours of a fish. */
  private inColours(name: string, version: number, fishId: string): THREE.Group {
    const [outer, inner] = petalColours(fishId);
    const group = this.models.spawn(name, version);
    this.models.partsOf(name, version).forEach(({ slot, geometry }, i) => {
      const mesh = group.children[i];
      if ((slot !== 'tint' && slot !== 'trim') || !(mesh instanceof THREE.Mesh)) return;
      const own = geometry.clone();
      const { count } = own.getAttribute('position');
      const colors = new Float32Array(count * 3);
      for (let at = 0; at < count; at++) (slot === 'tint' ? outer : inner).toArray(colors, at * 3);
      own.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      mesh.geometry = own;
      mesh.material = this.petals;
      this.owned.push(own);
    });
    return group;
  }
}

/** The brightest colour a fish wears, for the petals, and whichever is least like it, for their edges. */
function petalColours(fishId: string): [outer: THREE.Color, inner: THREE.Color] {
  const look = FISH.find(({ id }) => id === fishId)?.look;
  if (!look) return [new THREE.Color(0xff6a3c), new THREE.Color(0xffe9c0)];
  const { side, back, belly, fin } = look.colors;
  const marks = look.marks?.map(({ color }) => color) ?? [];
  const pattern = look.pattern.kind === 'none' ? [] : [look.pattern.color];
  const all = [side, fin, ...pattern, ...marks, back, belly].map((color) => new THREE.Color(color));
  const bright = ({ r, g, b }: THREE.Color): number =>
    Math.max(r, g, b) - Math.min(r, g, b) + 0.25 * Math.max(r, g, b);
  const outer = all.reduce((best, one) => (bright(one) > bright(best) + 0.05 ? one : best));
  const inner = all.reduce((best, one) => (apart(one, outer) > apart(best, outer) ? one : best));
  return [outer, inner];
}

const apart = (a: THREE.Color, b: THREE.Color): number =>
  Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b);
