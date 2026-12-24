import { PLACE_TESTS } from '@fishly/content';
import {
  IslesRun,
  NeckRun,
  PaneRun,
  type PlaceChoice,
  type PlaceMessage,
  type PlaceRun,
  readPlaceRequest,
  TrayRun,
} from '@fishly/shared';

/**
 * The room's side of four plain tests in grey boxes, for places that are not
 * built yet. A development server makes one of these and a public one never
 * does. Whoever takes part stays, for the rest of the room, where they stood:
 * a test has a floor of its own out at sea that only their page shows, and
 * nothing in it is saved or paid. The rules are in
 * `packages/shared/src/placetest`.
 */
export interface PlaceTestHost {
  tell(id: string, message: PlaceMessage): void;
  /** Why somebody cannot come in now, if they cannot. */
  hinders(id: string): string | undefined;
  seed(): number;
}

/** Times a second that it is called. */
export const PLACE_TICK_MS = 50;
const PEOPLE_EVERY = 0.1;

interface Running {
  /** What was chosen. A second player who chooses the same comes along. */
  key: string;
  run: PlaceRun;
  players: Set<string>;
  told: number;
  toldAt: number;
}

export class PlaceTests {
  private readonly host: PlaceTestHost;
  private readonly runs = new Map<string, Running>();

  constructor(host: PlaceTestHost) {
    this.host = host;
  }

  /** What the developer asked for with the clock. */
  choose(id: string, raw: unknown, now: number): void {
    if (typeof raw !== 'object' || raw === null) return;
    const choice = raw as PlaceChoice & { tow?: unknown; whirlpool?: unknown };
    // The older tests of the tow and the whirlpool end these too.
    if (choice.boxes === false || choice.tow || choice.whirlpool) {
      this.leave(id, now);
      return;
    }
    const made = this.make(choice, now);
    if (!made) return;
    const hinders = this.host.hinders(id);
    if (hinders) {
      this.host.tell(id, { now, type: 'no', words: hinders });
      return;
    }
    const { key } = made;
    const before = this.runs.get(key);
    if (before?.players.has(id)) {
      // Whoever is in it already begins it anew, for all who are in it.
      const running = this.begin(key, made.run());
      for (const one of before.players) this.enter(running, one, now);
      return;
    }
    // Whoever is not comes along.
    this.leave(id, now);
    const there = this.runs.get(key);
    this.enter(there?.run.hasRoom ? there : this.begin(key, made.run()), id, now);
  }

  private begin(key: string, run: PlaceRun): Running {
    const running = { key, run, players: new Set<string>(), told: -1, toldAt: 0 };
    this.runs.set(key, running);
    return running;
  }

  private enter(running: Running, id: string, now: number): void {
    running.players.add(id);
    running.run.join(id, now);
    this.host.tell(id, { now, type: 'view', begins: true, view: running.run.view() });
    this.tellPeople(running, now);
  }

  private make(choice: PlaceChoice, now: number): { key: string; run: () => PlaceRun } | undefined {
    const { tray, neck, isles, pane } = choice;
    const rules = PLACE_TESTS;
    const isAlone = choice.alone === true;
    const seed = (): number => this.host.seed();
    const key = `${tray ?? ''} ${neck ?? ''} ${isles ?? ''} ${pane ?? ''} ${isAlone} ${choice.lamp === true}`;
    if (tray === 'level' || tray === 'wind' || tray === 'two') {
      return { key, run: () => new TrayRun(rules.tray, tray, isAlone, seed(), now) };
    }
    if (neck === 'low' || neck === 'high' || neck === 'walks') {
      return { key, run: () => new NeckRun(rules.neck, neck, isAlone, seed(), now) };
    }
    if (isles === 'tug' || isles === 'pull') {
      return { key, run: () => new IslesRun(rules.isles, isles, isAlone, now) };
    }
    if (pane === 8 || pane === 12 || pane === 16) {
      return { key, run: () => new PaneRun(rules.pane, pane, choice.lamp === true, seed(), now) };
    }
    return undefined;
  }

  private of(id: string): Running | undefined {
    for (const running of this.runs.values()) if (running.players.has(id)) return running;
    return undefined;
  }

  leave(id: string, now: number): void {
    const running = this.of(id);
    if (!running) return;
    running.players.delete(id);
    running.run.leave(id, now);
    this.host.tell(id, { now, type: 'over' });
    if (running.players.size === 0) this.runs.delete(running.key);
  }

  receive(id: string, raw: unknown, now: number): void {
    const request = readPlaceRequest(raw);
    if (request) this.of(id)?.run.hear(id, request, now);
  }

  tick(now: number): void {
    for (const running of this.runs.values()) {
      const { run, players } = running;
      for (const { news, to } of run.tick(now)) {
        for (const id of players) {
          if (to === undefined || to === id) this.host.tell(id, { now, type: 'news', news });
        }
      }
      if (run.version !== running.told) {
        running.told = run.version;
        const view = run.view();
        for (const id of players) this.host.tell(id, { now, type: 'view', view });
      }
      if (now - running.toldAt >= PEOPLE_EVERY) this.tellPeople(running, now);
    }
  }

  /** Where everybody is, which also tells a page that the test still runs. */
  private tellPeople(running: Running, now: number): void {
    running.toldAt = now;
    const people = running.run.people();
    for (const id of running.players) this.host.tell(id, { now, type: 'people', people });
  }
}
