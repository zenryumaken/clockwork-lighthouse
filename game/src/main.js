// Boot and the one loop: clicks are read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between three screens: title, play and won.
//
// ?seed=N fixes the rain. ?shot=start|play|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { ACTION_RESTART, createInput } from './input.js';
import { createRenderer, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(canvas);

// Read-only state hook for local testing (smoke-test.mjs).
window.__lighthouseDebug = () => ({
  screen: world.state.screen,
  dialogue: world.state.dialogue,
  inventory: [...world.state.inventory],
  flags: { ...world.state.flags },
  wrenX: Math.round(world.state.wrenX),
  clicks: world.state.clicks,
});

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    const hover = input.hover();
    renderer.draw(world.state, world.rain, scene.screen, world.objective(), null, hover);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  const MAX_FRAME = 0.25;
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    for (const click of input.takeClicks()) {
      if (world.state.screen === 'title' && screen === SCREEN_TITLE) {
        world.handleClick(click);
        screen = SCREEN_PLAY;
        announce('Playing. Light the great lamp before midnight.');
        continue;
      }
      world.handleClick(click);
      if (world.state.screen === 'won') screen = SCREEN_WON;
      announce(world.state.dialogue.text);
    }
    if (input.takeActions() & ACTION_RESTART) {
      world.reset();
      screen = SCREEN_TITLE;
      announce('The Clockwork Lighthouse. Click to begin.');
    }

    while (accumulator >= STEP) {
      world.step();
      accumulator -= STEP;
    }

    const hover = input.hover();
    const hoverId = screen === SCREEN_PLAY ? world.hotspotAt(hover.x, hover.y) : null;
    canvas.style.cursor = hoverId !== null ? 'pointer' : 'default';
    renderer.draw(world.state, world.rain, screen, world.objective(), hoverId, hover);
  }

  announce('The Clockwork Lighthouse. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
