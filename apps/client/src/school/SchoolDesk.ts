import { DUSKQUILL_RULES, inRoom, type LessonId, type Place } from '@fishly/content';
import {
  DONE,
  hasReached,
  type QuestRecord,
  type SchoolMessage,
  type SchoolRequest,
} from '@fishly/shared';
import { SchoolPanel, type SchoolPanelOptions } from './SchoolPanel';
import { SCHOOL_PROBLEMS } from './words';

export interface SchoolDeskOptions extends Pick<SchoolPanelOptions, 'play'> {
  request: (request: SchoolRequest) => void;
  say: (words: string) => void;
  /** Before its window opens: whatever else is open shuts, and an idle line comes in. */
  beforePanel: () => void;
  quests: () => readonly QuestRecord[];
  /** At the enchanting table. `at` is where its light comes from. */
  table: (at: { x: number; y: number; z: number }) => void;
}

interface SchoolUse {
  readonly label: string;
  readonly places: readonly Place[];
  use(): void;
}

const { school } = DUSKQUILL_RULES;
const placeOf = (at: { room: string; x: number; z: number; reach: number }): Place => ({
  area: 'lanternquay',
  ...inRoom(at.room, at.x, at.z),
  reach: at.reach,
});

/** The lessons, the enchanting table and the telescope of Duskquill Castle, as the page has them. */
export class SchoolDesk {
  readonly panel: SchoolPanel;
  private passed: readonly LessonId[] = [];
  private isPaid = false;

  constructor(private readonly options: SchoolDeskOptions) {
    const { request, play } = options;
    this.panel = new SchoolPanel({ request, play });
  }

  has(lesson: LessonId): boolean {
    return this.passed.includes(lesson);
  }

  hear(message: SchoolMessage): void {
    switch (message.type) {
      case 'report':
        this.passed = message.passed;
        this.isPaid = message.paid;
        break;
      case 'task':
        if (!this.panel.isOpen) this.options.beforePanel();
        this.panel.set(message);
        break;
      case 'marked':
        this.panel.marked(message.right);
        break;
      case 'ended':
        this.panel.finished(message);
        break;
      case 'refused':
        this.options.say(SCHOOL_PROBLEMS[message.problem]);
        break;
    }
  }

  clear(): void {
    this.passed = [];
    this.panel.close();
  }

  /** What there is to do in the castle's rooms, for the list of places. */
  get uses(): readonly SchoolUse[] {
    const { options } = this;
    const lessons = school.lessons.map((lesson): SchoolUse => {
      const place = placeOf(lesson.at);
      const quest = lesson.needs?.quest;
      const isOpen = () => !quest || hasReached(options.quests(), quest.id, quest.from ?? DONE);
      return {
        label: lesson.name,
        // Nobody is told of a lesson that is not theirs yet: the board is a board.
        get places() {
          return isOpen() ? [place] : [];
        },
        use: () => options.request({ type: 'begin', lesson: lesson.id }),
      };
    });
    const { table, telescope } = school;
    const light = { ...inRoom(table.room, table.x, table.z - 1.6), y: 3.4 };
    const isPaid = () => this.isPaid;
    return [
      ...lessons,
      { label: 'Enchanting table', places: [placeOf(table)], use: () => options.table(light) },
      {
        get label() {
          return isPaid() ? 'Look at the stars' : 'Join up tonight';
        },
        places: [placeOf(telescope)],
        use: () => options.request({ type: 'begin', lesson: 'telescope' }),
      },
    ];
  }
}
