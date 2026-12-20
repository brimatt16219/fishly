/**
 * The game server: the island room, and fishing as the server runs it.
 * `src/main.ts` starts it for development.
 */
export { FishingHost, type HostOptions, type Sight, type Water } from './fishing/FishingHost.ts';
export { GAME_PORT, type GameServer, startGameServer } from './gameServer.ts';
export { demoHabitat } from './room/demoWater.ts';
export { IslandRoom, MAX_PLAYERS } from './room/IslandRoom.ts';
