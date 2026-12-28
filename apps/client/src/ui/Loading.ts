import { LOADING_LINES, lineAfter } from './loadingLines';

/** Seconds that a line stands. */
const STANDS = 4.5;

export interface Loading {
  /** Once the game's own letters are there: before that there would be others for a moment. */
  speak: () => void;
  /** With the first picture. Safe to call with every one. */
  done: () => void;
}

/** A line in the dark while the game loads, and another every few seconds. */
export function showLoading(): Loading {
  const element = document.createElement('div');
  element.id = 'loading';
  element.setAttribute('role', 'status');
  document.body.append(element);
  let at: number | undefined;
  let timer: number | undefined;
  let isDone = false;
  const next = (): void => {
    at = lineAfter(at, Math.random());
    element.textContent = LOADING_LINES[at] ?? '';
  };
  return {
    speak: () => {
      if (isDone) return;
      next();
      timer = window.setInterval(next, STANDS * 1000);
    },
    done: () => {
      if (isDone) return;
      isDone = true;
      window.clearInterval(timer);
      element.remove();
    },
  };
}
