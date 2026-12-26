import type { DanglesRules } from '@fishly/content';
import type { BaitNews } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { PALETTE, type Paint } from '../models/palette';
import { boxPaint, painted } from '../placetest/boxes';
import type { TrapUse } from '../traps/TrapDesk';

/** One pixel of the picture, in metres. */
const PIXEL = 1 / 16;
const snap = (metres: number): number => Math.round(metres / PIXEL) * PIXEL;
/** How high the sign hangs over the ground, and how far one twitch and the bite move it. */
const HANGS_AT = 2.1;
const TWITCH = 0.3;
const BITE = 1.5;
/** Seconds in which it goes up once it was taken, and how far. */
const GOES = 1.6;
const FAR = 14;
/** Seconds that the news of the quest is given to be read. */
const AFTER = 2.6;

const WORDS: Readonly<Record<BaitNews, readonly [words: string, lasts: number]>> = {
  hung: ['The sign hangs. Somewhere above, somebody has stopped humming.', 4],
  twitch: ['It twitches. Leave it be.', 1.6],
  bite: ['Now! PULL!', 1.6],
  early: ['Too soon. That was only a nibble. The sign has come back, a little damp.', 5],
  missed: ['It has let go again. The sign has come back, with a dent in it.', 5],
  down: ['You have it! Something very large gives in, and lets down what it had.', 7],
};

export interface LooseEvents {
  say: (words: string, lasts?: number) => void;
  play: (effect: 'bobberTwitches' | 'bobberUnder' | 'cloudStirs' | 'click-slow') => void;
  ask: (request: { type: 'bait' | 'pull' }) => void;
  shake: (pixels: number, lasts: number) => void;
  /** Whether a quest of the player's asks for a bait on it. */
  wantsBait: () => boolean;
}

/** The slack line of the Loose End, for whoever has a sign to hang on it (`apps/server/src/room/LooseLine.ts`). */
export class LooseLine {
  readonly group = new THREE.Group();
  private readonly sign = new THREE.Group();
  private isHung = false;
  /** What it last did, and when. */
  private last: BaitNews | undefined;
  private at = 0;
  /** Once it was taken, the news of the quest comes in the same moment: this is said after it. */
  private owes = false;

  constructor(
    private readonly rules: DanglesRules,
    ground: number,
    private readonly events: LooseEvents,
  ) {
    this.box('clothNavy', [0.0625, 9, 0.0625], 0, 4.9);
    this.box('plankDark', [1.4, 0.7, 0.1], 0, 0);
    this.box('paintWhite', [1.25, 0.55, 0.14], 0, 0);
    // FULL, in four strokes that nobody up there can read.
    for (const x of [-0.42, -0.14, 0.14, 0.42]) this.box('parasolRed', [0.12, 0.34, 0.18], x, 0);
    this.sign.rotation.y = Math.PI / 4;
    this.group.add(this.sign);
    this.group.position.set(rules.loose.x, ground, rules.loose.z);
    this.group.visible = false;
  }

  private box(paint: Paint, size: readonly [number, number, number], x: number, y: number): void {
    const mesh = new THREE.Mesh(
      painted(new THREE.BoxGeometry(...size), PALETTE[paint]),
      boxPaint(),
    );
    mesh.position.set(x, y, 0);
    this.sign.add(mesh);
  }

  hear(news: BaitNews, now: number): void {
    const { events } = this;
    this.isHung = news === 'hung' || news === 'twitch' || news === 'bite';
    this.last = news;
    this.at = now;
    this.owes = news === 'down';
    if (!this.owes) events.say(...WORDS[news]);
    if (news === 'twitch') events.play('bobberTwitches');
    else if (news === 'bite') {
      events.play('bobberUnder');
      events.shake(2, 0.4);
    } else if (news === 'down') {
      events.play('cloudStirs');
      events.shake(3, 0.6);
    } else if (news !== 'hung') events.play('click-slow');
  }

  use(x: number, z: number): TrapUse | undefined {
    const { loose } = this.rules;
    const away = Math.hypot(loose.x - x, loose.z - z);
    if (away > loose.reach) return undefined;
    if (!this.isHung && !this.events.wantsBait()) return undefined;
    const type = this.isHung ? 'pull' : 'bait';
    return {
      label: this.isHung ? 'Pull' : 'Hang up the sign',
      away,
      use: () => this.events.ask({ type }),
    };
  }

  update(now: number): void {
    const since = now - this.at;
    if (this.owes && since > AFTER) {
      this.owes = false;
      this.events.say(...WORDS.down);
    }
    const goes = this.last === 'down' && since < GOES;
    this.group.visible = this.isHung || goes;
    if (!this.group.visible) return;
    let y = HANGS_AT;
    if (goes) y += BITE + (since / GOES) * (since / GOES) * FAR;
    else if (this.last === 'twitch' && since < 0.5) y += Math.sin((since / 0.5) * Math.PI) * TWITCH;
    else if (this.last === 'bite') y += Math.min(1, since / 0.2) * BITE;
    this.sign.position.y = snap(y);
  }
}
