// shots.js — the staged scenes behind ?shot=start|play|mix|end. Each one plays
// the real rules forward from a fresh world, steering Mira with the same
// walk-then-act queue a player uses, so every frame is what a short game
// really looks like — and the same seed always gives the same frame.

import { newWorld, tick, actOnHotspot, talkTo } from './world.js';
import { updateInput } from './input.js';
import { HOTSPOTS, NPC_SPOTS } from './story.js';

const STEP = 1 / 30; // the fixed step the autopilot advances the world by
const GUARD = 4000; // never loop forever on a walk that cannot finish
const FRAME_TIME = 4.2; // fixed clock for the staged frame, so it never drifts

/** Walk Mira to `x`, then do the queued action, ticking the real rules. */
function doAction(world, input, kind, id, item) {
  const target = kind === 'hotspot'
    ? HOTSPOTS[world.scene].find((h) => h.id === id)
    : null;
  const spot = target
    ? { x: target.x + target.w / 2 }
    : { x: (NPC_SPOTS[world.scene][id] || [640, 640])[0] };
  input.pending = { kind, id, usedItem: item || null };
  world.mira.targetX = spot.x;
  world.selected = null;
  let guard = 0;
  while (input.pending && guard < GUARD) {
    tick(world, STEP);
    updateInput(world, input);
    guard += 1;
  }
  return guard < GUARD;
}

/** Walk without acting, for posing Mira in the frame. */
function walkOnly(world, x) {
  world.mira.targetX = x;
  let guard = 0;
  while (world.mira.targetX !== null && guard < GUARD) {
    tick(world, STEP);
    guard += 1;
  }
}

/** The ribbon-and-spice errand: the market half of the road. */
function marketErrand(world, input) {
  doAction(world, input, 'hotspot', 'crates');
  doAction(world, input, 'npc', 'odra', 'ribbon');
  doAction(world, input, 'npc', 'nan');
}

/** The green lamp: oil, moonpetal, then flint on the dock lamp. */
function lightDockLamp(world, input) {
  doAction(world, input, 'hotspot', 'lamp', 'oil');
  doAction(world, input, 'hotspot', 'lamp', 'petal');
  doAction(world, input, 'hotspot', 'lamp', 'flint');
}

/** The hook errand and the salt it earns. */
function hookErrand(world, input) {
  doAction(world, input, 'hotspot', 'boards');
  doAction(world, input, 'npc', 'wren', 'hook');
}

/** The secret recipe, in order, at the mixing table. */
function mixBlend(world, input) {
  doAction(world, input, 'hotspot', 'table', 'spice');
  doAction(world, input, 'hotspot', 'table', 'petal');
  doAction(world, input, 'hotspot', 'table', 'salt');
}

/** Stage one named shot on a fresh world. Returns the staged world. */
export function stageShot(name, input) {
  const world = newWorld();
  world.screen = 'play';
  if (name === 'start') {
    // Cover: the market, Odra's plea fresh in the dialogue box, Mira by the
    // stall, the flower cart labelled, oil and flint still in the strip.
    doAction(world, input, 'npc', 'odra');
    walkOnly(world, 500);
    world.hovered = { kind: 'hotspot', id: 'cart' };
  } else if (name === 'play') {
    // The green lamp: the market errand done, the dock lamp burning green.
    marketErrand(world, input);
    doAction(world, input, 'hotspot', 'gate');
    lightDockLamp(world, input);
    walkOnly(world, 300);
    world.hovered = { kind: 'hotspot', id: 'lamp' };
  } else if (name === 'mix') {
    // The secret recipe: the bowl holds spice, petal and salt, the Dawn
    // Blend is in hand, and the great lantern waits.
    marketErrand(world, input);
    doAction(world, input, 'hotspot', 'gate');
    hookErrand(world, input);
    lightDockLamp(world, input);
    doAction(world, input, 'hotspot', 'gate');
    mixBlend(world, input);
    walkOnly(world, 620);
    world.hovered = { kind: 'hotspot', id: 'lantern' };
  } else if (name === 'end') {
    // The ending: every kindness kept, every lantern lit, dawn breaking.
    marketErrand(world, input);
    doAction(world, input, 'hotspot', 'gate');
    hookErrand(world, input);
    lightDockLamp(world, input);
    doAction(world, input, 'hotspot', 'gate');
    mixBlend(world, input);
    doAction(world, input, 'hotspot', 'lantern', 'blend');
  } else {
    // Unknown shot: the title screen, so a bad query never shows a blank page.
    world.screen = 'title';
  }
  world.time = FRAME_TIME;
  return world;
}

/** The four shots the entry hands in, in dossier order (cover first). */
export const SHOTS = [
  { name: '1-cover.jpg', query: '?shot=start' },
  { name: '2-dock.jpg', query: '?shot=play' },
  { name: '3-loft.jpg', query: '?shot=mix' },
  { name: '4-dawn.jpg', query: '?shot=end' },
];
