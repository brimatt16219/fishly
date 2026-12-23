import { type AltarRules, RELICS, type Townsperson } from '@fishly/content';
import { GROTTO_AT, grottoWalkMap, type WalkMap } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary, Placement } from '../models/ModelLibrary';
import { Townsfolk } from '../scene/Townsfolk';
import type { IndoorFrame, Indoors } from './Indoors';
import { SIDES, type Side, sideOf, wallShows } from './layout';

/** The group of models it is built from. Its file comes when a player nears the arch. */
export const GROTTO_PACK = 'grotto';
/** Seconds a relic takes to sink into the stone. */
export const SINK_SECONDS = 1;
/** How high the relic starts over the stone's top, and how high that is, in metres. */
const RELIC_FROM = 0.7;
const STONE_TOP = 0.86;
/** Where the hollow lies: just in the top of the stone. */
const HOLLOW_AT = 0.85;

const degrees = (turn: number): number => (turn * Math.PI) / 180;

/**
 * The altar's grotto under Tidelight Knoll: one lamplit cave, the same for everybody who
 * is down there. The hollow in the stone glows while the altar is awake.
 */
export class GrottoScene implements Indoors {
  readonly group = new THREE.Group();
  readonly walk: WalkMap;
  readonly spots: THREE.Vector3[] = [];
  private walls: { side: Side; group: THREE.Group }[] | undefined;
  /** The hollow asleep, and awake. */
  private hollows: THREE.Object3D[] = [];
  private keeper: Townsfolk | undefined;
  private relic: { shown: THREE.Object3D; since: number } | undefined;
  private awake = false;

  constructor(
    private readonly rules: AltarRules,
    private readonly models: ModelLibrary,
    private readonly person: Townsperson,
    private readonly greetReach: number,
    private readonly names: HTMLElement,
  ) {
    this.group.position.set(GROTTO_AT.x, 0, GROTTO_AT.z);
    this.group.name = 'grotto';
    this.group.visible = false;
    this.walk = grottoWalkMap(rules);
  }

  get ready(): boolean {
    return this.walls !== undefined;
  }

  prepare(): void {
    this.models.fetch(GROTTO_PACK);
  }

  sees(inside: string): boolean {
    return inside === 'grotto';
  }

  /** Whether the stone takes a relic now. */
  setAwake(awake: boolean): void {
    this.awake = awake;
  }

  /** Lets a relic sink into the stone. */
  give(relicId: string, seconds: number): void {
    if (!this.ready) return;
    this.takeRelic();
    const variant = Math.max(
      0,
      RELICS.findIndex(({ id }) => id === relicId),
    );
    const shown = this.models.spawn('relic', variant);
    const { x, z } = this.rules.grotto.stone;
    shown.position.set(x, STONE_TOP + RELIC_FROM, z + 0.06);
    this.group.add(shown);
    this.relic = { shown, since: seconds };
  }

  /** Out of it: nothing of it is drawn. */
  leave(): void {
    this.group.visible = false;
    this.takeRelic();
    this.keeper?.update(0, 0, undefined, new THREE.Camera(), document.createElement('canvas'));
  }

  update(at: IndoorFrame): void {
    this.prepare();
    if (!this.models.holds(GROTTO_PACK)) return;
    this.walls ??= this.build();
    this.group.visible = true;
    for (const { side, group } of this.walls) group.visible = wallShows(side, at.yaw);
    this.hollows.forEach((hollow, index) => {
      hollow.visible = index === (this.awake ? 1 : 0);
    });
    if (this.relic) {
      const { shown, since } = this.relic;
      const gone = (at.seconds - since) / SINK_SECONDS;
      if (gone >= 1) this.takeRelic();
      // Down in steps, as everything small moves here.
      else
        shown.position.y =
          STONE_TOP + RELIC_FROM - (Math.floor(gone * 10) / 10) * (RELIC_FROM + 0.2);
    }
    this.keeper ??= this.makeKeeper();
    this.keeper.update(at.delta, at.now, at.player, at.camera, at.canvas);
  }

  private takeRelic(): void {
    if (this.relic) this.group.remove(this.relic.shown);
    this.relic = undefined;
  }

  private build(): { side: Side; group: THREE.Group }[] {
    const { floor, furniture, stone } = this.rules.grotto;
    const middle = { x: (floor[0] + floor[2]) / 2, z: (floor[1] + floor[3]) / 2 };
    const things: Placement[] = [
      { model: 'grotto-floor', x: middle.x, y: 0, z: middle.z },
      ...furniture.map(({ model, x, z, turn = 0 }) => ({ model, x, y: 0, z, turn: degrees(turn) })),
    ];
    const placed = this.models.place(things);
    this.group.add(placed.group);
    const lights = [...placed.lights];
    const walls = SIDES.map((side) => {
      const wall = this.models.place([{ model: `grotto-${side}`, y: 0, ...sideOf(floor, side) }]);
      lights.push(...wall.lights);
      // The candlelight comes from over the walls, which are not to shade the cave.
      wall.group.traverse((part) => {
        part.castShadow = false;
      });
      this.group.add(wall.group);
      return { side, group: wall.group };
    });
    this.hollows = [0, 1].map((variant) => {
      const hollow = this.models.spawn('altar-hollow', variant);
      hollow.position.set(stone.x, HOLLOW_AT, stone.z);
      this.group.add(hollow);
      return hollow;
    });
    this.spots.push(...lights.map((spot) => spot.add(this.group.position)));
    return walls;
  }

  private makeKeeper(): Townsfolk {
    const { keeper } = this.rules.grotto;
    const inside = {
      ...this.person,
      x: GROTTO_AT.x + keeper.x,
      y: 0,
      z: GROTTO_AT.z + keeper.z,
      turn: keeper.turn,
      greeting: keeper.greeting,
    };
    const townsfolk = new Townsfolk(this.models, [inside], this.greetReach, this.names);
    // It stands in the world's own metres, beside the grotto and not in it.
    townsfolk.group.position.copy(this.group.position).negate();
    this.group.add(townsfolk.group);
    return townsfolk;
  }
}
