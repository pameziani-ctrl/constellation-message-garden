// Each constellation gets its own cell on a square spiral: 0 is the middle.
export const CELL_WIDTH = 300;
export const CELL_HEIGHT = 340;
const CENTER_Y = 0.45;
const MIN_FIT_SCALE = 0.35;

export function cell(slot: number) {
  let x = 0, y = 0, dx = 1, dy = 0, len = 1, step = 0, turns = 0;
  for (let n = 0; n < slot; n++) {
    x += dx; y += dy;
    if (++step === len) {
      step = 0;
      [dx, dy] = [-dy, dx];
      if (++turns % 2 === 0) len++;
    }
  }
  return { x, y };
}

export function cellStyle(slot: number) {
  const spot = cell(slot);
  return {
    left: `calc(50% + ${spot.x * CELL_WIDTH}px)`,
    top: `calc(${CENTER_Y * 100}% + ${spot.y * CELL_HEIGHT}px)`,
  };
}

// Starting zoom and position so that the whole sky is visible when possible.
export function fitView(slots: number[], width: number, height: number) {
  const spots = (slots.length ? slots : [0]).map(cell);
  const xs = spots.map(s => s.x * CELL_WIDTH);
  const ys = spots.map(s => s.y * CELL_HEIGHT);
  const boxWidth = Math.max(...xs) - Math.min(...xs) + CELL_WIDTH;
  const boxHeight = Math.max(...ys) - Math.min(...ys) + CELL_HEIGHT;
  // 140px is kept free for the header and the hint at the bottom
  const fit = Math.min(1, width / boxWidth, (height - 140) / boxHeight);
  const scale = Math.max(MIN_FIT_SCALE, fit);
  // If everything cannot fit, start on the middle constellation
  const tooBig = fit < MIN_FIT_SCALE;
  const focusX = width / 2 + (tooBig ? 0 : (Math.max(...xs) + Math.min(...xs)) / 2);
  const focusY = height * CENTER_Y + (tooBig ? 0 : (Math.max(...ys) + Math.min(...ys)) / 2);
  return { scale, x: width / 2 - focusX * scale, y: height / 2 - focusY * scale };
}
