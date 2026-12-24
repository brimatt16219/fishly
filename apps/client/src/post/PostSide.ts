import { type Place, type Present, type Sent, TOWNS } from '@fishly/content';
import type {
  Job,
  JobMessage,
  JobRequest,
  PostMessage,
  PostRequest,
  RoundMessage,
  RoundRequest,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { type DropJob, JobsPanel, rowOfJob } from './JobsPanel';
import { PostPanel } from './PostPanel';
import { deliveredWords, rowInHand } from './round';
import { doneWords, readyWords } from './words';

/** The mailboxes stand up their flags within this far of the player: past it nobody could see one. */
const SEEN = 60;

export interface PostSideOptions {
  askJobs: (request: JobRequest) => void;
  askPost: (request: PostRequest) => void;
  askRound: (request: RoundRequest) => void;
  /** The places in the sea the player has landed on. */
  visited: () => readonly string[];
  level: () => number;
  coins: () => number;
  name: () => string;
  picture: (present: Present) => HTMLElement | undefined;
  /** Whether a panel may open now; it stops the player's steps if so. */
  mayOpen: () => boolean;
  say: (words: string) => void;
  sound: (name: 'questStep' | 'questDone' | 'coins') => void;
  /** How many letters wait changed. */
  waits: (count: number) => void;
  /** What is in hand changed. */
  changed: () => void;
}

/** The page's side of the mailboxes, the boards of jobs and the favours. */
export class PostSide {
  readonly post: PostPanel;
  readonly jobs: JobsPanel;
  /** The flags on the mailboxes, which each player sees for themselves. */
  readonly flags = new THREE.Group();
  private readonly options: PostSideOptions;
  private count = 0;
  /** What came with the last letter the player opened, as the room has it. */
  sent: Sent | undefined;

  constructor(options: PostSideOptions) {
    this.options = options;
    const { level, coins, name, picture } = options;
    this.post = new PostPanel({
      ask: options.askPost,
      askRound: options.askRound,
      who: () => ({ level: level(), visited: options.visited() }),
      name,
      picture,
    });
    this.jobs = new JobsPanel({ ask: options.askJobs, level, coins });
    this.flags.name = 'mail flags';
    this.flags.visible = false;
  }

  /** How many letters wait to be opened or emptied. */
  get waiting(): number {
    return this.count;
  }

  /** Says again how many wait, as when a new player has done with their guide. */
  told(): void {
    this.options.waits(this.count);
  }

  /** Stands a flag on each mailbox, once their models are here. */
  raise(models: ModelLibrary): void {
    TOWNS.forEach(({ mailbox: { x, y, z, turn } }, version) => {
      const flag = models.spawn('post-flag', version);
      flag.position.set(x, y, z);
      flag.rotation.y = (turn * Math.PI) / 180;
      this.flags.add(flag);
    });
  }

  /** Only the flag near the player is there to draw. */
  update({ x, z }: { x: number; z: number }): void {
    this.flags.visible = this.count > 0;
    if (!this.flags.visible) return;
    for (const flag of this.flags.children) {
      flag.visible = Math.hypot(flag.position.x - x, flag.position.z - z) < SEEN;
    }
  }

  /** The buttons at the mailboxes and the boards. */
  get uses(): { label: string; places: readonly Place[]; use: () => void }[] {
    const { mayOpen } = this.options;
    return TOWNS.flatMap(({ id, mailbox, board }) => [
      {
        label: 'Mailbox',
        places: [mailbox],
        use: () => {
          if (mayOpen()) this.post.open(id);
        },
      },
      {
        label: 'Odd jobs',
        places: [board],
        use: () => {
          if (mayOpen()) this.jobs.open(id);
        },
      },
    ]);
  }

  /** What is in hand and the favours that wait, as rows for the quest book. */
  rows(dropping: DropJob): { jobs: Row[]; favours: Row[] } {
    const row = (job: Job): Row => rowOfJob(job, dropping);
    const parcels = this.post.round.hands.map(rowInHand);
    return { jobs: [...this.jobs.jobs.map(row), ...parcels], favours: this.jobs.favours.map(row) };
  }

  hearJobs(message: JobMessage): void {
    this.jobs.hear(message);
    const { say, sound, changed } = this.options;
    if (message.type === 'mine') changed();
    else if (message.type === 'ready') {
      say(readyWords(message.job));
      sound('questStep');
    } else if (message.type === 'done') {
      if (!this.jobs.isOpen) say(doneWords(message.job));
      sound('questDone');
    }
  }

  hearRound(message: RoundMessage): void {
    this.post.hearRound(message);
    const { say, sound, changed } = this.options;
    if (message.type === 'round') changed();
    else if (message.type === 'done') {
      if (!this.post.isOpen) say(deliveredWords(message));
      sound('questDone');
    }
  }

  hearPost(message: PostMessage): void {
    this.post.hear(message);
    if (message.type === 'taken') this.options.sound('coins');
    if (message.type !== 'waits') return;
    this.count = message.count;
    this.sent = message.sent;
    this.options.waits(message.count);
  }
}

type Row = ReturnType<typeof rowOfJob>;
