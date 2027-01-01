import { DUSKQUILL_RULES } from '@fishly/content';
import {
  heatAfter,
  type LessonKind,
  type SchoolMessage,
  type SchoolRequest,
  type SchoolTask,
  SIGN_SIDE,
  settlesAt,
} from '@fishly/shared';
import type { Kept } from '../ui/GameWindow';
import { type ListPage, ListPanel } from '../ui/ListPanel';
import {
  BOARD,
  type Drawing,
  kettleBoard,
  nearestOn,
  pictureBoard,
  showBoard,
  signBoard,
  signSpot,
  skyBoard,
  starSpot,
} from './boards';
import { lessonName, lessonWords, OPENS, OVER, tipWords } from './words';

export interface SchoolPanelOptions {
  request: (request: SchoolRequest) => void;
  play: (effect: 'chalk' | 'bubble' | 'whisper' | 'escape' | 'glassHum') => void;
}

type Asked = Extract<SchoolMessage, { type: 'task' }>;
type Ended = Extract<SchoolMessage, { type: 'ended' }>;

/** CSS pixels a board is at most wide. */
const WIDEST = 420;
/** How near a thumb has to come to a point, in pixels of the board. */
const NEAR = { sign: 11, sky: 6 } as const;
/** Seconds that a kettle goes on after it was let go. */
const COASTS = 0.9;
const SIGN_SPOTS = Array.from({ length: SIGN_SIDE * SIGN_SIDE }, (_, i) => signSpot(i));

/**
 * A lesson of the castle school. The room sets the task and marks it; this shows the board and
 * lets a hand try: a finger drawn from point to point, or the keys, one point after another.
 */
export class SchoolPanel extends ListPanel {
  private readonly canvas = document.createElement('canvas');
  private readonly book = document.createElement('canvas');
  private readonly fire: HTMLButtonElement;
  private asked: Asked | undefined;
  private end: Ended | undefined;
  private path: number[] = [];
  /** When the task was shown, on this page's clock in seconds. */
  private from = 0;
  private isDrawing = false;
  /** Where the keys are, on a board of points. */
  private cursor = 0;
  private lit: number | undefined;
  private off: { held: number; at: number } | undefined;
  private frame = 0;
  private wasShown = false;
  private bubbledAt = 0;

  constructor(private readonly options: SchoolPanelOptions) {
    super('school', 'half');
    for (const canvas of [this.canvas, this.book]) canvas.className = 'school-board';
    this.canvas.tabIndex = 0;
    this.canvas.setAttribute('role', 'application');
    this.book.setAttribute('aria-hidden', 'true');
    this.fire = this.goButton('Hold over the fire', () => {});
    this.canvas.addEventListener('pointerdown', (event) => this.down(event));
    this.canvas.addEventListener('pointermove', (event) => {
      if (this.isDrawing) this.reach(event);
    });
    this.element.addEventListener('contextmenu', (event) => event.preventDefault());
    this.element.addEventListener('pointerdown', (event) => {
      const on = event.target as HTMLElement;
      if (this.task?.by !== 'pour' || (on !== this.fire && on !== this.canvas)) return;
      event.preventDefault();
      this.light();
    });
    for (const type of ['pointerup', 'pointercancel', 'blur'] as const) {
      window.addEventListener(type, () => this.up());
    }
    for (const type of ['keydown', 'keyup'] as const) {
      this.element.addEventListener(type, (event) => this.hand(event, type === 'keydown'), {
        capture: true,
      });
    }
  }

  private get task(): SchoolTask | undefined {
    return this.end ? undefined : this.asked?.task;
  }

  private get seconds(): number {
    return performance.now() / 1000 - this.from;
  }

  /** While a sign is shown nobody may draw. */
  private get isShown(): boolean {
    const { task } = this;
    return task?.by === 'sign' && this.seconds < task.shows;
  }

  protected override get page(): string {
    return this.end ? 'end' : (this.task?.by ?? 'none');
  }

  protected override get purse(): number {
    return 0;
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  set(asked: Asked): void {
    const isNew = !this.isOpen || this.asked?.lesson !== asked.lesson || this.end !== undefined;
    this.asked = asked;
    this.end = undefined;
    this.path = [];
    this.isDrawing = false;
    this.lit = undefined;
    this.off = undefined;
    this.from = performance.now() / 1000;
    this.wasShown = asked.task.by === 'sign';
    if (isNew) this.show();
    else this.render();
    (asked.task.by === 'pour' ? this.fire : this.canvas).focus({ preventScroll: true });
    cancelAnimationFrame(this.frame);
    this.tick();
  }

  marked(right: boolean): void {
    this.options.play(right ? 'glassHum' : 'escape');
    this.note = right ? 'That is right.' : 'Not quite. Here is another.';
  }

  finished(end: Ended): void {
    if (!this.isOpen) return;
    cancelAnimationFrame(this.frame);
    this.end = end;
    this.note = '';
    this.options.play(end.passed ? 'whisper' : 'escape');
    this.render();
    this.panel.querySelector<HTMLButtonElement>('.actions button')?.focus();
  }

  override close(): void {
    if (this.isOpen && this.task) this.options.request({ type: 'leave' });
    this.asked = undefined;
    this.end = undefined;
    this.lit = undefined;
    cancelAnimationFrame(this.frame);
    super.close();
  }

  // ---------------------------------------------------------------- the hand

  private down(event: PointerEvent): void {
    const { task } = this;
    if (!task || task.by === 'pour' || this.isShown) return;
    event.preventDefault();
    this.canvas.focus({ preventScroll: true });
    this.isDrawing = true;
    // A sign is drawn in one go. A picture of stars may be joined star by star.
    if (task.by === 'sign') this.path = [];
    this.reach(event);
  }

  private reach(event: PointerEvent): void {
    const { task } = this;
    if (!task || task.by === 'pour') return;
    const at = this.canvas.getBoundingClientRect();
    const x = ((event.clientX - at.left) / at.width) * BOARD;
    const y = ((event.clientY - at.top) / at.height) * BOARD;
    const spots = task.by === 'sign' ? SIGN_SPOTS : task.sky.stars.map(starSpot);
    const found = nearestOn(spots, x, y, NEAR[task.by]);
    if (found !== undefined) this.take(found);
  }

  private take(point: number): void {
    const { task } = this;
    if (!task || task.by === 'pour') return;
    const most = task.by === 'sign' ? task.points.length : task.sky.picture.length;
    if (this.path.includes(point) || this.path.length >= most) return;
    this.path.push(point);
    this.options.play('chalk');
    // Whoever has as many as it takes is done: there is nothing to press.
    if (this.path.length === most) {
      this.isDrawing = false;
      this.options.request({ type: 'answer', path: [...this.path] });
    }
  }

  private up(): void {
    if (this.lit !== undefined) this.takeOff();
    if (!this.isDrawing) return;
    this.isDrawing = false;
    if (this.task?.by === 'sign') this.path = [];
  }

  private light(): void {
    if (this.lit !== undefined || this.off || this.task?.by !== 'pour') return;
    this.lit = performance.now() / 1000;
    this.fire.classList.add('held');
    this.options.request({ type: 'light' });
  }

  private takeOff(): void {
    const now = performance.now() / 1000;
    const held = now - (this.lit ?? now);
    this.lit = undefined;
    this.fire.classList.remove('held');
    this.off = { held, at: now };
    // It is marked once it has come to rest, so that everybody sees where.
    const { asked } = this;
    setTimeout(() => {
      if (this.asked === asked && this.off) this.options.request({ type: 'off', held });
    }, COASTS * 1000);
  }

  private hand(event: KeyboardEvent, isDown: boolean): void {
    const { task } = this;
    const on = event.target as HTMLElement;
    if (!task || (on !== this.canvas && on !== this.fire)) return;
    const isPress = ['Space', 'Enter', 'KeyE'].includes(event.code);
    if (task.by === 'pour') {
      if (!isPress) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat) return;
      if (isDown) this.light();
      else this.up();
      return;
    }
    if (!isDown || this.isShown) return;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[event.code];
    const isAcross = event.code === 'ArrowLeft' || event.code === 'ArrowRight';
    if (step !== undefined) {
      if (task.by === 'sign') this.cursor = moved(this.cursor, step, isAcross);
      else {
        const { length } = task.sky.stars;
        this.cursor = (this.cursor + step + length) % length;
      }
    } else if (isPress) this.take(this.cursor);
    else if (event.code === 'Backspace') this.path.pop();
    else return;
    event.preventDefault();
    event.stopPropagation();
  }

  // ---------------------------------------------------------------- the board

  private readonly tick = (): void => {
    if (!this.task || !this.isOpen) return;
    this.paint();
    if (this.wasShown && !this.isShown) {
      this.wasShown = false;
      this.lineWords = this.line;
    }
    const now = performance.now() / 1000;
    if (this.lit !== undefined && now > this.bubbledAt) {
      this.options.play('bubble');
      // The hotter, the quicker: one can hear when it is nearly right.
      this.bubbledAt = now + Math.max(0.12, 0.7 - this.heat * 0.6);
    }
    this.frame = requestAnimationFrame(this.tick);
  };

  private get heat(): number {
    const { task } = this;
    const pour = task?.by === 'pour' && DUSKQUILL_RULES.school.kettle.pours[task.pour];
    if (!pour) return 0;
    const now = performance.now() / 1000;
    if (this.lit !== undefined) return heatAfter(pour, now - this.lit);
    if (!this.off) return 0;
    const { held, at } = this.off;
    const left = 1 - Math.min(1, (now - at) / (COASTS * 0.8));
    return settlesAt(pour, held) - pour.coasts * left * left;
  }

  private drawing(task: SchoolTask): Drawing {
    const { seconds } = this;
    if (task.by === 'sign') {
      const shown = task.points.slice(0, 1 + Math.floor(this.shownPart(task) * task.points.length));
      return signBoard(this.isShown ? shown : this.path, this.isShown);
    }
    if (task.by === 'sky') return skyBoard(task.sky, this.path, seconds);
    const pour = DUSKQUILL_RULES.school.kettle.pours[task.pour];
    if (!pour) throw new Error(`No pour ${task.pour}`);
    return kettleBoard(pour, this.heat, { lit: this.lit !== undefined, seconds });
  }

  /** How much of a sign has been shown: it is drawn point by point, and stands whole at the end. */
  private shownPart({ shows }: { shows: number }): number {
    return Math.min(1, this.seconds / (shows * 0.7));
  }

  private paint(): void {
    const { task } = this;
    if (!task) return;
    const ratio = window.devicePixelRatio;
    const isPair = task.by === 'sky';
    const room = Math.min(this.scroller.clientWidth || BOARD * 2, WIDEST) * ratio;
    // The whole board has to be in sight at once: nobody can scroll while drawing on it.
    const height = (this.scroller.clientHeight || WIDEST) * ratio;
    const most = Math.min(room / (BOARD * (isPair ? 1.55 : 1.2)), height / BOARD);
    const scale = Math.max(1, Math.floor(most)) / ratio;
    showBoard(this.canvas, this.drawing(task), scale);
    if (task.by === 'sky') {
      const small = Math.max(1, Math.floor((scale * ratio) / 2)) / ratio;
      showBoard(this.book, pictureBoard(task.sky), small);
    }
  }

  private get line(): string {
    const { asked } = this;
    if (!asked) return '';
    const { round, of, misses } = asked;
    const wrong = misses > 0 ? `, ${misses} wrong` : '';
    return `${round + 1} of ${of}${wrong}${this.isShown ? '. Look...' : ''}`;
  }

  protected override draw(): ListPage {
    const { end, task, asked } = this;
    if (end) return this.drawEnd(end);
    if (!task || !asked) return { title: 'Lesson', body: [this.text('Hush...')] };
    this.paint();
    this.canvas.setAttribute('aria-label', lessonWords(asked.lesson));
    const boards = document.createElement('div');
    boards.className = 'school-boards';
    boards.append(this.canvas, ...(task.by === 'sky' ? [this.book] : []));
    return {
      title: lessonName(asked.lesson),
      line: this.line,
      body: [boards],
      hint: lessonWords(asked.lesson),
      foot:
        task.by === 'pour'
          ? [this.fire]
          : [
              this.button('Wipe it', () => {
                if (!this.isShown) this.path = [];
              }),
            ],
    };
  }

  private drawEnd({ lesson, passed, first, comes }: Ended): ListPage {
    const again = this.goButton(passed ? 'Once more' : 'Try again', () =>
      this.options.request({ type: 'begin', lesson: lesson as LessonKind }),
    );
    const words = !passed
      ? OVER
      : first
        ? OPENS[lesson]
        : 'You could do it already. It looked even better this time.';
    return {
      title: passed ? 'Passed' : 'Not yet',
      line: lessonName(lesson),
      body: [this.text(words), ...(comes ? [this.text(tipWords(comes))] : [])],
      foot: [again],
    };
  }
}

/** One point on, in its row or its column, and round the end of it. */
function moved(point: number, step: number, isAcross: boolean): number {
  const [x, y] = [point % SIGN_SIDE, Math.floor(point / SIGN_SIDE)];
  const on = (value: number) => (value + step + SIGN_SIDE) % SIGN_SIDE;
  return isAcross ? y * SIGN_SIDE + on(x) : on(y) * SIGN_SIDE + x;
}
