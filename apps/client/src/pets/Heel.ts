/** Somewhere on the ground, with its height. */
export interface Step {
  x: number;
  y: number;
  z: number;
}

/** It sets off once its player is so far away, and stops when it has come so near, in metres. */
const SETS_OFF = 1.5;
const STOPS = 1.05;
/** Farther than this it is simply there: a door, a dive, a jump between places. */
const LOST = 9;
/** A step of the way is kept each so many metres, and there are at most so many of them. */
const EVERY = 0.3;
const MOST_STEPS = 60;
/** How far to the side of its player it starts, and how much higher or lower the ground there may be. */
const BESIDE = 0.9;
const LEVEL = 0.3;
/** Metres a second at the least, and how much quicker for each metre it is behind. */
const PACE = 2;
const HURRY = 2.4;

/** At their side, else behind them, else where they stand. */
function besideOf(
  player: Step,
  facing: number,
  roomAt: ((x: number, z: number) => number | undefined) | undefined,
): Step {
  for (const turn of [Math.PI / 2, -Math.PI / 2, Math.PI]) {
    const x = player.x + Math.sin(facing + turn) * BESIDE;
    const z = player.z + Math.cos(facing + turn) * BESIDE;
    const y = roomAt?.(x, z);
    if (y !== undefined && Math.abs(y - player.y) < LEVEL) return { x, y, z };
  }
  return { x: player.x, y: player.y, z: player.z };
}

/**
 * An animal at somebody's heel. It walks where they walked, one step after another, so it
 * needs to know nothing of walls, water or stairs.
 */
export class Heel {
  readonly at: Step = { x: 0, y: 0, z: 0 };
  /** The way it goes, or last went, in radians. */
  facing = 0;
  walks = false;
  private way: Step[] = [];
  private isPlaced = false;

  /** Has it start afresh beside whoever it goes with. */
  lose(): void {
    this.isPlaced = false;
  }

  /**
   * `player` is where they stand now, and `facing` the way they face. `roomAt` is how high the
   * ground is where there is room to stand.
   */
  update(
    delta: number,
    player: Step,
    facing: number,
    roomAt?: (x: number, z: number) => number | undefined,
  ): void {
    const { at } = this;
    const away = Math.hypot(player.x - at.x, player.z - at.z);
    if (!this.isPlaced || away > LOST) {
      this.isPlaced = true;
      this.walks = false;
      this.way = [];
      Object.assign(at, besideOf(player, facing, roomAt));
      this.facing = facing;
      return;
    }
    const last = this.way.at(-1) ?? at;
    if (Math.hypot(player.x - last.x, player.z - last.z) >= EVERY) {
      this.way.push({ x: player.x, y: player.y, z: player.z });
      if (this.way.length > MOST_STEPS) this.way.shift();
    }
    if (this.walks ? away <= STOPS : away < SETS_OFF) {
      this.walks = false;
      return;
    }
    this.walks = true;
    let left = delta * (PACE + HURRY * Math.max(0, away - STOPS));
    while (left > 0) {
      const next = this.way[0];
      if (!next) break;
      const [dx, dz] = [next.x - at.x, next.z - at.z];
      const long = Math.hypot(dx, dz);
      if (long > 0.02) this.facing = Math.atan2(dx, dz);
      const share = long <= left ? 1 : left / long;
      at.x += dx * share;
      at.z += dz * share;
      at.y += (next.y - at.y) * share;
      if (share === 1) this.way.shift();
      left -= long;
    }
  }
}
