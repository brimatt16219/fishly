import type { BossRequest } from '@fishly/shared';
import {
  type BossEvent,
  copyLine,
  isSung,
  type LineAttack,
  type LineSetup,
  type LineState,
  markFor,
  playLine,
  type SongFate,
  type SongNote,
  startLine,
  wasHeld,
} from '@fishly/shared';

import type { SongPicture } from './drawSong';

/** How a player's line stands, for the picture. */
export interface LinePicture {
  bar: number;
  width: number;
  /** Where the mark is, 0 to 1. */
  mark: number;
  grip: number;
  inside: boolean;
  held: boolean;
  /** The start of the last tine it broke, and how near it is to breaking the one it leans on, 0 to 1. */
  broken?: number;
  leans?: number;
  /** Whether the hand was down as long ago as an echo takes. */
  echoes?: boolean;
  /** What attacks the bar now, and the step it is. */
  attacks: readonly LineAttack[];
  step: number;
  /** With a boss that sings: the notes, in place of all of the bar. */
  song?: SongPicture;
}

/** What the button did since the last frame, for a song. */
export interface Strikes {
  /** It went down and may be up again. */
  tapped: boolean;
  /** Whoever has reeling by taps need not hold a long note either: it ends by itself. */
  tapsOnly: boolean;
}

/** Steps for which a note is still to be seen when it is over. */
const SHOWN_AFTER = 60;
/** Steps that a press is held which was over within a frame. */
const STRUCK = 2;

/** If the room has not taken a throw up in this many seconds, the line comes in. */
const ANSWER_SECONDS = 1.6;

/**
 * The player's own line on a great boss, as their page plays it: the moment
 * they press, by the rules the room plays it again with a little later. It
 * decides nothing. When a press comes to the room too late the room says
 * where the line really stands, and this plays on from there with what has
 * been pressed since. It knows nothing of the scene, so it can be tested.
 */
export class BossLine {
  /** Counts turns as the room does. */
  turn = 0;
  /** When a throw was sent that the room has not answered yet. */
  private thrownAt: number | undefined;
  private path: number[] = [];
  private attacks: LineAttack[] = [];
  /** Page seconds at which the turn's first step was played, as near as can be told. */
  private turnAt = 0;
  private own: { setup: LineSetup; state: LineState; holding: boolean } | undefined;
  private presses: { step: number; held: boolean }[] = [];
  private notes: SongNote[] = [];
  /** The button, as it was at the last frame, and the last fate and echo that were told. */
  private wasDown = false;
  private told = 0;
  /** No throw before this: the last line has just snapped. */
  private restsUntil = 0;

  constructor(
    private readonly recastSeconds: number,
    private readonly stepsPerSecond: number,
    private readonly send: (request: Extract<BossRequest, { type: 'cast' | 'press' }>) => void,
    private readonly events: {
      took: () => void;
      snapped: () => void;
      refused: () => void;
      /** A note of a song has been struck, missed or let by; or an echo sounds. */
      sounds?: (note: SongNote | undefined, how: SongFate) => void;
    },
  ) {}

  /** A line is on it, or on its way. */
  get isOut(): boolean {
    return this.own !== undefined || this.thrownAt !== undefined;
  }

  get isOn(): boolean {
    return this.own !== undefined;
  }

  /** Seconds until the next throw, after a line has snapped. */
  rests(now: number): number {
    return Math.max(0, this.restsUntil - now);
  }

  /** Where the mark is on the track that everybody shares, for what the serpent does. */
  pull(now: number): number | undefined {
    const at = this.path[this.stepAt(now)];
    return at === undefined ? undefined : at / 1000;
  }

  /** `out`: how far it is let down, as a share of the gauge, where a boss or a hunt minds that. */
  throw(now: number, out?: number): boolean {
    if (this.isOut || this.path.length === 0 || now < this.restsUntil) return false;
    this.thrownAt = now;
    this.send({ type: 'cast', ...(out !== undefined && { out }) });
    return true;
  }

  receive(event: BossEvent, now: number): void {
    switch (event.type) {
      case 'path': {
        const at = now - event.now / this.stepsPerSecond;
        if (event.turn !== this.turn) {
          this.letGo();
          this.turn = event.turn;
          this.path = [];
          this.attacks = [];
          this.notes = [];
          this.turnAt = at;
          this.restsUntil = 0;
        }
        // The message that came quickest says best when the turn began.
        this.turnAt = Math.min(this.turnAt, at);
        event.path.forEach((spot, i) => {
          this.path[event.from + i] = spot;
        });
        for (const attack of event.attacks) {
          if (!this.attacks.some(({ shown }) => shown === attack.shown)) this.attacks.push(attack);
        }
        for (const note of event.notes ?? []) {
          if (!this.notes.some(({ at }) => at === note.at)) this.notes.push(note);
        }
        break;
      }
      case 'line':
        if (event.turn !== this.turn) break;
        this.thrownAt = undefined;
        this.own = {
          setup: event.setup,
          state: startLine(event.setup, event.from),
          holding: false,
        };
        this.presses = [];
        this.told = 0;
        this.events.took();
        break;
      case 'fix': {
        const { own } = this;
        if (!own || event.turn !== this.turn) break;
        own.state = copyLine(event.line);
        own.holding = event.holding;
        const until = this.stepAt(now);
        while (own.state.step <= until && this.playStep()) {
          // Plays what has been pressed since once more.
        }
        this.told = own.state.song?.fates.at(-1)?.at ?? this.told;
        break;
      }
      case 'struck':
        // The room is sure of it, even if this page's own line still held.
        if (event.by === 'snap' && this.own && !this.own.state.snapped) this.snap(now);
        break;
    }
  }

  /** The room has said that a throw found nothing. */
  refuse(): void {
    if (this.thrownAt === undefined) return;
    this.thrownAt = undefined;
    this.events.refused();
  }

  /** The next room counts its turns afresh. */
  forget(): void {
    this.letGo();
    this.turn = 0;
    this.path = [];
    this.attacks = [];
    this.notes = [];
  }

  /** The turn is over, or the player is out of the fight. */
  letGo(): void {
    this.own = undefined;
    this.thrownAt = undefined;
    this.presses = [];
  }

  /** Plays the line up to now. `holding` is whether the input is down. */
  update(now: number, holding: boolean, strikes?: Strikes): void {
    const struck = (holding && !this.wasDown) || (strikes?.tapped === true && !holding);
    this.wasDown = holding;
    if (this.thrownAt !== undefined && now - this.thrownAt > ANSWER_SECONDS) {
      this.thrownAt = undefined;
      this.events.refused();
    }
    const { own } = this;
    if (!own) return;
    const last = this.presses.at(-1)?.held ?? false;
    const until = this.stepAt(now);
    if (own.state.step > until) return;
    const { step, song } = own.state;
    if (!song || !strikes) {
      if (holding !== last) this.press(step, holding);
    } else if (strikes.tapsOnly) {
      const isDone = last && song.holds === 0 && step > (this.presses.at(-1)?.step ?? 0) + STRUCK;
      if (struck && last) this.press(step, false);
      if (struck) this.press(last ? step + 1 : step, true);
      else if (isDone) this.press(step, false);
    } else if (struck && !holding) {
      this.press(step, true);
      this.press(step + STRUCK, false);
    } else if (holding !== last) this.press(step, holding);
    while (own.state.step <= until && this.playStep()) {
      this.tell();
      if (own.state.snapped) {
        this.snap(now);
        return;
      }
    }
  }

  private press(at: number, held: boolean): void {
    // One is never before the last: the room would not hear it.
    const step = Math.max(at, this.presses.at(-1)?.step ?? 0);
    this.presses.push({ step, held });
    this.send({ type: 'press', turn: this.turn, step, held });
  }

  /** Lets what has just become of a note be heard, once, and an echo as it goes through the gate. */
  private tell(): void {
    const { state, setup } = this.own ?? {};
    const { sounds } = this.events;
    if (!state?.song || !setup?.song || !sounds) return;
    const { song: rules } = setup;
    const last = state.song.fates.at(-1);
    if (last && last.at !== this.told && last.how !== 'passed') {
      this.told = last.at;
      sounds(
        this.notes.find(({ at }) => at === last.at),
        last.how,
      );
    }
    const echo = this.notes.find((note) => note.echo && note.at === state.step - 1);
    if (echo && isSung(echo, rules) && state.song.passed < echo.at) sounds(echo, 'passed');
  }

  private song({ state, setup }: { state: LineState; setup: LineSetup }): SongPicture | undefined {
    const { song: rules } = setup;
    if (!state.song || !rules) return undefined;
    const step = Math.max(0, state.step - 1);
    return {
      ...{ step, grip: state.grip, inTune: state.inside, window: rules.window },
      down: state.song.was,
      holds: state.song.holds,
      notes: this.notes.filter((note) => note.until > step - SHOWN_AFTER && isSung(note, rules)),
      fates: state.song.fates,
    };
  }

  picture(): LinePicture | undefined {
    const { own } = this;
    if (!own) return undefined;
    const { state, setup } = own;
    const step = Math.max(0, state.step - 1);
    const song = this.song(own);
    return {
      ...(song && { song }),
      bar: state.bar,
      width: setup.width * state.size,
      mark: markFor(setup, this.path[step] ?? 500),
      grip: state.grip,
      inside: state.inside,
      held: state.held > 0,
      broken: state.broken,
      leans: setup.lean ? state.leant / setup.lean : 0,
      ...(setup.after && { echoes: wasHeld(state, state.step - setup.after) }),
      attacks: this.attacks.filter(({ shown, until }) => step >= shown && step < until),
      step,
    };
  }

  /** One step with what was pressed for it. False if its piece of the path has not come. */
  private playStep(): boolean {
    const { own } = this;
    if (!own || own.state.snapped) return false;
    const { step } = own.state;
    const at = this.path[step];
    if (at === undefined) return false;
    for (const press of this.presses) if (press.step === step) own.holding = press.held;
    const { path, attacks, notes } = this;
    playLine(own.state, own.setup, { path, attacks, notes }, own.holding);
    return true;
  }

  private snap(now: number): void {
    this.letGo();
    this.restsUntil = now + this.recastSeconds;
    this.events.snapped();
  }

  private stepAt(now: number): number {
    return Math.max(0, Math.floor((now - this.turnAt) * this.stepsPerSecond));
  }
}
