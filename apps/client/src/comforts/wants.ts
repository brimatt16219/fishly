import { toDo } from '@fishly/shared';
import type { QuestLog } from '../quests/QuestLog';
import { chooseInterfacePixel } from '../render/resolution';
import { GEAR_COLORS } from '../ui/gearIcons';
import { paint } from '../ui/pixelArt';
import { partMark } from '../ui/questMarks';

/** A fish that somebody waits for, and how many of them the player has with them. */
export interface Want {
  fish: string;
  have: number;
  need: number;
}

/** More pictures than this over one head are a crowd. */
const MOST = 3;

/** The fish that somebody wants of the player now: for a quest under way, and else what they ask everybody for. */
export function wantsOf(log: QuestLog, person: string): Want[] {
  const quests = log
    .underWay()
    .flatMap(({ step, record }) => toDo(step, record))
    .flatMap(({ task }): Want[] =>
      task.by === 'bring' && task.person === person
        ? [{ fish: task.fish, have: log.toGive(task.fish).length, need: task.count }]
        : [],
    );
  if (quests.length > 0) return quests.slice(0, MOST);
  const wishes = log.request(person)?.wants ?? [];
  return wishes
    .slice(0, MOST)
    .map(({ fish }) => ({ fish, have: log.toBring(fish) ? 1 : 0, need: 1 }));
}

/** Changes whenever the row of pictures would. */
export const wantsKey = (wants: readonly Want[]): string =>
  wants.map(({ fish, have, need }) => `${fish} ${Math.min(have, need)}/${need}`).join(' ');

/** Those fish side by side, each with a tick or how many there are of how many. */
export function wantsRow(
  wants: readonly Want[],
  picture: (fishId: string) => HTMLElement | undefined,
): HTMLElement {
  const row = document.createElement('div');
  row.className = 'wants';
  for (const { fish, have, need } of wants) {
    const one = document.createElement('div');
    const portrait = picture(fish);
    if (portrait) one.append(portrait);
    if (need > 1 && have < need) {
      const count = document.createElement('span');
      count.textContent = `${have}/${need}`;
      one.append(count);
    } else {
      const canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      const ratio = window.devicePixelRatio;
      paint(canvas, partMark(have >= need), GEAR_COLORS, chooseInterfacePixel(ratio), ratio);
      one.append(canvas);
    }
    row.append(one);
  }
  return row;
}
