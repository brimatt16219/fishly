import { BEDS, KILN } from '@fishly/content';
import type { BagView, EmberMessage, EmberRequest } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { EmberEffect } from '../audio/emberRecipes';
import { BedPanel } from '../cinderbloom/BedPanel';
import { OwnBed } from '../cinderbloom/OwnBed';
import { specialBurst } from '../effects/bursts';
import { GearSparks } from '../effects/GearEffects';
import type { Sparks } from '../effects/Sparks';
import { KilnPanel } from '../glasswrack/KilnPanel';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { LampLevel } from '../sky/lamps';
import type { TrapUse } from '../traps/TrapDesk';
import { bedLines, EMBER_PROBLEMS } from '../ui/emberWords';

export interface EmberIslesOptions {
  models: ModelLibrary;
  lampLevel: LampLevel;
  sparks: Sparks;
  ask: (request: EmberRequest) => void;
  /** The quests the player has finished. */
  quests: () => readonly string[];
  say: (words: string, lasts?: number) => void;
  sound: (name: EmberEffect) => void;
  /** A panel is about to open: whatever else is open shuts, and an idle line comes in. */
  beforePanel: () => void;
  fishPicture: (fishId: string) => HTMLElement | undefined;
  stuffPicture: (id: string) => HTMLElement | undefined;
  bobberPicture: (id: string) => HTMLElement;
}

/** What an open flower gives off. */
const FLOWER_LIGHT = {
  kind: 'embers',
  colors: [0xffe9c0, 0xffb347, 0xff6a3c],
  rate: 3,
} as const;

/**
 * The kiln of Glasswrack and the beds of Cinderbloom, in one thing for the page
 * to hold: it hears the room, draws what is this player's own, and says what
 * can be done from where they stand.
 */
export class EmberIsles {
  readonly group = new THREE.Group();
  readonly kiln: KilnPanel;
  readonly bedPanel: BedPanel;
  readonly bed: OwnBed;
  private readonly flowerSparks: GearSparks;
  /** The room has said once what is in the bed. */
  private told = false;

  constructor(private readonly options: EmberIslesOptions) {
    this.group.name = 'ember isles';
    const { ask, quests, fishPicture, stuffPicture, bobberPicture } = options;
    this.kiln = new KilnPanel({ ask, quests, fishPicture, stuffPicture, bobberPicture });
    this.bed = new OwnBed(options.models, options.lampLevel);
    this.bedPanel = new BedPanel({
      ask,
      bed: () => this.bed.now(performance.now()),
      picture: fishPicture,
    });
    this.flowerSparks = new GearSparks(options.sparks);
    this.group.add(this.bed.group);
  }

  get panels(): readonly (KilnPanel | BedPanel)[] {
    return [this.kiln, this.bedPanel];
  }

  update(bag: BagView): void {
    this.kiln.update(bag);
    this.bedPanel.update(bag);
  }

  hear(message: EmberMessage): void {
    const { say, sound, sparks } = this.options;
    switch (message.type) {
      case 'bed': {
        const before = this.bed.now(performance.now());
        this.bed.hear(message.bed, performance.now());
        if (this.told && !before && message.bed) {
          sound('plantScale');
          this.bedPanel.close();
          say(bedLines(message.bed)[1], 6);
        }
        this.told = true;
        this.bedPanel.refresh();
        break;
      }
      case 'blown':
        sound('glassBlow');
        specialBurst(sparks, KILN.spot.x + 1, 1.2, KILN.spot.z + 1, [0xffe9c0, 0xffb347], false);
        this.kiln.blown(message.bobberId);
        break;
      case 'refused': {
        const open = this.panels.find((panel) => panel.isOpen);
        if (open) open.say(EMBER_PROBLEMS[message.problem]);
        else say(EMBER_PROBLEMS[message.problem]);
        break;
      }
    }
  }

  /** The connection is gone, and with it what the room knew. */
  left(): void {
    this.told = false;
  }

  use(x: number, z: number): TrapUse | undefined {
    const near = (spot: { x: number; z: number; reach: number }): number | undefined => {
      const away = Math.hypot(spot.x - x, spot.z - z);
      return away <= spot.reach ? away : undefined;
    };
    const kiln = near(KILN.spot);
    if (kiln !== undefined) {
      return { label: 'The kiln', away: kiln, use: () => this.open(this.kiln) };
    }
    const bed = near(BEDS.spot);
    if (bed === undefined || !this.options.quests().includes(BEDS.quest)) return undefined;
    return { label: 'Your bed', away: bed, use: () => this.open(this.bedPanel) };
  }

  private open(panel: KilnPanel | BedPanel): void {
    this.options.beforePanel();
    panel.open();
  }

  frame(delta: number, player: THREE.Vector3): void {
    if (this.bed.update(performance.now(), player) === 'opened') {
      this.options.sound('bloomOpens');
      this.options.say('Your flower is out.', 5);
    }
    if (!this.bed.isFlowering || !this.bed.group.visible) return;
    this.flowerSparks.update(delta, FLOWER_LIGHT, (chosen, out) => {
      const angle = chosen * Math.PI * 2;
      const { x, y, z } = this.bed.group.position;
      out.set(x + Math.cos(angle) * 0.4, y + 1.1, z + Math.sin(angle) * 0.4);
    });
  }
}
