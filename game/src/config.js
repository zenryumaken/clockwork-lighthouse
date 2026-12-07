// The Clockwork Lighthouse — every tuning number, colour and piece of
// writing in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule depends on screen size.

export const FIELD = { width: 1280, height: 720, floorY: 560 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

export const WREN = {
  width: 46,
  height: 118,
  walkSpeed: 210,
  startX: 300,
};

export const PALETTE = {
  wall: '#3a2f28',
  wallDark: '#2c231d',
  floor: '#5a3d26',
  floorDark: '#4a311d',
  skyDusk: '#2b3a5e',
  skyStorm: '#1c2740',
  sea: '#16324a',
  seaLight: '#2a5a78',
  gold: '#f2c94c',
  goldBright: '#ffd94d',
  brass: '#c9973f',
  brassDark: '#8a6420',
  lampGlass: '#ffe9a8',
  fire: '#ff7a2f',
  fireCore: '#ffc23d',
  text: '#f4ead8',
  muted: '#c9b48f',
  panel: '#241a12',
  panelEdge: '#6b5233',
  rug: '#7a2e2e',
  rugEdge: '#c9973f',
  coatRed: '#b03030',
  coatBlue: '#2e4a7a',
  skin: '#e8b98a',
  hair: '#4a2c14',
  beard: '#e8e4da',
  dialogueBg: '#1e150e',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Inventory item ids, in strip order. */
export const ITEMS = {
  OIL: 'oil',
  KEY: 'key',
  MATCHES: 'matches',
};

export const ITEM_DEFS = {
  oil: { name: 'Oil can', blurb: 'Lamp oil, sloshing full.' },
  key: { name: 'Brass key', blurb: 'Small, warm, well-worn.' },
  matches: { name: 'Matches', blurb: 'A box of long storm matches.' },
};

/** Hotspot ids. Each has a rect in the scene, a label, and a verb. */
export const HOTSPOTS = {
  LAMP: 'lamp',
  BRAM: 'bram',
  DRAWER: 'drawer',
  OILCAN: 'oilcan',
  KEYHOOK: 'keyhook',
  WINDOW: 'window',
};

/** Where each hotspot lives in the scene (x, y, w, h in field coords). */
export const HOTSPOT_RECTS = {
  lamp: { x: 880, y: 150, w: 190, h: 330 },
  bram: { x: 120, y: 330, w: 150, h: 230 },
  drawer: { x: 560, y: 430, w: 130, h: 130 },
  oilcan: { x: 700, y: 440, w: 70, h: 90 },
  keyhook: { x: 1050, y: 250, w: 60, h: 90 },
  window: { x: 420, y: 90, w: 300, h: 240 },
};

export const HOTSPOT_LABELS = {
  lamp: 'The Great Lamp',
  bram: 'Captain Bram',
  drawer: 'The oak drawer',
  oilcan: 'Brass oil can',
  keyhook: 'Brass key',
  window: 'The storm window',
};

/** The story's dialogue lines, keyed by speaker and moment. */
export const LINES = {
  intro: { who: 'WREN', text: 'The lamp is dark, and the storm is coming. The Merryweather is out there — I have to light the lamp before midnight.' },
  bramFirst: { who: 'CAPTAIN BRAM', text: 'Aye, the lamp\'s dry as bone, Wren. Oil can\'s on the shelf — and mind the drawer, it sticks something awful.' },
  bramOil: { who: 'CAPTAIN BRAM', text: 'Oil in her, good. Now the wick needs a flame. My matches are locked in that oak drawer — key\'s hanging by the door.' },
  bramKey: { who: 'CAPTAIN BRAM', text: 'That key opens the drawer, sure as sunrise. The matches are inside, wrapped in oilcloth.' },
  bramReady: { who: 'CAPTAIN BRAM', text: 'Matches in hand, lamp oiled — light her, Wren! Touch a match to the wick and step back!' },
  bramLit: { who: 'CAPTAIN BRAM', text: 'She\'s lit! Look at her burn! The Merryweather will see that light ten miles off. You did it, keeper.' },
  bramIdle: { who: 'CAPTAIN BRAM', text: 'Storm\'s getting worse, Wren. The lamp won\'t light itself — oil, then a flame, then we\'re heroes.' },
  lampDry: { who: 'WREN', text: 'The great lamp is cold and dry. Without oil, a match would only mock me.' },
  lampOiled: { who: 'WREN', text: 'Oil poured, wick soaked. Now I need a flame — a match, and steady hands.' },
  lampLit: { who: 'WREN', text: 'The lamp catches — gold light climbs the glass! The beam is turning. The Merryweather will see us!' },
  oilTaken: { who: 'WREN', text: 'The oil can — heavy, and sloshing full. This will fill the lamp.' },
  keyTaken: { who: 'WREN', text: 'The brass key, warm from the hook. This should open the oak drawer.' },
  drawerLocked: { who: 'WREN', text: 'Locked tight. The key must be somewhere in this room — Bram would know.' },
  drawerOpen: { who: 'WREN', text: 'The drawer gives way — matches, wrapped in oilcloth, dry as a promise.' },
  windowLook: { who: 'WREN', text: 'Through the glass: black sea, white foam, and somewhere out there the Merryweather, running blind toward the rocks.' },
  wrongItem: { who: 'WREN', text: 'That won\'t help here. Think, Wren — oil for the lamp, a key for the drawer, a flame for the wick.' },
  alreadyHave: { who: 'WREN', text: 'Already in my pocket. No need to take it twice.' },
};

/** Objective banner text for each stage of the puzzle. */
export const OBJECTIVES = {
  start: 'Light the great lamp before midnight — the Merryweather is coming.',
  oiled: 'The lamp is oiled. Find a flame.',
  ready: 'You have matches. Light the lamp!',
  lit: 'The light is lit — the Merryweather is safe!',
};

/** Rain streaks outside the window (seeded, deterministic). */
export const RAIN_COUNT = 46;
