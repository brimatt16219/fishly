/**
 * The server. So far it holds one thing: fishing as the server runs it, and
 * a stand-in that the development server uses until there is a game room.
 */
export { createStandIn, demoHabitat, type StandIn } from './dev/standIn.ts';
export { FishingHost, type HostOptions, type Water } from './fishing/FishingHost.ts';
