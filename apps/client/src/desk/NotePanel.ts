import { cleanNote, type Device, NOTE_LONGEST, type NoteMessage } from '@fishly/shared';
import { paragraph } from './WordPanel';

/** The kind of device, by its pointer and the shorter side of its screen: no more than that is sent. */
export function deviceKind(coarse: boolean, shorterSide: number): Device {
  if (!coarse) return 'computer';
  return shorterSide < 600 ? 'phone' : 'tablet';
}

/**
 * Writing a note to whoever makes the game (task 4.15): what went wrong, or
 * an idea. What is written stays until it has been kept, whatever happens in between.
 */
export class NotePanel {
  readonly element = document.createElement('div');
  private readonly text = document.createElement('textarea');
  private readonly count = document.createElement('p');
  private readonly said = document.createElement('p');
  private readonly send = document.createElement('button');
  private readonly options: { send: (text: string) => boolean };
  private waiting = false;

  /** `send` says whether it could be sent at all. */
  constructor(options: { send: (text: string) => boolean }) {
    this.options = options;
    this.element.id = 'note-panel';
    this.element.className = 'screen';
    this.element.hidden = true;
    const panel = document.createElement('div');
    panel.className = 'panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-labelledby', 'note-title');
    const heading = document.createElement('h1');
    heading.id = 'note-title';
    heading.textContent = 'Send a note';
    this.text.rows = 6;
    this.text.maxLength = NOTE_LONGEST;
    this.text.placeholder = 'What happened, or what would you like?';
    this.text.setAttribute('aria-label', 'Your note');
    this.text.addEventListener('input', () => {
      this.said.textContent = '';
      this.show();
    });
    this.count.className = 'hint';
    this.said.setAttribute('role', 'status');
    this.said.className = 'said';
    this.send.type = 'submit';
    this.send.className = 'go';
    this.send.textContent = 'Send';
    const shut = document.createElement('button');
    shut.type = 'button';
    shut.textContent = 'Close';
    shut.addEventListener('click', () => this.close());
    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.append(this.send, shut);
    const form = document.createElement('form');
    form.append(this.text, this.count, this.said, actions);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      this.submit();
    });
    const about = paragraph(
      'With it go the place you stand at, your level, and whether you play on a phone, a tablet or a computer. Your name does not: write it down if you would like an answer.',
    );
    about.className = 'hint';
    panel.append(
      heading,
      paragraph(
        'Something broken, too hard, or missing? It is read by the person who makes the game.',
      ),
      form,
      about,
    );
    this.element.append(panel);
    for (const type of ['keydown', 'keyup'] as const) {
      this.element.addEventListener(type, (event) => {
        event.stopPropagation();
        if (type === 'keydown' && event.key === 'Escape') this.close();
      });
    }
    this.show();
  }

  get isOpen(): boolean {
    return !this.element.hidden;
  }

  open(): void {
    this.said.textContent = '';
    this.element.hidden = false;
    this.show();
    this.text.focus({ preventScroll: true });
  }

  close(): void {
    this.element.hidden = true;
  }

  /** The room's answer. */
  heard(message: NoteMessage): void {
    this.waiting = false;
    if (message.type === 'kept') {
      this.text.value = '';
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
    if (this.waiting || !cleanNote(this.text.value)) return;
    if (!this.options.send(this.text.value)) {
      this.say('You are not connected to the game just now. Your note is still here.');
      return;
    }
    this.waiting = true;
    this.say('Sending...');
  }

  private say(words: string): void {
    this.said.textContent = words;
    this.show();
  }

  private show(): void {
    const left = NOTE_LONGEST - [...this.text.value].length;
    this.count.textContent = `${left} characters left`;
    this.send.disabled = this.waiting || !cleanNote(this.text.value);
  }
}
