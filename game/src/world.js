// The Clockwork Lighthouse — state and rules. One room, one lamp, one
// storm: Wren must oil the great lamp and light it before midnight, while
// Captain Bram remembers everything she has done and says so.
//
// Puzzle chain (story order, not combine-everything):
//   oil can (shelf) -> pour into the lamp -> Bram hints at the drawer ->
//   brass key (hook) -> unlock drawer -> matches -> light the lamp -> win.
// Every step is deterministic: rain, fire and the beam all advance from
// the step counter, never from the wall clock or Math.random.
import { FIELD, HOTSPOTS, HOTSPOT_RECTS, ITEMS, LINES, OBJECTIVES, RAIN_COUNT, STEP, WREN } from './config.js';
import { createRandom } from './random.js';

export const EVENT_WIN = 1;

/** Where Wren stands to use each hotspot. */
const STAND_X = {
  lamp: 880,
  bram: 300,
  drawer: 625,
  oilcan: 720,
  keyhook: 1030,
  window: 560,
};

export function createWorld(random) {
  const rain = [];
  for (let i = 0; i < RAIN_COUNT; i += 1) {
    rain.push({ x: 430 + random() * 280, y: 100 + random() * 220, speed: 260 + random() * 160, len: 14 + random() * 14 });
  }

  const state = {
    screen: 'title', // title | play | won
    wrenX: WREN.startX,
    targetX: WREN.startX,
    facing: 1,
    walking: false,
    pending: null, // hotspot id Wren is walking to use
    inventory: [],
    selected: null,
    flags: {
      oilTaken: false,
      keyTaken: false,
      drawerOpen: false,
      matchesTaken: false,
      lampOiled: false,
      lampLit: false,
      talkedBram: 0,
      windowLooked: false,
    },
    dialogue: LINES.intro,
    clicks: 0,
    steps: 0,
    beamAngle: -0.5,
    winSteps: 0,
  };

  function has(item) {
    return state.inventory.includes(item);
  }

  function give(item) {
    if (!has(item)) state.inventory.push(item);
  }

  function say(line) {
    state.dialogue = line;
  }

  function objective() {
    if (state.flags.lampLit) return OBJECTIVES.lit;
    if (has(ITEMS.MATCHES)) return OBJECTIVES.ready;
    if (state.flags.lampOiled) return OBJECTIVES.oiled;
    return OBJECTIVES.start;
  }

  /** Run the interaction for a hotspot once Wren has arrived. */
  function useHotspot(id) {
    const f = state.flags;
    const sel = state.selected;
    state.selected = null;
    if (id === HOTSPOTS.LAMP) {
      if (f.lampLit) { say(LINES.lampLit); return; }
      if (sel === ITEMS.MATCHES && f.lampOiled) {
        f.lampLit = true;
        state.screen = 'won';
        state.winSteps = 0;
        say(LINES.lampLit);
        return;
      }
      if (sel === ITEMS.OIL && !f.lampOiled) {
        f.lampOiled = true;
        say(LINES.lampOiled);
        return;
      }
      if (sel !== null) { say(LINES.wrongItem); return; }
      // No item selected: use what Wren is already carrying.
      if (!f.lampOiled && has(ITEMS.OIL)) {
        f.lampOiled = true;
        say(LINES.lampOiled);
        return;
      }
      if (f.lampOiled && has(ITEMS.MATCHES)) {
        f.lampLit = true;
        state.screen = 'won';
        state.winSteps = 0;
        say(LINES.lampLit);
        return;
      }
      say(f.lampOiled ? LINES.lampOiled : LINES.lampDry);
      return;
    }
    if (id === HOTSPOTS.BRAM) {
      f.talkedBram += 1;
      if (f.lampLit) { say(LINES.bramLit); return; }
      if (f.talkedBram === 1) { say(LINES.bramFirst); return; }
      if (!f.lampOiled) { say(LINES.bramIdle); return; }
      if (!f.matchesTaken) { say(LINES.bramOil); return; }
      say(LINES.bramReady);
      return;
    }
    if (id === HOTSPOTS.DRAWER) {
      if (f.drawerOpen) {
        say(f.matchesTaken ? LINES.alreadyHave : LINES.drawerOpen);
        return;
      }
      if (sel === ITEMS.KEY || has(ITEMS.KEY)) {
        f.drawerOpen = true;
        f.matchesTaken = true;
        give(ITEMS.MATCHES);
        say(LINES.drawerOpen);
        return;
      }
      say(LINES.drawerLocked);
      return;
    }
    if (id === HOTSPOTS.OILCAN) {
      if (f.oilTaken) { say(LINES.alreadyHave); return; }
      f.oilTaken = true;
      give(ITEMS.OIL);
      say(LINES.oilTaken);
      return;
    }
    if (id === HOTSPOTS.KEYHOOK) {
      if (f.keyTaken) { say(LINES.alreadyHave); return; }
      f.keyTaken = true;
      give(ITEMS.KEY);
      say(LINES.keyTaken);
      return;
    }
    if (id === HOTSPOTS.WINDOW) {
      f.windowLooked = true;
      say(LINES.windowLook);
    }
  }

  function hotspotAt(x, y) {
    for (const id of Object.keys(HOTSPOT_RECTS)) {
      const r = HOTSPOT_RECTS[id];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return id;
    }
    return null;
  }

  /** Inventory strip slots, in field coordinates (shared with render.js). */
  function inventorySlotAt(x, y) {
    if (y < 648 || y > 706) return -1;
    const slot = Math.floor((x - 420) / 84);
    if (slot < 0 || slot >= state.inventory.length) return -1;
    return slot;
  }

  function handleClick(p) {
    state.clicks += 1;
    if (state.screen === 'title') {
      state.screen = 'play';
      return;
    }
    if (state.screen === 'won') return;
    const slot = inventorySlotAt(p.x, p.y);
    if (slot >= 0) {
      const item = state.inventory[slot];
      state.selected = state.selected === item ? null : item;
      return;
    }
    const id = hotspotAt(p.x, p.y);
    if (id !== null) {
      state.pending = id;
      state.targetX = STAND_X[id];
      return;
    }
    // Clicking the floor: walk there, cancelling any pending use.
    if (p.y >= FIELD.floorY && p.y <= 648) {
      state.pending = null;
      state.targetX = Math.max(60, Math.min(FIELD.width - 60, p.x));
    }
  }

  function step() {
    state.steps += 1;
    // Rain falls at a fixed rate from the step counter.
    for (const drop of rain) {
      drop.y += drop.speed * STEP;
      if (drop.y > 330) {
        drop.y = 100;
        drop.x = 430 + ((drop.x * 7919 + 13) % 280);
      }
    }
    // The lit lamp's beam sweeps slowly.
    if (state.flags.lampLit) state.beamAngle = -0.6 + 0.6 * Math.sin(state.steps * STEP * 0.45);
    if (state.screen === 'won') state.winSteps += 1;
    // Walk toward the target; on arrival, use the pending hotspot.
    if (Math.abs(state.wrenX - state.targetX) > 2) {
      state.walking = true;
      const dir = state.targetX > state.wrenX ? 1 : -1;
      state.facing = dir;
      state.wrenX += dir * WREN.walkSpeed * STEP;
      if ((dir === 1 && state.wrenX > state.targetX) || (dir === -1 && state.wrenX < state.targetX)) {
        state.wrenX = state.targetX;
      }
    } else {
      state.walking = false;
      if (state.pending !== null) {
        const id = state.pending;
        state.pending = null;
        useHotspot(id);
      }
    }
  }

  function reset() {
    const fresh = createWorld(createRandom(1));
    Object.keys(state).forEach((k) => { delete state[k]; });
    Object.assign(state, fresh.state);
  }

  return {
    state,
    rain,
    step,
    reset,
    handleClick,
    hotspotAt,
    inventorySlotAt,
    objective,
    has,
  };
}
