import { ISLES, type SeaPlace } from '@fishly/content';
import { FINGERS, PALM } from '@fishly/content/lanternquay';
import { handAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { SPARK_STEP, type Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { IsleEvents, IsleShow, IslesFrame } from './IslesShow';
import { Veil } from './veil';

/** The lengths of a finger, from joint to joint, as `stone-finger` is built. */
const LENGTHS = [3.4, 3.0, 2.4] as const;
/** How far each joint is bent when the hand lies open, and when it has closed, in degrees. */
const BENDS = {
  finger: { open: [7, 9, 13], closed: [100, 56, 44] },
  thumb: { open: [20, 12, 10], closed: [76, 58, 40] },
} as const;
/** Each finger moves a little after the one before, by this share of the whole time. */
const LATER = 0.09;
/** The ring is on this finger, so far along its first length. */
const RINGED = { id: 'ring', along: 1.7 } as const;
/** Steps a second in which stone moves: it grinds, it does not glide. */
const STEPS = 12;
/** Nearer than this to the middle, a player is told that it moves. */
const TOLD_WITHIN = 13;
/** Seconds between one sound of stone and the next as it moves. */
const GRINDS_EVERY = 1.6;
/** The light that hangs in the closed hand: how far from its middle, how high, and seconds between one and the next. */
const MOTES = { reach: 3.6, y: 0.9, every: 0.3 } as const;

const RAMP = [0xffffff, 0xd8ffe4, 0x86f2b4, 0x3f9a78].map((color) => new THREE.Color(color));
const radians = (degrees: number): number => (degrees * Math.PI) / 180;

/**
 * The fingers of the Open Palm, closing at dusk and opening at dawn by the
 * hour of the room. They pass over everybody's heads, and round the player
 * they thin out, so that whoever sits in the hand is always seen.
 */
export class Hand implements IsleShow {
  readonly group = new THREE.Group();
  readonly place: string;
  private readonly veil = new Veil(1.5, 2.8);
  private readonly fingers: { joints: THREE.Group[]; kind: keyof typeof BENDS; order: number }[];
  private share = -1;
  private wasMoving: boolean | undefined;
  private nextGrind = 0;
  private nextMote = 0;

  constructor(
    models: ModelLibrary,
    private readonly at: SeaPlace,
    private readonly events: IsleEvents,
    private readonly sparks: Sparks,
  ) {
    this.place = at.id;
    this.group.name = 'hand';
    this.group.position.set(at.x, 0, at.z);
    this.fingers = FINGERS.map(({ id, x, z, size, turn }, order) => {
      const root = new THREE.Group();
      root.position.set(x, PALM.knuckles, z);
      root.rotation.y = radians(turn);
      root.scale.setScalar(size);
      let held: THREE.Group = root;
      const joints = LENGTHS.map((_, i) => {
        const joint = new THREE.Group();
        joint.position.z = i === 0 ? 0 : (LENGTHS[i - 1] ?? 0);
        const stone = models.spawn('stone-finger', i);
        this.veil.cover(stone);
        joint.add(stone);
        held.add(joint);
        held = joint;
        return joint;
      });
      if (id === RINGED.id) {
        const ring = models.spawn('stone-ring');
        this.veil.cover(ring);
        ring.position.z = RINGED.along;
        joints[0]?.add(ring);
      }
      this.group.add(root);
      return { joints, kind: id === 'thumb' ? 'thumb' : 'finger', order };
    });
  }

  update({ seconds, hour, player, camera }: IslesFrame): void {
    this.veil.round(player, camera);
    const now = handAt(ISLES, hour);
    const share = Math.round(now * ISLES.hand.takes * 60 * STEPS) / (ISLES.hand.takes * 60 * STEPS);
    if (share !== this.share) {
      this.share = share;
      this.bend(share);
    }
    const near = Math.hypot(player.x - this.at.x, player.z - this.at.z) < TOLD_WITHIN;
    const moving = now > 0 && now < 1;
    if (moving !== this.wasMoving) {
      if (moving && near && this.wasMoving !== undefined) {
        this.events.say(
          now < 0.5
            ? 'The fingers begin to close. There is always a way out by the wrist.'
            : 'The fingers begin to open. It is nearly day.',
        );
      }
      this.wasMoving = moving;
    }
    if (moving && seconds >= this.nextGrind) {
      this.nextGrind = seconds + GRINDS_EVERY * (0.8 + Math.random() * 0.5);
      const finger = FINGERS[Math.floor(Math.random() * FINGERS.length)];
      if (finger) this.events.playAt('stoneTurn', this.at.x + finger.x, this.at.z + finger.z);
    }
    if (now < 1 || seconds < this.nextMote) return;
    this.nextMote = seconds + MOTES.every;
    if (Math.random() > this.sparks.share) return;
    const angle = Math.random() * Math.PI * 2;
    const out = Math.sqrt(Math.random()) * MOTES.reach;
    this.sparks.add({
      x: this.at.x - 0.7 + Math.cos(angle) * out,
      y: MOTES.y + Math.random() * 0.6,
      z: this.at.z - 0.6 + Math.sin(angle) * out,
      vx: (Math.random() - 0.5) * 0.3,
      vy: 0.2 + Math.random() * 0.25,
      vz: (Math.random() - 0.5) * 0.3,
      life: 22 * SPARK_STEP + Math.random(),
      ramp: RAMP,
      shapes: ['plus', 'dot', 'dot'],
    });
  }

  /** Bends every joint for a hand that is so far shut. The little finger goes first and the thumb last. */
  private bend(share: number): void {
    const last = (this.fingers.length - 1) * LATER;
    for (const { joints, kind, order } of this.fingers) {
      const t = Math.min(1, Math.max(0, (share - order * LATER) / (1 - last)));
      const eased = t * t * (3 - 2 * t);
      const { open, closed } = BENDS[kind];
      joints.forEach((joint, i) => {
        const from = open[i] ?? 0;
        joint.rotation.x = -radians(from + ((closed[i] ?? 0) - from) * eased);
      });
    }
  }
}
