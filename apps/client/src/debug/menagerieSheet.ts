import { FISH, type FishSpecies, SHINY_OWN, type TimeOfDay } from '@fishly/content';
import type { FishVariant } from '@fishly/shared';
import type { PortraitShelf } from '../fish/PortraitShelf';

/**
 * Lays the portrait of every animal the generator can build over the page,
 * with its name, for looking them over. Development only; a press closes it.
 * `shiny` shows the Shiny ones that have a part of their own instead, and `kit` the fish with
 * company, a picture, a thing of their own or another look at some hour. `from` skips so many.
 */
export async function showMenagerie(
  shelf: PortraitShelf,
  which: 'bodies' | 'shiny' | 'kit' = 'bodies',
  from = 0,
): Promise<number> {
  const { MENAGERIE } = await import('../fish/menagerie');
  type Shown = [species: FishSpecies, variant?: FishVariant, time?: TimeOfDay];
  const shown: Shown[] =
    which === 'bodies'
      ? MENAGERIE.map((species) => [species])
      : which === 'shiny'
        ? FISH.filter(({ id }) => SHINY_OWN[id]).map((species) => [species, { shiny: true }])
        : FISH.flatMap((species): Shown[] => {
            const { carries, company, picture, byHour } = species.look;
            if (byHour) return [[species], [species, {}, byHour.time[0]]];
            return carries || company || picture ? [[species]] : [];
          });
  const sheet = document.createElement('div');
  Object.assign(sheet.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '9999',
    overflow: 'auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    background: '#2b4a63',
    color: '#fff',
    font: '12px ui-monospace, Consolas, monospace',
    textAlign: 'center',
  });
  sheet.addEventListener('click', () => sheet.remove());
  document.body.append(sheet);
  for (const [species, variant, time] of shown.slice(from)) {
    const image = await shelf.get(species, variant, time);
    if (!image) continue;
    const cell = document.createElement('figure');
    cell.style.margin = '4px';
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.style.imageRendering = 'pixelated';
    canvas.getContext('2d')?.putImageData(image, 0, 0);
    const name = document.createElement('figcaption');
    name.textContent = time ? `${species.name}, ${time}` : species.name;
    cell.append(canvas, name);
    sheet.append(cell);
  }
  return sheet.children.length;
}
