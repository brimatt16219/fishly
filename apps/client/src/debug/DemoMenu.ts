/**
 * A fold-out list of buttons for trying the demo on a phone, where there is
 * no keyboard. It is a test tool, not part of the game's interface.
 */
export class DemoMenu {
  readonly element = document.createElement('div');

  constructor(actions: readonly (readonly [label: string, run: () => void])[]) {
    this.element.id = 'demo';
    this.element.hidden = true;

    const list = document.createElement('div');
    list.className = 'list';
    list.hidden = true;
    for (const [label, run] of actions) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', run);
      list.append(button);
    }

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.textContent = 'Demo';
    toggle.addEventListener('click', () => {
      list.hidden = !list.hidden;
    });
    this.element.append(toggle, list);
  }
}
