import { describe, expect, it } from 'vitest';
import { codeEmail, resendSender } from './email.ts';

describe('sending a sign-in code by Resend', () => {
  it('sends only the address and the code, with the key, from the given sender', async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const send = resendSender({
      apiKey: 're_test',
      from: 'Fishly <codes@example.test>',
      fetch: async (url, init) => {
        calls.push({ url: String(url), init: init ?? {} });
        return new Response('{"id":"1"}', { status: 200 });
      },
    });
    await send('angler@example.test', '123456');
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe('https://api.resend.com/emails');
    expect(new Headers(calls[0]?.init.headers).get('authorization')).toBe('Bearer re_test');
    const body = JSON.parse(String(calls[0]?.init.body)) as Record<string, unknown>;
    expect(Object.keys(body).sort()).toEqual(['from', 'html', 'subject', 'text', 'to']);
    expect(body).toMatchObject({
      from: 'Fishly <codes@example.test>',
      to: ['angler@example.test'],
      subject: '123456 is your Fishly code',
    });
  });

  it("fails with Resend's reason, never the address or the code", async () => {
    const send = resendSender({
      apiKey: 're_test',
      from: 'Fishly <onboarding@resend.dev>',
      fetch: async () =>
        new Response('{"message":"You can only send testing emails"}', { status: 403 }),
    });
    const failure = await send('someone@example.test', '654321').catch((error: Error) => error);
    expect(failure).toBeInstanceOf(Error);
    expect((failure as Error).message).toContain('403');
    expect((failure as Error).message).not.toContain('someone@example.test');
    expect((failure as Error).message).not.toContain('654321');
  });

  it('puts the code in both the plain and the formatted email', () => {
    const email = codeEmail('246810');
    expect(email.text).toContain('246810');
    expect(email.html).toContain('246810');
  });
});
