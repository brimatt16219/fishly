import type { RingBoss } from '@fishly/content';
import type { RingWave } from '@fishly/content/secret';
import type { BossFighter } from './fight.ts';
import type { BossGround, GroundTools } from './ground.ts';
import {
  angleTo,
  inLair,
  isHitBy,
  layLunge,
  layTail,
  layWave,
  type Mark,
  onWay,
  outAlong,
  type Spot,
  sideAt,
} from './marks.ts';

/** Waiting on the way in for this long brings the tail down. */
const LINGERS = 3;
/** Seconds after the lunge lands until it can be hooked again. */
const HOOKED_AFTER = 0.5;
/** Metres from the middle of the basin at which it lies on the line. */
const HEAD_OUT = 3.6;

/** Ithmere's: a ring of stone round a basin, and the way in. */
export class RingGround implements BossGround {
  private wavesLeft = 0;
  private nextWaveAt = 0;
  private lungeAt: number | undefined;
  private tailUntil = 0;
  /** Since when each player has stood on the way in. */
  private readonly onWaySince = new Map<string, number>();
  private readonly tools: GroundTools<RingBoss>;

  constructor(tools: GroundTools<RingBoss>) {
    this.tools = tools;
    // It comes up looking down the way that everybody comes by.
    tools.facing = tools.boss.arena.way.angle;
  }

  holds(spot: Spot): boolean {
    return inLair(this.tools.boss, spot);
  }

  isHit(mark: Mark, spot: Spot): boolean {
    return isHitBy(this.tools.boss, mark, spot);
  }

  keep(one: BossFighter, now: number): void {
    if (!onWay(this.tools.boss, one)) this.onWaySince.delete(one.id);
    else if (!this.onWaySince.has(one.id)) this.onWaySince.set(one.id, now);
  }

  mayCast(): boolean {
    return true;
  }

  headAt(): Spot {
    return outAlong(this.tools.boss, this.tools.facing, HEAD_OUT);
  }

  hook(): void {
    this.tools.facing = this.busiestSide();
  }

  breakLoose(now: number): void {
    const { tools } = this;
    this.onWaySince.clear();
    this.wavesLeft = tools.phase().count;
    this.nextWaveAt = now + tools.secret.firstStrike;
    this.lungeAt = undefined;
    this.tailUntil = 0;
    tools.facing = this.somebodysSide();
  }

  strike(now: number): boolean {
    this.lay(now);
    return this.lungeAt !== undefined && now >= this.lungeAt + HOOKED_AFTER;
  }

  private lay(now: number): void {
    const { tools } = this;
    const { random, boss } = tools;
    const { facing } = tools;
    const standing = tools.standing();
    const onRing = standing.filter((one) => !onWay(boss, one));
    const warning = (kind: Parameters<typeof tools.warning>[0]): number => tools.warning(kind);
    const of = { boss, random, facing, spots: onRing, count: tools.counted(), warning };
    if (now >= this.tailUntil && this.lungeAt === undefined) {
      const waits = standing.some(({ id }) => {
        const since = this.onWaySince.get(id);
        return since !== undefined && now - since > LINGERS;
      });
      if (waits) {
        const tail = layTail(of);
        this.tailUntil = now + tail.lands + 1.5;
        tools.lay(now, [tail]);
      }
    }
    if (now < this.nextWaveAt) return;
    const { every, together } = tools.phase();
    const waves = tools.phase().waves as readonly RingWave[];
    if (this.wavesLeft > 0) {
      this.wavesLeft--;
      const first = Math.floor(random() * waves.length);
      const kinds = [waves[first], waves[(first + 1) % waves.length]].slice(0, together);
      const laid = kinds.flatMap((kind) => (kind ? layWave(kind, of) : []));
      // A grasp takes the whole ring, so nothing else comes with it.
      const grasp = laid.find(({ kind }) => kind === 'grasp');
      const marks = grasp ? [grasp] : laid;
      tools.lay(now, marks);
      const slowest = Math.max(...marks.map(({ lands }) => lands), 0);
      this.nextWaveAt = now + Math.max(every, slowest + 0.7);
      return;
    }
    if (this.lungeAt === undefined) {
      tools.facing = this.somebodysSide();
      const lunge = layLunge({ ...of, facing: tools.facing });
      this.lungeAt = now + lunge.lands;
      tools.lay(now, [lunge]);
    }
  }

  /** The side of the ring most players stand on, or as it faces if nobody does. */
  private busiestSide(): number {
    const { boss, facing } = this.tools;
    const sides = new Map<number, number>();
    for (const one of this.tools.standing()) {
      const side = sideAt(angleTo(boss, one));
      sides.set(side, (sides.get(side) ?? 0) + 1);
    }
    let most = 0;
    let best = facing;
    for (const [side, count] of sides) {
      if (count > most) [most, best] = [count, side];
    }
    return best;
  }

  private somebodysSide(): number {
    const { boss, random, facing } = this.tools;
    const there = this.tools.standing();
    const one = there[Math.floor(random() * there.length)];
    return one ? sideAt(angleTo(boss, one)) : facing;
  }
}
