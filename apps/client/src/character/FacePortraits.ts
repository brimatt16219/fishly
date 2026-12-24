import type { Townsperson } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { modelOfPerson, neckOf } from '../scene/folkModels';
import { ModelPortraits, type PortraitShape } from './ModelPortraits';

/** A face: from the front, a little from one side and from above. */
export const FACE_PICTURE = {
  width: 32,
  height: 32,
  scale: 32 / 0.84,
  from: [2.6, 1.6, 8],
  middle: 0,
} as const satisfies PortraitShape;
/** How far over the neck the middle of a face is, in metres. */
const FACE_OVER_NECK = 0.24;
/** Milliseconds between two looks whether the file with somebody's models has come. */
const LOOK_AGAIN = 150;

/** Small pictures of the townsfolk, each from the model that stands in the world. */
export class FacePortraits {
  private readonly portraits: ModelPortraits;
  private readonly people = new Map<string, Townsperson>();

  constructor(
    renderer: THREE.WebGPURenderer,
    private readonly models: ModelLibrary,
  ) {
    this.portraits = new ModelPortraits(renderer, (id) => this.bust(id), FACE_PICTURE);
  }

  async get(person: Townsperson): Promise<ImageData> {
    const model = modelOfPerson(person);
    this.people.set(model, person);
    // People far off are in a file with their island, which comes when it is first asked for.
    while (!this.models.ready(model)) {
      if (!this.models.has(model)) throw new Error(`${person.id} has no model`);
      await new Promise((resolve) => setTimeout(resolve, LOOK_AGAIN));
    }
    return this.portraits.get(model);
  }

  private bust(model: string): THREE.Object3D {
    const bust = new THREE.Group();
    const person = this.people.get(model);
    const neck = person ? neckOf(person) : 0;
    const body = this.models.spawn(model);
    const head = this.models.spawn(`${model}-head`);
    // The face in the middle of the picture, however tall they are.
    body.position.y = -neck - FACE_OVER_NECK;
    head.position.y = -FACE_OVER_NECK;
    bust.add(body, head);
    return bust;
  }
}
