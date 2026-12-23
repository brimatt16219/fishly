/** For the load test: with `FISHLY_PROVING=1` the proving ground is in the sea. Imported before any game data. */
if (process.env.FISHLY_PROVING === '1') globalThis.__FISHLY_PROVING__ = true;
