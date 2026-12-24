type Actions = readonly (readonly [label: string, run: () => void])[];

/**
 * Buttons that stand in for the keyboard while the demo is shown on a phone,
 * where there are no keys. Players never see it. Each group has a button that
 * opens its list; `Tests` and `Places` put their own away as something is chosen.
 */
export class DemoMenu {
  readonly element = document.createElement('div');

  constructor(actions: Actions, tests: Actions, places: Actions) {
    this.element.id = 'demo';
    this.element.hidden = true;
    const toggles = document.createElement('div');
    toggles.className = 'toggles';
    const lists = [this.list(actions), this.list(tests), this.list(places)];
    for (const testList of lists.slice(1)) {
      testList.classList.add('tests');
      testList.addEventListener('click', () => {
        testList.hidden = true;
      });
    }
    ['Demo', 'Tests', 'Places'].forEach((name, at) => {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.textContent = name;
      toggle.addEventListener('click', () => {
        lists.forEach((list, i) => {
          list.hidden = i !== at || !list.hidden;
        });
      });
      toggles.prepend(toggle);
    });
    this.element.append(toggles, ...lists);
  }

  private list(actions: Actions): HTMLElement {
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
    return list;
  }
}
