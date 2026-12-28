import type { Quest } from '@fishly/content';
import { LEAD_REACH, type LeadNow, leadsNow, type QuestRecord, shareOfLead } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { Heel, type Step } from '../pets/Heel';
import type { TrapUse } from '../traps/TrapDesk';

/** Drawn from so near. */
const SEEN = 60;
/** Seconds between two things that it says, and how long each stays on the screen. */
const BETWEEN = 7;
const LASTS = 6;
/** Its steps: how many a second, how high, and how far it rocks, in radians. */
const GAIT = { pace: 3.4, high: 0.05, rocks: 0.09 } as const;

export interface LeadHooks {
  say: (words: string, lasts?: number) => void;
  ask: (quest: string) => void;
  stopFishing: () => void;
  /** How high the ground is where there is room for it to stand, and dry. */
  roomAt: (x: number, z: number) => number | undefined;
}

/**
 * Something small that is walked home (`shelterTypes.ts`): it waits, or comes along at the
 * heel of the player, and only they see it. The room says which; that it got wet is read here.
 */
export class LeadShow {
  readonly group = new THREE.Group();
  private now: LeadNow | undefined;
  private figure: { model: string; group: THREE.Group } | undefined;
  private readonly heel = new Heel();
  private said = 0;
  private saidAt = Number.NEGATIVE_INFINITY;

  constructor(
    private readonly quests: readonly Quest[],
    private readonly models: Pick<ModelLibrary, 'has' | 'spawn'>,
    private readonly hooks: LeadHooks,
  ) {
    this.group.name = 'something small';
    this.group.visible = false;
  }

  /** How things stand with the player's quests. */
  set(records: readonly QuestRecord[]): void {
    const before = this.now;
    const leads = leadsNow(this.quests, records);
    // Of two, the one that comes along is seen; the other waits its turn.
    this.now = leads.find(({ isLed }) => isLed) ?? leads[0];
    const { now } = this;
    if (now?.isLed && !(before?.isLed && before.quest.id === now.quest.id)) {
      this.heel.lose();
      this.said = 0;
      this.saidAt = Number.NEGATIVE_INFINITY;
    }
    const isLeft = before?.isLed && now?.quest.id === before.quest.id && !now.isLed;
    if (isLeft) this.hooks.say(now.task.wet, 7);
  }

  /** The button, beside one that waits. */
  use(x: number, z: number): TrapUse | undefined {
    const { now } = this;
    if (!now || now.isLed) return undefined;
    const { from, label } = now.task;
    const away = Math.hypot(from.x - x, from.z - z);
    if (away > LEAD_REACH) return undefined;
    return {
      label,
      away,
      use: () => {
        this.hooks.stopFishing();
        this.hooks.ask(now.quest.id);
      },
    };
  }

  /** `player` is on their own feet out of doors, or nothing. */
  update(delta: number, seconds: number, player: Step | undefined, facing: number): void {
    const { now, group } = this;
    if (now) this.dress(now.task.model);
    group.visible = false;
    if (!now || !player || !this.figure) return;
    const { task, isLed } = now;
    let walks = false;
    if (isLed) {
      this.heel.update(delta, player, facing, this.hooks.roomAt);
      const { at } = this.heel;
      group.position.set(at.x, at.y, at.z);
      group.rotation.y = this.heel.facing;
      walks = this.heel.walks;
      this.talk(now, seconds, player);
    } else {
      group.position.set(task.from.x, task.from.y, task.from.z);
      group.rotation.y = (task.from.turn * Math.PI) / 180;
    }
    group.visible = Math.hypot(group.position.x - player.x, group.position.z - player.z) < SEEN;
    // In steps, as everything small here moves.
    const beat = Math.floor(seconds * GAIT.pace * 4) / 4;
    group.position.y += walks ? Math.abs(Math.sin(beat * Math.PI)) * GAIT.high : 0;
    this.figure.group.rotation.z = walks ? Math.sin(beat * Math.PI) * GAIT.rocks : 0;
  }

  private talk({ task }: LeadNow, seconds: number, player: Step): void {
    if (seconds - this.saidAt < BETWEEN) return;
    const next = task.says[this.said];
    if (!next || (this.said > 0 && shareOfLead(task, player) < next.at)) return;
    this.said += 1;
    this.saidAt = seconds;
    this.hooks.say(`${task.name}: "${next.line}"`, LASTS);
  }

  private dress(model: string): void {
    if (this.figure?.model === model || !this.models.has(model)) return;
    if (this.figure) this.group.remove(this.figure.group);
    const group = this.models.spawn(model);
    group.traverse((part) => {
      part.raycast = () => {};
    });
    this.group.add(group);
    this.figure = { model, group };
  }
}
