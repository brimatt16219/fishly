/**
 * Shows what the measurement found, with buttons to copy the numbers and to
 * run again on the other renderer. It is a test tool, not part of the game's
 * interface, so it is ordinary text.
 */
export class ResultsPanel {
  readonly element = document.createElement('div');
  private readonly text = document.createElement('pre');
  private readonly status = document.createElement('p');
  private copyText = '';

  constructor(otherLabel: string, onOther: () => void) {
    this.element.id = 'results';
    this.element.hidden = true;
    this.element.setAttribute('role', 'dialog');
    this.element.setAttribute('aria-label', 'Measurement results');

    const title = document.createElement('h2');
    title.textContent = 'Measured';
    const note = document.createElement('p');
    note.textContent =
      'A frame that costs under 16.7 ms can hold 60 a second; under 33.3 ms, 30 a second.';

    const buttons = document.createElement('div');
    buttons.className = 'buttons';
    const add = (label: string, run: () => void): void => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', run);
      buttons.append(button);
    };
    add('Copy', () => {
      this.copy();
    });
    add(otherLabel, onOther);
    add('Close', () => {
      this.element.hidden = true;
    });

    this.element.append(title, this.text, note, this.status, buttons);
  }

  get visible(): boolean {
    return !this.element.hidden;
  }

  /** `brief` is shown; `full` is what the Copy button copies. */
  show(brief: string, full: string): void {
    this.text.textContent = brief;
    this.copyText = full;
    this.status.textContent = '';
    this.element.hidden = false;
  }

  hide(): void {
    this.element.hidden = true;
  }

  setStatus(text: string): void {
    this.status.textContent = text;
  }

  private copy(): void {
    // Copying needs a secure address; over plain http on a phone it is refused.
    const clipboard = navigator.clipboard as Clipboard | undefined;
    if (!clipboard) {
      this.setStatus('This address does not allow copying.');
      return;
    }
    clipboard.writeText(this.copyText).then(
      () => this.setStatus('Copied.'),
      () => this.setStatus('Could not copy.'),
    );
  }
}
