/**
 * Sends sign-in codes by Resend, over its web API, with no package.
 * Only the address and the code go to Resend; nothing else about the player.
 *
 * Until a domain of the game's own is verified with Resend, it delivers only
 * to the address of the Resend account itself, sent from its test sender.
 */

const RESEND = 'https://api.resend.com/emails';
/** How long to wait for Resend before giving up, so a sign-in does not hang. */
const TIMEOUT_MS = 10_000;

export interface ResendOptions {
  apiKey: string;
  /** Who the email is from, such as `Fishly <codes@example.com>`. */
  from: string;
  /** Replaced in tests. */
  fetch?: typeof fetch;
}

/** The email that carries a code: plain enough to read anywhere. */
export function codeEmail(code: string): { subject: string; text: string; html: string } {
  const text = [
    `Your Fishly sign-in code is ${code}`,
    '',
    'It lasts ten minutes. If you did not ask for it, you can ignore this email.',
  ].join('\n');
  const html = [
    '<p>Your Fishly sign-in code is</p>',
    `<p style="font-size:28px;font-weight:bold;letter-spacing:4px;font-family:monospace">${code}</p>`,
    '<p>It lasts ten minutes. If you did not ask for it, you can ignore this email.</p>',
  ].join('');
  return { subject: `${code} is your Fishly code`, text, html };
}

/** Makes the sender Better Auth calls with each code. It throws if Resend refuses. */
export function resendSender(
  options: ResendOptions,
): (email: string, code: string) => Promise<void> {
  const send = options.fetch ?? fetch;
  return async (email, code) => {
    const response = await send(RESEND, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${options.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: options.from, to: [email], ...codeEmail(code) }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      // Resend's reason, never the address or the code.
      const reason = await response.text().catch(() => '');
      throw new Error(
        `Resend refused a sign-in email (${response.status}): ${reason.slice(0, 200)}`,
      );
    }
  };
}
