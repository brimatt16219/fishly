import type { Application } from 'express';
import type { Load } from './Roster.ts';
import type { Together } from './together.ts';

/** Answers while the server is up, for the host's health check. */
export const HEALTH_PATH = '/health';
/** How full each server is, for a person: numbers only, and no player, address or key. */
export const FULLNESS_PATH = '/health/servers';

/** The same answer for so long, in milliseconds, however often somebody asks. */
const FRESH_MS = 2_000;

export interface Fullness extends Load {
  /** The first letters of its id, as in the log, to tell one from another. */
  server: string;
  upSince?: string;
  /** Told to stop, so that nobody is sent to it any more. */
  leaving: boolean;
  /** The one that answers. */
  answers: boolean;
  /** Whether the one that answers can pass a page on to it. */
  reached?: boolean;
}

export function healthRoutes(app: Application, load: () => Load, together?: Together): void {
  app.get(HEALTH_PATH, (_request, response) => {
    response.type('text').send('ok');
  });

  const look = async (): Promise<Fullness[]> => {
    if (!together) return [{ server: 'only', ...load(), leaving: false, answers: true }];
    return (await together.view()).map(({ row, isMe, reached }) => ({
      server: row.id.slice(0, 4),
      ...{ players: row.players, rooms: row.rooms, busy: row.busy },
      upSince: row.startedAt.toISOString(),
      leaving: row.leaving,
      answers: isMe,
      ...(reached !== undefined && { reached }),
    }));
  };
  let kept: { at: number; servers: Promise<Fullness[]> } | undefined;
  app.get(FULLNESS_PATH, (_request, response, next) => {
    if (!kept || Date.now() - kept.at > FRESH_MS) kept = { at: Date.now(), servers: look() };
    kept.servers.then(
      (servers) => response.json({ servers }),
      (error: unknown) => {
        kept = undefined;
        next(error);
      },
    );
  });
}
