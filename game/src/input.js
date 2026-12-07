// Mouse and keyboard input for a point-and-click game: the canvas reports
// clicks in field coordinates, hover position, and press-edge actions.
// Clicking the floor walks Wren there; clicking a hotspot walks her to it
// and then uses it; clicking the inventory strip selects an item.
import { FIELD } from './config.js';

export const ACTION_RESTART = 1;

export function createInput(canvas) {
  const queue = [];
  let hover = { x: -1, y: -1, inside: false };
  let actions = 0;

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = FIELD.width / rect.width;
    const scaleY = FIELD.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toField(event);
    hover = { x: p.x, y: p.y, inside: true };
  });
  canvas.addEventListener('mouseleave', () => {
    hover = { x: -1, y: -1, inside: false };
  });
  canvas.addEventListener('click', (event) => {
    queue.push(toField(event));
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'r' || event.key === 'R') actions |= ACTION_RESTART;
    if (event.key === 'Enter') queue.push({ x: FIELD.width / 2, y: FIELD.height / 2, enter: true });
  });

  return {
    takeClicks() {
      return queue.splice(0, queue.length);
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    hover() {
      return hover;
    },
  };
}
