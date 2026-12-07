// input.js — the hands of Mira and the Lantern Road: mouse hover and clicks,
// the walk-then-act queue (Mira walks to a spot before she uses it), the
// inventory arming, and the keyboard (Tab cycles, Enter acts, M map, H help).

import { VIEW, INVENTORY } from './config.js';
import { HOTSPOTS, ITEMS } from './story.js';
import { npcSpots, actOnHotspot, talkTo, travelTo, newWorld, focusables } from './world.js';

const CURSORS = { look: 'help', talk: 'pointer', use: 'cell', walk: 'default', item: 'pointer' };

/** Convert a mouse event on the canvas to game coordinates (the canvas is scaled to fit). */
export function eventPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

/** What is under the point: an inventory item, a hotspot, an NPC, or the ground. */
export function pickAt(world, x, y) {
  if (world.screen !== 'play') return null;
  const { x: ix, y: iy, slot, gap } = INVENTORY;
  for (let i = 0; i < world.inventory.length; i += 1) {
    const sx = ix + 130 + i * (slot + gap);
    if (x >= sx && x <= sx + slot && y >= iy && y <= iy + slot) {
      return { kind: 'item', id: world.inventory[i] };
    }
  }
  for (const h of HOTSPOTS[world.scene]) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      return { kind: 'hotspot', id: h.id, x: h.x + h.w / 2, y: h.y + h.h / 2 };
    }
  }
  for (const [id, pos] of Object.entries(npcSpots(world.scene))) {
    if (Math.hypot(x - pos[0], y - (pos[1] - 40)) < 48) {
      return { kind: 'npc', id, x: pos[0], y: pos[1] - 40 };
    }
  }
  return { kind: 'ground', x, y };
}

/** The input state main.js keeps beside the world: the queued action. */
export function newInput() {
  return { pending: null, keys: {} };
}

/** Hover: remember what is under the cursor and set the cursor that answers it. */
export function onHover(canvas, world, input, x, y) {
  const picked = pickAt(world, x, y);
  if (!picked) { world.hovered = null; canvas.style.cursor = 'default'; return; }
  if (picked.kind === 'item') {
    world.hovered = picked;
    canvas.style.cursor = CURSORS.item;
    return;
  }
  if (picked.kind === 'hotspot') {
    const h = HOTSPOTS[world.scene].find((s) => s.id === picked.id);
    world.hovered = picked;
    canvas.style.cursor = world.selected ? CURSORS.use : (CURSORS[h.verb] || 'default');
    return;
  }
  if (picked.kind === 'npc') {
    world.hovered = picked;
    canvas.style.cursor = CURSORS.talk;
    return;
  }
  world.hovered = null;
  canvas.style.cursor = CURSORS.walk;
}

/** Queue walking to a spot and then acting there, with the armed item. */
function queueAction(world, input, target) {
  const usedItem = world.selected;
  input.pending = { ...target, usedItem };
  world.mira.targetX = target.x;
  world.selected = null;
}

/** Click: what a click at game coordinates does, by screen. Returns a fresh world on restart. */
export function onClick(world, input, x, y) {
  if (world.screen === 'title') {
    world.screen = 'play';
    return null;
  }
  if (world.screen === 'ending') {
    const fresh = newWorld();
    fresh.screen = 'play';
    return fresh;
  }
  if (world.screen === 'help') { world.screen = 'play'; return null; }
  if (world.screen === 'map') {
    // Clicking a lit stop travels back along the road.
    const stops = [
      { scene: 'market', cx: 290 + 90, cy: 130 + 300 },
      { scene: 'dock', cx: 290 + 350, cy: 130 + 190 },
      { scene: 'loft', cx: 290 + 610, cy: 130 + 300 },
    ];
    for (const s of stops) {
      if (Math.hypot(x - s.cx, y - s.cy) < 40) {
        const visited = s.scene === 'market' || !!world.flags[`visited_${s.scene}`] || world.scene === s.scene;
        if (visited && s.scene !== world.scene) travelTo(world, s.scene);
        world.screen = 'play';
        return null;
      }
    }
    world.screen = 'play';
    return null;
  }
  const picked = pickAt(world, x, y);
  if (!picked) return null;
  if (picked.kind === 'item') {
    world.selected = world.selected === picked.id ? null : picked.id;
    return null;
  }
  if (picked.kind === 'ground') {
    input.pending = null;
    world.mira.targetX = Math.max(40, Math.min(VIEW.width - 40, picked.x));
    return null;
  }
  if (picked.kind === 'hotspot') {
    queueAction(world, input, { kind: 'hotspot', id: picked.id, x: picked.x });
    return null;
  }
  if (picked.kind === 'npc') {
    queueAction(world, input, { kind: 'npc', id: picked.id, x: picked.x });
    return null;
  }
  return null;
}

/** Each frame: when Mira has arrived, do the queued action. */
export function updateInput(world, input) {
  if (!input.pending) return;
  if (world.mira.targetX !== null) return; // still walking
  const action = input.pending;
  input.pending = null;
  if (action.kind === 'hotspot') actOnHotspot(world, action.id, action.usedItem);
  else if (action.kind === 'npc') talkTo(world, action.id, action.usedItem);
}

/** Keyboard play: Tab cycles spots, Enter acts, M map, H help, Esc closes. */
export function onKey(world, input, key) {
  if (key === 'Escape') {
    if (world.screen === 'map' || world.screen === 'help') { world.screen = 'play'; return; }
    world.selected = null;
    input.pending = null;
    return;
  }
  if (world.screen === 'title' && (key === 'Enter' || key === ' ')) { world.screen = 'play'; return; }
  if (world.screen === 'ending' && key === 'Enter') return; // click to play again
  if (key === 'm' || key === 'M') {
    if (world.screen === 'play') world.screen = 'map';
    else if (world.screen === 'map') world.screen = 'play';
    return;
  }
  if (key === 'h' || key === 'H') {
    if (world.screen === 'play') world.screen = 'help';
    else if (world.screen === 'help') world.screen = 'play';
    return;
  }
  if (world.screen !== 'play') return;
  if (key === 'Tab') {
    const spots = focusables(world);
    if (spots.length === 0) return;
    world.keyboardFocus = (world.keyboardFocus + 1) % spots.length;
    const spot = spots[world.keyboardFocus];
    world.focused = spot;
    world.hovered = spot;
    return;
  }
  if (key === 'Enter') {
    const spot = world.focused || focusables(world)[world.keyboardFocus];
    if (!spot) return;
    queueAction(world, input, { kind: spot.kind, id: spot.id, x: spot.x });
    return;
  }
  if (key === 'ArrowLeft') {
    input.pending = null;
    world.mira.targetX = Math.max(40, world.mira.x - 120);
    return;
  }
  if (key === 'ArrowRight') {
    input.pending = null;
    world.mira.targetX = Math.min(VIEW.width - 40, world.mira.x + 120);
    return;
  }
  const slot = parseInt(key, 10);
  if (slot >= 1 && slot <= world.inventory.length) {
    const id = world.inventory[slot - 1];
    world.selected = world.selected === id ? null : id;
  }
}

/** The name of the item the player has armed, for the status line. */
export function armedName(world) {
  return world.selected ? ITEMS[world.selected].name : null;
}
