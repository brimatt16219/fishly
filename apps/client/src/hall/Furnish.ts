import type { AquariumRules, FurnitureKind, HallRoom } from '@fishly/content';
import {
  type HallProblem,
  type HallRequest,
  type HallView,
  kindOfPiece,
  openRooms,
  type PieceSpot,
  type PieceView,
  pieceRoom,
  snapPiece,
  TURNS,
  whyNotThere,
} from '@fishly/shared';
import { bindings, keyName } from '../input/bindings';
import { GameWindow, type Kept } from '../ui/GameWindow';
import { HALL_PROBLEMS } from '../ui/hallWords';

interface At {
  x: number;
  z: number;
}

/** A piece as it is being moved, for the picture of it. */
export interface HeldPiece {
  id: string;
  kind: FurnitureKind;
  paint: number;
  at: PieceSpot;
  /** Whether it could stand there. */
  fits: boolean;
}

export interface FurnishOptions {
  rules: AquariumRules;
  request: (request: HallRequest) => void;
  /** The player, in the hall's own metres, and which way they face. */
  player: () => At & { facing: number };
  /** Everybody in the hall, in its own metres. */
  people: () => readonly At[];
  /** Where a spot of the screen is on the hall's floor, in its own metres. */
  floorAt: (clientX: number, clientY: number) => At | undefined;
  /** Which way over the floor is up on the screen, and which is right. */
  axes: () => { up: At; right: At };
  /** Shows the piece as it is moved, or nothing any more. */
  show: (held: HeldPiece | undefined) => void;
}

const ARROWS: Readonly<Record<string, readonly [right: number, up: number]>> = {
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  KeyW: [0, 1],
  KeyS: [0, -1],
  KeyA: [-1, 0],
  KeyD: [1, 0],
};
/** A pointer that has moved less than this, in points, has pressed a spot and not dragged. */
const PRESS = 8;
/** A new piece looks this far round the player for room to stand, in steps of the net. */
const LOOKS_ROUND = 14;

/** A spot by the wall that something with this turn hangs on, off its middle, where the doors are. */
function onNextWall({ floor: [x0, z0, x1, z1] }: HallRoom, turn: number): PieceSpot {
  const [x, z] = [x0 + (x1 - x0) * 0.75, z0 + (z1 - z0) * 0.75];
  if (turn === 2) return { x: x0, z, turn };
  if (turn === 6) return { x: x1, z, turn };
  return { x, z: turn === 0 ? z0 : z1, turn };
}

/**
 * Standing a piece of furniture somewhere. The hall is seen beside or above
 * this window: a drag anywhere over it moves the piece along, so that a thumb
 * never covers it, a press sends it there, and the arrow keys move it a step.
 * Whether it can stand there is worked out here to say so at once; the room
 * has the last word.
 */
export class Furnish extends GameWindow {
  private hall: HallView | undefined;
  private piece: PieceView | undefined;
  private kind: FurnitureKind | undefined;
  private room: HallRoom | undefined;
  private at: PieceSpot = { x: 0, z: 0, turn: 0 };
  private paint = 0;
  private news = '';
  /** What the room was asked for, until the hall comes back so. */
  private asked: 'set' | 'stow' | undefined;
  private drag: { pointer: number; x: number; y: number; from: At; at: PieceSpot } | undefined;

  constructor(
    private readonly options: FurnishOptions,
    canvas: HTMLElement,
  ) {
    super('furnish', 'half');
    canvas.addEventListener('pointerdown', (event) => this.down(event));
    window.addEventListener('pointermove', (event) => this.move(event));
    for (const type of ['pointerup', 'pointercancel'] as const) {
      window.addEventListener(type, (event) => this.up(event));
    }
    // The keyboard may be on the picture and not in this window.
    window.addEventListener(
      'keydown',
      (event) => {
        if (this.isOpen && this.press(event)) {
          event.preventDefault();
          event.stopPropagation();
        }
      },
      { capture: true },
    );
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  /**
   * What the view is to look at while a piece is moved, in the hall's own metres. It waits
   * for the end of a drag, or the floor would slide away under the thumb.
   */
  get focus(): PieceSpot | undefined {
    return this.isOpen ? (this.drag?.at ?? this.at) : undefined;
  }

  /** Takes a piece of the player's in hand: where it stands, or by them if it is put away. */
  open(id: string): void {
    const { rules } = this.options;
    const { hall } = this;
    const piece = [...(hall?.stored ?? []), ...(hall?.pieces ?? [])].find((one) => one.id === id);
    const kind = piece && kindOfPiece(rules, piece.kind);
    const room = pieceRoom(rules, piece?.at ?? this.options.player());
    if (!piece || !kind || !room) return;
    Object.assign(this, { piece, kind, room });
    this.paint = piece.paint;
    this.asked = undefined;
    this.drag = undefined;
    this.news = '';
    this.at = piece.at ?? this.byPlayer(kind, room);
    this.element.hidden = false;
    this.render();
    this.panel.querySelector<HTMLButtonElement>('.go')?.focus({ preventScroll: true });
  }

  close(): void {
    if (!this.isOpen) return;
    this.element.hidden = true;
    this.piece = undefined;
    this.drag = undefined;
    this.options.show(undefined);
  }

  /** The hall as the room last gave it, or nothing once the player is out of it. */
  update(hall: HallView | undefined): void {
    this.hall = hall;
    if (!this.isOpen) return;
    const { piece, asked } = this;
    const placed = hall?.pieces.find((one) => one.id === piece?.id);
    const stored = hall?.stored?.some((one) => one.id === piece?.id);
    const isGone = !hall?.mine || (!placed && !stored);
    const { at, paint } = placed ?? {};
    const isThere =
      at?.x === this.at.x && at.z === this.at.z && at.turn === this.at.turn && paint === this.paint;
    const isDone = (asked === 'set' && isThere) || (asked === 'stow' && stored);
    if (isGone || isDone) this.close();
    else this.render();
  }

  refused(problem: HallProblem): void {
    this.asked = undefined;
    this.news = HALL_PROBLEMS[problem];
    this.render();
  }

  protected override key(): void {}

  /** What a key does here. Those of the buttons are left to them. */
  private press(event: KeyboardEvent): boolean {
    const { target } = event;
    const code = bindings.meant(event.code) ?? '';
    if (event.ctrlKey || event.altKey || event.metaKey) return false;
    const arrow = ARROWS[code];
    if (arrow) {
      const { up, right } = this.options.axes();
      const { step } = this.options.rules.pieces;
      const x = right.x * arrow[0] + up.x * arrow[1];
      const z = right.z * arrow[0] + up.z * arrow[1];
      // Along whichever side of the net is nearer to that way over the screen.
      const along = Math.abs(x) >= Math.abs(z);
      this.go({
        ...this.at,
        x: this.at.x + (along ? Math.sign(x) * step : 0),
        z: this.at.z + (along ? 0 : Math.sign(z) * step),
      });
    } else if (code === 'KeyR') this.turn(event.shiftKey ? -1 : 1);
    else if (code === 'Escape') this.close();
    else if (code === 'Enter' && !(target instanceof HTMLButtonElement)) this.set();
    else return false;
    return true;
  }

  private turn(by: 1 | -1): void {
    if (this.kind?.wall && this.room) {
      this.go(onNextWall(this.room, (this.at.turn + 2 * by + TURNS) % TURNS));
      return;
    }
    this.go({ ...this.at, turn: (this.at.turn + by + TURNS) % TURNS });
  }

  private go(to: PieceSpot): void {
    const { kind, room } = this;
    if (!kind || !room) return;
    const at = snapPiece(this.options.rules, room, kind, to);
    if (at.x === this.at.x && at.z === this.at.z && at.turn === this.at.turn) return;
    this.at = at;
    this.news = '';
    this.render();
  }

  private problemAt(at: PieceSpot): HallProblem | undefined {
    const { hall, kind, piece } = this;
    const { rules, people } = this.options;
    if (!hall || !kind || !piece) return 'unknown';
    const was = piece.at;
    if (was && was.x === at.x && was.z === at.z && was.turn === at.turn) return undefined;
    const rooms = openRooms(
      rules,
      hall.tanks.map(({ id }) => id),
    );
    const others = hall.pieces.filter(({ id }) => id !== piece.id);
    return whyNotThere(rules, rooms, others, kind, at, people());
  }

  /** The spot nearest before the player that it can stand on, looking round in rings. */
  private byPlayer(kind: FurnitureKind, room: HallRoom): PieceSpot {
    const { rules, player } = this.options;
    const { x, z, facing } = player();
    const { step } = rules.pieces;
    const ahead = 0.8 + kind.size[1] / 2;
    // What hangs begins on the back wall, which is seen the way the view stands at first.
    const start = kind.wall
      ? onNextWall(room, 0)
      : { x: x + Math.sin(facing) * ahead, z: z + Math.cos(facing) * ahead, turn: 0 };
    const first = snapPiece(rules, room, kind, start);
    for (let ring = 0; ring <= LOOKS_ROUND; ring++) {
      const count = Math.max(1, ring * 6);
      for (let i = 0; i < count; i++) {
        const angle = facing + (i / count) * 2 * Math.PI;
        const at = snapPiece(rules, room, kind, {
          x: first.x + Math.sin(angle) * ring * step * 1.5,
          z: first.z + Math.cos(angle) * ring * step * 1.5,
          turn: 0,
        });
        if (this.problemAt(at) === undefined) return at;
      }
    }
    return first;
  }

  // ---------------------------------------------------------------- the pointer

  private down({ pointerId, button, clientX, clientY }: PointerEvent): void {
    if (!this.isOpen || button !== 0 || this.drag) return;
    const from = this.options.floorAt(clientX, clientY);
    if (from) this.drag = { pointer: pointerId, x: clientX, y: clientY, from, at: this.at };
  }

  private move({ pointerId, clientX, clientY }: PointerEvent): void {
    const { drag } = this;
    if (drag?.pointer !== pointerId) return;
    if (Math.hypot(clientX - drag.x, clientY - drag.y) < PRESS) return;
    const now = this.options.floorAt(clientX, clientY);
    if (!now) return;
    this.go({
      x: drag.at.x + now.x - drag.from.x,
      z: drag.at.z + now.z - drag.from.z,
      turn: this.at.turn,
    });
  }

  private up({ type, pointerId, clientX, clientY }: PointerEvent): void {
    const { drag } = this;
    if (drag?.pointer !== pointerId) return;
    this.drag = undefined;
    const isPress = Math.hypot(clientX - drag.x, clientY - drag.y) < PRESS;
    if (type === 'pointerup' && isPress) this.go({ ...drag.from, turn: this.at.turn });
  }

  // ---------------------------------------------------------------- the window

  private set(): void {
    const { piece } = this;
    if (!piece || this.problemAt(this.at)) return;
    this.asked = 'set';
    this.options.request({ type: 'setPiece', id: piece.id, paint: this.paint, at: this.at });
  }

  private render(): void {
    const { kind, piece, room, at, paint } = this;
    if (!kind || !piece || !room) return;
    const problem = this.problemAt(at);
    this.options.show({ id: piece.id, kind, paint, at, fits: problem === undefined });
    const { paints } = this.options.rules.pieces;
    const focused = document.activeElement?.getAttribute('aria-label');

    const turn = this.stepper(
      kind.wall ? `Wall ${at.turn / 2 + 1} of ${TURNS / 2}` : `Turned ${at.turn} of ${TURNS}`,
      kind.wall
        ? { before: 'The wall before', after: 'The next wall' }
        : { before: 'Turn it to the left', after: 'Turn it to the right' },
      (by) => this.turn(by),
    );
    const colours = document.createElement('div');
    colours.className = 'swatches';
    colours.setAttribute('role', 'radiogroup');
    colours.setAttribute('aria-label', 'Colour');
    paints.forEach(({ name, color }, index) => {
      const swatch = this.button('', () => {
        this.paint = index;
        this.render();
      });
      swatch.className = 'swatch';
      swatch.style.backgroundColor = `#${color.toString(16).padStart(6, '0')}`;
      swatch.setAttribute('role', 'radio');
      swatch.setAttribute('aria-checked', `${index === paint}`);
      swatch.setAttribute('aria-label', name);
      colours.append(swatch);
    });

    const foot = [this.button('Cancel', () => this.close())];
    if (piece.at) {
      foot.push(
        this.button('Put away', () => {
          this.asked = 'stow';
          this.options.request({ type: 'stowPiece', id: piece.id });
        }),
      );
    }
    const set = this.goButton('Set down', () => this.set());
    set.disabled = problem !== undefined;
    this.put({
      title: kind.name,
      of: room.name,
      line: `Colour: ${paints[paint]?.name ?? ''}`,
      body: [turn, colours],
      news: this.news || (problem && HALL_PROBLEMS[problem]),
      hint: kind.wall
        ? `Drag along the walls to move it, or press by one. Keys: arrows, ${keyName('KeyR')} and Enter.`
        : `Drag over the floor to move it, or press a spot. Keys: arrows, ${keyName('KeyR')} and Enter.`,
      foot: [...foot, set],
    });
    if (focused) {
      this.panel
        .querySelector<HTMLButtonElement>(`[aria-label="${focused}"]`)
        ?.focus({ preventScroll: true });
    }
  }
}
