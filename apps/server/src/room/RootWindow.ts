import type { OrdinaryWeather } from '@fishly/content';
import {
  type AskProblem,
  halfDay,
  newQuest,
  type Panes,
  type QuestRecord,
  readWindow,
  setPanes,
  shutWindow,
  WINDOW_RECORD,
  type WindowKept,
  windowAnswer,
  writeWindow,
} from '@fishly/shared';
import type { AskTools } from './Asks.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from it, in metres. */
const SLACK = 0.6;
/** Its word among a player's numbers. Never change it: their answer would be another. */
const PUZZLE = 'root-window';

/**
 * The window that One Root gives, in one room (`packages/shared/src/rootWindow.ts`): who has which
 * drops, how their panes stand, and who picked the sky of this night. A drop is had by whoever has
 * followed the root in its cave, also from before there was a window.
 */
export class RootWindow {
  private readonly tools: AskTools;
  private readonly kept = new Map<string, WindowKept>();
  /** Who picked for the night that it is, and who picked last of all, by player. */
  private picked: { key: string; name: string } | undefined;
  private last: string | undefined;

  constructor(tools: AskTools) {
    this.tools = tools;
  }

  private get rules() {
    return this.tools.room.content.rootWindow;
  }

  private get isNight(): boolean {
    return halfDay(this.tools.host.hour()) === 'night';
  }

  arrived(seat: Seat, quests: readonly QuestRecord[]): void {
    const record = quests.find(({ quest }) => quest === WINDOW_RECORD);
    this.kept.set(seat.id, readWindow(this.rules, record));
  }

  left({ id }: Seat): void {
    this.kept.delete(id);
  }

  private of(seat: Seat): WindowKept {
    return this.kept.get(seat.id) ?? readWindow(this.rules);
  }

  private dropsOf(seat: Seat): string[] {
    const places = this.tools.host.places(seat);
    return this.rules.drops.flatMap(({ id, place }) => (places.includes(place) ? [id] : []));
  }

  /** A hidden place was found for the first time. */
  found(seat: Seat, place: string): void {
    const drop = this.rules.drops.find((one) => one.place === place);
    if (!drop) return;
    this.tools.tell(seat, { type: 'drop', drop: drop.id, count: this.dropsOf(seat).length });
    this.show(seat);
  }

  // ------------------------------------------------------------ the panes

  open(seat: Seat): AskProblem | undefined {
    if (!this.isBy(seat)) return 'away';
    this.show(seat);
    return undefined;
  }

  shut(seat: Seat, panes: Panes): AskProblem | undefined {
    if (!this.isBy(seat)) return 'away';
    const { drops, pay } = this.rules;
    const kept = this.of(seat);
    if (kept.solved || this.dropsOf(seat).length < drops.length) return 'none';
    const now = shutWindow(this.rules, this.tools.own.seedOf(seat, PUZZLE), kept, panes);
    this.kept.set(seat.id, now);
    const found = writeWindow(now);
    const record = { ...newQuest(WINDOW_RECORD), count: now.shuts, found, done: now.solved };
    if (now.solved) {
      const coins = this.tools.host.pay(seat, record, pay);
      this.tools.tell(seat, { type: 'solved', coins, xp: pay.xp });
    } else {
      this.tools.room.write(seat, (store, who) => store.setQuest(who, record, { counted: true }));
    }
    this.show(seat);
    return undefined;
  }

  // ------------------------------------------------------------ the sky of a night

  pick(seat: Seat, id: string): AskProblem | undefined {
    if (!this.isBy(seat)) return 'away';
    const { drops } = this.rules;
    const drop = drops.find((one) => one.id === id);
    if (!drop || !this.of(seat).solved) return 'none';
    const problem = this.whyNot(seat);
    if (problem) return problem;
    const { host, room } = this.tools;
    // The last of them lets the window choose, out of what there is not already.
    const skies: OrdinaryWeather[] = drop.sky
      ? [drop.sky]
      : drops.flatMap(({ sky }) => (sky && !host.sky(sky, 'look') ? [sky] : []));
    const sky = skies[Math.floor(host.roll() * skies.length)];
    if (!sky) return 'held';
    const refused = host.sky(sky, 'do');
    if (refused) return refused;
    this.picked = { key: keyOf(seat), name: host.nameOf(seat) };
    this.last = this.picked.key;
    const came = drops.find((one) => one.sky === sky) ?? drop;
    for (const other of room.seats()) {
      this.tools.tell(other, { type: 'picked', who: this.picked.name, drop: came.id });
      if (this.of(other).solved) this.show(other);
    }
    return undefined;
  }

  private whyNot(seat: Seat): AskProblem | undefined {
    if (!this.isNight) return 'day';
    if (this.picked) return 'taken';
    return this.last === keyOf(seat) ? 'yours' : undefined;
  }

  /** Once a second: the day takes back whose night it was. */
  tick(): void {
    if (this.isNight || !this.picked) return;
    this.picked = undefined;
  }

  // ------------------------------------------------------------ telling

  show(seat: Seat): void {
    const { panes, shuts, right, solved } = this.of(seat);
    const drops = this.dropsOf(seat);
    const isWhole = drops.length === this.rules.drops.length;
    const problem = solved ? this.whyNot(seat) : undefined;
    this.tools.tell(seat, {
      type: 'window',
      drops,
      panes,
      // Before all six are there no number is drawn.
      set:
        isWhole && !solved ? setPanes(this.rules, this.tools.own.seedOf(seat, PUZZLE), shuts) : [],
      shuts,
      ...(right !== undefined && { right }),
      solved,
      ...(this.picked && { by: this.picked.name }),
      ...(problem && { problem }),
    });
  }

  private isBy(seat: Seat): boolean {
    const { x, z, reach } = this.rules;
    if (this.tools.host.roomOf(seat) === undefined) return false;
    return Math.hypot(x - seat.placed.x, z - seat.placed.z) <= reach + SLACK;
  }

  // ------------------------------------------------------------ for development

  /** Puts every drop where it belongs, so that it only has to be shut. Saved with the next try. */
  force(seat: Seat): void {
    const panes = windowAnswer(this.rules, this.tools.own.seedOf(seat, PUZZLE));
    this.kept.set(seat.id, { ...this.of(seat), panes });
    this.show(seat);
  }
}

const keyOf = (seat: Seat): string => seat.playerId ?? seat.id;
