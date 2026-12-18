/**
 * The shape of the sea surface.
 *
 * The same numbers drive the picture (in the water shader) and the game
 * (anything that floats asks `waveHeight` where the surface is), so a boat
 * always sits on the wave that is drawn under it.
 */
export interface Wave {
  /** Direction of travel across the sea, as a unit vector (x, z). */
  directionX: number;
  directionZ: number;
  /** Distance between crests, in metres. */
  wavelength: number;
  /** Height above and below the still surface, in metres. */
  amplitude: number;
  /** How fast crests travel, in metres per second. */
  speed: number;
}

function wave(angleDegrees: number, wavelength: number, amplitude: number, speed: number): Wave {
  const angle = (angleDegrees * Math.PI) / 180;
  return {
    directionX: Math.cos(angle),
    directionZ: Math.sin(angle),
    wavelength,
    amplitude,
    speed,
  };
}

/** A calm sea: a long swell with two smaller waves crossing it. */
export const WAVES: readonly Wave[] = [
  wave(20, 9, 0.07, 1.1),
  wave(-35, 5.5, 0.04, 0.9),
  wave(75, 3.2, 0.025, 0.7),
];

/** The most the surface can rise or fall, in metres. */
export const MAX_WAVE_HEIGHT = WAVES.reduce((sum, w) => sum + w.amplitude, 0);

/** Height of the sea surface above its resting level at a point and time. */
export function waveHeight(x: number, z: number, seconds: number): number {
  let height = 0;
  for (const w of WAVES) {
    const k = (Math.PI * 2) / w.wavelength;
    const along = x * w.directionX + z * w.directionZ;
    height += w.amplitude * Math.sin(k * (along - w.speed * seconds));
  }
  return height;
}
