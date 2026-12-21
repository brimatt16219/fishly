import { describe, expect, it } from 'vitest';
import { screenChat } from './filter.ts';

describe('screenChat', () => {
  it('lets ordinary chat through untouched', () => {
    for (const text of [
      'nice catch!',
      'Thanks. Me too',
      'ok. us too, see you at the dock',
      'I got 3 fish at the stall. Co-op later?',
      'the darter was 0.42 kg and the sprat 1.30 kg',
      'meet at 12:30 by the lamp',
      'look @ me. ok',
      'level 12 now, 2 rods',
      'I sold 14 fish for 250 coins',
    ]) {
      expect(screenChat(text)).toEqual({ text });
    }
  });

  it('stops links', () => {
    for (const text of [
      'go to https://example.test now',
      'www.example.com',
      'join discord.gg/abc',
      'mysite dot com',
      'mysite(dot)net',
    ]) {
      expect(screenChat(text)).toEqual({ problem: 'link' });
    }
  });

  it('stops email addresses, phone numbers and street addresses', () => {
    for (const text of [
      'mail me at someone@example.test',
      'someone (at) example dot test',
      'call 555 123 4567',
      'text 5551234567',
      '(555) 123-4567',
      'I live at 42 Harbour Lane',
      'come to 7 North Mill Rd.',
    ]) {
      expect(screenChat(text)).toEqual({ problem: 'contact' });
    }
  });

  it('hides a rude word and sends the rest', () => {
    const screened = screenChat('this fish is shit lol');
    expect(screened).toEqual({ text: 'this fish is #### lol' });
  });
});
