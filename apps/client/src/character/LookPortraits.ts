import type { LOOK_EFFECT_PARTS, LookPart, LookStylePart } from '@fishly/content';
import type * as THREE from 'three/webgpu';
import { Character, type PartLibrary } from './Character';
import type { CharacterLook } from './look';
import { ModelPortraits, type PortraitShape } from './ModelPortraits';

/** The part of somebody that a picture shows: how high its middle is, and how many metres fit in it. */
interface View {
  y: number;
  metres: number;
  isBehind?: true;
  /** What of a look can be seen in it, so that nothing else has it drawn again. */
  shows: readonly LookPart[];
}

const HEAD = [
  'skin',
  'face',
  'eyes',
  'hairStyle',
  'hair',
  'beard',
  'hat',
  'hatColor',
  'hatTrim',
  'glasses',
  'glassesColor',
  'ears',
  'earsColor',
] as const satisfies readonly LookPart[];
const TRUNK = [
  'build',
  'topStyle',
  'top',
  'topTrim',
  'neck',
  'neckColor',
  'hands',
  'handsColor',
  'back',
  'backColor',
] as const satisfies readonly LookPart[];
const LEGS = [
  'bottomStyle',
  'bottom',
  'bottomTrim',
  'shoeStyle',
  'shoes',
] as const satisfies readonly LookPart[];

const head: View = { y: 1.58, metres: 0.86, shows: HEAD };
/** What is no clothes, such as a trail, has pictures of its own (`effects/auras/lookPictures.ts`). */
export type WornPart = Exclude<LookStylePart, (typeof LOOK_EFFECT_PARTS)[number]>;
const VIEWS: Record<WornPart, View> = {
  build: { y: 0.92, metres: 2, shows: [...HEAD, ...TRUNK, ...LEGS] },
  face: { ...head, metres: 0.62, y: 1.5 },
  hairStyle: head,
  beard: { ...head, metres: 0.62, y: 1.48 },
  hat: { ...head, y: 1.66, metres: 0.95 },
  glasses: { ...head, metres: 0.62, y: 1.5 },
  ears: { ...head, metres: 0.62, y: 1.5 },
  neck: { y: 1.28, metres: 0.9, shows: [...HEAD, ...TRUNK] },
  topStyle: { y: 1.02, metres: 1.05, shows: [...HEAD, ...TRUNK, ...LEGS] },
  bottomStyle: { y: 0.5, metres: 1.05, shows: [...TRUNK, ...LEGS] },
  shoeStyle: { y: 0.16, metres: 0.6, shows: LEGS },
  hands: { y: 0.85, metres: 0.85, shows: [...TRUNK, ...LEGS] },
  costume: { y: 1.15, metres: 2.3, shows: [...HEAD, ...TRUNK, ...LEGS, 'costume', 'costumeColor'] },
  lamp: { y: 0.62, metres: 0.62, shows: [...TRUNK, ...LEGS, 'lamp', 'lampColor'] },
  over: { y: 1.95, metres: 1.2, shows: [...HEAD, 'costume', 'over', 'overColor'] },
  back: { y: 1.15, metres: 1.3, isBehind: true, shows: [...HEAD, ...TRUNK, ...LEGS] },
};

/** Pixels across and down each. */
export const LOOK_PICTURE = { width: 32, height: 32 } as const;

/** Somebody standing, from head to foot, on the list of characters. */
export const STANDING: PortraitShape = {
  width: 40,
  height: 60,
  scale: 26,
  from: [2.4, 2.4, 8],
  middle: 1,
};

/** The player with something else on: how the wardrobe shows each thing in it. */
export class LookPortraits {
  private readonly standing: ModelPortraits;
  private readonly makers = new Map<WornPart, ModelPortraits>();

  constructor(
    private readonly renderer: THREE.WebGPURenderer,
    private readonly library: PartLibrary,
  ) {
    this.standing = new ModelPortraits(renderer, (json) => this.dressed(json), STANDING);
  }

  /** All of somebody. */
  whole(look: CharacterLook): Promise<ImageData> {
    return this.standing.get(JSON.stringify(look));
  }

  /** What a picture is known by: the same for two looks that look the same in it. */
  static key(part: WornPart, look: CharacterLook): string {
    return VIEWS[part].shows.map((one) => look[one]).join(' ');
  }

  get(part: WornPart, look: CharacterLook): Promise<ImageData> {
    let maker = this.makers.get(part);
    if (!maker) {
      const { y, metres, isBehind } = VIEWS[part];
      const shape: PortraitShape = {
        ...LOOK_PICTURE,
        scale: LOOK_PICTURE.height / metres,
        from: isBehind ? [-3, 2.4, -8] : [2.4, 2.4, 8],
        middle: y,
      };
      maker = new ModelPortraits(this.renderer, (json) => this.dressed(json), shape);
      this.makers.set(part, maker);
    }
    // Two looks that are unlike only out of sight share a picture.
    // A lamp is shown on plain clothes: before a costume there would be little but costume to see.
    const shown = part === 'lamp' ? { ...look, costume: 'none' } : look;
    return maker.get(JSON.stringify(shown), LookPortraits.key(part, look));
  }

  private dressed(json: string): THREE.Object3D {
    const person = new Character(JSON.parse(json) as CharacterLook, this.library);
    person.emptyHands();
    person.update(0, 0, 0);
    person.root.userData.done = () => person.dispose();
    return person.root;
  }
}
