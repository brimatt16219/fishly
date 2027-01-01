import { ALTAR, type Place, type Townsperson, WORLD_RULES } from '@fishly/content';
import { type AltarMessage, type AltarRequest, type BagView, GROTTO_AT } from '@fishly/shared';
import { type GrottoScene, SINK_SECONDS } from '../hall/GrottoScene';
import { AltarPanel, type AltarPanelOptions } from '../ui/AltarPanel';
import { ALTAR_PROBLEMS, wakesInMinutes } from '../ui/altarWords';
import { coins } from '../ui/ListPanel';
import type { Choice } from '../ui/NoticePanel';
import { thingInPouch } from '../ui/pouchWords';

export interface AltarDeskOptions
  extends Pick<AltarPanelOptions, 'level' | 'rodInUse' | 'rod' | 'keeperName' | 'lessons'> {
  keeper: Townsperson | undefined;
  scene: GrottoScene | undefined;
  request: (request: AltarRequest) => void;
  bag: () => BagView | undefined;
  /** The hour on the screen, and the seconds the page has run. */
  hour: () => number;
  seconds: () => number;
  say: (words: string) => void;
  read: (
    title: string,
    lines: readonly string[],
    role?: string,
    choices?: readonly Choice[],
  ) => void;
  shutNotice: () => void;
  sound: (name: 'coin' | 'whisper' | 'page' | 'relic') => void;
  /** Before one of its panels opens: whatever else is open shuts, and an idle line comes in. */
  beforePanel: () => void;
  /** Light over the stone, when it has given something. */
  shine: (x: number, y: number, z: number) => void;
}

/** A button in the grotto. */
interface AltarUse {
  label: string;
  use: () => void;
}

const DAY_MINUTES = WORLD_RULES.dayLengthSeconds / 60;

/**
 * Everything about the altar that the page does between the room and the player: the way
 * down, what can be done in the grotto, and what the stone says.
 */
export class AltarDesk {
  readonly panel: AltarPanel;
  /** The first visit's gift, whose words wait until the grotto can be seen. */
  private gift: string | undefined;
  private isBelow = false;
  /** Where the light comes from at the castle, while one is not in the grotto. */
  private table: { x: number; y: number; z: number } | undefined;
  /** The relic given last, for the picture of it sinking. */
  private given: string | undefined;

  constructor(private readonly options: AltarDeskOptions) {
    const { level, rodInUse, rod, keeperName, lessons, request } = options;
    this.panel = new AltarPanel({
      level,
      rodInUse,
      rod,
      keeperName,
      lessons,
      request: (asked) => {
        if (asked.type === 'draw') this.given = asked.relicId;
        request(asked);
      },
      wakesIn: () => this.wakesIn(),
    });
  }

  private wakesIn(): number {
    return wakesInMinutes(this.options.hour(), DAY_MINUTES);
  }

  /** The button at the arch in the shrine's foot. */
  get arch(): { label: string; places: readonly Place[]; use: () => void } {
    const { level, bag, say } = this.options;
    const price = bag()?.candle ?? 0;
    return {
      label: level() >= ALTAR.level && price > 0 ? `Go down: ${coins(price)}` : 'Go down',
      places: [ALTAR.way],
      use: () => {
        if (level() < ALTAR.level) {
          say(`The altar down there is for anglers of level ${ALTAR.level}.`);
          return;
        }
        const wakes = this.wakesIn();
        if (wakes === 0) this.options.request({ type: 'enter' });
        else this.askByDay(wakes, price);
      },
    };
  }

  /** Nobody pays for a candle by day without knowing that the stone is asleep. */
  private askByDay(wakes: number, price: number): void {
    const { read, shutNotice, request } = this.options;
    read(
      'The way down',
      [
        `The stone sleeps until dusk, which is in ${wakes} minute${wakes === 1 ? '' : 's'}.`,
        'You can still go down to look, to buy relics, or to wait.',
      ],
      '',
      [
        {
          label: price > 0 ? `Go down for ${coins(price)}` : 'Go down',
          use: () => {
            shutNotice();
            request({ type: 'enter' });
          },
        },
      ],
    );
  }

  /** What there is to do where the player stands in the grotto, the nearest first. */
  use(at: { x: number; z: number }): AltarUse | undefined {
    const { entrance, exitReach, stone, keeper } = ALTAR.grotto;
    const from = ({ x, z }: { x: number; z: number }): number =>
      Math.hypot(GROTTO_AT.x + x - at.x, GROTTO_AT.z + z - at.z);
    const all = [
      {
        away: from({ x: entrance.x, z: entrance.z + 0.6 }),
        reach: exitReach,
        label: 'Go up',
        use: () => this.options.request({ type: 'leave' }),
      },
      { away: from(stone), reach: stone.reach, label: 'Altar', use: () => this.open('stone') },
      {
        away: from(keeper),
        reach: keeper.reach,
        label: 'Relics and lantern',
        use: () => this.open('keeper'),
      },
    ];
    return all.filter(({ away, reach }) => away <= reach).sort((a, b) => a.away - b.away)[0];
  }

  /** At the table of Duskquill Castle, which stands in for the stone. `at` is where it gives its light. */
  openTable(at: { x: number; y: number; z: number }): void {
    this.table = at;
    this.options.beforePanel();
    this.options.request({ type: 'look' });
    this.panel.openStone('table');
  }

  private open(what: 'stone' | 'keeper'): void {
    this.options.beforePanel();
    if (what === 'stone') this.panel.openStone();
    else this.panel.openKeeper();
  }

  hear(message: AltarMessage): void {
    const { say, sound, scene, seconds } = this.options;
    switch (message.type) {
      case 'altar':
        this.isBelow = true;
        this.panel.setDrawn(message.drawn);
        if (message.gift) this.gift = message.gift;
        break;
      case 'drawn':
        this.panel.setDrawn(message.drawn);
        break;
      case 'left':
        this.left();
        break;
      case 'drew': {
        const { rodId, enchantId, instead, also, drawn } = message;
        const relicId = this.given;
        if (relicId && this.isBelow) scene?.give(relicId, seconds());
        sound('whisper');
        // It is told once the relic has sunk. Nothing runs past in the meantime.
        setTimeout(() => {
          const { x, z } = ALTAR.grotto.stone;
          this.panel.setDrawn(drawn);
          if (this.isBelow) this.options.shine(GROTTO_AT.x + x, 1.1, GROTTO_AT.z + z);
          else if (this.table) this.options.shine(this.table.x, this.table.y, this.table.z);
          const gone = [instead, also].flatMap((id) => id ?? []);
          this.panel.came(rodId, enchantId, gone);
        }, SINK_SECONDS * 1000);
        break;
      }
      case 'bought': {
        sound('coin');
        const name = thingInPouch(message.id)?.name;
        this.panel.say(
          name ? `Bought ${message.count} ${name}.` : 'The lantern is yours. Mind the draught.',
        );
        break;
      }
      case 'refused':
        if (this.panel.isOpen) this.panel.refused(message.problem);
        else say(ALTAR_PROBLEMS[message.problem]);
        break;
    }
  }

  /** Up the steps, or the connection is gone. */
  left(): void {
    this.isBelow = false;
    this.gift = undefined;
    this.panel.close();
    this.options.scene?.leave();
  }

  /** Each frame below: the hollow glows while the stone is awake, and the keeper says her words once, on the first visit. */
  update(canBeSeen: boolean): void {
    if (!this.isBelow) return;
    this.options.scene?.setAwake(this.wakesIn() === 0);
    if (!this.gift || !canBeSeen) return;
    const { read, sound, keeper, keeperName } = this.options;
    this.gift = undefined;
    sound('relic');
    read(keeperName, ALTAR.grotto.keeper.welcome, keeper?.role);
  }
}
