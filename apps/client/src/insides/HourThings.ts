import { HIDDEN_PLACES } from '@fishly/content';
import { placeIsOpen } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';

/** Farther from the player than this nothing of it is drawn. */
const SHOWN_WITHIN = 60;

/** What is to be seen at a hidden place during its hours, and at no other. */
export class HourThings {
  readonly group = new THREE.Group();
  private readonly things = HIDDEN_PLACES.flatMap(({ hours, shows }) =>
    hours && shows ? [{ hours, shows, model: undefined as THREE.Object3D | undefined }] : [],
  );

  constructor(private readonly models: ModelLibrary) {
    this.group.name = 'things of the hour';
  }

  update(hour: number, focus: { x: number; z: number }): void {
    for (const thing of this.things) {
      const { hours, shows } = thing;
      const isThere =
        placeIsOpen({ hours }, hour) &&
        Math.hypot(shows.x - focus.x, shows.z - focus.z) < SHOWN_WITHIN;
      if (isThere && !thing.model) {
        thing.model = this.models.spawn(shows.model);
        thing.model.position.set(shows.x, shows.y, shows.z);
        thing.model.rotation.y = (shows.turn * Math.PI) / 180;
        this.group.add(thing.model);
      }
      if (thing.model) thing.model.visible = isThere;
    }
  }
}
