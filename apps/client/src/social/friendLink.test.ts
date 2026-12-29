import { describe, expect, it } from 'vitest';
import { linkAddress, tokenIn } from './friendLink';

describe('the link that brings a friend', () => {
  const token = 'abcDEF_-0123456789abcd';

  it('is read back out of its own address', () => {
    const address = new URL(linkAddress(token, 'https://play.example'));
    expect(tokenIn(address.hash)).toBe(token);
    // Nothing of it goes to a server.
    expect(address.pathname + address.search).toBe('/');
  });

  it('is nothing else that stands there', () => {
    for (const hash of ['', '#', '#friend=', `#friend=${token}x`, `#other=${token}`, `#${token}`])
      expect(tokenIn(hash)).toBeUndefined();
  });
});
