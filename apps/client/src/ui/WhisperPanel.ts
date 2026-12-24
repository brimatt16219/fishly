import { DREAMS, type DreamWord } from '@fishly/content';
import { drawnWith } from './gearIcons';
import { type ListPage, ListPanel, type Row } from './ListPanel';

/** What each word is a dream of, in the letters of `gearIcons.ts`. */
const PICTURES: Readonly<Record<string, readonly string[]>> = {
  sea: [
    '..........',
    '...bbb....',
    '..bbbbb..b',
    '.bkbbbbbbb',
    '.bbbbbbb.b',
    '.wwwwbb...',
    '..www.....',
    '..........',
    'b.bb.bb.bb',
    'bbb.bb.bb.',
  ],
  snow: [
    '....w.....',
    '.w..w..w..',
    '..w.w.w...',
    '...www....',
    'wwwwwwww..',
    '...www....',
    '..w.w.w...',
    '.w..w..w.o',
    '....w...oo',
    '.......ooo',
  ],
  supper: [
    '...s..s...',
    '..s..s....',
    '...s..s...',
    '..........',
    'tttttttttt',
    'tgglggllgt',
    '.tgggggggt',
    '.tttttttt.',
    '..tttttt..',
    '..rrrrrr..',
  ],
  night: [
    '...yyy....',
    '..yyy.....',
    '.yyy....w.',
    '.yyy......',
    '.yyy.w....',
    '.yyyy....y',
    '..yyyyyyy.',
    '...yyyyy..',
    '..........',
    'bbbbbbbbbb',
  ],
};

export interface WhisperPanelOptions {
  /** Whether the player has been taught a word. */
  knows: (word: DreamWord) => boolean;
  /** The dreams they have landed a fish in, and the one there is now. */
  dreamt: () => readonly string[];
  now: () => string | undefined;
  whisper: (word: string) => void;
}

/** At the horn in his ear: the words there are to whisper to him, and what came of each. */
export class WhisperPanel extends ListPanel {
  constructor(private readonly options: WhisperPanelOptions) {
    super('whisper', 'half');
  }

  protected override get page(): string {
    return 'words';
  }
  protected override get purse(): number {
    return 0;
  }

  open(): void {
    this.show();
  }

  protected override draw(): ListPage {
    const { knows, dreamt, now, whisper } = this.options;
    return {
      title: 'A word in his ear',
      sides: 1,
      body: DREAMS.words.map((word): Row => {
        const picture = this.iconPicture(drawnWith(PICTURES[word.id] ?? [], 'k'));
        const name = word.label.replace(/^.*: /, '');
        const title = `${name.charAt(0).toUpperCase()}${name.slice(1)}`;
        if (!knows(word)) {
          const details = ['The last thing that he heard'];
          return { key: word.id, name: '...', details, locked: true };
        }
        const isNow = now() === word.id;
        const fished = dreamt().includes(word.id);
        const button = this.button(isNow ? 'Again' : 'Whisper', () => {
          whisper(word.id);
          this.close();
        });
        button.setAttribute('aria-label', `Whisper ${name}`);
        const line = isNow
          ? 'He is dreaming of it now'
          : fished
            ? 'It hangs over his eye'
            : 'No fish of this dream yet';
        return { key: word.id, picture, name: title, details: [line], buttons: [button] };
      }),
      hint: 'He dreams of what he hears, for five minutes. Then look behind his eyelid.',
    };
  }
}
