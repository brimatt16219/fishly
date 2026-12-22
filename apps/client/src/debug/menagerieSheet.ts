import type { PortraitShelf } from '../fish/PortraitShelf';

/**
 * Lays the portrait of every animal the generator can build over the page,
 * with its name, for looking them over. Development only; a press closes it.
 */
export async function showMenagerie(shelf: PortraitShelf): Promise<number> {
  const { MENAGERIE } = await import('../fish/menagerie');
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
  for (const species of MENAGERIE) {
    const image = await shelf.get(species);
    if (!image) continue;
    const cell = document.createElement('figure');
    cell.style.margin = '4px';
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.style.imageRendering = 'pixelated';
    canvas.getContext('2d')?.putImageData(image, 0, 0);
    const name = document.createElement('figcaption');
    name.textContent = species.name;
    cell.append(canvas, name);
    sheet.append(cell);
  }
  return sheet.children.length;
}
