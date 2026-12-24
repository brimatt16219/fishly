import {
  DREAMS,
  type DreamWord,
  INSIDE_ROOMS,
  type PlacedRoom,
  type RoomLook,
} from '@fishly/content';
import {
  CRADLE,
  EMBERJAW_CALDERA,
  ISLETS,
  JAW,
  placements,
  turned,
} from '@fishly/content/lanternquay';
import {
  type DreamMessage,
  type DreamProblem,
  type DreamRequest,
  dreamLeft,
  wordOf,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import { countWords } from '../fen/BellCount';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { LampSpot } from '../sky/lamps';
import { buildPools } from '../water/Pools';

/** The whole island is turned by this. */
const TURN = Math.PI / 4;
const PACK = 'islet-emberjaw-caldera';
const ROOM_PACK = 'inside-ember';
/** The hinge of the lid over that eye, as the island is written (`Sleeper.ts`). */
const LID = { x: 12.6, z: -30.05 } as const;
/** Farther from him than this nothing of it is drawn. */
const SHOWN_WITHIN = 90;
/** Seconds of the last word on a dream in the goal line. */
const LAST_WORD = 5;
/** Seconds what hangs over his eye takes to go round. */
const ROUND = 26;

const PROBLEMS: Record<DreamProblem, string> = {
  away: 'Go up to the horn.',
  shut: 'You do not know that word yet.',
  trading: 'Finish your trade first.',
};

export interface DreamShowOptions {
  models: ModelLibrary;
  play: (effect: Effect, options?: { note?: number }) => void;
  say: (words: string) => void;
  announce: (heading: string, title: string, lines: readonly string[]) => void;
  ask: (request: DreamRequest) => void;
}

/**
 * What the giant of Emberjaw dreams for this player: the room behind his
 * eyelid as the word they whispered has it, with its water, the light that
 * comes out under the lid, and what hangs over his eye for each dream they
 * have fished in.
 */
export class DreamShow {
  readonly group = new THREE.Group();
  /** The dreams a fish was landed in, by their words. */
  dreamt: readonly string[] = [];
  private readonly options: DreamShowOptions;
  private dream: { word: DreamWord; from: number } | undefined;
  /** What he dreams now, by the word for it. */
  get word(): string | undefined {
    return this.dream?.word.id;
  }
  private readonly built = new Map<string, { group: THREE.Group; lights: LampSpot[] }>();
  private outside: { group: THREE.Group; glow: THREE.Object3D; hoop: THREE.Group } | undefined;
  private readonly light = new THREE.MeshBasicNodeMaterial();
  private readonly pieces = new Map<string, THREE.Object3D>();
  private last: { words: string; until: number } | undefined;
  private seconds = 0;
  /** Whether the player is on the Caldera, or inside it. */
  private isNear = false;
  private readonly place = INSIDE_ROOMS.find(({ room }) => room.id === DREAMS.room);

  constructor(options: DreamShowOptions) {
    this.options = options;
    this.group.name = 'dreams';
  }

  hear(message: DreamMessage): void {
    const { options } = this;
    switch (message.type) {
      case 'dream': {
        const word = wordOf(DREAMS, message.word);
        if (!word) return;
        this.dream = { word, from: this.seconds - message.ago };
        this.last = undefined;
        if (message.ago < 2) {
          options.play('mumble');
          options.say(word.says);
        }
        return;
      }
      case 'woke':
        this.dream = undefined;
        this.last = { words: 'He turns over. The dream is gone.', until: this.seconds + LAST_WORD };
        options.play('mumble');
        return;
      case 'dreamt': {
        const isFirst = this.dreamt.length === 0;
        const more = message.words.filter((word) => !this.dreamt.includes(word));
        const told = this.heard && more.length > 0;
        this.dreamt = message.words;
        this.heard = true;
        this.hang();
        if (!told) return;
        options.announce('He has kept it', 'Something new over his eye', [
          isFirst
            ? 'He hangs up what he has dreamed, so as not to lose it'
            : `${message.words.length} of ${DREAMS.words.length} hang there`,
        ]);
        return;
      }
      case 'unheard':
        options.say(PROBLEMS[message.problem]);
    }
  }
  /** What was kept has been told of: from then on, one more is news. */
  private heard = false;

  left(): void {
    this.dream = undefined;
    this.last = undefined;
    this.heard = false;
  }

  whisper(word: string): void {
    this.options.ask({ type: 'whisper', word });
  }

  /** Whether he dreams of something for this player, which opens his eyelid to them. */
  get dreams(): boolean {
    return this.now !== undefined;
  }

  /** The dream there is, by its word. */
  get now(): DreamWord | undefined {
    const { dream } = this;
    if (!dream || dreamLeft(DREAMS, this.seconds - dream.from) === undefined) return undefined;
    return dream.word;
  }

  /** How the room behind his eyelid looks for this dream, over how it always does. */
  get look(): Partial<RoomLook> | undefined {
    return this.now?.look;
  }

  /**
   * The lights of the dream, of its water among them, in place of those that
   * the room has of its own. Nothing for any other room.
   */
  lamps(room: string | undefined): readonly LampSpot[] | undefined {
    const now = this.now;
    return room === DREAMS.room && now ? this.built.get(now.id)?.lights : undefined;
  }

  get goal(): string | undefined {
    const { dream, seconds } = this;
    if (!this.isNear) return undefined;
    const left = dream && dreamLeft(DREAMS, seconds - dream.from);
    if (dream && left !== undefined) {
      const what = dream.word.label.replace(/^.*: /, '');
      return left <= DREAMS.deepest.last
        ? `He is deep in it. Quick bites ${countWords(left)}`
        : `He dreams of ${what} ${countWords(left)}`;
    }
    return this.last && seconds < this.last.until ? this.last.words : undefined;
  }

  update(seconds: number, player: { x: number; z: number }, place: PlacedRoom | undefined): void {
    this.seconds = seconds;
    const room = place?.room.id;
    const now = this.now;
    const inDream = room === DREAMS.room;
    if (inDream && now && !this.built.has(now.id)) this.build(now);
    for (const [id, { group }] of this.built) group.visible = inDream && id === now?.id;
    const at = EMBERJAW_CALDERA_AT;
    const near = !room && Math.hypot(player.x - at.x, player.z - at.z) < SHOWN_WITHIN;
    this.isNear = near || place?.inside.of === DREAMS.place;
    if (near) this.standOutside();
    const { outside } = this;
    if (!outside) return;
    outside.group.visible = near;
    outside.glow.visible = near && now !== undefined;
    if (now) {
      // The eye goes to and fro under the lid, as one does in a dream.
      const flicker = 0.75 + 0.25 * Math.sign(Math.sin(seconds * 3.1) + Math.sin(seconds * 5.3));
      this.light.color.set(now.lid).multiplyScalar(flicker);
    }
    // In twelve steps a second, as everything small moves here.
    outside.hoop.rotation.y = (Math.floor(seconds * 12) / 12 / ROUND) * Math.PI * 2;
  }

  /** Builds what stands in one dream, and its water, once their models are here. */
  private build(word: DreamWord): void {
    const { models } = this.options;
    const { place } = this;
    if (!place || !models.holds(ROOM_PACK)) return;
    const { sea } = place;
    const { group, lights } = models.place(
      placements(word.things).map((spot) => ({ ...spot, x: spot.x + sea.x, z: spot.z + sea.z })),
    );
    const pool = ISLETS.find(({ id }) => id === DREAMS.room)?.pools?.[0];
    if (pool) {
      // Each has a water of its own, and none is drawn as another's.
      const [first = [0, 0], ...rest] = pool.outline;
      const nth = DREAMS.words.indexOf(word);
      const outline = [[first[0] + nth * 0.001, first[1]] as const, ...rest];
      const steps = buildPools([{ ...pool, outline, glow: word.glow }], []);
      let made = steps.next();
      while (!made.done) made = steps.next();
      group.add(made.value);
    }
    this.group.add(group);
    const shines = (place.room.pools ?? []).flatMap(({ shines: spots = [] }) =>
      spots.map(({ x, y, z }) =>
        Object.assign(new THREE.Vector3(sea.x + x, y, sea.z + z), { color: word.glow.rim }),
      ),
    );
    this.built.set(word.id, { group, lights: [...(lights as LampSpot[]), ...shines] });
  }

  /** What there is of it on his face. */
  private standOutside(): void {
    const { models } = this.options;
    if (this.outside || !models.holds(PACK)) return;
    const group = new THREE.Group();
    const glow = models.spawn('lid-glow');
    glow.traverse((part) => {
      if (part instanceof THREE.Mesh) part.material = this.light;
    });
    const [lidX, lidZ] = turned(LID.x, LID.z);
    glow.position.set(EMBERJAW_CALDERA_AT.x + lidX, JAW.face, EMBERJAW_CALDERA_AT.z + lidZ);
    glow.rotation.y = TURN;
    const hoop = new THREE.Group();
    const [x, z] = turned(CRADLE.x, CRADLE.z + CRADLE.hoop.z);
    hoop.position.set(
      EMBERJAW_CALDERA_AT.x + x,
      JAW.face + CRADLE.hoop.y,
      EMBERJAW_CALDERA_AT.z + z,
    );
    group.add(glow, hoop);
    this.group.add(group);
    this.outside = { group, glow, hoop };
    this.hang();
  }

  /** Hangs up a piece for each dream there has been a fish in. */
  private hang(): void {
    const { outside } = this;
    if (!outside) return;
    DREAMS.words.forEach(({ id, keepsake }, i) => {
      if (!this.dreamt.includes(id) || this.pieces.has(id)) return;
      const piece = this.options.models.spawn(keepsake.model, keepsake.variant);
      const angle = (i / DREAMS.words.length) * Math.PI * 2 + 0.4;
      const { reach } = CRADLE.hoop;
      piece.position.set(Math.cos(angle) * reach, 0, Math.sin(angle) * reach);
      piece.scale.setScalar(1.35);
      this.pieces.set(id, piece);
      outside.hoop.add(piece);
    });
  }
}

/** The middle of the Caldera in the sea. */
const EMBERJAW_CALDERA_AT = ((): { x: number; z: number } => {
  const islet = ISLETS.find(({ id }) => id === EMBERJAW_CALDERA.id);
  const [ground] = islet?.ground ?? [];
  return { x: ground?.x ?? 0, z: ground?.z ?? 0 };
})();
