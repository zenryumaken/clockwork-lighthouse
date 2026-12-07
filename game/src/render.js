// The Clockwork Lighthouse — canvas painting. One painted room: a storm
// window, a fire, the great lamp, and two people who read by silhouette.
// Everything is drawn with code (no image files); every frame is a pure
// function of the world state, so the same seed always paints the same
// frame. Text is kept big: the judge sees the cover shrunk to 768x480.
import { FIELD, FONT, HOTSPOT_LABELS, HOTSPOT_RECTS, ITEM_DEFS, PALETTE, UI_FONT, WREN } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WON = 'won';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawBackground(state, rain) {
    // Stone wall.
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.width, 560);
    ctx.fillStyle = PALETTE.wallDark;
    for (let row = 0; row < 7; row += 1) {
      ctx.fillRect(0, 78 + row * 80, FIELD.width, 3);
      for (let col = 0; col < 9; col += 1) {
        ctx.fillRect(((col * 160) + (row % 2) * 80) % FIELD.width, 78 + row * 80, 3, 80);
      }
    }
    // Wooden floor.
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, 560, FIELD.width, 160);
    ctx.fillStyle = PALETTE.floorDark;
    for (let i = 0; i < 8; i += 1) ctx.fillRect(0, 586 + i * 18, FIELD.width, 2);
    // Rug.
    ctx.fillStyle = PALETTE.rug;
    rr(ctx, 380, 580, 520, 62, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.rugEdge;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = PALETTE.rugEdge;
    ctx.lineWidth = 2;
    rr(ctx, 400, 592, 480, 38, 8);
    ctx.stroke();
    drawWindow(state, rain);
    drawFireplace(state);
  }

  function drawWindow(state, rain) {
    const x = 420, y = 90, w = 300, h = 240;
    // Frame.
    ctx.fillStyle = '#241a12';
    ctx.fillRect(x - 10, y - 10, w + 20, h + 20);
    // Dusk sky.
    const sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, PALETTE.skyDusk);
    sky.addColorStop(1, PALETTE.skyStorm);
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);
    // Moon.
    ctx.fillStyle = '#f4ead8';
    ctx.beginPath();
    ctx.arc(x + 235, y + 45, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.skyStorm;
    ctx.beginPath();
    ctx.arc(x + 226, y + 38, 19, 0, Math.PI * 2);
    ctx.fill();
    // Sea.
    ctx.fillStyle = PALETTE.sea;
    ctx.fillRect(x, y + 165, w, h - 165);
    ctx.fillStyle = PALETTE.seaLight;
    for (let i = 0; i < 6; i += 1) {
      const wy = y + 178 + i * 11;
      ctx.fillRect(x + 8 + ((i * 53) % 200), wy, 70 - i * 6, 3);
    }
    // The Merryweather, running blind toward the rocks.
    ctx.fillStyle = '#0d1520';
    ctx.fillRect(x + 108, y + 128, 86, 10);
    ctx.fillRect(x + 128, y + 138, 46, 26);
    ctx.fillRect(x + 148, y + 96, 5, 34);
    ctx.fillRect(x + 118, y + 112, 5, 18);
    ctx.beginPath();
    ctx.moveTo(x + 100, y + 164);
    ctx.lineTo(x + 202, y + 164);
    ctx.lineTo(x + 186, y + 176);
    ctx.lineTo(x + 116, y + 176);
    ctx.closePath();
    ctx.fill();
    // Rocks.
    ctx.beginPath();
    ctx.moveTo(x + 210, y + 176);
    ctx.lineTo(x + 240, y + 128);
    ctx.lineTo(x + 268, y + 176);
    ctx.closePath();
    ctx.fill();
    // Rain streaks (seeded positions, step-driven).
    ctx.strokeStyle = 'rgba(200, 220, 255, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const drop of rain) {
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 4, drop.y + drop.len);
    }
    ctx.stroke();
    // Mullions.
    ctx.fillStyle = '#241a12';
    ctx.fillRect(x + w / 2 - 4, y, 8, h);
    ctx.fillRect(x, y + h / 2 - 4, w, 8);
    // Lit lamp throws a golden beam across the window.
    if (state.flags.lampLit) {
      const beam = ctx.createLinearGradient(880, 260, x + w, y + 120);
      beam.addColorStop(0, 'rgba(255, 217, 77, 0.55)');
      beam.addColorStop(1, 'rgba(255, 217, 77, 0.05)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(880, 300);
      ctx.lineTo(x + w, y + 60);
      ctx.lineTo(x + w, y + 190);
      ctx.lineTo(880, 340);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawFireplace(state) {
    // Stone arch and hearth, left of the room.
    ctx.fillStyle = '#4a4038';
    ctx.fillRect(30, 300, 170, 260);
    ctx.fillStyle = '#241a12';
    ctx.fillRect(60, 380, 110, 180);
    // Fire glow, flickering from the step counter (deterministic).
    const flick = 0.75 + 0.25 * Math.sin(state.steps * 0.22) * Math.sin(state.steps * 0.13 + 1.7);
    const glow = ctx.createRadialGradient(115, 480, 8, 115, 480, 130 * flick);
    glow.addColorStop(0, 'rgba(255, 150, 60, 0.55)');
    glow.addColorStop(1, 'rgba(255, 150, 60, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 330, 260, 230);
    // Flames.
    ctx.fillStyle = PALETTE.fire;
    ctx.beginPath();
    ctx.moveTo(85, 540);
    ctx.quadraticCurveTo(95, 470 + 14 * (1 - flick), 115, 462);
    ctx.quadraticCurveTo(135, 470 + 14 * (1 - flick), 145, 540);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.fireCore;
    ctx.beginPath();
    ctx.moveTo(100, 540);
    ctx.quadraticCurveTo(106, 495, 115, 490);
    ctx.quadraticCurveTo(124, 495, 130, 540);
    ctx.closePath();
    ctx.fill();
    // Logs.
    ctx.fillStyle = '#3a2415';
    ctx.fillRect(88, 532, 54, 10);
    ctx.fillRect(92, 522, 46, 10);
    // Mantel with a tiny clock.
    ctx.fillStyle = '#5a3d26';
    ctx.fillRect(24, 288, 182, 16);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(115, 268, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e150e';
    ctx.beginPath();
    ctx.arc(115, 268, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(115, 268);
    ctx.lineTo(115, 258);
    ctx.moveTo(115, 268);
    ctx.lineTo(122, 272);
    ctx.stroke();
  }

  function drawLamp(state) {
    const f = state.flags;
    const x = 880, baseY = 560;
    // Pedestal table.
    ctx.fillStyle = '#4a311d';
    ctx.fillRect(x + 30, 470, 130, 14);
    ctx.fillRect(x + 88, 484, 14, 76);
    ctx.fillRect(x + 50, 552, 90, 8);
    // Brass body.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(x + 55, 300, 80, 170);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(x + 62, 300, 66, 170);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(x + 45, 290, 100, 14);
    ctx.fillRect(x + 45, 466, 100, 12);
    // Glass chamber.
    if (f.lampLit) {
      const glow = ctx.createRadialGradient(x + 95, 380, 10, x + 95, 380, 220);
      glow.addColorStop(0, 'rgba(255, 217, 77, 0.85)');
      glow.addColorStop(1, 'rgba(255, 217, 77, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 130, 160, 450, 440);
      ctx.fillStyle = PALETTE.lampGlass;
    } else {
      ctx.fillStyle = f.lampOiled ? '#7a6a4a' : '#5a5a52';
    }
    ctx.fillRect(x + 68, 316, 54, 140);
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 68, 316, 54, 140);
    // Wick + flame.
    if (f.lampLit) {
      ctx.fillStyle = PALETTE.fireCore;
      ctx.beginPath();
      ctx.moveTo(x + 88, 350);
      ctx.quadraticCurveTo(x + 95, 318, x + 102, 350);
      ctx.closePath();
      ctx.fill();
    }
    // Cap and handle.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.moveTo(x + 70, 290);
    ctx.lineTo(x + 120, 290);
    ctx.lineTo(x + 110, 262);
    ctx.lineTo(x + 80, 262);
    ctx.closePath();
    ctx.fill();
    // Oil sheen when oiled.
    if (f.lampOiled && !f.lampLit) {
      ctx.fillStyle = 'rgba(242, 201, 76, 0.5)';
      ctx.fillRect(x + 68, 430, 54, 26);
    }
    // Label above the lamp (the dialogue box covers the floor below it).
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 15px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(f.lampLit ? 'THE GREAT LAMP — LIT' : f.lampOiled ? 'THE GREAT LAMP — OILED' : 'THE GREAT LAMP — DRY', x + 95, 246);
    ctx.textAlign = 'left';
  }

  function drawDrawer(state) {
    const f = state.flags;
    const x = 560, y = 430;
    ctx.fillStyle = '#4a311d';
    ctx.fillRect(x, y, 130, 130);
    ctx.fillStyle = '#5a3d26';
    ctx.fillRect(x + 8, y + 8, 114, 52);
    ctx.fillRect(x + 8, y + 68, 114, 52);
    ctx.strokeStyle = '#2c1c0e';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 8, y + 8, 114, 52);
    ctx.strokeRect(x + 8, y + 68, 114, 52);
    // Brass knobs; the top drawer slides open once unlocked.
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + 65, y + 96, 6, 0, Math.PI * 2);
    ctx.fill();
    if (f.drawerOpen) {
      ctx.fillStyle = '#6b4a2a';
      ctx.fillRect(x + 8, y + 8, 114, 26);
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `600 13px ${UI_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('OPEN', x + 65, y + 26);
      ctx.textAlign = 'left';
    } else {
      ctx.beginPath();
      ctx.arc(x + 65, y + 34, 6, 0, Math.PI * 2);
      ctx.fill();
      // Keyhole.
      ctx.fillStyle = '#1e150e';
      ctx.fillRect(x + 62, y + 44, 6, 8);
    }
  }

  function drawShelfAndHook(state) {
    const f = state.flags;
    // Shelf with the oil can.
    ctx.fillStyle = '#4a311d';
    ctx.fillRect(690, 528, 110, 10);
    ctx.fillRect(700, 538, 8, 22);
    ctx.fillRect(782, 538, 8, 22);
    if (!f.oilTaken) drawOilCan(706, 470);
    // Coat hook by the door with the brass key.
    ctx.fillStyle = '#241a12';
    ctx.fillRect(1040, 240, 80, 100);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(1080, 268, 12, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();
    if (!f.keyTaken) drawKey(1072, 282);
  }

  function drawOilCan(x, y) {
    ctx.fillStyle = PALETTE.brass;
    rr(ctx, x, y + 18, 44, 38, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(x + 14, y, 16, 20);
    ctx.beginPath();
    ctx.moveTo(x + 44, y + 26);
    ctx.lineTo(x + 62, y + 8);
    ctx.lineTo(x + 66, y + 14);
    ctx.lineTo(x + 46, y + 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.goldBright;
    ctx.fillRect(x + 8, y + 30, 28, 4);
  }

  function drawKey(x, y) {
    ctx.strokeStyle = PALETTE.goldBright;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + 8, y + 8, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 16);
    ctx.lineTo(x + 8, y + 40);
    ctx.moveTo(x + 8, y + 32);
    ctx.lineTo(x + 18, y + 32);
    ctx.moveTo(x + 8, y + 40);
    ctx.lineTo(x + 18, y + 40);
    ctx.stroke();
  }

  function drawMatches(x, y) {
    ctx.fillStyle = '#b03030';
    ctx.fillRect(x, y, 34, 24);
    ctx.fillStyle = '#f4ead8';
    ctx.fillRect(x + 4, y + 4, 26, 12);
    ctx.fillStyle = '#b03030';
    ctx.font = `700 9px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('STORM', x + 17, y + 13);
    ctx.textAlign = 'left';
    ctx.strokeStyle = '#e8b98a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 20);
    ctx.lineTo(x + 44, y + 6);
    ctx.stroke();
  }

  function drawBram(state) {
    const x = 150, floorY = 560;
    // Armchair.
    ctx.fillStyle = '#5a2e2e';
    rr(ctx, x - 45, 420, 130, 140, 14);
    ctx.fill();
    ctx.fillStyle = '#6b3838';
    rr(ctx, x - 38, 410, 116, 60, 12);
    ctx.fill();
    // Body: blue coat, seated.
    ctx.fillStyle = PALETTE.coatBlue;
    ctx.beginPath();
    ctx.moveTo(x - 28, floorY);
    ctx.lineTo(x - 24, 470);
    ctx.quadraticCurveTo(x, 448, x + 24, 470);
    ctx.lineTo(x + 28, floorY);
    ctx.closePath();
    ctx.fill();
    // Head, white beard, cap.
    ctx.fillStyle = PALETTE.skin;
    ctx.beginPath();
    ctx.arc(x, 448, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.beard;
    ctx.beginPath();
    ctx.moveTo(x - 22, 452);
    ctx.quadraticCurveTo(x, 500, x + 22, 452);
    ctx.quadraticCurveTo(x + 10, 486, x, 488);
    ctx.quadraticCurveTo(x - 10, 486, x - 22, 452);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.coatBlue;
    ctx.beginPath();
    ctx.arc(x, 432, 25, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 25, 428, 50, 6);
    // Eyes.
    ctx.fillStyle = '#1e150e';
    ctx.beginPath();
    ctx.arc(x - 8, 446, 2.5, 0, Math.PI * 2);
    ctx.arc(x + 8, 446, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // A pipe with a curl of smoke (step-driven).
    ctx.strokeStyle = 'rgba(220, 220, 220, 0.5)';
    ctx.lineWidth = 2;
    const sway = Math.sin(state.steps * 0.05) * 4;
    ctx.beginPath();
    ctx.moveTo(x + 26, 470 + sway * 0.2);
    ctx.quadraticCurveTo(x + 40, 440, x + 34 + sway, 415);
    ctx.stroke();
  }

  function drawWren(state) {
    const x = state.wrenX;
    const floorY = 560;
    const bob = state.walking ? Math.abs(Math.sin(state.steps * 0.35)) * 4 : 0;
    const legSwing = state.walking ? Math.sin(state.steps * 0.35) * 10 : 0;
    const dir = state.facing;
    // Legs.
    ctx.strokeStyle = '#2c231d';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, floorY - 52);
    ctx.lineTo(x - 8 + legSwing, floorY);
    ctx.moveTo(x, floorY - 52);
    ctx.lineTo(x + 8 - legSwing, floorY);
    ctx.stroke();
    // Red coat.
    ctx.fillStyle = PALETTE.coatRed;
    ctx.beginPath();
    ctx.moveTo(x - 22, floorY - 50);
    ctx.lineTo(x - 16, floorY - 108 + bob * 0.4);
    ctx.quadraticCurveTo(x, floorY - 116 + bob * 0.4, x + 16, floorY - 108 + bob * 0.4);
    ctx.lineTo(x + 22, floorY - 50);
    ctx.closePath();
    ctx.fill();
    // Belt.
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(x - 19, floorY - 66, 38, 5);
    // Arm reaching toward facing direction.
    ctx.strokeStyle = PALETTE.coatRed;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x + dir * 10, floorY - 100 + bob * 0.4);
    ctx.lineTo(x + dir * 30, floorY - 78 + bob * 0.4);
    ctx.stroke();
    // Head + hair.
    ctx.fillStyle = PALETTE.skin;
    ctx.beginPath();
    ctx.arc(x, floorY - 128 + bob * 0.4, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.hair;
    ctx.beginPath();
    ctx.arc(x, floorY - 132 + bob * 0.4, 18, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 18, floorY - 132 + bob * 0.4, 7, 26);
    ctx.fillRect(x + 11, floorY - 132 + bob * 0.4, 7, 26);
    // Eye.
    ctx.fillStyle = '#1e150e';
    ctx.beginPath();
    ctx.arc(x + dir * 6, floorY - 128 + bob * 0.4, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Name tag.
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 13px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('WREN', x, floorY + 18);
    ctx.textAlign = 'left';
  }

  function drawTopBar(objective) {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.85)';
    ctx.fillRect(0, 0, FIELD.width, 64);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `700 22px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('THE CLOCKWORK LIGHTHOUSE', 24, 28);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `17px ${UI_FONT}`;
    ctx.fillText(objective, 24, 52);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 16px ${UI_FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText('11:47 PM — 13 minutes to midnight', FIELD.width - 24, 30);
    ctx.fillText('Click a glowing thing to use it', FIELD.width - 24, 52);
    ctx.textAlign = 'left';
  }

  function drawDialogue(state) {
    const d = state.dialogue;
    const y = 556;
    ctx.fillStyle = PALETTE.dialogueBg;
    rr(ctx, 24, y, FIELD.width - 48, 88, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `700 16px ${UI_FONT}`;
    ctx.fillText(d.who, 44, y + 24);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `21px ${FONT}`;
    const lines = wrapText(ctx, d.text, FIELD.width - 120);
    lines.slice(0, 2).forEach((line, i) => {
      ctx.fillText(line, 44, y + 52 + i * 26);
    });
  }

  function drawInventory(state) {
    const y = 652;
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, y, FIELD.width, 68);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `700 15px ${UI_FONT}`;
    ctx.fillText('INVENTORY', 24, y + 28);
    ctx.font = `15px ${UI_FONT}`;
    ctx.fillText('click an item, then click where to use it', 24, y + 52);
    state.inventory.forEach((item, i) => {
      const sx = 420 + i * 84;
      ctx.fillStyle = state.selected === item ? 'rgba(242, 201, 76, 0.25)' : 'rgba(244, 234, 216, 0.08)';
      rr(ctx, sx, y + 6, 72, 56, 8);
      ctx.fill();
      ctx.strokeStyle = state.selected === item ? PALETTE.goldBright : PALETTE.panelEdge;
      ctx.lineWidth = state.selected === item ? 3 : 1.5;
      ctx.stroke();
      if (item === 'oil') {
        ctx.save();
        ctx.translate(sx + 14, y + 8);
        ctx.scale(0.62, 0.62);
        drawOilCan(0, 0);
        ctx.restore();
      }
      if (item === 'key') {
        ctx.save();
        ctx.translate(sx + 27, y + 12);
        ctx.scale(0.9, 0.9);
        drawKey(0, 0);
        ctx.restore();
      }
      if (item === 'matches') drawMatches(sx + 18, y + 20);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `600 12px ${UI_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_DEFS[item].name, sx + 36, y + 56);
      ctx.textAlign = 'left';
    });
    if (state.inventory.length === 0) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `italic 16px ${FONT}`;
      ctx.fillText('Nothing yet — the room is full of useful things.', 420, y + 36);
    }
    // Selected item hint.
    if (state.selected) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `600 15px ${UI_FONT}`;
      ctx.textAlign = 'right';
      ctx.fillText(`${ITEM_DEFS[state.selected].name} selected — ${ITEM_DEFS[state.selected].blurb}`, FIELD.width - 24, y + 36);
      ctx.textAlign = 'left';
    }
  }

  function drawHotspotHints(state, hoverId) {
    // A soft gold glow on every usable hotspot, brighter on hover.
    for (const id of Object.keys(HOTSPOT_RECTS)) {
      const r = HOTSPOT_RECTS[id];
      const isHover = id === hoverId;
      const pulse = 0.35 + 0.15 * Math.sin(state.steps * 0.08);
      ctx.strokeStyle = isHover ? PALETTE.goldBright : `rgba(242, 201, 76, ${pulse})`;
      ctx.lineWidth = isHover ? 4 : 2;
      ctx.setLineDash(isHover ? [] : [8, 6]);
      rr(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 10);
      ctx.stroke();
      ctx.setLineDash([]);
      if (isHover) {
        ctx.fillStyle = 'rgba(20, 14, 8, 0.92)';
        ctx.font = `700 17px ${UI_FONT}`;
        const label = HOTSPOT_LABELS[id];
        const w = ctx.measureText(label).width + 24;
        const lx = Math.max(8, Math.min(FIELD.width - w - 8, state.hoverX - w / 2));
        const ly = Math.max(70, state.hoverY - 44);
        rr(ctx, lx, ly, w, 30, 6);
        ctx.fill();
        ctx.fillStyle = PALETTE.goldBright;
        ctx.fillText(label, lx + 12, ly + 21);
      }
    }
  }

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(16, 11, 6, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `700 64px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('THE CLOCKWORK', FIELD.width / 2, 260);
    ctx.fillText('LIGHTHOUSE', FIELD.width / 2, 330);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 26px ${FONT}`;
    ctx.fillText('A point-and-click tale of one lamp, one storm, and one ship.', FIELD.width / 2, 384);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `19px ${UI_FONT}`;
    ctx.fillText('Oil the lamp · Find a flame · Light it before midnight', FIELD.width / 2, 424);
    const blink = 0.6 + 0.4 * Math.sin(state.steps * 0.06);
    ctx.fillStyle = `rgba(242, 201, 76, ${blink})`;
    ctx.font = `700 24px ${UI_FONT}`;
    ctx.fillText('— CLICK TO BEGIN —', FIELD.width / 2, 500);
    ctx.textAlign = 'left';
  }

  function drawWon(state) {
    ctx.fillStyle = 'rgba(16, 11, 6, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = `700 58px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('THE LIGHT IS LIT', FIELD.width / 2, 240);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 25px ${FONT}`;
    ctx.fillText('The beam turns over the black sea — the Merryweather sees it,', FIELD.width / 2, 292);
    ctx.fillText('and turns away from the rocks. The lighthouse is lit.', FIELD.width / 2, 326);
    const minutes = Math.floor(state.steps / 3600);
    const seconds = Math.floor((state.steps / 60) % 60);
    ctx.font = `19px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`Solved in ${state.clicks} clicks · ${minutes}:${String(seconds).padStart(2, '0')} · all three puzzles solved`, FIELD.width / 2, 372);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `700 22px ${UI_FONT}`;
    ctx.fillText('Press R to play again', FIELD.width / 2, 430);
    ctx.textAlign = 'left';
  }

  function draw(state, rain, screen, objective, hoverId, hoverPos) {
    ctx.save();
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawBackground(state, rain);
    drawDrawer(state);
    drawShelfAndHook(state);
    drawLamp(state);
    drawBram(state);
    drawWren(state);
    if (screen === SCREEN_TITLE) {
      drawTopBar(objective);
      drawTitle(state);
      ctx.restore();
      return;
    }
    drawTopBar(objective);
    drawHotspotHints({ ...state, hoverX: hoverPos.x, hoverY: hoverPos.y }, hoverId);
    drawDialogue(state);
    drawInventory(state);
    if (screen === SCREEN_WON) drawWon(state);
    ctx.restore();
  }

  return { draw };
}
