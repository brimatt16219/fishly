import { describe, expect, it } from 'vitest';
import { ITHMERE, ORROWEN } from './bosses.ts';
import { CONTENT, validate } from './secret.ts';

const secret = CONTENT.bossSecrets.ithmere;
if (!secret) throw new Error('Ithmere has no secret half');
const withBoss = (change: Partial<typeof ITHMERE>) =>
  validate({ ...CONTENT, bosses: [{ ...ITHMERE, ...change }, ORROWEN] });

describe('the great bosses', () => {
  it('are refused with a strike nobody can walk out of in time', () => {
    const { marks } = ITHMERE;
    const lane = { ...marks.lane, warning: 1.2 };
    expect(withBoss({ marks: { ...marks, lane } }).join()).toContain(
      'a lane takes 1.75 m to leave',
    );
    const lunge = { ...marks.lunge, size: 12 };
    expect(withBoss({ marks: { ...marks, lunge } }).join()).toContain('a lunge takes');
  });

  it('are refused with a rod that takes too many wins, or a loss that pays like a win', () => {
    expect(withBoss({ rod: { ...ITHMERE.rod, shards: 20 } }).join()).toContain('at most 6');
    expect(withBoss({ rod: { ...ITHMERE.rod, shards: 10 } }).join()).toContain('its recipe asks');
    expect(withBoss({ shard: { ...ITHMERE.shard, id: 'spirit-wax' } }).join()).toContain(
      'is no part',
    );
    const { prizes } = ITHMERE;
    expect(withBoss({ prizes: { ...prizes, lost: prizes.won } })).toHaveLength(2);
  });

  it('are refused when their two halves do not fit, or a line on them would always snap', () => {
    const bossSecrets = {
      ...CONTENT.bossSecrets,
      ithmere: { ...secret, phases: secret.phases.slice(1) },
    };
    expect(validate({ ...CONTENT, bossSecrets }).join()).toContain('4 faces but fights with 3');
    const quick = secret.phases.map((face) => ({ ...face, tempo: 0.95 }));
    const all = validate({
      ...CONTENT,
      bossSecrets: { ...CONTENT.bossSecrets, ithmere: { ...secret, phases: quick } },
    });
    expect(all).toHaveLength(4);
  });
});
