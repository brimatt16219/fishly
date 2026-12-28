import type { DaftTask } from './askTypes.ts';
import { Entry, repeated, show } from './entry.ts';
import type { Content } from './types.ts';

/** Letters to a line of a panel, and to what is said over the game. */
const LONGEST_LINE = 110;

function checkTask(entry: Entry, task: DaftTask, { social, daft }: Content): void {
  const named = `tasks.${task.id}`;
  entry.text(named, task.line, LONGEST_LINE);
  entry.text(`${named}.goal`, task.goal, 48);
  switch (task.by) {
    case 'emote':
      entry.oneOf(
        `${named}.emote`,
        task.emote,
        // One that everybody has.
        social.emotes.flatMap((one) => (one.earn || one.apart ? [] : one.id)),
      );
      return;
    case 'still':
    case 'back':
      entry.range(`${named}.seconds`, task.seconds, 2, daft.within / 2);
      return;
    case 'round':
      entry.whole(`${named}.turns`, task.turns, 1, 3);
      return;
    case 'off':
      if (task.metres <= daft.reach || task.metres >= daft.leash - 3) {
        entry.fail(`${named} must lead out of its reach and stay well within its leash.`);
      }
  }
}

/** The checks of the cards, the daft tasks and the window of the root. `validate.ts` runs them with the rest. */
export function checkAsks(content: Content, problems: string[]): void {
  const { cards, daft, rootWindow, quests, hidden, townsfolk } = content;
  const index = new Entry('The card index', problems);
  if (!townsfolk.people.some(({ id }) => id === cards.person)) index.fail('has no keeper.');
  const asks = quests.find(({ id }) => id === cards.quest)?.steps[0]?.task;
  if (asks?.by !== 'act' || asks.act !== 'card' || asks.count !== cards.cards) {
    index.fail('needs a quest whose first step is all of its cards.');
  }
  index.whole('daily', cards.daily, 1, cards.cards);
  index.whole('tries', cards.tries, 1, 5);
  if (cards.lines.least < 2 || cards.lines.most < cards.lines.least) index.fail('has odd lines.');
  if (cards.weights.some((one, i) => i > 0 && one <= (cards.weights[i - 1] ?? 0))) {
    index.fail('must have its weights from light to heavy.');
  }
  for (const [fact, ways] of Object.entries(cards.says)) {
    if (ways.length === 0) index.fail(`has no words for ${fact}.`);
    for (const way of ways) {
      index.text(`says.${fact}`, way, LONGEST_LINE);
      if (!['giant', 'coat'].includes(fact) && !way.includes('{it}')) {
        index.fail(`does not name the ${fact} in ${show(way)}.`);
      }
    }
  }

  const beast = new Entry('Nuisance', problems);
  if (daft.stays >= daft.every) beast.fail('never goes away.');
  if (daft.reach >= daft.leash) beast.fail('has a leash that is too short.');
  const twice = repeated(daft.tasks.map(({ id }) => id));
  if (twice !== undefined) beast.fail(`wants ${show(twice)} twice.`);
  for (const task of daft.tasks) checkTask(beast, task, content);
  for (const [size, ask] of Object.entries(daft.asks)) {
    beast.whole(`asks.${size}.tasks`, ask.tasks, 1, daft.tasks.length);
    // A few minutes of fishing at the most.
    beast.range(`asks.${size}.share`, ask.share, 0, 0.03);
  }

  const window = new Entry('The window of the root', problems);
  const { drops } = rootWindow;
  const again = repeated(drops.map(({ place }) => place)) ?? repeated(drops.map(({ id }) => id));
  if (again !== undefined) window.fail(`has ${show(again)} twice.`);
  for (const { id, place } of drops) {
    if (!hidden.some((one) => one.id === place)) {
      window.fail(`has its ${id} from ${place}, which is no hidden place.`);
    }
  }
  window.whole('helps', rootWindow.helps, 2, 10);
  for (const words of [cards.words, rootWindow.words]) {
    for (const [what, line] of Object.entries(words)) window.text(what, line, LONGEST_LINE);
  }
}
