import { type DaftTask, NUISANCE, ROOT_WINDOW } from '@fishly/content';
import type { AskMessage, AskRequest, BookEntry } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { IndexPanel } from './IndexPanel';
import { WindowPanel } from './WindowPanel';
import { ASK_PROBLEMS } from './words';

/** Farther from the player than this nothing of it is drawn, in metres. */
const SHOWN_WITHIN = 70;
const RADIANS = Math.PI / 180;
const FLOOR = 1;
const PIXEL = 1 / 16;
/** Seconds it falls about, and those between two hops while it wants something. */
const LAUGHS = 1.6;
const HOPS = 0.9;
/** How far the panes are from the middle of the window, and how high that is, in metres. */
const PANE = { round: 0.56, high: 1.5, front: 0.12 } as const;
/** The words over the game stay this long. */
const NOTE = 6;

const { words, spots, reach, tasks } = NUISANCE;
const ONE_OF = <T>(list: readonly T[], at: number): T | undefined => list[at % list.length];

export interface AskShowOptions {
  models: ModelLibrary;
  ask: (request: AskRequest) => void;
  say: (words: string, lasts?: number) => void;
  play: (effect: Effect) => void;
  playAt: (effect: Effect, x: number, z: number) => void;
  read: (title: string, lines: readonly string[]) => void;
  ground: (x: number, z: number) => number | undefined;
  book: () => readonly BookEntry[];
  /** Asks the room for the book, before it is looked into. */
  freshBook: () => void;
  picture: (fishId: string) => HTMLElement | undefined;
  /** Before a window opens: walks no farther, and shuts the others. False while the player is busy. */
  beforePanel: () => boolean;
}

/**
 * The cards of the Lending Rocks, Nuisance, and the window of the root, as the page has them.
 * The room says where the creature is, what it wants and whether it was done.
 */
export class AskShow {
  readonly group = new THREE.Group();
  readonly cards: IndexPanel;
  readonly window: WindowPanel;
  private readonly options: AskShowOptions;
  private seconds = 0;
  private readonly player = { x: 0, z: 0 };

  private beast: THREE.Object3D | undefined;
  private where: { spot: number | undefined; until: number } = { spot: undefined, until: 0 };
  private wants: { task: DaftTask; at: number; of: number; until: number } | undefined;
  private laughedAt = Number.NEGATIVE_INFINITY;
  /** It has had enough of this player for as long as it stays. */
  private isDone = false;
  private isGreeted = false;
  private turns = 0;

  private readonly drops = new Map<string, THREE.Object3D>();

  constructor(options: AskShowOptions) {
    this.options = options;
    this.group.name = 'asks';
    this.cards = new IndexPanel(options);
    this.window = new WindowPanel(options.ask);
  }

  get panels(): readonly (IndexPanel | WindowPanel)[] {
    return [this.cards, this.window];
  }

  /** The room is left: nothing of it is known any more. */
  left(): void {
    this.where = { spot: undefined, until: 0 };
    this.wants = undefined;
  }

  hear(message: AskMessage): void {
    const { options } = this;
    switch (message.type) {
      case 'cards':
        this.cards.hear(message);
        return;
      case 'named':
        options.play(message.right ? 'stamp' : 'page');
        this.cards.hear(message);
        return;
      case 'beast': {
        const { spot, left } = message;
        if (spot !== this.where.spot) {
          this.isDone = false;
          this.isGreeted = false;
          this.turns++;
        }
        this.where = { spot, until: this.seconds + left };
        return;
      }
      case 'wants':
        this.wanted(message);
        return;
      case 'laughed':
        this.wants = undefined;
        this.isDone = true;
        this.laughedAt = this.seconds;
        options.play('laugh');
        options.say(
          `${ONE_OF(words.gone, this.turns) ?? ''} ${message.coins} coins and ${message.xp} XP.`,
          NOTE + 2,
        );
        return;
      case 'bored':
        this.wants = undefined;
        this.isDone = true;
        options.say(ONE_OF(words.bored, this.turns) ?? '', NOTE);
        return;
      case 'window':
        this.window.hear(message);
        return;
      case 'solved':
        options.play('questDone');
        options.read('The window of the root', [
          ROOT_WINDOW.words.solved,
          ROOT_WINDOW.words.done,
          `You take ${message.coins.toLocaleString('en')} coins and ${message.xp.toLocaleString('en')} XP.`,
        ]);
        return;
      case 'drop':
        options.say(ROOT_WINDOW.words.drop.replace('{n}', `${message.count}`), NOTE + 4);
        return;
      case 'picked': {
        const sky = ROOT_WINDOW.drops.find(({ id }) => id === message.drop)?.skyName ?? '';
        options.say(
          ROOT_WINDOW.words.picked
            .replace('{who}', message.who)
            .replace('{sky}', sky.toLowerCase()),
          NOTE,
        );
        return;
      }
      case 'refused':
        if (message.about === 'cards' && this.cards.isOpen) this.cards.refused(message.problem);
        else if (message.about === 'window' && this.window.isOpen) {
          this.window.refused(message.problem);
        } else {
          if (message.problem === 'had' || message.problem === 'full') this.isDone = true;
          options.say(
            (message.problem === 'had' && words.had[0]) ||
              (message.problem === 'full' && words.full[0]) ||
              ASK_PROBLEMS[message.problem],
            NOTE,
          );
        }
    }
  }

  private wanted({ task: id, at, of, left }: Extract<AskMessage, { type: 'wants' }>): void {
    const task = tasks.find((one) => one.id === id);
    if (!task) return;
    const isNext = at > 0 && this.wants?.at === at - 1;
    this.wants = { task, at, of, until: this.seconds + left };
    if (isNext) this.laughedAt = this.seconds;
    const spot = this.spot;
    if (spot) this.options.playAt(isNext ? 'laugh' : 'petChirps', spot.x, spot.z);
    const before = isNext ? `${ONE_OF(words.done, at + this.turns) ?? ''} ` : '';
    this.options.say(`${before}"${task.line}"`, Math.min(left, 12));
  }

  private get spot() {
    const { spot } = this.where;
    return spot === undefined ? undefined : spots[spot];
  }

  /** What the notice board says of it, while it is about. */
  get news(): string | undefined {
    const { spot } = this;
    const line = ONE_OF(words.news, this.turns);
    return spot && line?.replace('{place}', spot.place);
  }

  /** How far one has got, and in how many seconds. */
  get goal(): string | undefined {
    const { wants } = this;
    if (!wants) return undefined;
    const left = Math.max(0, Math.ceil(wants.until - this.seconds));
    return `${wants.task.goal} (${wants.at + 1} of ${wants.of}, ${left} s)`;
  }

  /** The creature, while it is there and wants something of whoever comes. */
  get beastPlaces(): { x: number; z: number; reach: number }[] {
    const { spot } = this;
    return spot && !this.wants && !this.isDone ? [{ x: spot.x, z: spot.z, reach }] : [];
  }

  openCards(): void {
    if (!this.options.beforePanel()) return;
    this.options.freshBook();
    this.cards.open();
  }

  openWindow(): void {
    if (this.options.beforePanel()) this.window.open();
  }

  /** Call every frame. */
  update(seconds: number, at: { x: number; z: number }): void {
    this.seconds = seconds;
    this.player.x = at.x;
    this.player.z = at.z;
    this.drawBeast();
    this.drawWindow();
  }

  private drawBeast(): void {
    const { spot, options, seconds, player } = this;
    const away = spot ? Math.hypot(spot.x - player.x, spot.z - player.z) : Number.POSITIVE_INFINITY;
    if (!this.beast && away < SHOWN_WITHIN && options.models.ready(NUISANCE.model)) {
      this.beast = options.models.spawn(NUISANCE.model);
      this.group.add(this.beast);
    }
    const { beast } = this;
    if (!beast) return;
    beast.visible = away < SHOWN_WITHIN;
    if (!spot || !beast.visible) return;
    const laughs = seconds - this.laughedAt;
    const ground = options.ground(spot.x, spot.z) ?? 0;
    // It hops while it waits, and rocks from side to side when it laughs. Both in whole pixels.
    const beat = this.wants ? HOPS : HOPS * 3;
    const hop = Math.max(0, Math.sin(((seconds % beat) / HOPS) * Math.PI));
    const isHopping = seconds % beat < HOPS && laughs > LAUGHS;
    const up = isHopping ? Math.round((hop * 0.3) / PIXEL) * PIXEL : 0;
    beast.position.set(spot.x, ground + up, spot.z);
    const facing = Math.atan2(player.x - spot.x, player.z - spot.z);
    // In eighths of a turn, so that its fur does not crawl.
    beast.rotation.set(0, Math.round(facing / (Math.PI / 4)) * (Math.PI / 4), 0);
    if (laughs < LAUGHS) beast.rotation.z = Math.floor(laughs * 6) % 2 === 0 ? 1.2 : -1.2;
    if (away <= reach + 2 && !this.isGreeted && !this.wants && !this.isDone) {
      this.isGreeted = true;
      options.say(ONE_OF(words.greets, this.turns) ?? '', NOTE);
    }
  }

  private drawWindow(): void {
    const { x, z, turn } = ROOT_WINDOW;
    const { x: px, z: pz } = this.player;
    const isNear = Math.hypot(x - px, z - pz) < 20;
    const { drops, panes } = this.window.shown;
    const isWhole = drops.length === ROOT_WINDOW.drops.length;
    for (const [i, { id }] of ROOT_WINDOW.drops.entries()) {
      const name = `root-drop-${id}`;
      let drop = this.drops.get(id);
      if (!drop && isNear && this.options.models.ready(name)) {
        drop = this.options.models.spawn(name);
        this.drops.set(id, drop);
        this.group.add(drop);
      }
      if (!drop) continue;
      drop.visible = isNear && drops.includes(id);
      const pane = isWhole ? Math.max(0, panes.indexOf(i)) : i;
      const angle = (pane / ROOT_WINDOW.drops.length) * Math.PI * 2;
      const side = Math.sin(angle) * PANE.round;
      const way = turn * RADIANS;
      drop.position.set(
        x + Math.cos(way) * side + Math.sin(way) * PANE.front,
        FLOOR + PANE.high + Math.cos(angle) * PANE.round,
        z - Math.sin(way) * side + Math.cos(way) * PANE.front,
      );
      drop.rotation.y = way;
    }
  }

  /** For tests and for looking at the game. */
  get state() {
    const { where, wants, isDone } = this;
    return { spot: where.spot, wants: wants?.task.id, at: wants?.at, isDone };
  }
}
