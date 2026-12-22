/** A box on the screen, in CSS pixels. */
export interface Frame {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export const within = (frame: Frame, x: number, y: number): boolean =>
  x >= frame.left && x <= frame.right && y >= frame.top && y <= frame.bottom;

/** Where the line from the middle of a frame towards a spot outside it meets the frame's edge. */
export function toEdge(frame: Frame, x: number, y: number): { x: number; y: number } {
  const midX = (frame.left + frame.right) / 2;
  const midY = (frame.top + frame.bottom) / 2;
  const dx = x - midX;
  const dy = y - midY;
  const scale = Math.min(
    dx === 0 ? Number.POSITIVE_INFINITY : (frame.right - frame.left) / 2 / Math.abs(dx),
    dy === 0 ? Number.POSITIVE_INFINITY : (frame.bottom - frame.top) / 2 / Math.abs(dy),
  );
  if (!Number.isFinite(scale)) return { x: midX, y: midY };
  return { x: midX + dx * scale, y: midY + dy * scale };
}
