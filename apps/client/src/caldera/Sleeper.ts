import { type SeaPlace, SLEEPER } from '@fishly/content';
import { EMBERJAW_CALDERA, JAW, turned } from '@fishly/content/lanternquay';
import { anvilNext, sleeperAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Sparks } from '../effects/Sparks';
import type { IsleEvents, IsleShow, IslesFrame } from '../isles/IslesShow';
import { Steam } from '../isles/Steam';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import { faceted } from '../render/toon';
import { ringLava, runLava } from '../water/Lava';
import { isLava } from '../water/level';

/** The whole island is turned by this. */
const TURN = Math.PI / 4;
/** Where the hinge of each lid is, as the island is written, and how far that eye opens when he stirs, 0 to 1. */
const LIDS = [
  { x: -12.6, z: -30.05, opens: 0.22 },
  { x: 12.6, z: -30.05, opens: 0.9 },
] as const;
/** How much shorter a lid is with the eye wide open. */
const LIFTS = 0.62;
/** Seconds a lid takes to open or shut. */
const LID_SECONDS = 1.6;
/** One breath, in seconds, and the share of it that he breathes in. */
const BREATH = 9;
const DRAWS_IN = 0.42;
/** Every so many breaths one is heard. */
const HEARD_EVERY = 4;
/** Where his breath leaves him, and the way it goes: down his lip and up. */
const NOSTRILS = [
  { x: -1.95, z: -12 },
  { x: 1.95, z: -12 },
] as const;
const NOSE_HEIGHT = 5.9;
/** Pores that steam, from the lists of what stands on him. */
const VENTS = EMBERJAW_CALDERA.things.filter(({ model }) => model === 'steam-vent');
const VENT_WITHIN = 24;
/** Embers a second over the lava, asleep and while his warm breath hangs there. */
const EMBERS = { sleeps: 3, sighs: 22 } as const;
/** Bubbles come up in the lava near the player about so often, in seconds. */
const BUBBLE_EVERY = 0.7;
const BUBBLE_WITHIN = 18;
/** Somebody hammers now and then, by day only, in seconds from one to the next. */
const SMITHY = { from: 7, to: 19, least: 14, most: 34 } as const;
/** What the player is told is said on the island and off its shore. */
const TOLD_WITHIN = 62;

const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((paint) => new THREE.Color(PALETTE[paint]));
const EMBER = ramp('coralYellow', 'coralOrange', 'paintRed', 'roofDark');
const STRUCK = ramp('sparkWhite', 'coralYellow', 'coralOrange', 'roofDark');

/**
 * The giant of Emberjaw Caldera, as far as he moves: the smoke of his breath,
 * the lava that glows with it, his lids, and the anvils that sing him down. When
 * he stirs follows from the hour; how far the lullaby has got the room says.
 */
export class Sleeper implements IsleShow {
  readonly group = new THREE.Group();
  readonly place: string;
  private readonly lids: { lid: THREE.Object3D; opens: number }[];
  /** Hangs over the anvil to be struck next. */
  private readonly pointer: THREE.Mesh;
  private readonly smoke = new Steam(70, PALETTE.fenDeck);
  private open = 0;
  private stirring: boolean | undefined;
  private struck = 0;
  private sighed = false;
  private breaths = 0;
  private wasOut = false;
  private due = { smoke: 0, vents: 0, embers: 0 };
  private nextBubble = 0;
  private nextSmithy = 0;
  private nextShake = 0;
  private nextGlow = 0;

  constructor(
    models: ModelLibrary,
    private readonly at: SeaPlace,
    private readonly events: IsleEvents,
    private readonly sparks: Sparks,
  ) {
    this.place = at.id;
    this.group.name = 'sleeper';
    this.lids = LIDS.map(({ x, z, opens }) => {
      const lid = models.spawn('sleeper-lid');
      const spot = this.spot(x, z);
      lid.position.set(spot.x, JAW.face, spot.z);
      lid.rotation.y = TURN;
      this.group.add(lid);
      return { lid, opens };
    });
    this.pointer = new THREE.Mesh(
      faceted(new THREE.OctahedronGeometry(0.44)),
      new THREE.MeshBasicNodeMaterial({ color: PALETTE.coralYellow }),
    );
    this.pointer.scale.y = 1.35;
    this.pointer.raycast = () => {};
    this.pointer.visible = false;
    this.group.add(this.pointer, this.smoke.mesh);
  }

  /** A spot as the island is written, in the sea. */
  private spot(x: number, z: number): { x: number; z: number } {
    const [toX, toZ] = turned(x, z);
    return { x: this.at.x + toX, z: this.at.z + toZ };
  }

  update(frame: IslesFrame): void {
    const { delta, seconds, hour, player, lullaby, sighs, dark } = frame;
    const near = Math.hypot(player.x - this.at.x, player.z - this.at.z) < TOLD_WITHIN;
    const now = sleeperAt(SLEEPER, hour);
    const stirs = now.state === 'stirs' && lullaby < SLEEPER.tune.length;
    this.turnOver(stirs, near, sighs, seconds);
    this.play(lullaby, near);
    if (sighs && !this.sighed && near) {
      this.events.playAt('sigh', player.x, player.z);
      this.events.say('He sighs. Fish bite sooner here for three minutes.');
    }
    this.sighed = sighs;

    // The lids, in steps, as stone moves.
    const aim = stirs ? 1 : 0;
    const step = delta / LID_SECONDS;
    this.open += Math.max(-step, Math.min(step, aim - this.open));
    const shown = Math.round(this.open * 10) / 10;
    for (const { lid, opens } of this.lids) {
      lid.scale.set(1, 1 + 0.06 * shown * opens, 1 - LIFTS * shown * opens);
    }

    const next = stirs ? anvilNext(SLEEPER, lullaby) : undefined;
    this.point(next, seconds);
    this.breathe(delta, seconds, near, stirs, sighs, dark);
    this.steamAbout(delta, player);
    this.fire(delta, seconds, hour, player, sighs);
    this.smoke.update(delta);
  }

  /** He begins to stir, or has settled. */
  private turnOver(stirs: boolean, near: boolean, sighs: boolean, seconds: number): void {
    const began = this.stirring === false && stirs;
    const settled = this.stirring === true && !stirs;
    this.stirring = stirs;
    if (!near) return;
    if (began) {
      const nose = this.spot(0, -20);
      this.events.playAt('stirs', nose.x, nose.z);
      this.events.say('He stirs! Strike the anvil that glows.');
    }
    if (settled && !sighs)
      this.events.say('Barnaby has hushed him. He sleeps, but he did not sigh.');
    if (stirs && seconds >= this.nextShake) {
      this.nextShake = seconds + 2.6;
      this.events.tremble?.();
    }
  }

  /** A stroke that the room has counted, whoever struck it. */
  private play(lullaby: number, near: boolean): void {
    if (lullaby > this.struck && near) {
      const note = SLEEPER.tune[lullaby - 1] ?? 0;
      const anvil = SLEEPER.anvils[note];
      if (anvil) {
        this.events.playAt('anvil', anvil.x, anvil.z, note);
        for (let i = this.sparks.howMany(14); i > 0; i--) {
          const way = Math.random() * Math.PI * 2;
          const speed = 1 + Math.random() * 1.6;
          this.sparks.add({
            x: anvil.x,
            y: JAW.tongue + 1.1,
            z: anvil.z,
            vx: Math.sin(way) * speed,
            vz: Math.cos(way) * speed,
            vy: 1.4 + Math.random() * 1.8,
            gravity: 5,
            life: 0.5 + Math.random() * 0.4,
            ramp: STRUCK,
            shapes: ['plus', 'dot', 'dot'],
          });
        }
      }
      if (lullaby < SLEEPER.tune.length) this.events.say(`${lullaby} of ${SLEEPER.tune.length}`);
    }
    this.struck = lullaby;
  }

  /** Shows which anvil comes next: a light over it that bobs by whole steps, and sparks off its face. */
  private point(note: number | undefined, seconds: number): void {
    const anvil = note === undefined ? undefined : SLEEPER.anvils[note];
    this.pointer.visible = anvil !== undefined;
    if (!anvil) return;
    const bob = Math.floor(seconds * 4) % 2 === 0 ? 0 : 0.125;
    this.pointer.position.set(anvil.x, JAW.tongue + 2.3 + bob, anvil.z);
    (this.pointer.material as THREE.MeshBasicNodeMaterial).color.set(
      bob > 0 ? PALETTE.sparkWhite : PALETTE.coralYellow,
    );
    if (seconds < this.nextGlow) return;
    this.nextGlow = seconds + 0.16;
    this.sparks.add({
      x: anvil.x + (Math.random() - 0.5) * 1.2,
      y: JAW.tongue + 0.9,
      z: anvil.z + (Math.random() - 0.5) * 0.8,
      vy: 1.2,
      life: 0.8,
      ramp: STRUCK,
      shapes: ['dot', 'plus', 'dot'],
    });
  }

  /** In slowly, and out through the nose, with the lava glowing as he does. */
  private breathe(
    delta: number,
    seconds: number,
    near: boolean,
    stirs: boolean,
    sighs: boolean,
    dark: number,
  ): void {
    const through = (seconds % BREATH) / BREATH;
    const out = through > DRAWS_IN;
    const share = out ? (through - DRAWS_IN) / (1 - DRAWS_IN) : 1 - through / DRAWS_IN;
    // Brightest as he begins to breathe out, and dull at the end of it.
    const glow = 1 - share;
    runLava(seconds, 0.86 + 0.3 * glow + (stirs ? 0.35 : 0) + (sighs ? 0.5 : 0), dark);
    if (out && !this.wasOut) {
      this.breaths++;
      if (near && this.breaths % HEARD_EVERY === 0 && !stirs) {
        const nose = this.spot(0, -12);
        this.events.playAt('snore', nose.x, nose.z);
      }
    }
    this.wasOut = out;
    if (!out || share > 0.75) return;
    for (this.due.smoke += (sighs ? 16 : 9) * delta; this.due.smoke >= 1; this.due.smoke--) {
      for (const { x, z } of NOSTRILS) {
        const from = this.spot(x, z);
        const push = 2.6 + Math.random() * 1.6;
        this.smoke.add({
          x: from.x,
          y: NOSE_HEIGHT,
          z: from.z,
          vx: Math.SQRT1_2 * push + (Math.random() - 0.5) * 1.1,
          vy: 0.7 + Math.random() * 0.9,
          vz: Math.SQRT1_2 * push + (Math.random() - 0.5) * 1.1,
          life: 1.5 + Math.random(),
          from: 0.13,
          to: 0.4 + Math.random() * 0.35,
        });
      }
    }
  }

  /** A little steam out of the pores that are near enough to be seen. */
  private steamAbout(delta: number, player: THREE.Vector3): void {
    for (this.due.vents += 2.4 * delta; this.due.vents >= 1; this.due.vents--) {
      const vent = VENTS[Math.floor(Math.random() * VENTS.length)];
      if (!vent) return;
      const [x, z] = [this.at.x + vent.x, this.at.z + vent.z];
      if (Math.hypot(x - player.x, z - player.z) > VENT_WITHIN) continue;
      this.smoke.add({
        x,
        y: vent.y + 0.2,
        z,
        vx: (Math.random() - 0.5) * 0.2,
        vy: 0.8 + Math.random() * 0.4,
        vz: (Math.random() - 0.5) * 0.2,
        life: 1.6 + Math.random() * 0.6,
        from: 0.12,
        to: 0.42,
      });
    }
  }

  /** A spot in the lava near the player, if one was found at the first try. */
  private inLava(player: THREE.Vector3): { x: number; z: number } | undefined {
    const way = Math.random() * Math.PI * 2;
    const out = Math.sqrt(Math.random()) * BUBBLE_WITHIN;
    const [x, z] = [player.x + Math.sin(way) * out, player.z + Math.cos(way) * out];
    return isLava(x, z) ? { x, z } : undefined;
  }

  /** Bubbles, embers, and somebody at work. */
  private fire(
    delta: number,
    seconds: number,
    hour: number,
    player: THREE.Vector3,
    sighs: boolean,
  ): void {
    if (seconds >= this.nextBubble) {
      this.nextBubble = seconds + BUBBLE_EVERY * (0.5 + Math.random());
      const spot = this.inLava(player);
      if (spot) {
        ringLava(spot.x, spot.z);
        this.events.splash(spot.x, spot.z, 4, 0.7);
        if (Math.random() < 0.22) this.events.playAt('gulp', spot.x, spot.z);
      }
    }
    const rate = this.sparks.howMany(sighs ? EMBERS.sighs : EMBERS.sleeps);
    for (this.due.embers += rate * delta; this.due.embers >= 1; this.due.embers--) {
      const spot = this.inLava(player);
      if (!spot) continue;
      this.sparks.add({
        x: spot.x,
        y: JAW.lava + 0.1,
        z: spot.z,
        vx: (Math.random() - 0.5) * 0.5,
        vy: 0.9 + Math.random() * 0.9,
        vz: (Math.random() - 0.5) * 0.5,
        gravity: -0.15,
        life: 2 + Math.random() * 1.6,
        ramp: EMBER,
        shapes: sighs ? ['plus', 'dot', 'plus', 'dot'] : ['dot'],
      });
    }
    if (seconds < this.nextSmithy) return;
    const first = this.nextSmithy === 0;
    this.nextSmithy = seconds + SMITHY.least + Math.random() * (SMITHY.most - SMITHY.least);
    if (first || hour < SMITHY.from || hour > SMITHY.to || this.stirring) return;
    const forge = this.spot(-7.4, 5.6);
    this.events.playAt('smithy', forge.x, forge.z);
  }
}
