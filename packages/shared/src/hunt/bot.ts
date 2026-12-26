import type { Hunt, HuntRules } from '@fishly/content';
import { type BotLine, type BotSkill, steerLine } from '../boss/bot.ts';
import { type LineAttack, startLine, stepLine } from '../boss/line.ts';
import type { Random } from '../random.ts';
import type { HuntRequest } from './messages.ts';
import type { HuntEvent } from './run.ts';
import { depthOut } from './things/depths.ts';
import { untilRing } from './things/meetings.ts';
import { type HuntMood, holdsLines } from './things/thing.ts';

/**
 * A stand-in player at a hunt where everybody pulls together, for the balance
 * tool, the load test and the tests: it throws when it can, plays its own line
 * as a page would, and does the other work while there is any. It is not part
 * of the game, and nothing in the game may depend on how well it plays.
 */
/** Work that takes no hand off the reel. */
type Call = Extract<Hunt['thing'], { kind: 'quarrel' | 'sides' | 'leads' }>;
const isCall = (thing: Hunt['thing']): thing is Call =>
  thing.kind === 'quarrel' || thing.kind === 'sides' || thing.kind === 'leads';

/** Whether one who can see a line go down pulls now. In `hauls` only those who throw no line of their own get here. */
const isPull = (mood: HuntMood, isFooled: boolean): boolean =>
  mood === 'bites' || mood === 'hauls' || (mood === 'nibbles' && isFooled);

export class HuntBot {
  private readonly hunt: Hunt;
  private readonly rules: HuntRules;
  private readonly skill: BotSkill;
  private readonly random: Random;
  /** Whether its rod can hold one. Without that it only works. */
  private readonly canHold: boolean;
  private turn = 0;
  private turnAt = 0;
  private path: number[] = [];
  private attacks: LineAttack[] = [];
  private line: BotLine | undefined;
  private castAt = 0;
  private workAt = 0;
  /** Whether it thinks of the next strike. */
  private minds = true;
  private mood: HuntMood = 'coming';

  constructor(options: {
    hunt: Hunt;
    rules: HuntRules;
    skill: BotSkill;
    random: Random;
    canHold?: boolean;
  }) {
    this.hunt = options.hunt;
    this.rules = options.rules;
    this.skill = options.skill;
    this.random = options.random;
    this.canHold = options.canHold ?? true;
  }

  get hasLine(): boolean {
    return this.line !== undefined;
  }

  /** Lets go to throw again from somewhere else, `now` in seconds. */
  letsGo(now: number): HuntRequest[] {
    if (!this.line) return [];
    this.line = undefined;
    this.castAt = now + 1.2;
    return [{ type: 'letGo' }];
  }

  /** Hears something the room said, `now` in seconds on its own clock. */
  hear(event: HuntEvent, now: number): void {
    switch (event.type) {
      case 'path':
        if (event.turn !== this.turn) {
          this.turn = event.turn;
          this.path = [];
          this.attacks = [];
          this.line = undefined;
          this.castAt = now + this.skill.sees + this.random() * 0.8;
        }
        this.turnAt = now - event.now / this.rules.line.stepsPerSecond;
        event.path.forEach((at, i) => {
          this.path[event.from + i] = at;
        });
        this.attacks.push(...event.attacks);
        break;
      case 'line': {
        const { setup, from } = event;
        this.line = { setup, state: startLine(setup, from), holding: false, changed: 0 };
        break;
      }
      case 'fix':
        if (this.line) this.line.state = { ...event.line };
        break;
      case 'snapped':
        this.line = undefined;
        this.castAt = now + this.rules.line.recastSeconds + 0.4;
        break;
      case 'worked':
        break;
    }
  }

  /**
   * Lets time pass, and gives what it does. `mood` is what the great fish is about and for how
   * long already, and `away` how far off its middle is, in metres; `reaches` whether a line would.
   * `turn` says whether there is work where this one stands.
   */
  tick(
    now: number,
    at: {
      mood: HuntMood;
      since: number;
      away: number;
      reaches: boolean;
      turn?: boolean;
      /** What the room says is ruled out, for the one that lies at a depth. */
      taken?: readonly number[];
    },
  ): HuntRequest[] {
    if (at.mood !== this.mood) {
      this.mood = at.mood;
      this.workAt = now + this.skill.sees + this.random() * 2;
      // A bite lasts no longer than a moment, and is waited for. Now and then a twitch looks like one.
      if (at.mood === 'bites') this.workAt = now + this.skill.sees + this.random() * 0.8;
      // Whoever only pulls does so with the others, a moment after the first.
      if (at.mood === 'hauls') this.workAt = now + this.random() * 1.2;
      if (at.mood === 'nibbles') this.minds = this.random() < this.skill.misses;
    }
    const open = holdsLines(at.mood);
    if (!open) this.line = undefined;
    // A rope that has to be hauled comes before a line of one's own.
    const isCalled = isCall(this.hunt.thing);
    if (this.line && at.turn && !isCalled && now >= this.workAt) {
      this.line = undefined;
      this.workAt = now + 1;
      this.castAt = now + 1.2;
      return [{ type: 'letGo' }, { type: 'work' }];
    }
    if (this.line) return [...this.calls(now, at), ...this.reel(now, this.isLoose(at))];
    if (open && this.canHold && at.reaches) {
      if (now < this.castAt || this.path.length === 0) return [];
      this.castAt = now + 1.5;
      const { thing } = this.hunt;
      if (thing.kind !== 'depths') return [{ type: 'cast' }];
      // The middle one of those that are left, and as long as a line takes to go down there.
      const left = thing.marks.map((_, i) => i).filter((i) => !at.taken?.includes(i));
      const mark = left[Math.floor(left.length / 2)] ?? 0;
      this.castAt += (mark + 1) * thing.runs + this.random();
      return [{ type: 'cast', out: depthOut(thing, (mark + 0.5) * thing.runs) }];
    }
    return this.work(now, at);
  }

  /** Work that takes no hand off the reel: a word to the two of them, or an anchor thrown over. */
  private calls(
    now: number,
    { mood, away, turn }: { mood: HuntMood; away: number; turn?: boolean | undefined },
  ): HuntRequest[] {
    const { thing } = this.hunt;
    if (!isCall(thing)) return [];
    if (now < this.workAt || away > thing.near) return [];
    if (!this.canHold) {
      this.workAt = now + 5 + this.random() * 2;
      return [{ type: 'work' }];
    }
    if (!turn) return [];
    if (thing.kind === 'quarrel' ? mood !== 'feeds' : mood === 'rolls') return [];
    this.workAt = now + 2;
    return [{ type: 'work' }];
  }

  private work(
    now: number,
    {
      mood,
      since,
      away,
      turn,
    }: { mood: HuntMood; since: number; away: number; turn?: boolean | undefined },
  ): HuntRequest[] {
    if (now < this.workAt) return [];
    const { thing } = this.hunt;
    if (thing.kind === 'yawn' && mood === 'sleeps' && away <= thing.near) {
      this.workAt = Number.POSITIVE_INFINITY;
      return [{ type: 'work' }];
    }
    if (thing.kind === 'meetings' && mood === 'up' && away <= thing.hums.reach) {
      const left = untilRing(thing.hums, since, away);
      if (left > 0.1) return [];
      // Never quite on the beat, and now and then well off it.
      this.workAt = now + thing.hums.every * 0.6;
      return this.random() < this.skill.misses ? [] : [{ type: 'work' }];
    }
    if (isCall(thing)) {
      return this.calls(now, { mood, away, turn });
    }
    if (thing.kind === 'nibbles') {
      if (away > thing.near || !isPull(mood, this.minds)) return [];
      this.workAt = Number.POSITIVE_INFINITY;
      return [{ type: 'work' }];
    }
    if (thing.kind === 'strikes') {
      if (mood !== 'hums' || away > thing.near) return [];
      this.workAt = now + thing.warns;
      return [{ type: 'work' }];
    }
    if (thing.kind === 'climbs') {
      if (mood !== 'sits' || away > thing.cheers.near) return [];
      this.workAt = now + thing.cheers.again + this.random();
      return [{ type: 'work' }];
    }
    if (thing.kind === 'lure') {
      if ((mood !== 'poses' && mood !== 'gapes') || away > thing.near) return [];
      const again = mood === 'gapes' ? thing.stays.again : thing.again;
      this.workAt = now + again + this.random();
      return [{ type: 'work' }];
    }
    if (turn) {
      this.workAt = now + 0.5 + this.random() * 0.4;
      return [{ type: 'work' }];
    }
    return [];
  }

  /** Whether it has let go because lightning is on its way. Now and then it does not think of it in time. */
  private isLoose({ mood, since }: { mood: HuntMood; since: number }): boolean {
    const { thing } = this.hunt;
    if (thing.kind !== 'strikes') return false;
    if (mood === 'pulls') {
      if (since > 1) this.minds = this.random() >= this.skill.misses;
      return this.minds && since < 0.25;
    }
    return mood === 'hums' && this.minds && since > thing.warns - 0.7;
  }

  private reel(now: number, isLoose: boolean): HuntRequest[] {
    const { line } = this;
    if (!line) return [];
    const acts: HuntRequest[] = [];
    const until = Math.floor((now - this.turnAt) * this.rules.line.stepsPerSecond);
    while (line.state.step <= until && this.path[line.state.step] !== undefined) {
      if (line.state.snapped) break;
      const { step } = line.state;
      const held = !isLoose && steerLine(line, this.path, this.attacks, this.skill);
      if (held !== line.holding) {
        line.holding = held;
        line.changed = step;
        acts.push({ type: 'press', turn: this.turn, step, held });
      }
      stepLine(line.state, line.setup, this.path[step] ?? 500, this.attacks, held);
    }
    if (line.state.snapped) this.line = undefined;
    return acts;
  }
}
