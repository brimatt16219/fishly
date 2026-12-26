import type { CompanyRules } from '@fishly/content';
import {
  type BallProblem,
  type BallState,
  ballHeight,
  ballProblem,
  type TogetherDeed,
  type TogetherMessage,
  type TogetherRequest,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { buildBlobShadow } from '../character/BlobShadow';
import { TogetherPanel } from './TogetherPanel';

const DRAWN_WITHIN = 70;
/** How high the middle of the ball is when it lies, and metres between two towers. */
const LIES_AT = 0.42;
const TOWERS_APART = 0.78;
/** The ball turns so often in a second. */
const SPINS = 5;

const MISSED: Readonly<Record<BallProblem, string>> = {
  far: 'Out of reach.',
  early: 'Too soon.',
  twice: 'You had it last. Somebody else has to get it.',
};
const DONE: Readonly<Record<TogetherDeed, string>> = {
  rope: 'The rope is stretched',
  wave: 'Seen, and waved back',
  bench: 'Room for two',
  raft: 'Good company',
};

export interface TogetherWorld {
  rules: CompanyRules;
  models: { spawn(name: string, variant?: number): THREE.Object3D };
  names: { title: string; boat: string; glider: string };
  /** This player, as the room knows them. */
  me: () => string;
  ask: (request: TogetherRequest) => void;
  say: (words: string) => void;
  play: (effect: 'cast' | 'plunk') => void;
  announce: (heading: string, title: string, lines: string[]) => void;
  ground: (x: number, z: number) => number | undefined;
  makeWay: () => boolean;
}

interface Use {
  label: string;
  away: number;
  use: () => void;
}

/** What two or more do together on this page (`packages/content/src/together.ts`): the ball, the castle and the board. */
export class TogetherShow {
  readonly group = new THREE.Group();
  readonly panel: TogetherPanel;
  done: readonly TogetherDeed[] = [];
  private seconds = 0;
  private best = 0;
  private ball: { state: BallState; from: number } | undefined;
  private now = 0;
  private readonly balloon: THREE.Object3D;
  private readonly shadow = buildBlobShadow(0.42);
  /** Where it will come down. */
  private readonly mark = buildBlobShadow(0.8);
  private readonly castle = new THREE.Group();
  /** Between its two posts, for whoever has helped to stretch it. */
  private readonly rope: THREE.Object3D;
  private floor: number | undefined;
  private castleFloor: number | undefined;

  constructor(private readonly world: TogetherWorld) {
    this.group.name = 'together';
    this.balloon = world.models.spawn('beach-ball');
    this.rope = world.models.spawn('long-rope');
    this.shadow.visible = true;
    (this.mark.material as THREE.MeshBasicNodeMaterial).opacity = 0.25;
    this.group.add(this.balloon, this.shadow, this.mark, this.castle, this.rope);
    this.panel = new TogetherPanel({
      rules: world.rules,
      names: world.names,
      ask: world.ask,
      facts: () => ({ done: this.done, seconds: this.seconds, best: this.best }),
    });
    document.body.append(this.panel.element);
  }

  hear(message: TogetherMessage): void {
    const { world, panel } = this;
    switch (message.type) {
      case 'done':
        this.heardDone(message);
        break;
      case 'ball': {
        const { ball, passed, best, fell } = message;
        const isNew = ball.touches > 0 && ball.touches !== this.ball?.state.touches;
        this.ball = { state: ball, from: this.now - passed };
        this.best = best;
        if (isNew) world.play('cast');
        if (fell !== undefined) {
          world.play('plunk');
          if (fell >= world.rules.ball.told) world.say(`${fell} in the air without a miss.`);
        }
        panel.refresh();
        break;
      }
      case 'missed':
        world.say(MISSED[message.problem]);
        break;
      case 'plan':
        panel.showPlan(message.towers, message.seconds);
        break;
      case 'built':
        panel.built(message.right, message.plan);
        break;
      case 'castle':
        this.build(message.towers, message.by);
        break;
    }
  }

  private heardDone({
    done,
    seconds,
    now,
    with: other,
  }: Extract<TogetherMessage, { type: 'done' }>): void {
    const { world } = this;
    const grew = seconds > this.seconds && !done.includes('raft');
    const isFirst = this.seconds === 0 && this.done.length === 0;
    this.done = done;
    this.seconds = seconds;
    if (now) {
      const { title, boat, glider } = world.names;
      const isPair = done.includes('rope') && done.includes('wave');
      const gives =
        now === 'bench'
          ? `The title ${title} is yours`
          : now === 'raft'
            ? `The ${boat} is yours: a very slow boat`
            : isPair
              ? `${glider} is yours: a glider`
              : 'One more errand for two, and there is a glider in it';
      world.announce(DONE[now], other ? `with ${other}` : 'Together', [gives]);
    } else if (grew && !isFirst) {
      world.say(`In good company: ${seconds} of ${world.rules.raft.seconds} seconds.`);
    }
    this.panel.refresh();
  }

  private build(towers: readonly number[], by: string): void {
    this.castle.clear();
    towers.forEach((tall, i) => {
      if (tall === 0) return;
      const tower = this.world.models.spawn('sand-tower', tall - 1);
      const row = i % 3;
      tower.position.set((row - 1) * TOWERS_APART, 0, (Math.floor(i / 3) - 0.5) * TOWERS_APART);
      this.castle.add(tower);
    });
    this.castle.userData.by = by;
  }

  use(x: number, z: number): Use | undefined {
    const { rules, me } = this.world;
    const from = (spot: { x: number; z: number }) => Math.hypot(spot.x - x, spot.z - z);
    const { ball } = this;
    if (
      ball &&
      !ballProblem(rules, ball.state, { id: me(), x, z }, this.now - ball.from + ball.state.at)
    ) {
      const away = from(ball.state.to);
      return { label: 'Knock it up', away, use: () => this.world.ask({ type: 'ball' }) };
    }
    for (const [spot, label, page] of [
      [rules.board, 'For two or more', 'board'],
      [rules.castle, 'Build a castle', 'castle'],
    ] as const) {
      if (from(spot) > spot.reach) continue;
      return {
        label,
        away: from(spot),
        use: () => {
          if (this.world.makeWay()) this.panel.open(page);
        },
      };
    }
    return undefined;
  }

  update(now: number, x: number, z: number): void {
    this.now = now;
    const { rules, ground } = this.world;
    const isNear = Math.hypot(rules.ball.x - x, rules.ball.z - z) < DRAWN_WITHIN;
    this.group.visible = isNear;
    if (!isNear) return;
    this.floor ??= ground(rules.ball.x, rules.ball.z);
    this.castleFloor ??= ground(rules.castle.x, rules.castle.z);
    // A little back from where one stands to build it.
    this.castle.position.set(rules.castle.x, this.castleFloor ?? 0, rules.castle.z - 1.9);
    const floor = this.floor ?? 0;
    const [a, b] = rules.errands.rope.ends;
    this.rope.visible = this.done.includes('rope');
    this.rope.position.set((a.x + b.x) / 2, floor, a.z - 0.7);
    const { state, from } = this.ball ?? {};
    if (!state || from === undefined) {
      this.balloon.position.set(rules.ball.x, floor + LIES_AT, rules.ball.z);
      this.shadow.position.set(rules.ball.x, floor + 0.04, rules.ball.z);
      this.mark.visible = false;
      return;
    }
    const flies = state.flight > 0;
    const share = flies ? Math.min(1, (now - from) / state.flight) : 1;
    const atX = state.from.x + (state.to.x - state.from.x) * share;
    const atZ = state.from.z + (state.to.z - state.from.z) * share;
    const high = flies ? ballHeight(state.flight, share) : LIES_AT;
    this.balloon.position.set(atX, floor + high, atZ);
    if (flies) this.balloon.rotation.x = Math.round(now * SPINS * 2) * 0.5;
    this.shadow.position.set(atX, floor + 0.04, atZ);
    this.shadow.scale.setScalar(flies ? Math.max(0.5, 1 - high * 0.08) : 1);
    this.mark.visible = flies;
    this.mark.position.set(state.to.x, floor + 0.03, state.to.z);
  }

  /** The connection is gone: the ball lies where it began until the room says otherwise. */
  left(): void {
    this.ball = undefined;
    this.castle.clear();
  }
}
