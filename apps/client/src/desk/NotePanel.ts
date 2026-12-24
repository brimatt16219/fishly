import { cleanNote, type Device, NOTE_LONGEST, type NoteMessage } from '@fishly/shared';
import { GameWindow, type Kept } from '../ui/GameWindow';

/** The kind of device, by its pointer and the shorter side of its screen: no more than that is sent. */
export function deviceKind(coarse: boolean, shorterSide: number): Device {
  if (!coarse) return 'computer';
  return shorterSide < 600 ? 'phone' : 'tablet';
}

/**
 * Writing a note to whoever makes the game (task 4.15): what went wrong, or
 * an idea. What is written stays until it has been kept, whatever happens in between.
 */
export class NotePanel extends GameWindow {
  private readonly words = document.createElement('textarea');
  private readonly send = this.goButton('Send', () => this.submit());
  private readonly options: { send: (text: string) => boolean };
  private waiting = false;

  /** `send` says whether it could be sent at all. */
  constructor(options: { send: (text: string) => boolean }) {
    super('note-panel', 'half');
    this.options = options;
    this.words.maxLength = NOTE_LONGEST;
    this.words.placeholder = 'What happened, or what would you like?';
    this.words.setAttribute('aria-label', 'Your note');
    this.words.addEventListener('input', () => this.show());
    this.put({
      title: 'Send a note',
      line: '',
      body: [
        this.words,
        this.text(
          'Something broken, too hard, or missing? The person who makes the game reads it.',
        ),
        this.text(
          'With it go the place you stand at, your level, and whether you play on a phone, a tablet or a computer. Your name does not: write it down if you would like an answer.',
          'label',
        ),
      ],
      foot: [this.send, this.closing()],
    });
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  open(): void {
    this.element.hidden = false;
    this.show();
    this.words.focus({ preventScroll: true });
  }

  close(): void {
    this.element.hidden = true;
  }

  /** The room's answer. */
  heard(message: NoteMessage): void {
    this.waiting = false;
    if (message.type === 'kept') {
      this.words.value = '';
      this.say('Thank you! Your note has arrived.');
    } else if (message.problem === 'many') {
      this.say('That is a lot of notes in one hour. Yours is still here: send it a little later.');
    } else this.say('It could not be kept. Your note is still here: try again in a moment.');
  }

  /** The connection went before an answer came. */
  lost(): void {
    if (!this.waiting) return;
    this.waiting = false;
    this.say('The connection was lost. Your note is still here: send it again.');
  }

  private submit(): void {
    if (this.waiting || !cleanNote(this.words.value)) return;
    if (!this.options.send(this.words.value)) {
      this.say('You are not connected to the game just now. Your note is still here.');
      return;
    }
    this.waiting = true;
    this.say('Sending...');
  }

  private say(words: string): void {
    this.show();
    this.newsWords = words;
  }

  /** What is written is never put in its place again, which would take the cursor out of it. */
  private show(): void {
    const left = NOTE_LONGEST - [...this.words.value].length;
    this.lineWords = `${left} characters left`;
    this.newsWords = '';
    this.send.disabled = this.waiting || !cleanNote(this.words.value);
  }
}
