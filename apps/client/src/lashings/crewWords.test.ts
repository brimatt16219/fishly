import { CREW_RULES } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { crewFlag, flagDesign } from '../guild/crewFlag';
import { giftWords, trustLine } from './crewWords';

const [bailers, searchers] = CREW_RULES.crews;
if (!bailers || !searchers) throw new Error('No crews');

describe('what the page says of a crew', () => {
  it('names the title one has and how far the next is', () => {
    expect(trustLine(bailers, 0)).toBe('Trust 0 of 1 for Damp');
    expect(trustLine(bailers, 10)).toBe('Bailer. Trust 10 of 21');
    expect(trustLine(bailers, 70)).toBe('Never Sunk. Trust 70');
  });

  it('has a name for everything a rank gives', () => {
    for (const { ranks } of CREW_RULES.crews) {
      for (const { gift } of ranks) if (gift) expect(giftWords(gift)).toMatch(/[A-Z].+[a-z]/);
    }
    expect(searchers.ranks.map(({ gift }) => gift && giftWords(gift))).toEqual([
      undefined,
      'To wear: Folded map',
      'Their flag for your boats',
      'In the emote tray: Read map',
      'A ship: Eleven Paces',
    ]);
  });
});

describe('the flag at the stern', () => {
  it("is a crew's by its id, a guild's by its crest, and plain for anything else", () => {
    expect(flagDesign('crew:bailers')).toEqual(bailers.flag);
    expect(flagDesign('crew:nobody').rows).toEqual([]);
    expect(flagDesign('').rows).toEqual([]);
    const [sprite, colors] = crewFlag(bailers);
    expect([sprite.width, sprite.height, colors.length]).toEqual([13, 11, 4]);
  });
});
