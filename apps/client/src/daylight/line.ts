import { uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';

/**
 * Where the line of the light of Old Daylight lies now, for the last step of the
 * picture (`render/PixelPipeline.ts`): what lies past it is grey. `DaylightShow` sets
 * it. `middle` is x, z and how much one metre along x counts; `share` is 0 anywhere
 * else in the sea; `kept` are spots past the line that have their colours still: x, z
 * and how far round.
 */
export const LIGHT_LINE = {
  middle: uniform(new THREE.Vector3(0, 0, 1)),
  reach: uniform(1000),
  share: uniform(0),
  kept: [0, 1, 2, 3].map(() => uniform(new THREE.Vector3())),
};
