import { type Place, SEA, STOPCLOCK, WEIGHHOUSE } from '@fishly/content';
import {
  type BagView,
  type BoardsMessage,
  type HandsMessage,
  type HandsRequest,
  hasHands,
  type QuestRecord,
  type ScalesMessage,
  type ScalesRequest,
  stoneGrams,
} from '@fishly/shared';
import { HANDS_PROBLEMS, HandsPanel, hourWords } from './HandsPanel';
import { ScalesPanel, type ScalesPanelOptions } from './ScalesPanel';
import { isThere, newWorks, SkyHour } from './state';

export interface WorksDeskOptions
  extends Pick<
    ScalesPanelOptions,
    'askBoard' | 'openBoard' | 'picture' | 'best' | 'heaviest' | 'seconds'
  > {
  /** The hour on the room's clock. */
  hour: () => number;
  records: () => Iterable<QuestRecord>;
  askHands: (request: HandsRequest) => void;
  askScales: (request: ScalesRequest) => void;
  say: (words: string) => void;
  sound: (name: 'clockTick' | 'stoneRight') => void;
  /** Before one of its panels opens: whatever else is open shuts. Says whether it may. */
  beforePanel: () => boolean;
}

const middleOf = (id: string): { x: number; z: number } =>
  SEA.places.find((place) => place.id === id) ?? { x: 0, z: 0 };

/**
 * What the page does at Stopclock and the Weighhouse between the room and the
 * player: the setting wheel, the great and the small scales, and the hour of
 * the sky there.
 */
export class WorksDesk {
  readonly state = newWorks();
  readonly hands: HandsPanel;
  readonly scales: ScalesPanel;
  private readonly sky = new SkyHour(STOPCLOCK, middleOf(STOPCLOCK.place));

  constructor(private readonly options: WorksDeskOptions) {
    const { state } = this;
    const { askHands, askScales, sound, hour } = options;
    this.hands = new HandsPanel(
      state,
      hour,
      (to) => askHands({ hour: to }),
      () => sound('clockTick'),
    );
    this.scales = new ScalesPanel({
      ...options,
      rules: WEIGHHOUSE,
      state,
      lay: (fish) => askScales({ fish }),
    });
  }

  /** What can be done there, for the button. */
  get uses(): { label: string; places: readonly Place[]; use: () => void }[] {
    const { beforePanel, say } = this.options;
    const { state } = this;
    return [
      {
        get label() {
          return state.hasHands ? 'Set the hands' : 'Look at the wheel';
        },
        places: [STOPCLOCK.crank],
        use: () => {
          this.settle();
          if (!state.hasHands) {
            say('It turns, and nothing comes of it: the clock has no hands. Ask Ottilie Tarry.');
          } else if (beforePanel()) this.hands.open();
        },
      },
      {
        label: 'Lay in fish',
        places: [WEIGHHOUSE.bowl],
        use: () => {
          if (beforePanel()) this.scales.openBowl();
        },
      },
      {
        label: 'The small scales',
        places: [WEIGHHOUSE.counter],
        use: () => {
          if (beforePanel()) this.scales.openCounter();
        },
      },
    ];
  }

  hearHands(message: HandsMessage): void {
    if (message.type === 'refused') {
      this.options.say(HANDS_PROBLEMS[message.problem]);
      return;
    }
    const before = this.state.hands;
    this.state.hands = message.hour;
    this.settle();
    if (message.hour !== null && before === message.hour && this.state.hasHands) return;
  }

  hearScales(message: ScalesMessage): void {
    if (message.type === 'refused') {
      if (this.scales.isOpen) this.scales.refused(message.problem);
      return;
    }
    const { seconds } = this.options;
    this.state.basinUntil = message.left > 0 ? seconds() + message.left / 1000 : 0;
    if (message.filled) this.scales.close();
  }

  heardBoard(message: BoardsMessage): void {
    this.scales.heardBoard(message);
  }

  setBag(bag: BagView): void {
    this.scales.setBag(bag);
  }

  /** What follows from the quests done and the fish caught, looked at now and then. */
  settle(): void {
    this.state.hasHands = hasHands(STOPCLOCK, this.options.records());
    this.state.stone = stoneGrams(WEIGHHOUSE, this.options.heaviest());
  }

  /** Whether a water is there for this player now. */
  isThere(at: { habitat: string } | undefined): boolean {
    return isThere(WEIGHHOUSE, this.state, at, this.options.seconds());
  }

  /** The hour to draw the sky at where the player is, or nothing where it is the room's. */
  skyHour(real: number, x: number, z: number, delta: number): number | undefined {
    return this.sky.at(this.state, real, x, z, delta);
  }

  /** What the clock on the screen says there, if the player has set another hour. */
  clockWords(x: number, z: number): string | undefined {
    const { x: atX, z: atZ } = middleOf(STOPCLOCK.place);
    const { hands, trying, hasHands: can } = this.state;
    const hour = trying === undefined ? hands : trying;
    if (!can || hour === null || Math.hypot(x - atX, z - atZ) > STOPCLOCK.sky) return undefined;
    return `${hourWords(hour).slice(0, 5)} here`;
  }

  /** The connection is gone. */
  left(): void {
    this.hands.close();
    this.scales.close();
    this.state.hands = null;
    this.state.basinUntil = Number.NEGATIVE_INFINITY;
  }
}
