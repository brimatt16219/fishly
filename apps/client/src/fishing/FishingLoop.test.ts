import { CAST_RULES, REEL_RULES, RODS } from '@fishly/content';
import {
  type CaughtFish,
  type ClientMessage,
  reelSetup,
  type Standing,
  type Tell,
} from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { type FishingEvents, FishingLoop } from './FishingLoop';

const TELL: Tell = { splash: 2, motion: 'darter' };
const STANDING: Standing = { level: 1, into: 29, needed: 136, species: 1 };
const FISH: CaughtFish = {
  fishId: 'dock-sprat',
  grams: 80,
  size: 'normal',
  value: 5,
  xp: 29,
  clean: true,
  isNew: true,
};
const STEP = 1 / REEL_RULES.stepsPerSecond;

function setup() {
  const rod = RODS[0];
  if (!rod) throw new Error('No rods');
  // A weak fish: full in four and a half seconds.
  return reelSetup(0, rod.stats, REEL_RULES);
}

function game(options: { available?: boolean; water?: boolean; burns?: string } = {}) {
  const sent: ClientMessage[] = [];
  const seen: string[] = [];
  const notes: string[] = [];
  let landed: CaughtFish | undefined;
  const events: FishingEvents = {
    canLand: () => options.water ?? true,
    wouldBurn: () => options.burns,
    windUp: () => seen.push('windUp'),
    lower: () => seen.push('lower'),
    throwLine: () => seen.push('throwLine'),
    nibble: () => seen.push('nibble'),
    bite: () => seen.push('bite'),
    hooked: () => seen.push('hooked'),
    pullIn: () => seen.push('pullIn'),
    land: (fish) => {
      landed = fish;
      seen.push('land');
    },
    note: (text) => notes.push(text),
    standing: () => seen.push('standing'),
  };
  const loop = new FishingLoop(
    (message) => sent.push(message),
    () => options.available ?? true,
    CAST_RULES,
    events,
  );
  /** Holds the button for a while, lets go, and lets the line fly and land. */
  const cast = (holdSeconds = 0.5): void => {
    loop.press();
    loop.update(holdSeconds);
    loop.release();
    loop.lineLeft(2, 12, 0);
    loop.lineLanded();
  };
  /** Takes a cast as far as the fight, with the first part of a fish path that stays in the middle. */
  const toFight = (path: number[] = new Array(90).fill(0.5)): void => {
    cast();
    loop.receive({ type: 'bite', tell: TELL });
    loop.press();
    loop.release();
    loop.receive({ type: 'fight', setup: setup(), path });
  };
  return { loop, sent, seen, notes, cast, toFight, landed: () => landed };
}

describe('casting', () => {
  it('charges while the button is held and throws when it is let go', () => {
    const { loop, seen, sent } = game();
    loop.press();
    expect(loop.stage).toBe('charging');
    loop.update(CAST_RULES.chargeSeconds / 2);
    expect(loop.charge).toBeCloseTo(0.5);
    loop.release();
    expect(loop.stage).toBe('throwing');
    expect(seen).toEqual(['windUp', 'throwLine']);
    // Nothing is sent until the line leaves the rod.
    expect(sent).toEqual([]);
    loop.lineLeft(2, 12, 0.7);
    expect(sent).toEqual([{ type: 'cast', x: 2, z: 12, facing: 0.7, power: loop.charge }]);
    expect(loop.stage).toBe('flying');
    loop.lineLanded();
    expect(loop.stage).toBe('waiting');
  });

  it('stays full however long the button is held', () => {
    const { loop } = game();
    loop.press();
    loop.update(30);
    expect(loop.charge).toBe(1);
  });

  it('is called off over ground, with a word to the player', () => {
    const { loop, seen, notes, sent } = game({ water: false });
    loop.press();
    loop.update(0.4);
    loop.release();
    expect(loop.stage).toBe('idle');
    expect(seen).toEqual(['windUp', 'lower']);
    expect(notes).toEqual(['Aim at open water to cast.']);
    expect(sent).toEqual([]);
  });

  it('is called off before the throw where the rod would burn, and says why', () => {
    const { loop, seen, notes, sent } = game({ burns: 'It would burn.' });
    loop.press();
    loop.update(0.4);
    loop.release();
    expect(loop.stage).toBe('idle');
    expect(seen).toEqual(['windUp', 'lower']);
    expect(notes).toEqual(['It would burn.']);
    // Nothing reached the room, so no bait, wait or run of clean catches is lost.
    expect(sent).toEqual([]);
  });

  it('is called off by walking while it charges', () => {
    const { loop, seen } = game();
    loop.press();
    loop.walk();
    expect(loop.stage).toBe('idle');
    expect(seen).toEqual(['windUp', 'lower']);
    // Letting go afterwards throws nothing.
    loop.release();
    expect(loop.stage).toBe('idle');
  });

  it('does nothing without a server to decide the catch', () => {
    const { loop, notes, seen } = game({ available: false });
    loop.press();
    expect(loop.stage).toBe('idle');
    expect(seen).toEqual([]);
    expect(notes).toHaveLength(1);
  });

  it('comes back empty when the server refuses it', () => {
    const { loop, cast, seen, notes } = game();
    cast();
    loop.receive({ type: 'refused', reason: 'The bobber did not land in water.' });
    expect(loop.stage).toBe('returning');
    expect(seen.at(-1)).toBe('pullIn');
    expect(notes).toEqual(['The bobber did not land in water.']);
    loop.lineBack();
    expect(loop.stage).toBe('idle');
  });
});

describe('waiting', () => {
  it('remembers which water the server said', () => {
    const { loop, cast } = game();
    cast();
    loop.receive({ type: 'fishing', habitat: 'harbour' });
    expect(loop.habitat).toBe('harbour');
    loop.walk();
    loop.lineBack();
    expect(loop.habitat).toBeUndefined();
  });

  it('shows a nibble and goes on waiting', () => {
    const { loop, cast, seen } = game();
    cast();
    loop.receive({ type: 'nibble' });
    expect(seen.at(-1)).toBe('nibble');
    expect(loop.stage).toBe('waiting');
  });

  it('pulls the line in empty on a press before the bite, nibble or not', () => {
    const { loop, cast, seen, sent } = game();
    cast();
    loop.receive({ type: 'nibble' });
    loop.press();
    expect(sent.at(-1)).toEqual({ type: 'cancel' });
    expect(seen.at(-1)).toBe('pullIn');
    expect(loop.stage).toBe('returning');
    // A bite that was already on its way is ignored.
    loop.receive({ type: 'bite', tell: TELL });
    expect(loop.stage).toBe('returning');
  });

  it('pulls the line in when the player walks away', () => {
    const { loop, cast, sent } = game();
    cast();
    loop.walk();
    expect(sent.at(-1)).toEqual({ type: 'cancel' });
    expect(loop.stage).toBe('returning');
  });
});

describe('two shadows', () => {
  const tells: [Tell, Tell] = [TELL, { splash: 3, motion: 'diver' }];

  it('turns the bait from one to the other with the second button, until the bite', () => {
    const { loop, cast, sent } = game();
    cast();
    // Nothing is there to choose yet.
    loop.beat();
    expect(sent.at(-1)?.type).toBe('cast');
    loop.receive({ type: 'two', tells });
    expect(loop.two?.chosen).toBe(0);
    loop.beat();
    expect(sent.at(-1)).toEqual({ type: 'choose', which: 1 });
    loop.beat();
    expect(sent.at(-1)).toEqual({ type: 'choose', which: 0 });
    loop.receive({ type: 'bite', tell: TELL });
    expect(loop.two).toBeUndefined();
    const count = sent.length;
    loop.beat();
    expect(sent).toHaveLength(count);
  });

  it('is over as the line comes in', () => {
    const { loop, cast } = game();
    cast();
    loop.receive({ type: 'two', tells });
    loop.press();
    expect(loop.two).toBeUndefined();
  });
});

describe('the bite', () => {
  it('shows the tell and hooks on a press', () => {
    const { loop, cast, seen, sent } = game();
    cast();
    loop.receive({ type: 'bite', tell: TELL });
    expect(loop.stage).toBe('bite');
    expect(loop.tell).toEqual(TELL);
    expect(seen.at(-1)).toBe('bite');
    loop.press();
    expect(sent.at(-1)).toEqual({ type: 'hook' });
    expect(loop.stage).toBe('hooking');
  });

  it('is lost if the server says the press came too late', () => {
    const { loop, cast, notes, seen } = game();
    cast();
    loop.receive({ type: 'bite', tell: TELL });
    loop.receive({ type: 'missed' });
    expect(loop.stage).toBe('returning');
    expect(seen.at(-1)).toBe('pullIn');
    expect(notes).toEqual(['Too slow. It took the bait and left.']);
  });

  it("is lost on the player's own screen when the window passes, whatever the connection", () => {
    const { loop, cast, notes, sent } = game();
    cast();
    loop.receive({ type: 'bite', tell: TELL });
    loop.update(CAST_RULES.hookSeconds - 0.05);
    expect(loop.stage).toBe('bite');
    loop.update(0.1);
    expect(loop.stage).toBe('returning');
    expect(sent.at(-1)).toEqual({ type: 'cancel' });
    expect(notes).toEqual(['Too slow. It took the bait and left.']);
    // The server's own word, arriving later, changes nothing.
    loop.receive({ type: 'missed' });
    expect(notes).toHaveLength(1);
  });

  it('lands a mastered fish straight from the hook, with no fight', () => {
    const { loop, seen, cast, landed } = game();
    cast();
    const fish = { ...FISH, isNew: false, quick: true as const };
    const result = { type: 'result', outcome: 'landed', fish, standing: STANDING } as const;
    loop.receive({ type: 'bite', tell: TELL });
    // Not before the press, whatever arrives.
    loop.receive(result);
    expect(landed()).toBeUndefined();
    loop.press();
    loop.release();
    loop.receive(result);
    expect(landed()).toEqual(fish);
    expect(loop.stage).toBe('returning');
    expect(seen).not.toContain('hooked');
  });

  it('cannot be walked away from', () => {
    const { loop, cast, sent } = game();
    cast();
    loop.receive({ type: 'bite', tell: TELL });
    const before = sent.length;
    loop.walk();
    expect(loop.stage).toBe('bite');
    expect(loop.busy).toBe(true);
    expect(sent).toHaveLength(before);
  });

  it('gives up if the fight never arrives', () => {
    const { loop, cast, notes } = game();
    cast();
    loop.receive({ type: 'bite', tell: TELL });
    loop.press();
    loop.update(7);
    expect(loop.stage).toBe('returning');
    expect(notes).toEqual(['The line went slack.']);
  });
});

describe('the fight', () => {
  it('moves the bar the moment the player presses, one fixed step at a time', () => {
    const { loop, toFight, seen } = game();
    toFight();
    expect(loop.stage).toBe('fighting');
    expect(seen.at(-1)).toBe('hooked');
    const reel = loop.reel;
    if (!reel) throw new Error('No fight');
    loop.press();
    loop.update(STEP * 5.5);
    loop.update(STEP * 5);
    expect(reel.state.step).toBe(10);
    expect(reel.state.bar).toBeGreaterThan(0.5);
    loop.release();
    for (let frame = 0; frame < 8; frame++) loop.update(STEP * 5);
    expect(reel.state.step).toBe(50);
    expect(reel.state.bar).toBeLessThan(0.5);
  });

  it('tells the server each change of input with the step it happened on', () => {
    const { loop, toFight, sent } = game();
    toFight();
    sent.length = 0;
    loop.update(STEP * 5.5);
    loop.press();
    loop.update(STEP * 7);
    loop.release();
    loop.update(STEP * 3);
    expect(sent).toEqual([
      { type: 'input', step: 5 },
      { type: 'input', step: 12 },
    ]);
  });

  it('carries a button still held from the hook into the first step', () => {
    const { loop, cast, sent } = game();
    cast();
    loop.receive({ type: 'bite', tell: TELL });
    loop.press();
    loop.receive({ type: 'fight', setup: setup(), path: new Array(90).fill(0.5) });
    sent.length = 0;
    loop.update(STEP * 2.5);
    expect(sent).toEqual([{ type: 'input', step: 0 }]);
  });

  it('never plays more than a few steps in one slow frame, and does not save the rest up', () => {
    const { loop, toFight } = game();
    toFight();
    loop.update(0.5);
    expect(loop.reel?.state.step).toBe(8);
    loop.update(STEP);
    expect(loop.reel?.state.step).toBe(10);
  });

  it('waits when the fish path has not arrived, then goes on when it does', () => {
    const { loop, toFight } = game();
    toFight([0.5, 0.5, 0.5]);
    loop.update(STEP * 6.5);
    expect(loop.reel?.state.step).toBe(3);
    expect(loop.stage).toBe('fighting');
    loop.receive({ type: 'path', from: 3, path: [0.5, 0.5, 0.5, 0.5] });
    loop.update(STEP * 2.5);
    expect(loop.reel?.state.step).toBe(6);
  });

  it('ignores a piece of path that does not join on', () => {
    const { loop, toFight } = game();
    toFight([0.5, 0.5, 0.5]);
    loop.receive({ type: 'path', from: 9, path: [0.9, 0.9] });
    loop.update(STEP * 8);
    expect(loop.reel?.state.step).toBe(3);
  });

  it('reports when its own fight is over and lands the fish only on the server’s word', () => {
    const { loop, toFight, sent, seen, landed } = game();
    // The fish sits in the middle, under the bar: progress only rises.
    toFight(new Array(600).fill(0.5));
    const tap = (): void => {
      // Hold and let go by turns, to keep the bar near the middle.
      const reel = loop.reel;
      if (!reel) return;
      if (reel.state.bar < 0.5) loop.press();
      else loop.release();
    };
    for (let i = 0; i < 600 && loop.stage === 'fighting'; i++) {
      tap();
      loop.update(STEP);
    }
    expect(loop.stage).toBe('finishing');
    expect(sent.at(-1)).toEqual({ type: 'done' });
    expect(seen).not.toContain('land');
    loop.receive({ type: 'result', outcome: 'landed', fish: FISH, standing: STANDING });
    expect(loop.stage).toBe('returning');
    expect(loop.reel).toBeUndefined();
    expect(landed()).toEqual(FISH);
    loop.lineBack();
    expect(loop.stage).toBe('idle');
    expect(loop.tell).toBeUndefined();
  });

  it('loses the fish when the server says so, whatever the bar showed', () => {
    const { loop, toFight, notes, seen } = game();
    toFight();
    loop.receive({ type: 'result', outcome: 'escaped' });
    expect(loop.stage).toBe('returning');
    expect(notes).toEqual(['It got away.']);
    expect(seen.at(-1)).toBe('pullIn');
  });

  it('cannot be walked away from', () => {
    const { loop, toFight } = game();
    toFight();
    loop.walk();
    expect(loop.stage).toBe('fighting');
  });

  it('says when the fish was lost to a connection that fell behind', () => {
    const { loop, toFight, notes } = game();
    toFight();
    loop.receive({ type: 'result', outcome: 'escaped', late: true });
    expect(loop.stage).toBe('returning');
    expect(notes).toEqual(['Your connection fell too far behind, and the fish got away.']);
  });

  it('brings the line in if the server never answers', () => {
    const { loop, toFight, notes } = game();
    toFight(new Array(2000).fill(0.99));
    // Never steering loses the fish on the bar; the server then says nothing.
    for (let i = 0; i < 2000 && loop.stage === 'fighting'; i++) loop.update(STEP);
    expect(loop.stage).toBe('finishing');
    loop.update(7);
    expect(loop.stage).toBe('returning');
    expect(notes).toEqual(['The line went slack.']);
  });
});

describe('a dropped connection', () => {
  it('loses a fish on the line, telling the server nothing it cannot hear', () => {
    const { loop, toFight, notes, seen, sent } = game();
    toFight();
    const before = sent.length;
    loop.connectionLost();
    expect(loop.stage).toBe('returning');
    expect(loop.reel).toBeUndefined();
    expect(notes).toEqual(['The connection dropped, and the fish got away.']);
    expect(seen.at(-1)).toBe('pullIn');
    expect(sent.length).toBe(before);
  });

  it('brings in a line that was only waiting', () => {
    const { loop, cast, notes } = game();
    cast();
    loop.connectionLost();
    expect(loop.stage).toBe('returning');
    expect(notes).toEqual(['The connection dropped, and the line came in.']);
  });

  it('leaves the player alone when nothing was on the line', () => {
    const { loop, notes } = game();
    loop.connectionLost();
    expect(loop.stage).toBe('idle');
    loop.press();
    loop.connectionLost();
    expect(loop.stage).toBe('charging');
    expect(notes).toEqual([]);
  });
});

describe('the rod', () => {
  it('is asked for between casts only, and is in hand when the server says so', () => {
    const { loop, cast, sent, seen } = game();
    loop.receive({ type: 'welcome', rodId: 'driftwood-rod', standing: STANDING });
    expect(loop.rodId).toBe('driftwood-rod');
    loop.equip('quayside-rod');
    expect(sent).toEqual([{ type: 'equip', rodId: 'quayside-rod' }]);
    expect(loop.rodId).toBe('driftwood-rod');
    loop.receive({ type: 'equipped', rodId: 'quayside-rod' });
    expect(loop.rodId).toBe('quayside-rod');
    expect(seen.filter((name) => name === 'standing')).toHaveLength(2);
    cast();
    const before = sent.length;
    loop.equip('lamplighter-rod');
    expect(sent).toHaveLength(before);
  });
});
