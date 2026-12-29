import { chooseInterfacePixel } from '../render/resolution';
import { LOADING_LINES, lineAfter } from './loadingLines';
import { drawLogo, drawSwimmer, LOGO_COLOURS } from './logo';
import { paint } from './pixelArt';

/** Seconds that a line stands. */
const STANDS = 4.5;
/** Seconds between one place of the float and the next. */
const BOBS = 0.55;
/** How high the float stands, one after another. */
const LIFTS = [0, 1, 2, 1] as const;
/** The most of the window's width that the name takes, and the most pixels of the interface wide. */
const LOGO_SHARE = 0.86;
const LOGO_MOST = 560;

export interface TitleOptions {
  /** Whether it waits for Play once there is something to see. Otherwise it goes at the first picture. */
  waits: boolean;
  /** Less that moves, as the settings or the device ask. */
  still: () => boolean;
  onSettings: () => void;
}

/**
 * The first thing anybody sees: the game's name in the dark with a bar that fills, and
 * then, with the harbour alive behind it, Play and Settings.
 */
export class Title {
  readonly element = document.createElement('div');
  /** Resolves when the player presses Play, or at the first picture where nothing waits. */
  readonly played: Promise<void>;
  private readonly logo = document.createElement('canvas');
  private readonly line = document.createElement('p');
  private readonly bar = document.createElement('div');
  private readonly filled = document.createElement('div');
  private readonly swimmer = document.createElement('canvas');
  private readonly menu = document.createElement('div');
  private readonly play = document.createElement('button');
  private readonly go: () => void;
  private lineAt: number | undefined;
  private lines: number | undefined;
  private readonly bobbing: number;
  private bobs = 0;
  private isDrawn = false;
  private isGone = false;

  constructor(private readonly options: TitleOptions) {
    let go = (): void => {};
    this.played = new Promise((resolve) => {
      go = resolve;
    });
    this.go = go;
    const { element, logo, line, bar, filled, swimmer, menu, play } = this;
    element.id = 'title';
    element.className = 'loading';
    logo.className = 'logo';
    logo.setAttribute('role', 'img');
    logo.setAttribute('aria-label', 'Fishly');
    line.className = 'line';
    line.setAttribute('role', 'status');
    bar.className = 'bar';
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', 'Loading');
    filled.className = 'filled';
    bar.append(filled, swimmer);
    play.type = 'button';
    play.className = 'play';
    play.textContent = 'Play';
    play.addEventListener('click', () => this.leave());
    const settings = document.createElement('button');
    settings.type = 'button';
    settings.textContent = 'Settings';
    settings.addEventListener('click', options.onSettings);
    menu.className = 'menu';
    menu.hidden = true;
    menu.append(play, settings);
    element.append(logo, menu, bar, line);
    // What is pressed here must not walk or cast.
    for (const type of ['keydown', 'keyup'] as const) {
      element.addEventListener(type, (event) => event.stopPropagation());
    }
    document.body.append(element);
    this.progress(0);
    this.draw();
    window.addEventListener('resize', this.draw);
    this.bobbing = window.setInterval(() => {
      if (options.still()) return;
      this.bobs++;
      this.draw();
    }, BOBS * 1000);
  }

  /** Whether it stands in front of the game. */
  get isShown(): boolean {
    return !this.isGone;
  }

  /** Once the game's own letters are there: before that there would be others for a moment. */
  speak(): void {
    if (this.isDrawn || this.lines !== undefined) return;
    const next = (): void => {
      this.lineAt = lineAfter(this.lineAt, Math.random());
      this.line.textContent = LOADING_LINES[this.lineAt] ?? '';
    };
    next();
    this.lines = window.setInterval(next, STANDS * 1000);
  }

  /** How much is loaded, from 0 to 1. It never goes back. */
  progress(share: number): void {
    const now = Math.max(this.share, Math.min(1, share));
    this.share = now;
    // In whole steps, so that the swimmer moves by pixels.
    const filled = `${Math.round(now * 50) * 2}%`;
    this.filled.style.width = filled;
    this.swimmer.style.left = filled;
    this.bar.setAttribute('aria-valuenow', String(Math.round(now * 100)));
  }
  private share = 0;

  /** With the first picture. Safe to call with every one. */
  done(): void {
    if (this.isDrawn) return;
    this.isDrawn = true;
    window.clearInterval(this.lines);
    if (!this.options.waits) {
      this.leave();
      return;
    }
    this.element.className = '';
    this.bar.remove();
    this.line.textContent = '';
    this.menu.hidden = false;
    this.play.focus({ preventScroll: true });
  }

  /** Greets whoever is known on this browser. */
  welcome(name: string): void {
    if (!this.isGone) this.line.textContent = `Welcome back, ${name}`;
  }

  /** Something went wrong while loading: the words for it stand elsewhere. */
  remove(): void {
    this.isGone = true;
    window.clearInterval(this.lines);
    window.clearInterval(this.bobbing);
    window.removeEventListener('resize', this.draw);
    this.element.remove();
  }

  private leave(): void {
    if (this.isGone) return;
    this.remove();
    this.go();
  }

  private readonly draw = (): void => {
    const ratio = window.devicePixelRatio;
    const sprite = drawLogo(this.options.still() ? 1 : LIFTS[this.bobs % LIFTS.length]);
    const room = Math.min(window.innerWidth * LOGO_SHARE, LOGO_MOST) * ratio;
    // On a low window, such as a phone on its side, the buttons need the height.
    const height = window.innerHeight * 0.34 * ratio;
    const pixel = Math.max(1, Math.floor(Math.min(room / sprite.width, height / sprite.height)));
    paint(this.logo, sprite, LOGO_COLOURS, pixel, ratio);
    paint(this.swimmer, drawSwimmer(), ['', '#ffe08a'], chooseInterfacePixel(ratio), ratio);
  };
}
