import type { ClientMessage } from '@fishly/shared';

/**
 * Reads a message that came from a browser. A browser can send anything, so
 * this accepts only the exact shapes the server understands and gives
 * nothing for the rest.
 */
export function readClientMessage(value: unknown): ClientMessage | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const message = value as Record<string, unknown>;
  switch (message.type) {
    case 'cast': {
      const { x, z, facing, power } = message;
      if (!isNumber(x) || !isNumber(z) || !isNumber(facing) || !isNumber(power)) return undefined;
      return { type: 'cast', x, z, facing, power };
    }
    case 'input':
    case 'beat':
      return Number.isInteger(message.step) && (message.step as number) >= 0
        ? { type: message.type, step: message.step as number }
        : undefined;
    case 'choose':
      return message.which === 0 || message.which === 1
        ? { type: 'choose', which: message.which }
        : undefined;
    case 'equip':
      return typeof message.rodId === 'string' && message.rodId.length <= 64
        ? { type: 'equip', rodId: message.rodId }
        : undefined;
    case 'hook':
      return { type: 'hook' };
    case 'done':
      return { type: 'done' };
    case 'cancel':
      return { type: 'cancel' };
    default:
      return undefined;
  }
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}
