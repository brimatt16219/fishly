import { describe, expect, it } from 'vitest';
import { CHAT_LONGEST, cleanChat, readChatRequest } from './chat';

describe('cleanChat', () => {
  it('takes out unseen characters, joins spaces and trims', () => {
    expect(cleanChat('  hello\u0000  there\n\tfriend\u200b ')).toBe('hello there friend');
  });

  it('gives nothing for a message that is empty or too long', () => {
    expect(cleanChat(' \u200b ')).toBe('');
    expect(cleanChat('a'.repeat(CHAT_LONGEST))).toHaveLength(CHAT_LONGEST);
    expect(cleanChat('a'.repeat(CHAT_LONGEST + 1))).toBe('');
  });

  it('counts a character outside the basic plane as one', () => {
    expect(cleanChat('🐟'.repeat(CHAT_LONGEST))).not.toBe('');
  });
});

describe('readChatRequest', () => {
  const BLOCK = '0f8fad5b-d9cb-469f-a165-70867728950e';

  it('reads each request, cleaning what is said', () => {
    expect(readChatRequest({ type: 'say', text: '  nice   catch! ' })).toEqual({
      type: 'say',
      text: 'nice catch!',
    });
    expect(readChatRequest({ type: 'report', lineId: 4, reason: 'rude' })).toEqual({
      type: 'report',
      lineId: 4,
      reason: 'rude',
    });
    expect(readChatRequest({ type: 'block', playerId: 'aB3_x-9' })).toEqual({
      type: 'block',
      playerId: 'aB3_x-9',
    });
    expect(readChatRequest({ type: 'unblock', blockId: BLOCK })).toEqual({
      type: 'unblock',
      blockId: BLOCK,
    });
  });

  it('refuses anything else', () => {
    for (const junk of [
      undefined,
      null,
      'hi',
      { type: 'say' },
      { type: 'say', text: '   ' },
      { type: 'say', text: 'x'.repeat(CHAT_LONGEST + 1) },
      { type: 'say', text: 'x'.repeat(10_000) },
      { type: 'report', lineId: 0, reason: 'rude' },
      { type: 'report', lineId: 1.5, reason: 'rude' },
      { type: 'report', lineId: 3, reason: 'boring' },
      { type: 'block', playerId: '' },
      { type: 'block', playerId: 'has space' },
      { type: 'unblock', blockId: 'nope' },
      { type: 'shout', text: 'hi' },
    ]) {
      expect(readChatRequest(junk)).toBeUndefined();
    }
  });
});
