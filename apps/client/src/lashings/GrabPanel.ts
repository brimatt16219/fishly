import { BAITS, FISH, GRAB } from '@fishly/content';
import { type GrabMessage, type GrabRequest, type Grip, type Haul, newHaul } from '@fishly/shared';
import type { Kept } from '../ui/GameWindow';
import { coins, type ListPage, ListPanel } from '../ui/ListPanel';
import { stockList } from '../ui/pouchWords';
import { showInks, TRAY_COLORS, trayPicture, WIDE } from './trayPicture';

type Begun = Extract<GrabMessage, { type: 'haul' }>;
export type Ended = Extract<GrabMessage, { type: 'end' }>;

const thingName = (id: string): string => GRAB.things.find((one) => one.id === id)?.name ?? id;
const CORNERS = ['north-west', 'north-east', 'south-west', 'south-east'];

/** What came of a haul, in a few lines. */
export function wonLines({ coins: paid, xp, bait, stock, fish, corner }: Ended): string[] {
  const inTeapots = fish.map((id) => FISH.find((one) => one.id === id)?.name ?? id);
  return [
    ...(paid > 0 ? [`${coins(paid)} and ${xp.toLocaleString('en-GB')} XP`] : []),
    ...Object.entries(bait).map(
      ([id, count]) => `${count} ${BAITS.find((one) => one.id === id)?.name ?? id}`,
    ),
    ...stockList(stock),
    ...(inTeapots.length > 0 ? [`At home in a teapot: ${inTeapots.join(', ')}`] : []),
    ...(corner === undefined ? [] : [`The ${CORNERS[corner] ?? ''} corner of a map!`]),
  ];
}

export interface GrabPanelOptions {
  request: (request: GrabRequest) => void;
  play: (effect: 'creak' | 'coin' | 'escape' | 'plunk') => void;
}

/** A swing this wide is called one. */
const WILD = 0.17;
/** Milliseconds between two creaks of the winch. */
const CREAKS = 700;
/** CSS pixels the picture is at most wide. */
const WIDEST = 520;
const WAITING = 'The grab takes hold of something...';

/**
 * A grab coming up out of the Dregs. The page works the tray out for itself from what the room
 * drew, and tells it only when the hand closed and opened: the room has the last word on what
 * still lay on it.
 */
export class GrabPanel extends ListPanel {
  private readonly canvas = document.createElement('canvas');
  private readonly winder: HTMLButtonElement;
  private at = '';
  private haul: Haul | undefined;
  private grips: Grip[] = [];
  private held = false;
  /** When its first step was, on this page's clock. */
  private from = 0;
  private lying = 0;
  private creakAt = 0;
  private end: Ended | undefined;
  private frame = 0;
  private said = WAITING;

  constructor(private readonly options: GrabPanelOptions) {
    super('grab', 'half');
    this.canvas.className = 'tray';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.winder = this.goButton('Hold to wind', () => {});
    this.winder.classList.add('winder');
    // Anywhere in the window but on its other buttons: a thumb need not look for it.
    this.element.addEventListener('pointerdown', (event) => {
      const on = event.target as HTMLElement;
      if (!this.haul || (on.closest('button') && !on.closest('.winder'))) return;
      event.preventDefault();
      this.hold(true);
    });
    this.element.addEventListener('contextmenu', (event) => {
      if (this.haul) event.preventDefault();
    });
    for (const type of ['pointerup', 'pointercancel', 'blur'] as const) {
      window.addEventListener(type, () => this.hold(false));
    }
    // Before the window's own keys: a space would press a button.
    for (const type of ['keydown', 'keyup'] as const) {
      this.element.addEventListener(
        type,
        (event) => {
          if (!this.haul || !['Space', 'KeyE', 'Enter'].includes(event.code)) return;
          const on = event.target as HTMLElement;
          if (event.code !== 'KeyE' && on.closest('button:not(.winder)')) return;
          event.preventDefault();
          event.stopPropagation();
          if (!event.repeat) this.hold(type === 'keydown');
        },
        { capture: true },
      );
    }
  }

  protected override get page(): string {
    return this.end ? 'end' : 'haul';
  }

  protected override get purse(): number {
    return 0;
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  private get step(): number {
    return Math.max(0, Math.floor(((performance.now() - this.from) / 1000) * GRAB.tray.steps));
  }

  begin(message: Begun): void {
    this.at = message.at;
    this.haul = newHaul(GRAB, message);
    this.grips = [];
    this.held = false;
    this.end = undefined;
    this.said = WAITING;
    this.from = performance.now() + message.ready * 1000;
    this.lying = message.load.length;
    this.show();
    this.winder.focus({ preventScroll: true });
    this.options.play('creak');
    cancelAnimationFrame(this.frame);
    this.tick();
  }

  /**
   * The room has the hand otherwise: it is worked out again from there. A page that stood still
   * as the haul began is behind by that, so it catches up, or all it says would come too late.
   */
  corrected(grips: readonly Grip[], step: number): void {
    this.from = Math.min(this.from, performance.now() - (step / GRAB.tray.steps) * 1000);
    this.grips = [...grips];
    this.haul?.set(this.grips);
  }

  finished(end: Ended): void {
    this.haul = undefined;
    this.hold(false);
    this.end = end;
    if (!this.isOpen) return;
    this.options.play(end.kept.length > 0 ? 'coin' : 'escape');
    this.render();
    this.panel.querySelector<HTMLButtonElement>('.actions button')?.focus();
  }

  /** The room let go of it. */
  stopped(): void {
    this.haul = undefined;
    this.close();
  }

  override close(): void {
    if (this.haul) this.options.request({ type: 'leave' });
    this.haul = undefined;
    this.held = false;
    this.winder.classList.remove('held');
    cancelAnimationFrame(this.frame);
    super.close();
  }

  private hold(held: boolean): void {
    if (held === this.held) return;
    this.held = held;
    this.winder.classList.toggle('held', held);
    if (!this.haul) return;
    const { step } = this;
    this.grips.push({ hand: 0, held, step });
    this.haul.set(this.grips);
    this.options.request({ type: 'grip', hand: 0, held, step });
  }

  private readonly tick = (): void => {
    if (!this.haul || !this.isOpen) return;
    const now = performance.now();
    const tray = this.haul.at(this.step);
    this.paint();
    const { length } = tray.kept;
    if (length < this.lying) this.options.play('plunk');
    this.lying = length;
    if (this.held && !tray.isOver && now >= this.creakAt) {
      this.creakAt = now + CREAKS;
      this.options.play('creak');
    }
    const swing = Math.abs(tray.tilt) + Math.abs(tray.turn) / 4;
    const words = tray.isOver
      ? 'Everybody looks what is on it...'
      : now < this.from
        ? WAITING
        : swing > WILD
          ? 'It swings! Let it calm'
          : 'Wind it up';
    if (words !== this.said) {
      this.said = words;
      this.lineWords = words;
    }
    if (!tray.isOver) this.frame = requestAnimationFrame(this.tick);
  };

  private paint(): void {
    if (!this.haul) return;
    // The most whole pixels that fit into the window.
    const room = Math.min(this.scroller.clientWidth || WIDE * 2, WIDEST);
    const ratio = window.devicePixelRatio;
    const scale = Math.max(1, Math.floor((room * ratio) / WIDE)) / ratio;
    showInks(this.canvas, trayPicture(this.haul.at(0), GRAB), TRAY_COLORS, scale);
  }

  protected override draw(): ListPage {
    const { end } = this;
    if (!end) {
      this.paint();
      return {
        title: 'The grab',
        line: this.said,
        body: [this.canvas],
        hint: 'Winding brings it up, and makes it swing. Whatever slides off is lost.',
        foot: [this.winder],
      };
    }
    const kept = end.kept.map(thingName);
    const empty = end.up
      ? 'The tray is empty. It all lies down there again, and will not go away.'
      : "It never came up. The rope says that this was nobody's fault.";
    return {
      title: 'The grab',
      line: end.up ? 'It is up' : 'It stays down',
      body:
        kept.length > 0
          ? [`On the tray: ${kept.join(', ')}.`, ...wonLines(end)].map((words) => this.text(words))
          : [this.text(empty)],
      foot: [
        ...(end.kept.includes('chest')
          ? []
          : [
              this.goButton('Once more', () => this.options.request({ type: 'haul', at: this.at })),
            ]),
        this.closing(),
      ],
    };
  }
}
