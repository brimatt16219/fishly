import * as THREE from 'three/webgpu';

/** Name tags over the models in the gallery, drawn by the page on top of the game. */
export class GalleryLabels {
  readonly element = document.createElement('div');
  private readonly tags: { tag: HTMLElement; position: THREE.Vector3 }[] = [];
  private readonly point = new THREE.Vector3();

  constructor(labels: readonly { text: string; position: THREE.Vector3 }[]) {
    Object.assign(this.element.style, {
      position: 'fixed',
      inset: '0',
      overflow: 'hidden',
      pointerEvents: 'none',
      font: '11px/1.15 ui-monospace, Consolas, monospace',
      color: '#fff',
      textShadow: '0 0 2px #000, 0 1px 2px #000',
      textAlign: 'center',
      whiteSpace: 'pre',
    });
    for (const { text, position } of labels) {
      const tag = document.createElement('div');
      tag.textContent = text;
      tag.style.position = 'absolute';
      this.element.append(tag);
      this.tags.push({ tag, position });
    }
  }

  /** Moves each tag to where its model is on screen. */
  update(camera: THREE.Camera, canvas: HTMLCanvasElement): void {
    const box = canvas.getBoundingClientRect();
    for (const { tag, position } of this.tags) {
      this.point.copy(position).project(camera);
      const x = box.left + (this.point.x * 0.5 + 0.5) * box.width;
      const y = box.top + (0.5 - this.point.y * 0.5) * box.height;
      const seen = Math.abs(this.point.x) < 1.1 && Math.abs(this.point.y) < 1.1;
      tag.style.display = seen ? '' : 'none';
      if (seen)
        tag.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, 0)`;
    }
  }
}
