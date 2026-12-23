import { describe, expect, it } from 'vitest';
import { cleanNote, NOTE_LONGEST, readNoteRequest } from './note.ts';
import {
  mutedLine,
  readHeld,
  readWordRequest,
  type Word,
  type WordKind,
  wordLines,
} from './word.ts';

const KINDS: WordKind[] = ['warning', 'name', 'mute', 'boards', 'gains', 'suspension', 'ban'];
const word = (kind: WordKind, more: Partial<Word> = {}): Word => ({
  id: '00000000-0000-4000-8000-000000000000',
  kind,
  why: 'rude',
  said: '',
  at: 0,
  ...(['mute', 'suspension'].includes(kind) && { until: 1000 }),
  ...more,
});
const time = (at: number): string => `moment ${at}`;

describe('what a player reads', () => {
  it('says for every kind what happened, why, and where to say that it is wrong', () => {
    for (const kind of KINDS) {
      const { title, lines } = wordLines(word(kind), { name: 'Wren', appeals: 'a@b.test' }, time);
      const all = lines.join(' ');
      expect(title.length).toBeGreaterThan(5);
      expect(all).toContain('Why: rude or hurtful words.');
      expect(all).toContain('write to a@b.test and give your name in the game, Wren.');
      expect(all).not.toMatch(/undefined|null|NaN/);
    }
  });

  it('makes sense before there is an address for appeals', () => {
    for (const kind of KINDS) {
      const last = wordLines(word(kind), { name: 'Wren' }, time).lines.at(-1);
      expect(last).toContain('tell whoever invited you to the game');
      expect(last).not.toContain('write to');
    }
  });

  it('says until when, what was taken, and what the owner added', () => {
    const about = { name: 'Wren' };
    expect(wordLines(word('mute'), about, time).lines[0]).toContain('until moment 1000');
    expect(wordLines(word('suspension'), about, time).lines[0]).toContain('from moment 1000');
    const gains = (coins: number, fish: number) =>
      wordLines(word('gains', { coins, fish }), about, time).lines[0];
    expect(gains(1234, 2)).toContain('1,234 coins and 2 fish were taken back');
    expect(gains(0, 0)).toContain('nothing left to take back');
    expect(wordLines(word('warning', { said: 'Be kind.' }), about, time).lines[2]).toBe(
      'From the owner of the game: "Be kind."',
    );
    expect(mutedLine(1000, time)).toContain('until moment 1000');
  });
});

describe('reading what was sent', () => {
  it('takes only the reading of a word by its id', () => {
    const id = word('mute').id;
    expect(readWordRequest({ type: 'read', id, more: 1 })).toEqual({ type: 'read', id });
    for (const bad of [
      null,
      'read',
      { type: 'read' },
      { type: 'read', id: 'x' },
      { type: 'lift', id },
    ]) {
      expect(readWordRequest(bad)).toBeUndefined();
    }
  });

  it('knows a refusal to join that says why from any other', () => {
    const held = { type: 'held', word: word('ban'), name: 'Wren' };
    expect(readHeld(JSON.stringify(held))).toEqual(held);
    for (const other of ['Sign in first', '{', '{"type":"else"}', undefined]) {
      expect(readHeld(other)).toBeUndefined();
    }
  });

  it('keeps the lines of a note and nothing unseen in it', () => {
    expect(cleanNote('  one\r\ntwo\u0000\u202e  three\n\n\n\nfour \t')).toBe(
      'one\ntwo three\n\nfour',
    );
    const note = (text: unknown, device: unknown = 'phone') =>
      readNoteRequest({ type: 'note', text, device });
    expect(note('hello')).toEqual({ type: 'note', text: 'hello', device: 'phone' });
    expect(note('x'.repeat(NOTE_LONGEST))).toBeDefined();
    for (const bad of ['', ' \n ', 'x'.repeat(NOTE_LONGEST + 1), 5]) {
      expect(note(bad)).toBeUndefined();
    }
    expect(note('hello', 'fridge')).toBeUndefined();
  });
});
