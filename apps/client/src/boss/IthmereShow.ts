import { ITHMERE } from '@fishly/content';
import { isHitBy, type Mark } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { fenShare, type PlaceLook } from '../fen/look';
import { PALETTE } from '../models/palette';
import { type BossFrame, type BossHooks, BossShow, type MarkSounds } from './BossShow';
import { MASK_ART } from './drawLine';
import { Lair } from './Lair';
import { Marks } from './Marks';
import { Serpent } from './Serpent';
import type { SerpentMood } from './view';

/** Metres from the lair within which it is drawn at all. */
const NEAR = 80;
const SOUNDS: MarkSounds = {
  circle: { warns: 'bossWells', before: 1.45, lands: 'bossSpout' },
  lane: { warns: 'bossCharge', before: 1.15, lands: 'bossBeam' },
  band: { warns: 'bossReach', before: 1.5, lands: 'bossHands' },
  grasp: { warns: 'bossReach', before: 1.5, lands: 'bossHands' },
  lunge: { warns: 'bossDraws', before: 1.6, lands: 'bossLunge' },
  tail: { warns: 'bossDraws', before: 1.6, lands: 'bossLunge' },
};
const MOONLIGHT = [PALETTE.moonlight, PALETTE.wisp, PALETTE.finEdge, PALETTE.serpentSheen].map(
  (colour) => new THREE.Color(colour),
);

/** Ithmere as a page shows it: the serpent, its lair in the basin, and the masks as they break. */
export class IthmereShow extends BossShow {
  readonly serpent: Serpent;
  readonly marks: Marks;
  readonly lair: Lair;
  private dimmed = 0;
  private nextMote = 0;

  constructor(hooks: BossHooks) {
    super(
      hooks,
      ITHMERE,
      MASK_ART,
      {
        where: 'in Mistmere Fen',
        waits: 'Nothing bites. The water is turning.',
        out: 'Your last flame is out. The dark takes you for a moment.',
        woke: 'You wake at the shrine with your flames lit. It is still there.',
        loose: 'It is loose! Get out of the marks.',
        beaten: 'Beaten',
        gone: 'Ithmere sank',
      },
      SOUNDS,
    );
    const water = { splash: hooks.splash, ripple: hooks.ripple };
    this.serpent = new Serpent(hooks.models, water);
    this.lair = new Lair(hooks.models, water);
    this.marks = new Marks(this.landed);
    this.group.add(this.serpent.group, this.lair.group, this.marks.group);
  }

  headAt(out: THREE.Vector3): THREE.Vector3 {
    return this.serpent.headAt(out);
  }

  protected meter({ x, z }: THREE.Vector3): string | undefined {
    return fenShare(x, z) > 0.5 ? 'Stir' : undefined;
  }

  protected override get isDark(): boolean {
    return this.phase === 2;
  }

  /** Whoever has a light of their own needs no word of the mist. */
  protected override saysWay(): void {
    if (!this.hooks.hasLight()) super.saysWay();
  }

  protected override shakes({ kind }: Mark): number {
    return kind === 'lunge' || kind === 'tail' ? 3 : kind === 'grasp' ? 2 : 1;
  }

  protected override struckGround(mark: Mark): void {
    this.lair.strike(mark, this.phase, this.now);
  }

  protected override turned(_was: SerpentMood, mood: SerpentMood): void {
    if (mood === 'shatter') this.glitter(26, 6);
  }

  protected override halfWay(): void {
    this.glitter(14, 3);
  }

  /** What the place looks like while it is awake: less mist, and in the Hollow Mask's turn half the light. */
  override tint(look: PlaceLook): PlaceLook {
    const { lean, dimmed } = this;
    if (lean < 0.01 && dimmed < 0.01) return look;
    const dark = 1 - 0.5 * dimmed;
    return {
      ...look,
      mist: look.mist * (1 - lean) + Math.min(look.mist, 0.1) * lean,
      light: look.light * dark,
      ambient: look.ambient * dark,
    };
  }

  protected draw(frame: BossFrame, since: number): void {
    const { now, delta, player, calm } = frame;
    const { view } = this;
    const near = Math.hypot(player.x - ITHMERE.arena.x, player.z - ITHMERE.arena.z) < NEAR;
    this.group.visible = near;
    if (near) {
      const strike = this.mood === 'loose' ? this.marks.next(now) : undefined;
      this.serpent.update(
        {
          mood: this.mood,
          since,
          phase: this.phase,
          strength: this.strength,
          facing: view?.facing ?? ITHMERE.arena.way.angle,
          turn: view?.turn ?? 0,
          pull: this.mood === 'line' ? this.line.pull(now) : undefined,
          strike,
        },
        now,
        delta,
        calm,
      );
    }
    const awake = this.mood !== 'asleep';
    const swirls: Partial<Record<SerpentMood, number>> = { asleep: 0, won: 0, sunk: 0.4 };
    this.lair.update(
      {
        seconds: now,
        now,
        delta,
        stir: view?.stir ?? 0,
        awake,
        open: frame.gateOpen,
        swirl: awake ? (swirls[this.mood] ?? (this.phase === 0 ? 1 : 0.7)) : 0,
      },
      near,
    );
    const dark = this.phase === 2 && (this.mood === 'line' || this.mood === 'loose');
    this.dimmed += ((dark && this.inside ? 1 : 0) - this.dimmed) * Math.min(1, delta * 1.4);
    if (this.mood === 'won' && since > 5 && since < 11) this.motes(delta);
  }

  /** Gold and light from a mask that cracks or breaks. */
  private glitter(count: number, speed: number): void {
    const { x, y, z } = this.headAt(this.spot);
    const ramp = [PALETTE.sparkWhite, PALETTE.lantern, PALETTE.sunGold, PALETTE.brass].map(
      (colour) => new THREE.Color(colour),
    );
    for (let i = 0; i < count; i++) {
      const angle = i * 2.39996;
      this.hooks.spark({
        x,
        y,
        z,
        vx: Math.sin(angle) * speed * (0.5 + ((i * 7) % 10) / 18),
        vy: 1.5 + ((i * 3) % 7) * 0.5,
        vz: Math.cos(angle) * speed * (0.5 + ((i * 7) % 10) / 18),
        gravity: 5,
        drag: 0.8,
        life: 0.9 + ((i * 5) % 6) * 0.12,
        ramp,
        shapes: i % 3 ? ['plus', 'dot', 'plus', 'dot'] : ['star', 'plus', 'dot'],
      });
    }
  }

  /** Beaten, it goes up as moonlight. */
  private motes(delta: number): void {
    this.nextMote -= delta;
    if (this.nextMote > 0) return;
    this.nextMote = 0.05;
    const head = this.headAt(this.spot);
    const angle = this.now * 7.7;
    const wide = 1 + ((this.now * 13) % 1) * 3.4;
    this.hooks.spark({
      x: head.x + Math.sin(angle) * wide,
      y: ((this.now * 5.3) % 1) * Math.max(1, head.y + 2),
      z: head.z + Math.cos(angle) * wide,
      vy: 1.6,
      gravity: -0.9,
      life: 2.1,
      ramp: MOONLIGHT,
      shapes: ['star', 'plus', 'plus', 'dot'],
    });
  }

  /** Whether the player stands in something about to land, for tests and stand-ins. */
  inDanger(player: { x: number; z: number }): boolean {
    return this.marks.over((mark) => isHitBy(ITHMERE, mark, player));
  }
}
