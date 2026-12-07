// render.js — the painting of Mira and the Lantern Road: every backdrop, every
// character by silhouette, the hotspot glow, the dialogue box, the inventory
// strip, the title, the map and the ending. All art is drawn with canvas 2D;
// the game loads no image, font or sound file at all.

import { VIEW, FLOOR_Y, PALETTES, STOP_NAMES, STOP_BLURBS, INVENTORY, DIALOGUE, MAP } from './config.js';
import { ITEMS, NPCS, HOTSPOTS, NPC_SPOTS, TITLE, SUBTITLE, HOW_TO } from './story.js';
import { npcSpots, tally } from './world.js';

// ---- small drawing helpers ----

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function sky(ctx, pal) {
  const g = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  g.addColorStop(0, pal.skyTop);
  g.addColorStop(0.55, pal.skyMid);
  g.addColorStop(1, pal.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, FLOOR_Y);
}

function stars(ctx, time, count, seed) {
  ctx.fillStyle = 'rgba(255,255,240,0.85)';
  let s = seed;
  for (let i = 0; i < count; i += 1) {
    s = (s * 16807) % 2147483647;
    const x = (s % 1280);
    s = (s * 16807) % 2147483647;
    const y = (s % 300);
    s = (s * 16807) % 2147483647;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.7 + (s % 100) / 20));
    ctx.globalAlpha = tw;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function ground(ctx, pal) {
  const g = ctx.createLinearGradient(0, FLOOR_Y, 0, VIEW.height);
  g.addColorStop(0, pal.ground);
  g.addColorStop(1, pal.groundDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, FLOOR_Y, VIEW.width, VIEW.height - FLOOR_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, FLOOR_Y, VIEW.width, 4);
}

function sunOrMoon(ctx, pal, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 3);
  g.addColorStop(0, pal.glow);
  g.addColorStop(0.35, 'rgba(255,200,120,0.35)');
  g.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.glow;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// A house silhouette with lit windows: the town behind every scene.
function rooftops(ctx, pal, baseY, seed, litWindows) {
  let s = seed;
  let x = -20;
  while (x < VIEW.width + 40) {
    s = (s * 16807) % 2147483647;
    const w = 90 + (s % 90);
    s = (s * 16807) % 2147483647;
    const h = 90 + (s % 130);
    ctx.fillStyle = '#241a2e';
    ctx.fillRect(x, baseY - h, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 8, baseY - h);
    ctx.lineTo(x + w / 2, baseY - h - 42);
    ctx.lineTo(x + w + 8, baseY - h);
    ctx.closePath();
    ctx.fillStyle = '#1a1224';
    ctx.fill();
    // Lit windows: warm squares in the dark houses.
    for (let wx = x + 14; wx < x + w - 18; wx += 34) {
      for (let wy = baseY - h + 22; wy < baseY - 18; wy += 40) {
        s = (s * 16807) % 2147483647;
        if (s % 100 < litWindows) {
          ctx.fillStyle = 'rgba(255,190,90,0.9)';
          ctx.fillRect(wx, wy, 14, 18);
        }
      }
    }
    x += w + 14;
  }
}

// Fireflies / embers drifting over the scene, seeded so a frame is stable.
function motes(ctx, time, count, seed, color) {
  let s = seed;
  ctx.fillStyle = color;
  for (let i = 0; i < count; i += 1) {
    s = (s * 16807) % 2147483647;
    const x = (s % 1280) + Math.sin(time * 0.5 + i) * 12;
    s = (s * 16807) % 2147483647;
    const y = 120 + (s % 420) + Math.cos(time * 0.4 + i * 2) * 10;
    ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(time + i));
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---- characters, drawn by silhouette ----

// Mira: a small keeper in a hooded cloak, lantern in hand, read by silhouette.
export function drawMira(ctx, x, y, facing, walking, time) {
  const bob = walking ? Math.sin(time * 10) * 2 : 0;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing, 1);
  // cloak
  ctx.fillStyle = '#5a2e4a';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.quadraticCurveTo(-18, -52, -8, -62);
  ctx.lineTo(8, -62);
  ctx.quadraticCurveTo(18, -52, 14, 0);
  ctx.closePath();
  ctx.fill();
  // hood + face
  ctx.fillStyle = '#5a2e4a';
  ctx.beginPath();
  ctx.arc(0, -68, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(4, -67, 8, 0, Math.PI * 2);
  ctx.fill();
  // scarf
  ctx.fillStyle = '#ffb347';
  ctx.fillRect(-10, -56, 20, 6);
  // lantern arm
  ctx.strokeStyle = '#f2c9a0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(6, -46);
  ctx.lineTo(20, -30);
  ctx.stroke();
  // little lantern, glowing
  const g = ctx.createRadialGradient(22, -24, 2, 22, -24, 22);
  g.addColorStop(0, 'rgba(255,220,140,0.95)');
  g.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(22, -24, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(17, -32, 10, 16);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(19, -30, 6, 12);
  ctx.restore();
}

function drawNpc(ctx, id, x, y, time, lit) {
  ctx.save();
  ctx.translate(x, y);
  switch (id) {
    case 'odra': { // baker: round, apron, flour-dusted bun
      ctx.fillStyle = '#7a4a3a';
      ctx.beginPath(); ctx.arc(0, -52, 16, 0, Math.PI * 2); ctx.fill(); // head
      ctx.fillStyle = '#e8dcc8';
      ctx.beginPath(); ctx.arc(0, -58, 15, Math.PI, 0); ctx.fill(); // hair bun
      ctx.fillStyle = '#c98a5a';
      ctx.beginPath(); ctx.moveTo(-20, 0); ctx.quadraticCurveTo(-24, -40, -10, -44);
      ctx.lineTo(10, -44); ctx.quadraticCurveTo(24, -40, 20, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f2ead8';
      ctx.fillRect(-12, -38, 24, 30); // apron
      break;
    }
    case 'pip': { // cat: low, curled, amber eye
      ctx.fillStyle = '#2e2a33';
      ctx.beginPath(); ctx.ellipse(0, -8, 22, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(18, -18, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(12, -26); ctx.lineTo(14, -34); ctx.lineTo(18, -26); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(20, -26); ctx.lineTo(23, -34); ctx.lineTo(26, -25); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.arc(20, -18, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2e2a33'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-20, -6); ctx.quadraticCurveTo(-34, -20, -26, -30); ctx.stroke();
      break;
    }
    case 'nan': { // flower-seller: shawl, basket of white petals
      ctx.fillStyle = '#4a5a7a';
      ctx.beginPath(); ctx.moveTo(-16, 0); ctx.quadraticCurveTo(-20, -46, -8, -54);
      ctx.lineTo(8, -54); ctx.quadraticCurveTo(20, -46, 16, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d8b89a';
      ctx.beginPath(); ctx.arc(0, -60, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7a5a8a';
      ctx.beginPath(); ctx.arc(0, -66, 12, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#8a6a4a';
      ctx.fillRect(14, -34, 16, 12); // basket
      ctx.fillStyle = '#f2f2e8';
      ctx.beginPath(); ctx.arc(18, -38, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(25, -38, 4, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'bram': { // ferryman: tall, flat cap, pole
      ctx.fillStyle = '#3a4a5a';
      ctx.beginPath(); ctx.moveTo(-15, 0); ctx.quadraticCurveTo(-18, -56, -8, -64);
      ctx.lineTo(8, -64); ctx.quadraticCurveTo(18, -56, 15, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d8b89a';
      ctx.beginPath(); ctx.arc(0, -70, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2a3442';
      ctx.fillRect(-12, -80, 24, 6); // cap
      ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(20, -10); ctx.lineTo(26, -84); ctx.stroke();
      break;
    }
    case 'wren': { // fisher-girl: small, red scarf, rod
      ctx.fillStyle = '#4a6a4a';
      ctx.beginPath(); ctx.moveTo(-11, 0); ctx.quadraticCurveTo(-14, -38, -6, -44);
      ctx.lineTo(6, -44); ctx.quadraticCurveTo(14, -38, 11, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e8c9a0';
      ctx.beginPath(); ctx.arc(0, -50, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c94a3a';
      ctx.fillRect(-9, -42, 18, 5); // scarf
      ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(10, -30); ctx.lineTo(34, -64); ctx.stroke();
      break;
    }
    case 'gull': { // old gull on a post
      ctx.fillStyle = '#e8e8e0';
      ctx.beginPath(); ctx.ellipse(0, -16, 16, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(12, -26, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8a13a';
      ctx.beginPath(); ctx.moveTo(18, -27); ctx.lineTo(26, -25); ctx.lineTo(18, -23); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#222';
      ctx.beginPath(); ctx.arc(14, -28, 1.8, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'ansel': { // old keeper: long coat, white beard, staff
      ctx.fillStyle = '#5a4a6a';
      ctx.beginPath(); ctx.moveTo(-16, 0); ctx.quadraticCurveTo(-20, -58, -8, -66);
      ctx.lineTo(8, -66); ctx.quadraticCurveTo(20, -58, 16, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e8dcc8';
      ctx.beginPath(); ctx.arc(0, -72, 11, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-9, -68); ctx.quadraticCurveTo(0, -48, 9, -68); ctx.closePath(); ctx.fill(); // beard
      ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-20, -6); ctx.lineTo(-24, -80); ctx.stroke();
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath(); ctx.arc(-24, -82, 5, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'selene': { // hooded passenger: dark cloak, one silver clasp
      ctx.fillStyle = '#1e1a2e';
      ctx.beginPath(); ctx.moveTo(-17, 0); ctx.quadraticCurveTo(-22, -58, -9, -70);
      ctx.lineTo(9, -70); ctx.quadraticCurveTo(22, -58, 17, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0e0c1a';
      ctx.beginPath(); ctx.arc(0, -74, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9c9d8';
      ctx.beginPath(); ctx.arc(0, -74, 4, 0, Math.PI * 2); ctx.fill(); // clasp glint
      if (lit) { // the reveal: her lantern already burns
        const g = ctx.createRadialGradient(20, -30, 2, 20, -30, 26);
        g.addColorStop(0, 'rgba(255,220,140,0.9)');
        g.addColorStop(1, 'rgba(255,220,140,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(20, -30, 26, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'moth': { // pale moth, wings beating slowly
      const flap = Math.sin(time * 6) * 0.5;
      ctx.fillStyle = '#e8e0c8';
      ctx.save(); ctx.translate(0, -10); ctx.rotate(-0.4 - flap * 0.3);
      ctx.beginPath(); ctx.ellipse(-7, 0, 9, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(0, -10); ctx.rotate(0.4 + flap * 0.3);
      ctx.beginPath(); ctx.ellipse(7, 0, 9, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#8a7a5a';
      ctx.fillRect(-2, -14, 4, 12);
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

// ---- scene paintings ----

function paintMarket(ctx, world) {
  const pal = PALETTES.market;
  sky(ctx, pal);
  sunOrMoon(ctx, pal, 1160, 110, 30); // top-right, clear of the dialogue box
  stars(ctx, world.time, 40, 7);
  rooftops(ctx, pal, FLOOR_Y, 11, 55);
  ground(ctx, pal);
  motes(ctx, world.time, 16, 21, 'rgba(255,200,120,0.8)');
  // bakery stall with striped awning
  ctx.fillStyle = '#6a3a2a';
  ctx.fillRect(300, 470, 210, 170);
  ctx.fillStyle = '#e8dcc8';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(300 + i * 35, 440, 18, 34);
  ctx.fillStyle = '#c94a3a';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(317 + i * 35, 440, 17, 34);
  ctx.fillStyle = '#ffb347';
  ctx.fillRect(330, 540, 150, 10); // bread shelf glow
  if (world.flags.odraHelped) { // her stall lamp, lit in thanks
    const g = ctx.createRadialGradient(400, 480, 4, 400, 480, 60);
    g.addColorStop(0, 'rgba(255,220,140,0.9)');
    g.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(400, 480, 60, 0, Math.PI * 2); ctx.fill();
  }
  // flower cart
  ctx.fillStyle = '#4a3a5a';
  ctx.fillRect(560, 540, 180, 70);
  ctx.fillStyle = '#f2f2e8';
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath(); ctx.arc(580 + i * 22, 530, 9, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#c98ad8';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath(); ctx.arc(592 + i * 26, 516, 7, 0, Math.PI * 2); ctx.fill();
  }
  // crates
  ctx.fillStyle = '#7a5a3a';
  ctx.fillRect(90, 540, 70, 60);
  ctx.fillRect(160, 540, 70, 60);
  ctx.fillRect(125, 480, 70, 60);
  ctx.strokeStyle = '#5a4028'; ctx.lineWidth = 3;
  ctx.strokeRect(90, 540, 70, 60); ctx.strokeRect(160, 540, 70, 60); ctx.strokeRect(125, 480, 70, 60);
  if (!world.flags.ribbonFound) {
    ctx.fillStyle = '#c92a3a';
    ctx.fillRect(150, 528, 26, 8); // the ribbon winking between slats
  }
  // dry fountain
  ctx.fillStyle = '#5a5a6a';
  ctx.beginPath(); ctx.ellipse(905, 600, 90, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a4a5a';
  ctx.fillRect(895, 500, 20, 100);
  ctx.beginPath(); ctx.ellipse(905, 500, 46, 12, 0, 0, Math.PI * 2); ctx.fill();
  // road east
  ctx.fillStyle = '#3a2a1e';
  ctx.beginPath(); ctx.moveTo(1060, FLOOR_Y); ctx.lineTo(1210, FLOOR_Y); ctx.lineTo(1280, 700); ctx.lineTo(1280, 800); ctx.lineTo(1040, 800); ctx.closePath(); ctx.fill();
}

function paintDock(ctx, world) {
  const pal = PALETTES.dock;
  sky(ctx, pal);
  sunOrMoon(ctx, pal, 80, 110, 24); // top-left, clear of the dialogue box
  stars(ctx, world.time, 70, 13);
  // river: dark water with a moon path
  ctx.fillStyle = '#16283e';
  ctx.fillRect(0, 520, VIEW.width, 120);
  ctx.fillStyle = 'rgba(191,233,255,0.25)';
  for (let i = 0; i < 5; i += 1) {
    const w = 120 - i * 16;
    ctx.fillRect(220 - w / 2, 540 + i * 18, w, 4);
  }
  ground(ctx, pal);
  // the dock lamp post
  ctx.fillStyle = '#2a2a33';
  ctx.fillRect(196, 360, 12, 280);
  ctx.fillStyle = '#3a3a44';
  ctx.fillRect(180, 330, 44, 30);
  if (world.lampGreen) {
    const g = ctx.createRadialGradient(202, 345, 4, 202, 345, 130);
    g.addColorStop(0, 'rgba(120,255,170,0.95)');
    g.addColorStop(1, 'rgba(120,255,170,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(202, 345, 130, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7dffb0';
  } else if (world.flags.lampOiled) {
    ctx.fillStyle = '#ffd98a';
  } else {
    ctx.fillStyle = '#4a4a55';
  }
  ctx.fillRect(190, 336, 24, 18);
  // loose boards
  ctx.fillStyle = '#6a4a2e';
  ctx.fillRect(380, 560, 190, 80);
  ctx.strokeStyle = '#4a3018'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) ctx.strokeRect(380 + i * 48, 560, 48, 80);
  if (!world.flags.hookFound) {
    ctx.fillStyle = '#d8b25a';
    ctx.beginPath(); ctx.arc(470, 600, 6, 0, Math.PI * 2); ctx.fill(); // brass glint
  }
  // ferry
  ctx.fillStyle = '#3a2a20';
  ctx.beginPath(); ctx.moveTo(640, 600); ctx.lineTo(900, 600); ctx.lineTo(870, 640); ctx.lineTo(670, 640); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(700, 520, 140, 80);
  ctx.fillStyle = '#7a5a3a';
  ctx.beginPath(); ctx.moveTo(700, 520); ctx.lineTo(770, 470); ctx.lineTo(840, 520); ctx.closePath(); ctx.fill();
  // salt barrels
  ctx.fillStyle = '#7a5a3a';
  ctx.beginPath(); ctx.ellipse(1000, 580, 34, 44, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(1075, 580, 34, 44, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a3018'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(1000, 580, 34, 44, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(1075, 580, 34, 44, 0, 0, Math.PI * 2); ctx.stroke();
  motes(ctx, world.time, 10, 31, 'rgba(191,233,255,0.7)');
}

function paintLoft(ctx, world) {
  const pal = PALETTES.loft;
  sky(ctx, pal);
  stars(ctx, world.time, 30, 17);
  // the loft interior: timber beams and the east window
  ctx.fillStyle = '#33241c';
  ctx.fillRect(0, 0, VIEW.width, FLOOR_Y);
  ctx.fillStyle = '#453322';
  for (let i = 0; i < 7; i += 1) ctx.fillRect(i * 200 - 10, 0, 20, FLOOR_Y);
  // east window: dawn thinning the sky
  const wg = ctx.createLinearGradient(800, 300, 1000, 540);
  wg.addColorStop(0, '#e08a5a');
  wg.addColorStop(1, '#7a4a6e');
  ctx.fillStyle = wg;
  ctx.fillRect(800, 300, 200, 240);
  ctx.strokeStyle = '#2a1e16'; ctx.lineWidth = 8;
  ctx.strokeRect(800, 300, 200, 240);
  ctx.beginPath(); ctx.moveTo(900, 300); ctx.lineTo(900, 540); ctx.moveTo(800, 420); ctx.lineTo(1000, 420); ctx.stroke();
  ground(ctx, pal);
  // mixing table with the brass bowl
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(120, 560, 220, 16);
  ctx.fillRect(140, 576, 14, 64);
  ctx.fillRect(306, 576, 14, 64);
  ctx.fillStyle = '#c9a13a';
  ctx.beginPath(); ctx.ellipse(230, 552, 52, 18, 0, 0, Math.PI * 2); ctx.fill();
  if (world.bowl.length > 0) {
    const colors = { spice: '#c96a2a', petal: '#e8f2e8', salt: '#f2f2f2' };
    world.bowl.forEach((ing, i) => {
      ctx.fillStyle = colors[ing] || '#fff';
      ctx.beginPath(); ctx.arc(210 + i * 20, 548, 7, 0, Math.PI * 2); ctx.fill();
    });
  }
  // the great lantern: tall, brass, dark until lit
  ctx.fillStyle = '#3a2a1e';
  ctx.fillRect(620, 240, 40, 400);
  ctx.fillStyle = '#6a5228';
  ctx.fillRect(600, 220, 80, 30);
  ctx.fillRect(600, 600, 80, 30);
  if (world.greatLit) {
    const g = ctx.createRadialGradient(640, 420, 10, 640, 420, 260);
    g.addColorStop(0, 'rgba(255,220,140,0.95)');
    g.addColorStop(0.4, 'rgba(255,180,90,0.35)');
    g.addColorStop(1, 'rgba(255,180,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(640, 420, 260, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9b0';
  } else {
    ctx.fillStyle = '#2a2018';
  }
  ctx.fillRect(612, 260, 56, 330);
  // Ansel's chair
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(1030, 500, 130, 14);
  ctx.fillRect(1030, 514, 12, 126);
  ctx.fillRect(1148, 514, 12, 126);
  ctx.fillRect(1030, 460, 12, 54);
  motes(ctx, world.time, 12, 41, 'rgba(255,220,140,0.7)');
}

// ---- hotspot glow, cursor hints, labels ----

function paintHotspots(ctx, world) {
  const spots = HOTSPOTS[world.scene];
  for (const h of spots) {
    // Every hotspot carries a small pulsing marker, so the spots that answer
    // a click read as usable even before the cursor reaches them.
    const pulse = 0.55 + 0.35 * Math.sin(world.time * 2.4 + h.x);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(h.x + h.w / 2, h.y + 14, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = pulse * 0.4;
    ctx.beginPath();
    ctx.arc(h.x + h.w / 2, h.y + 14, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const hovered = world.hovered && world.hovered.kind === 'hotspot' && world.hovered.id === h.id;
    const focused = world.focused && world.focused.kind === 'hotspot' && world.focused.id === h.id;
    if (!hovered && !focused) continue;
    ctx.save();
    ctx.strokeStyle = hovered ? 'rgba(255,217,138,0.95)' : 'rgba(255,217,138,0.55)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -world.time * 20;
    roundRect(ctx, h.x, h.y, h.w, h.h, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    // the label the cursor earns
    ctx.font = 'bold 15px Georgia, serif';
    const label = `${h.label} — ${h.verb}`;
    const w = ctx.measureText(label).width + 20;
    const lx = Math.max(8, Math.min(VIEW.width - w - 8, h.x + h.w / 2 - w / 2));
    const ly = Math.max(8, h.y - 34);
    ctx.fillStyle = 'rgba(20,14,24,0.88)';
    roundRect(ctx, lx, ly, w, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(label, lx + 10, ly + 18);
    ctx.restore();
  }
}

function paintNpcLabels(ctx, world) {
  for (const [id, pos] of Object.entries(npcSpots(world.scene))) {
    const hovered = world.hovered && world.hovered.kind === 'npc' && world.hovered.id === id;
    if (!hovered) continue;
    ctx.font = 'bold 15px Georgia, serif';
    const label = `${NPCS[id].name} — talk`;
    const w = ctx.measureText(label).width + 20;
    const lx = Math.max(8, Math.min(VIEW.width - w - 8, pos[0] - w / 2));
    const ly = Math.max(8, pos[1] - 118);
    ctx.fillStyle = 'rgba(20,14,24,0.88)';
    roundRect(ctx, lx, ly, w, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(label, lx + 10, ly + 18);
    ctx.strokeStyle = 'rgba(255,217,138,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pos[0], pos[1] - 40, 34, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// ---- dialogue box, inventory strip, top bar ----

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function paintDialogue(ctx, world) {
  if (!world.dialogue) return;
  const { x, y, width, height } = DIALOGUE;
  ctx.fillStyle = 'rgba(16,10,20,0.92)';
  roundRect(ctx, x, y, width, height, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, width, height, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(world.dialogue.speaker, x + 20, y + 26);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, world.dialogue.text, width - 40);
  lines.slice(0, 4).forEach((line, i) => ctx.fillText(line, x + 20, y + 54 + i * 24));
}

function itemGlyph(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  switch (id) {
    case 'oil':
      ctx.fillStyle = '#c98a2a';
      ctx.fillRect(-8, -12, 16, 24);
      ctx.fillStyle = '#ffd98a';
      ctx.fillRect(-5, -8, 10, 16);
      ctx.fillStyle = '#8a5a1a';
      ctx.fillRect(-3, -18, 6, 8);
      break;
    case 'flint':
      ctx.fillStyle = '#8a8a92';
      ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(-4, -12); ctx.lineTo(8, -10); ctx.lineTo(12, 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath(); ctx.arc(8, -14, 3, 0, Math.PI * 2); ctx.fill();
      break;
    case 'ribbon':
      ctx.fillStyle = '#c92a3a';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, -10); ctx.lineTo(-14, 10); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, -10); ctx.lineTo(14, 10); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
      break;
    case 'spice':
      ctx.fillStyle = '#c96a2a';
      ctx.beginPath(); ctx.arc(-4, 2, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(5, -2, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a4a1a';
      ctx.beginPath(); ctx.arc(0, 6, 5, 0, Math.PI * 2); ctx.fill();
      break;
    case 'petal':
      ctx.fillStyle = '#f2f2e8';
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 8, Math.sin(a) * 8, 7, 4, a, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#bfe9a0';
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
      break;
    case 'hook':
      ctx.strokeStyle = '#d8b25a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 2, 10, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, -4); ctx.stroke();
      break;
    case 'salt':
      ctx.fillStyle = '#f2f2f2';
      ctx.beginPath(); ctx.arc(-6, 4, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(4, 2, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -6, 5, 0, Math.PI * 2); ctx.fill();
      break;
    case 'blend':
      ctx.fillStyle = '#e8a13a';
      ctx.beginPath(); ctx.arc(0, 4, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe9b0';
      ctx.beginPath(); ctx.arc(0, 2, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-8, -12); ctx.lineTo(8, -12); ctx.stroke();
      break;
    default:
      break;
  }
  ctx.restore();
}

function paintInventory(ctx, world) {
  const { x, y, slot, gap } = INVENTORY;
  ctx.fillStyle = 'rgba(16,10,20,0.9)';
  roundRect(ctx, 12, y - 12, VIEW.width - 24, slot + 24, 12);
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('INVENTORY', x + 4, y + 14);
  world.inventory.forEach((id, i) => {
    const sx = x + 130 + i * (slot + gap);
    const selected = world.selected === id;
    ctx.fillStyle = selected ? 'rgba(255,179,71,0.35)' : 'rgba(255,255,255,0.08)';
    roundRect(ctx, sx, y, slot, slot, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffb347' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = selected ? 3 : 1;
    roundRect(ctx, sx, y, slot, slot, 8);
    ctx.stroke();
    itemGlyph(ctx, id, sx + slot / 2, y + slot / 2);
    if (world.hovered && world.hovered.kind === 'item' && world.hovered.id === id) {
      ctx.font = '13px Georgia, serif';
      ctx.fillStyle = '#ffd98a';
      ctx.fillText(ITEMS[id].name, sx, y - 6);
    }
  });
  // hint line on the right
  ctx.fillStyle = 'rgba(242,234,216,0.75)';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click an item, then a glowing spot, to use it  ·  M map  ·  H help', VIEW.width - 28, y + slot / 2 + 5);
  ctx.textAlign = 'left';
}

function paintTopBar(ctx, world) {
  ctx.fillStyle = 'rgba(16,10,20,0.85)';
  ctx.fillRect(0, 0, VIEW.width, 44);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(TITLE, 20, 28);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(STOP_NAMES[world.scene], 420, 28);
  const t = tally(world);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`Lanterns lit ${t.lanterns}/3   ·   Kindnesses ${t.kindnesses}/2`, VIEW.width - 20, 28);
  ctx.textAlign = 'left';
}

// ---- screens ----

function paintTitle(ctx, world) {
  const pal = PALETTES.market;
  sky(ctx, pal);
  sunOrMoon(ctx, pal, 1020, 150, 34);
  stars(ctx, world.time, 50, 7);
  rooftops(ctx, pal, FLOOR_Y, 11, 55);
  ground(ctx, pal);
  motes(ctx, world.time, 16, 21, 'rgba(255,200,120,0.8)');
  drawMira(ctx, 640, FLOOR_Y, 1, false, world.time);
  ctx.fillStyle = 'rgba(16,10,20,0.72)';
  roundRect(ctx, 240, 150, 800, 260, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 2;
  roundRect(ctx, 240, 150, 800, 260, 16);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(TITLE, 640, 230);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '20px Georgia, serif';
  ctx.fillText(SUBTITLE, 640, 272);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = 'rgba(242,234,216,0.9)';
  ctx.fillText('A night on the Lantern Road: light three lamps, keep every', 640, 318);
  ctx.fillText('kindness, and find the critic hiding among the passengers.', 640, 344);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('Click to begin', 640, 388);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(242,234,216,0.8)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(HOW_TO, 240, 440);
}

function paintMap(ctx, world) {
  const { x, y, width, height } = MAP;
  ctx.fillStyle = 'rgba(10,8,14,0.82)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#241a2e';
  roundRect(ctx, x, y, width, height, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, width, height, 16);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Lantern Road', x + width / 2, y + 44);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#f2ead8';
  ctx.fillText('Three stops, one night, one dawn. Click a lit stop to travel back.', x + width / 2, y + 72);
  // the road
  ctx.strokeStyle = '#8a6a4a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 90, y + 300);
  ctx.quadraticCurveTo(x + width / 2, y + 150, x + width - 90, y + 300);
  ctx.stroke();
  const stops = [
    { scene: 'market', sx: x + 90, label: 'Tallowmere Market' },
    { scene: 'dock', sx: x + width / 2, label: 'Ferry Dock' },
    { scene: 'loft', sx: x + width - 90, label: 'The Lantern Loft' },
  ];
  const lit = { market: world.flags.odraHelped || world.scene !== 'market', dock: world.lampGreen, loft: world.greatLit };
  stops.forEach((s) => {
    const sy = s.scene === 'dock' ? y + 190 : y + 300;
    ctx.fillStyle = lit[s.scene] ? '#ffd98a' : '#5a4a6a';
    ctx.beginPath(); ctx.arc(s.sx, sy, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241a2e';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(s.scene === 'market' ? '1' : s.scene === 'dock' ? '2' : '3', s.sx, sy + 7);
    ctx.fillStyle = world.scene === s.scene ? '#ffb347' : '#f2ead8';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(s.label, s.sx, sy + 52);
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = 'rgba(242,234,216,0.75)';
    ctx.fillText(lit[s.scene] ? 'lamp lit' : 'lamp dark', s.sx, sy + 74);
  });
  const t = tally(world);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#f2ead8';
  ctx.fillText(`Lanterns lit ${t.lanterns}/3 · Kindnesses kept ${t.kindnesses}/2 · Bowl: ${t.bowl.join(', ') || 'empty'}`, x + width / 2, y + height - 30);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(242,234,216,0.8)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Press M or click anywhere to close the map.', x + 24, y + height - 60);
}

function paintHelp(ctx) {
  ctx.fillStyle = 'rgba(10,8,14,0.88)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#241a2e';
  roundRect(ctx, 340, 180, 600, 380, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 2;
  roundRect(ctx, 340, 180, 600, 380, 16);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('How to play', 380, 230);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '17px Georgia, serif';
  const lines = [
    '• Click a glowing spot: Mira walks there and acts.',
    '• Click a person to talk. People remember what you did.',
    '• Click an inventory item, then a spot, to use it.',
    '• The dock lamp needs oil, a moonpetal, then flint.',
    '• The great lantern needs spice, petal, salt — in that order.',
    '• Keys: Tab cycles spots, Enter acts, M map, H help, Esc closes.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 380, 272 + i * 34));
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('Click anywhere to close.', 380, 520);
}

function paintEnding(ctx, world) {
  const pal = PALETTES.loft;
  sky(ctx, pal);
  sunOrMoon(ctx, pal, 1050, 130, 40); // clear of the dawn panel
  rooftops(ctx, pal, FLOOR_Y, 11, 90);
  ground(ctx, pal);
  motes(ctx, world.time, 24, 41, 'rgba(255,220,140,0.9)');
  drawMira(ctx, 520, FLOOR_Y, 1, false, world.time);
  drawNpc(ctx, 'selene', 740, FLOOR_Y, world.time, true);
  ctx.fillStyle = 'rgba(16,10,20,0.94)';
  roundRect(ctx, 190, 120, 900, 300, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 2;
  roundRect(ctx, 190, 120, 900, 300, 16);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Dawn on the Lantern Road', 640, 180);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '19px Georgia, serif';
  const t = tally(world);
  ctx.fillText(`Lanterns lit ${t.lanterns}/3  ·  Kindnesses kept ${t.kindnesses}/2`, 640, 224);
  ctx.font = '18px Georgia, serif';
  const words = world.dialogue ? world.dialogue.text.split(' ') : [];
  let line = '';
  let ly = 268;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > 820 && line) {
      ctx.fillText(line, 640, ly);
      ly += 28;
      line = word;
    } else line = test;
  }
  if (line) ctx.fillText(line, 640, ly);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Click to play again', 640, 388);
  ctx.textAlign = 'left';
}

// ---- the frame ----

/** Paint one whole frame of the game onto `ctx`. */
export function render(ctx, world) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (world.screen === 'title') { paintTitle(ctx, world); return; }
  if (world.screen === 'ending') { paintEnding(ctx, world); return; }
  const painters = { market: paintMarket, dock: paintDock, loft: paintLoft };
  (painters[world.scene] || paintMarket)(ctx, world);
  // NPCs stand in their spots
  for (const [id, pos] of Object.entries(npcSpots(world.scene))) {
    drawNpc(ctx, id, pos[0], pos[1], world.time, id === 'selene' && world.greatLit);
  }
  // Mira walks the floor
  drawMira(ctx, world.mira.x, world.mira.y, world.mira.facing, world.mira.walking, world.time);
  paintHotspots(ctx, world);
  paintNpcLabels(ctx, world);
  paintTopBar(ctx, world);
  paintDialogue(ctx, world);
  paintInventory(ctx, world);
  if (world.screen === 'map') paintMap(ctx, world);
  if (world.screen === 'help') paintHelp(ctx);
}
