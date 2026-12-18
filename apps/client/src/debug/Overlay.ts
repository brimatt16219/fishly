/** Small on-screen readout of frame time and picture size. */
export class Overlay {
  private readonly element: HTMLElement;
  private readonly samples: number[] = [];
  private sinceUpdate = 0;
  private extra = '';

  constructor(element: HTMLElement) {
    this.element = element;
  }

  setInfo(text: string): void {
    this.extra = text;
  }

  frame(deltaSeconds: number): void {
    this.samples.push(deltaSeconds * 1000);
    if (this.samples.length > 120) this.samples.shift();
    this.sinceUpdate += deltaSeconds;
    if (this.sinceUpdate < 0.5) return;
    this.sinceUpdate = 0;
    const sorted = [...this.samples].sort((a, b) => a - b);
    const average = sorted.reduce((sum, ms) => sum + ms, 0) / sorted.length;
    const worst = sorted[Math.floor(sorted.length * 0.99)] ?? average;
    this.element.textContent =
      `${(1000 / average).toFixed(0)} fps  ${average.toFixed(1)} ms avg  ${worst.toFixed(1)} ms worst\n` +
      this.extra;
  }
}
