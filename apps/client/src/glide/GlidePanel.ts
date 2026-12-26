import type { Earn, GlideCourse, LookStyle } from '@fishly/content';
import type { Kept } from '../ui/GameWindow';
import { earnWords } from '../ui/gear';
import { type ListPage, ListPanel, modelPicture, type Row } from '../ui/ListPanel';

export const GLIDER_PICTURE = { width: 40, height: 40 } as const;

export interface GlidePanelOptions {
  gliders: readonly LookStyle[];
  /** How far they are with what earns one. */
  progress: (earn: Earn) => { have: number; need: number };
  /** The one they hang from now. */
  worn: () => string;
  /** The ways they have been down, and how many there are. */
  been: () => { courses: readonly string[]; all: number };
  picture: (id: string) => Promise<ImageData | undefined>;
  wear: (id: string) => void;
  fly: (course: GlideCourse) => void;
}

/**
 * At a board: where it goes, a button to go, and which glider to hang from. The first is
 * there for everybody and the rest are earned; none is any faster than another.
 */
export class GlidePanel extends ListPanel {
  private course: GlideCourse | undefined;

  constructor(private readonly options: GlidePanelOptions) {
    super('glide');
  }

  protected override get page(): string {
    return 'gliders';
  }

  protected override get purse(): number {
    return 0;
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  open(course: GlideCourse): void {
    this.course = course;
    this.show();
  }

  private row({ id, name, earn }: LookStyle): Row {
    const { options } = this;
    const { have, need } = earn ? options.progress(earn) : { have: 1, need: 1 };
    const isTheirs = have >= need;
    const isWorn = options.worn() === id;
    const take = this.button(isWorn ? 'Taken' : 'Take', () => options.wear(id));
    take.disabled = isWorn;
    take.setAttribute('aria-label', isWorn ? `${name}, taken` : `Take the ${name}`);
    return {
      key: id,
      name,
      picture: modelPicture(options.picture(id), GLIDER_PICTURE),
      details: [
        earn ? earnWords(earn) : 'Yours from the start',
        ...(isTheirs ? [] : [{ words: `${have} of ${need}`, as: 'todo' as const }]),
      ],
      ...(isTheirs ? { buttons: [take] } : { locked: true }),
    };
  }

  protected override draw(): ListPage {
    const { course, options } = this;
    const { courses, all } = options.been();
    const isNew = course !== undefined && !courses.includes(course.id);
    return {
      title: course?.name ?? 'Gliders',
      lines: 5,
      line: course?.words ?? '',
      sides: 1,
      body: options.gliders.map((one) => this.row(one)),
      hint: `Ways down so far: ${courses.length} of ${all}.${isNew ? ' This one is new to you.' : ''}`,
      foot: [
        this.closing(),
        this.goButton('Jump', () => {
          if (!course) return;
          this.close();
          options.fly(course);
        }),
      ],
    };
  }
}
