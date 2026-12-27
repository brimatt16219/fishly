import type { DraughtsRules } from '@fishly/content';
import type {
  DraughtsMessage,
  DraughtsProblem,
  DraughtsRequest,
  DraughtsView,
} from '@fishly/shared';
import { DraughtsPanel } from './DraughtsPanel';

const PROBLEMS: Readonly<Record<DraughtsProblem, string>> = {
  away: 'Go to the board first.',
  busy: 'Finish what you are doing first.',
  move: 'That is no move just now.',
};
/** Whoever is within so many metres of the board hears that somebody waits there. */
const HEARD_WITHIN = 40;

export interface DraughtsWorld {
  rules: DraughtsRules;
  house: string;
  ask: (request: DraughtsRequest) => void;
  say: (words: string, seconds?: number) => void;
  play: (effect: 'pieceDown' | 'questDone' | 'bell') => void;
  position: () => { x: number; z: number };
  makeWay: () => boolean;
}

/** The draughts board on this page: what there is to do at it, and the news of a game that goes on while its window is shut. */
export class DraughtsDesk {
  readonly panel: DraughtsPanel;
  private waits: string | undefined;

  constructor(private readonly world: DraughtsWorld) {
    this.panel = new DraughtsPanel({
      ask: world.ask,
      house: world.house,
      isNear: () => this.away() <= world.rules.reach + 0.4,
    });
    document.body.append(this.panel.element);
  }

  private away(): number {
    const { rules, position } = this.world;
    const { x, z } = position();
    return Math.hypot(x - rules.x, z - rules.z);
  }

  hear(message: DraughtsMessage): void {
    const { world, panel } = this;
    switch (message.type) {
      case 'table': {
        const { waits, mine } = message;
        const isNews = waits !== undefined && waits !== this.waits;
        this.waits = waits;
        panel.setTable(waits, mine === true);
        if (isNews && !panel.isOpen && this.away() < HEARD_WITHIN) {
          world.say(`${waits} waits at the draughts board on the green.`, 5);
        }
        break;
      }
      case 'game':
        this.heardGame(message.game);
        break;
      case 'refused':
        if (panel.isOpen) panel.refused(PROBLEMS[message.problem]);
        else world.say(PROBLEMS[message.problem]);
        break;
    }
  }

  private heardGame(game: DraughtsView): void {
    const { world, panel } = this;
    const before = panel.current;
    const isNew = !before || before.over !== undefined;
    panel.setGame(game);
    const { over, last, against = world.house } = game;
    if (over) {
      world.play(over.won ? 'questDone' : 'pieceDown');
      if (panel.isOpen) {
        if (game.against === undefined && over.how === 'board') panel.quote(this.quip(over.won));
      } else world.say(`Your game of draughts against ${against} is over.`, 5);
      return;
    }
    const isMine = game.turn === game.side;
    if (isNew && !last) {
      world.play('bell');
      // They may have shut the window while they waited.
      if (panel.isOpen) return;
      if (world.makeWay()) panel.open();
      // With a fish on the line the window stays shut.
      else world.say(`${against} is at the draughts board, and plays you.`, 5);
      return;
    }
    if (last) world.play('pieceDown');
    if (panel.isOpen || !isMine) return;
    world.say(`Your move at the draughts board, against ${against}: ${game.left} seconds.`, 5);
  }

  private quip(won: boolean | undefined): string {
    const { rules, house } = this.world;
    const lines = rules.says[won === undefined ? 'drawn' : won ? 'won' : 'lost'];
    return `${house}: “${lines[Math.floor(Math.random() * lines.length)]}”`;
  }

  use(): { label: string; away: number; use: () => void } | undefined {
    const away = this.away();
    if (away > this.world.rules.reach) return undefined;
    const game = this.panel.current;
    const label =
      game && !game.over
        ? 'Back to the board'
        : this.waits
          ? `Draughts with ${this.waits}`
          : 'Play draughts';
    return {
      label,
      away,
      use: () => {
        if (this.world.makeWay()) this.panel.open();
      },
    };
  }

  /** The connection is gone. The room says it all again when it is back. */
  left(): void {
    this.waits = undefined;
    this.panel.forget();
  }
}
