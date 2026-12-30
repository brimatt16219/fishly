import { ENGINE_ROOM, ENGINE_VALVE, ENGINE_WHEELS } from '../../insides/glassEngine.ts';
import { inRoom } from '../../insides/index.ts';
import { LEVEL, onBurnishaw, SPOTS } from './at.ts';

/** What the page adds to Burnishaw that moves or comes and goes: `apps/client/src/burnishaw`. All of it round the middle of the harbour. */
const { quay: Y, up: UP } = LEVEL;
const { crane, fountain, engine } = SPOTS;
const at = (x: number, z: number): readonly [number, number] => {
  const spot = onBurnishaw(x, z);
  return [spot.x, spot.z];
};

type Cog = readonly [x: number, y: number, z: number, turn: number, variant: number, speed: number];
const cog = (
  x: number,
  y: number,
  z: number,
  turn: number,
  variant: number,
  speed: number,
): Cog => {
  const [seaX, seaZ] = at(x, z);
  return [seaX, y, seaZ, turn, variant, speed];
};
/** Great cogwheels that turn on walls, and how fast, in radians a second. Two that touch go against one another. */
export const COGS: readonly Cog[] = [
  // On the tower of the crane, over its door.
  cog(crane.x, Y + 11.4, crane.z + 3.5, 0, 1, 0.24),
  cog(crane.x + 2.4, Y + 14.7, crane.z + 3.5, 0, 0, -0.36),
  cog(crane.x + 3.5, Y + 11.4, crane.z, 90, 1, 0.24),
  // Beside the doors of the Glass Engine.
  cog(engine.x - 15.4, UP + 3.4, engine.z + 9.4, 0, 1, 0.3),
  cog(engine.x + 15.4, UP + 3.4, engine.z + 9.4, 0, 1, -0.3),
  // And within, on the engine itself.
  ...ENGINE_WHEELS.map(([x, y, z, variant, speed]): Cog => {
    const spot = inRoom(ENGINE_ROOM, x, z);
    return [spot.x, y, spot.z, 0, variant, speed];
  }),
];
/** The middle of the hall of the Glass Engine: from in there its wheels are seen, and nothing else of the harbour. */
export const ENGINE_HALL = inRoom(ENGINE_ROOM, 0, 0);

/** Where water stands up while the fountains are awake, and how fast it goes. */
export const JETS: readonly { x: number; y: number; z: number; up: number }[] = (
  [
    [fountain.x, UP + 4.4, fountain.z, 5.4],
    [fountain.x - 2.6, UP + 1.2, fountain.z, 3.4],
    [fountain.x + 2.6, UP + 1.2, fountain.z, 3.4],
    [fountain.x, UP + 1.2, fountain.z - 2.6, 3.4],
    [fountain.x, UP + 1.2, fountain.z + 2.6, 3.4],
    // In a row in the Basin, before the Landing's quay.
    [-6, 0.1, 30, 7],
    [0, 0.1, 30, 8.4],
    [6, 0.1, 30, 9.4],
    [12, 0.1, 30, 8.4],
    [18, 0.1, 30, 7],
  ] as const
).map(([x, y, z, up]) => {
  const [seaX, seaZ] = at(x, z);
  return { x: seaX, y, z: seaZ, up };
});

type Hung = readonly [x: number, y: number, z: number, turn: number];
/** Strings of lamps that are lit only while the great lamps are awake: over the walks by the water. */
export const STRINGS: readonly Hung[] = (
  [
    [-28, Y + 6.4, 20, 90],
    [-28, Y + 6.4, 36, 90],
    [38, Y + 6.4, 4, 90],
    [38, Y + 6.4, 20, 90],
    [38, Y + 6.4, 36, 90],
    [-14, Y + 6.4, -22, 0],
    [18, Y + 6.4, -22, 0],
    [-24, UP + 6, -58, 0],
    [12, UP + 6, -58, 0],
    [36, UP + 6, -58, 0],
  ] as const
).map(([x, y, z, turn]) => {
  const [seaX, seaZ] = at(x, z);
  return [seaX, y, seaZ, turn];
});

/** The tops of the stacks that breathe white steam. */
export const STACKS: readonly (readonly [x: number, y: number, z: number])[] = (
  [
    [57, Y + 7, -60.6],
    [-39.4, Y + 7, -15.2],
    [-60, Y + 7, -8.4],
  ] as const
).map(([x, y, z]) => {
  const [seaX, seaZ] = at(x, z);
  return [seaX, y, seaZ];
});
const valve = inRoom(ENGINE_ROOM, ENGINE_VALVE[0], ENGINE_VALVE[2]);
/** Where the boiler of the Glass Engine breathes out, within: a little, and often. */
export const VALVE = [valve.x, ENGINE_VALVE[1], valve.z] as const;
