import { TOY_TRAIN } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';

/** Into how many short straight pieces the ring is cut, to go round it at one speed. */
const PIECES = 96;

/** How far along the ring each of its pieces begins, and at the end all the way round. */
export function ringLengths({ wide, deep }: { wide: number; deep: number }): number[] {
  const at = (i: number): [number, number] => {
    const angle = (i / PIECES) * Math.PI * 2;
    return [Math.sin(angle) * wide, Math.cos(angle) * deep];
  };
  const lengths = [0];
  for (let i = 1; i <= PIECES; i++) {
    const [ax, az] = at(i - 1);
    const [bx, bz] = at(i);
    lengths.push((lengths[i - 1] ?? 0) + Math.hypot(bx - ax, bz - az));
  }
  return lengths;
}

/** Where something is that has gone so far along the ring, and which way it looks. */
export function onRing(
  ring: { wide: number; deep: number },
  lengths: readonly number[],
  gone: number,
): { x: number; z: number; facing: number } {
  const all = lengths.at(-1) ?? 1;
  const along = ((gone % all) + all) % all;
  let piece = 0;
  while (piece < lengths.length - 2 && (lengths[piece + 1] ?? all) <= along) piece++;
  const from = lengths[piece] ?? 0;
  const share = (along - from) / ((lengths[piece + 1] ?? all) - from);
  const angle = ((piece + share) / PIECES) * Math.PI * 2;
  return {
    x: Math.sin(angle) * ring.wide,
    z: Math.cos(angle) * ring.deep,
    facing: Math.atan2(Math.cos(angle) * ring.wide, -Math.sin(angle) * ring.deep),
  };
}

/**
 * The train of toys that goes round the Long Muffler (task 5.124.2). It is a look alone, and
 * where it is follows from the clock of the room, so everybody sees it in the same spot.
 */
export class ToyTrain {
  readonly group = new THREE.Group();
  private readonly cars: THREE.Object3D[];
  private readonly lengths = ringLengths(TOY_TRAIN);

  constructor(models: ModelLibrary) {
    this.group.name = 'toy train';
    this.group.position.set(TOY_TRAIN.x, TOY_TRAIN.y, TOY_TRAIN.z);
    this.cars = Array.from({ length: TOY_TRAIN.cars }, (_, i) => models.spawn(TOY_TRAIN.model, i));
    this.group.add(...this.cars);
  }

  /** `clock`: milliseconds since 1970, by the room. */
  update(clock: number): void {
    const all = this.lengths.at(-1) ?? 1;
    const gone = ((clock / 1000) % TOY_TRAIN.round) * (all / TOY_TRAIN.round);
    this.cars.forEach((car, i) => {
      const { x, z, facing } = onRing(TOY_TRAIN, this.lengths, gone - i * TOY_TRAIN.apart);
      car.position.set(x, 0, z);
      car.rotation.y = facing;
    });
  }
}
