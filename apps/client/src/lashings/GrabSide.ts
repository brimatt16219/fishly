import { type ActId, GRAB } from '@fishly/content';
import {
  FROM_BOAT,
  type GrabMessage,
  type GrabProblem,
  type GrabRequest,
  type GrabStanding,
} from '@fishly/shared';
import { GrabPanel, type GrabPanelOptions, wonLines } from './GrabPanel';
import { MapTable, type MapTableOptions } from './MapTable';

export const GRAB_PROBLEMS: Readonly<Record<GrabProblem, string>> = {
  away: 'You are too far away from it.',
  busy: 'You need both hands free for that.',
  trading: 'Finish your trade first.',
  weak: 'The great grab wants a rod in your hand that holds 1,500 kg.',
  corners: 'The map is not whole yet.',
  nothing: 'There is nothing there.',
  unknown: 'There is no such thing.',
};

interface Spot {
  x: number;
  z: number;
}

export interface GrabUse {
  label: string;
  away: number;
  use: () => void;
}

export interface GrabSideOptions {
  request: (request: GrabRequest) => void;
  play: GrabPanelOptions['play'];
  playTable: MapTableOptions['play'];
  layGold: MapTableOptions['layGold'];
  say: (words: string) => void;
  announce: (heading: string, title: string, lines: readonly string[]) => void;
  /** Rings on the water. */
  ripple: (x: number, z: number) => void;
  /** Shuts every other panel, and lets go of the rod. */
  ready: () => void;
  /** The map in hand is another one, or gone. */
  mapped: (map: GrabStanding['map']) => void;
}

const away = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.z - b.z);
/** The rings over a ground are seen from here, in metres, and come so often, in seconds. */
const SEEN = 60;
const EVERY = 1.6;
/** The goal line speaks of the cross from here on. */
const BY = 60;

/** The page's side of the cranes, the maps and the chests of Lashings. */
export class GrabSide {
  readonly panel: GrabPanel;
  readonly table: MapTable;
  standing: GrabStanding = { hauls: 0, corners: [], chests: 0 };
  private hasHeard = false;
  private nextRing = 0;
  private near = false;

  constructor(private readonly options: GrabSideOptions) {
    const { request, play, playTable, layGold } = options;
    this.panel = new GrabPanel({ request, play });
    this.table = new MapTable({ request, play: playTable, layGold });
  }

  get panels(): readonly [GrabPanel, MapTable] {
    return [this.panel, this.table];
  }

  hear(message: GrabMessage): void {
    if (message.type === 'haul') {
      if (!this.panel.isOpen) this.options.ready();
      this.panel.begin(message);
    } else if (message.type === 'grips') this.panel.corrected(message.grips, message.step);
    else if (message.type === 'end') {
      const isDug = message.kept.length === 1 && message.kept[0] === 'chest' && !this.panel.isOpen;
      if (message.kept.includes('chest')) {
        this.options.announce('The chest', `${message.coins} coins`, wonLines(message).slice(1));
        this.options.play('coin');
      }
      if (!isDug) this.panel.finished(message);
    } else if (message.type === 'refused') {
      this.panel.stopped();
      this.table.refused();
      this.options.say(GRAB_PROBLEMS[message.problem]);
    } else this.stands(message);
  }

  private stands({ type: _, ...standing }: Extract<GrabMessage, { type: 'standing' }>): void {
    const { map } = standing;
    const isNew = map !== undefined && this.standing.map === undefined && this.hasHeard;
    this.standing = standing;
    this.hasHeard = true;
    this.table.set(standing);
    this.options.mapped(map);
    if (isNew) this.options.say(`The map leads to ${map.name}. The cross is on your chart.`);
  }

  /** The connection is gone, and with it a tray that was coming up. */
  forget(): void {
    this.hasHeard = false;
    this.panel.stopped();
    this.table.close();
  }

  private haul(at: string): void {
    this.options.ready();
    this.options.request({ type: 'haul', at });
  }

  /** What there is to do here: on foot at `spot`, or aboard the boat that lies there. */
  use(spot: Spot, isAboard: boolean): GrabUse | undefined {
    const { map } = this.standing;
    if (isAboard) {
      const chest = map?.atSea && away(map, spot) <= GRAB.hoist;
      if (!chest && !GRAB.grounds.at.some((one) => away(one, spot) <= GRAB.grounds.reach)) {
        return undefined;
      }
      return {
        label: chest ? 'Hoist the chest' : 'Let the grab down',
        ...{ away: 1, use: () => this.haul(FROM_BOAT) },
      };
    }
    if (map && !map.atSea && away(map, spot) <= GRAB.dig) {
      const dig = (): void => {
        this.options.ready();
        this.options.request({ type: 'dig' });
      };
      return { label: 'Dig at the cross', away: away(map, spot), use: dig };
    }
    const crane = GRAB.cranes.find((one) => away(one, spot) <= one.reach);
    if (crane) {
      const label = `Work ${crane.name}`;
      return { label, away: away(crane, spot), use: () => this.haul(crane.id) };
    }
    if (away(GRAB.table, spot) > GRAB.table.reach) return undefined;
    const open = (): void => {
      this.options.ready();
      this.table.open();
    };
    return { label: 'The map table', away: away(GRAB.table, spot), use: open };
  }

  /** The goal line, close to the cross of the map in hand. */
  get goal(): string | undefined {
    const { map } = this.standing;
    if (!map || !this.near) return undefined;
    return map.atSea ? 'Your map: the chest lies under the cross' : 'Your map: dig at the cross';
  }

  /** The same farther off, for whoever has nothing else to do. */
  get lead(): string | undefined {
    const { map } = this.standing;
    return map && `Your map: a chest at ${map.name}`;
  }

  /** Where a quest that asks for one of the three things to do leads. */
  spotFor(act: ActId): (Spot & { reach: number }) | undefined {
    const { map, corners } = this.standing;
    const [crane] = GRAB.cranes;
    if (act === 'haul') return crane;
    if (act !== 'map' && act !== 'chest') return undefined;
    if (act === 'chest' && map) return { ...map, reach: map.atSea ? GRAB.hoist : GRAB.dig };
    return corners.length < GRAB.corners ? crane : GRAB.table;
  }

  update(seconds: number, player: Spot): void {
    const { map } = this.standing;
    this.near = map !== undefined && away(map, player) <= BY;
    if (seconds < this.nextRing) return;
    this.nextRing = seconds + EVERY;
    const over = [...GRAB.grounds.at, ...(map?.atSea ? [map] : [])];
    for (const spot of over) if (away(spot, player) <= SEEN) this.options.ripple(spot.x, spot.z);
  }
}
