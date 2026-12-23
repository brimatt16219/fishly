/**
 * Says that this is a public server. Express, Colyseus and Better Auth each
 * tell less of what goes wrong when it is, and none of them asks the game.
 */
process.env.NODE_ENV ??= 'production';
