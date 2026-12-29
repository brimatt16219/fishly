import {
  MARKET,
  type MarketWare,
  OLD_BOAT,
  type Place,
  type Ware,
  type WareStand,
} from '@fishly/content';
import {
  type BagView,
  type MarketMessage,
  type MarketRequest,
  type MarketWord,
  sayWord,
  timeOfDay,
  turnOf,
  wallOf,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { WareWords } from '../scene/Wares';
import { coinCount } from '../ui/GameWindow';
import { PasswordPanel } from './PasswordPanel';
import { StallPanel } from './StallPanel';
import { lookPartOf, marketNews, stallOf, wareName } from './words';

/** Farther from the player than this nothing of it is drawn, in metres. */
const SHOWN_WITHIN = 70;
const RADIANS = Math.PI / 180;

export interface MarketDeskOptions {
  models: ModelLibrary;
  request: (request: MarketRequest) => void;
  /** The night the room has, and the hour. */
  night: () => number;
  hour: () => number;
  level: () => number;
  picture: (ware: MarketWare, isBig: boolean) => HTMLElement | undefined;
  say: (words: string) => void;
  read: (title: string, lines: readonly string[]) => void;
  play: (effect: Effect) => void;
  /** Before one of its windows opens: walks no farther, and shuts the others. */
  beforePanel: () => void;
  /** Goes down under the boat, once it knows the player. */
  enter: () => void;
}

/**
 * Undersold as the page has it: the light round the old boat, the chalk on
 * tonight's wall, the word once the player knows it, and the windows of its
 * stalls. What lies on the boards is drawn by `Wares`, as at any other shop.
 */
export class MarketDesk {
  readonly group = new THREE.Group();
  readonly stall: StallPanel;
  readonly password: PasswordPanel;
  /** What a player has bought that they wear, by id. A guild's gifts are among it. */
  looks: readonly string[] = [];
  private readonly options: MarketDeskOptions;
  private word: { night: number; word: MarketWord } | undefined;
  /** The player pressed at the wall, and is owed what it says. */
  private isReading = false;
  private chalk: THREE.Object3D | undefined;
  private glow: THREE.Object3D | undefined;

  constructor(options: MarketDeskOptions) {
    this.options = options;
    this.group.name = 'undersold';
    this.stall = new StallPanel({
      request: options.request,
      night: options.night,
      level: options.level,
      looks: () => this.looks,
      picture: options.picture,
    });
    this.password = new PasswordPanel((word) => options.request({ type: 'say', word }));
  }

  /** Whether somebody answers now. */
  get isOpen(): boolean {
    return MARKET.opens.includes(timeOfDay(this.options.hour()));
  }

  /** Whether the player knows tonight's word. */
  get knows(): boolean {
    return this.word?.night === this.options.night();
  }

  /** What the notice board says of it. */
  get news(): string {
    return marketNews(this.options.night(), this.isOpen);
  }

  /** The wall with the chalk, while there is any. */
  get wall(): readonly Place[] {
    return this.isOpen ? [wallOf(MARKET, this.options.night())] : [];
  }

  readWall(): void {
    this.isReading = true;
    this.options.request({ type: 'read' });
  }

  /** The player knocks and has no word for it yet. Says whether anybody is there to ask for one. */
  ask(): boolean {
    if (!this.isOpen || this.knows) return false;
    this.options.beforePanel();
    this.password.open();
    return true;
  }

  /** The boat opens to them: what they say as it does. */
  said(): void {
    if (!this.word) return;
    this.options.say(`"${sayWord(MARKET, this.word.word)}." The boat lifts by a hand.`);
  }

  hear(message: MarketMessage): void {
    switch (message.type) {
      case 'word':
        this.word = { night: message.night, word: message.word };
        if (this.isReading) {
          this.isReading = false;
          this.options.play('page');
          this.options.read('Chalk, low down', [
            `"${sayWord(MARKET, message.word)}"`,
            'Under it somebody has drawn a boat, the wrong way up. The chalk is fresh.',
          ]);
        } else if (this.password.isOpen) {
          this.password.close();
          this.options.enter();
        }
        break;
      case 'worn':
        this.looks = message.looks;
        this.stall.refresh();
        break;
      case 'bought': {
        const ware = stallOf(message.stall)?.wares.find(({ id }) => id === message.ware);
        this.options.play('coin');
        if (ware) this.stall.bought(ware, message.count);
        break;
      }
      case 'refused':
        this.isReading = false;
        if (this.password.isOpen) this.password.refused(message.problem, message.seconds);
        else if (this.stall.isOpen) this.stall.refused(message.problem);
    }
  }

  openStall(stall: string, first?: string): void {
    this.options.beforePanel();
    this.stall.open(stall, first);
  }

  /** Whether the things of a stand lie there tonight. */
  lies({ night, round }: Pick<WareStand, 'night' | 'round'>): boolean {
    return night === undefined || turnOf(this.options.night(), round) === night;
  }

  /** What the tag over something on a stall says. */
  wareWords({ kind, id }: Ware, stand: WareStand, bag: BagView | undefined): WareWords {
    const ware = stallOf(stand.sells ?? '')?.wares.find((one) => one.id === id);
    const isOwn =
      (kind === 'rod' && bag?.rods.includes(id) === true) ||
      (kind === 'bobber' && bag?.bobbers.includes(id) === true) ||
      (kind === 'look' && this.looks.includes(id));
    const price = document.createElement('span');
    price.className = 'price';
    price.append(isOwn ? 'Yours' : coinCount(ware?.price ?? 0));
    return { name: ware ? wareName(ware) : id, price, key: `${id} ${isOwn}` };
  }

  /** The chalk and the light. Call every frame. */
  update(focus: { x: number; z: number }): void {
    const { isOpen } = this;
    const { models, night } = this.options;
    const near = (x: number, z: number): boolean =>
      Math.hypot(x - focus.x, z - focus.z) < SHOWN_WITHIN;
    const { chalk: at } = wallOf(MARKET, night());
    if (isOpen && !this.chalk && models.ready('chalk-word')) {
      this.chalk = models.spawn('chalk-word');
      this.group.add(this.chalk);
    }
    if (this.chalk) {
      this.chalk.visible = isOpen && near(at.x, at.z);
      this.chalk.position.set(at.x, at.y, at.z);
      this.chalk.rotation.y = at.turn * RADIANS;
    }
    const { x, y, z, turn } = OLD_BOAT;
    if (isOpen && !this.glow && models.ready('boat-light')) {
      this.glow = models.spawn('boat-light');
      this.glow.position.set(x, y + 0.02, z);
      this.glow.rotation.y = turn * RADIANS;
      this.group.add(this.glow);
    }
    if (this.glow) this.glow.visible = isOpen && near(x, z);
  }
}

/** Something that lies on a stall of Undersold and is no rod, bobber or bait. Nothing while its file is on its way. */
export function wareModel(models: ModelLibrary, { kind, id }: Ware): THREE.Object3D | undefined {
  const name =
    kind === 'look' ? `${lookPartOf(id)}-${id}` : kind === 'relic' ? `figure-${id}` : `decor-${id}`;
  return models.ready(name) ? models.spawn(name) : undefined;
}

/** What the fish is said to have said, by whoever buys it there: another for each sale. */
export const lastWords = (coins: number, count: number): string => {
  const { says } = MARKET.buyer;
  return says[(coins * 7 + count * 3) % says.length] ?? '';
};
