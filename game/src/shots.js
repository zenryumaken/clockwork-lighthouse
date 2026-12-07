// The screenshot scenes behind ?shot=start|play|end. Each one sets the real
// game state directly (the same flags a player would reach by playing),
// so the frame is what the game really looks like at that moment and the
// same seed always gives the same frame.
import { ITEMS, LINES } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './render.js';

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  const s = world.state;
  if (name === 'play') {
    // Mid-game: oil can and brass key collected, lamp oiled, Wren at the
    // lamp, Bram mid-advice, the drawer still locked ahead of her.
    s.flags.oilTaken = true;
    s.flags.keyTaken = true;
    s.flags.lampOiled = true;
    s.flags.talkedBram = 2;
    s.inventory.push(ITEMS.OIL, ITEMS.KEY);
    s.wrenX = 880;
    s.facing = 1;
    s.dialogue = LINES.bramOil;
    s.clicks = 9;
    s.steps = 60 * 95;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    // Won: lamp lit, beam turning, every item collected, Wren by the lamp.
    s.flags.oilTaken = true;
    s.flags.keyTaken = true;
    s.flags.drawerOpen = true;
    s.flags.matchesTaken = true;
    s.flags.lampOiled = true;
    s.flags.lampLit = true;
    s.flags.talkedBram = 4;
    s.inventory.push(ITEMS.OIL, ITEMS.KEY, ITEMS.MATCHES);
    s.wrenX = 830;
    s.facing = 1;
    s.dialogue = LINES.lampLit;
    s.clicks = 14;
    s.steps = 60 * 165;
    s.screen = 'won';
    return { screen: SCREEN_WON };
  }
  // Start: title over the fresh room, Wren by the fire, lamp dark.
  s.steps = 60 * 3;
  return { screen: SCREEN_TITLE };
}
