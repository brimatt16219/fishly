/**
 * Vercel's settings for the page, read when Vercel builds it. Its project's
 * root directory is `apps/client`. `docs/hosting.md` says how it is set up.
 *
 * The page asks for everything of the game server's at `/game` on its own
 * address, as it does from Vite in development. Here Vercel passes those
 * requests on to the game server on Railway, so sign-in cookies stay the
 * page's own. The live game connection goes straight to the game server,
 * which tells the page its address when it joins.
 *
 * `FISHLY_GAME_SERVER` is that server's address, such as
 * `https://fishly-game.up.railway.app`, set in Vercel for the players' copy
 * and the test copy separately.
 */
const server = process.env.FISHLY_GAME_SERVER?.replace(/\/+$/, '');
if (!server?.startsWith('https://')) {
  throw new Error('Set FISHLY_GAME_SERVER in Vercel to the game server address, starting https://');
}

export const config = {
  framework: 'vite',
  buildCommand: 'pnpm build',
  outputDirectory: 'dist',
  rewrites: [
    // Sign-in, the account and error reports keep their whole path.
    { source: '/game/auth/:path*', destination: `${server}/game/auth/:path*` },
    { source: '/game/account/:path*', destination: `${server}/game/account/:path*` },
    { source: '/game/errors', destination: `${server}/game/errors` },
    // Joining a room: the rest of /game is the game server's own root.
    { source: '/game/:path*', destination: `${server}/:path*` },
  ],
  headers: [
    {
      // Built files carry a hash in their names, so they never change.
      source: '/assets/(.*)',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
    },
  ],
};
