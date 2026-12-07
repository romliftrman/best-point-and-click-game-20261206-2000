// world.js — the rules of Mira and the Lantern Road: state, walking, talking,
// using, the three puzzles, NPC memory, and the ending. No canvas, no DOM:
// a Node harness can drive this whole file and play the game to its ending.

import { ITEMS, RECIPE, ENDINGS, TALK, LINES, HOTSPOTS, NPCS, NPC_SPOTS } from './story.js';
import { FLOOR_Y, WALK_SPEED, ARRIVE_DIST, STOPS } from './config.js';

export const VERB_LOOK = 'look';
export const VERB_TALK = 'talk';
export const VERB_USE = 'use';
export const VERB_WALK = 'walk';

// A deed the hidden critic counts at the ending.
export const DEED_RIBBON = 'ribbon';
export const DEED_HOOK = 'hook';
export const DEED_LAMP = 'lamp';
export const DEED_BLEND = 'blend';
export const DEED_GREAT = 'great';

/** A fresh game: Mira at the market with oil and flint, nothing yet done. */
export function newWorld() {
  return {
    scene: 'market',
    screen: 'title', // title | play | map | help | ending
    mira: { x: 640, y: FLOOR_Y, targetX: null, facing: 1, walking: false },
    inventory: ['oil', 'flint'],
    selected: null, // the inventory item armed for use, or null
    dialogue: null, // { speaker, text } shown in the dialogue box
    log: [], // every line the game has spoken, oldest first
    flags: {}, // memory: deed ids, npc states, per-scene facts
    bowl: [], // ingredients in the mixing bowl, in order added
    deeds: [], // deeds done, in order
    lampGreen: false,
    greatLit: false,
    lanternsLit: 0, // the market stall lamp counts once Odra's kindness is repaid
    hovered: null, // { kind: 'hotspot'|'npc'|'item', id } under the cursor
    keyboardFocus: 0, // index into the current scene's focusable spots
    time: 0, // seconds since the game started (drives fireflies, moth)
    won: false,
  };
}

export function flag(world, name) { return !!world.flags[name]; }
export function setFlag(world, name) { world.flags[name] = true; }

export function hasItem(world, id) { return world.inventory.includes(id); }
export function giveItem(world, id) {
  if (!hasItem(world, id) && world.inventory.length < 8) world.inventory.push(id);
}
export function takeItem(world, id) {
  const at = world.inventory.indexOf(id);
  if (at >= 0) world.inventory.splice(at, 1);
  if (world.selected === id) world.selected = null;
}

export function doDeed(world, deed) {
  if (!world.deeds.includes(deed)) world.deeds.push(deed);
}

/** Say a line: it shows in the dialogue box and joins the log. */
export function say(world, speaker, text) {
  world.dialogue = { speaker, text };
  world.log.push(`${speaker}: ${text}`);
  if (world.log.length > 60) world.log.shift();
}

export function clearDialogue(world) { world.dialogue = null; }

/** Mira walks toward `x`; returns true once she is standing there. */
export function walkTo(world, x, dt) {
  const mira = world.mira;
  mira.targetX = x;
  const dx = x - mira.x;
  if (Math.abs(dx) <= ARRIVE_DIST) {
    mira.x = x;
    mira.targetX = null;
    mira.walking = false;
    return true;
  }
  mira.facing = dx > 0 ? 1 : -1;
  mira.walking = true;
  const step = WALK_SPEED * dt;
  mira.x += Math.abs(dx) <= step ? dx : Math.sign(dx) * step;
  return false;
}

/** Advance the world one tick: walking, idle time, moth drift. */
export function tick(world, dt) {
  world.time += dt;
  if (world.mira.targetX !== null) walkTo(world, world.mira.targetX, dt);
}

// ---- focusable spots: hotspots + NPCs, for mouse hover and keyboard play ----

export function focusables(world) {
  const spots = HOTSPOTS[world.scene].map((h) => ({ kind: 'hotspot', id: h.id, x: h.x + h.w / 2, y: h.y + h.h / 2 }));
  for (const [id, pos] of Object.entries(npcSpots(world.scene))) {
    spots.push({ kind: 'npc', id, x: pos[0], y: pos[1] - 40 });
  }
  return spots;
}

export function npcSpots(scene) {
  return NPC_SPOTS[scene] || {};
}

// ---- acting on a hotspot or an NPC ----

/**
 * What happens when Mira reaches a hotspot. `usedItem` is the armed inventory
 * item, or null for a plain click. Returns the line the game says.
 */
export function actOnHotspot(world, hotspotId, usedItem) {
  const scene = world.scene;
  const key = `${scene}.${hotspotId}`;
  switch (key) {
    case 'market.crates': {
      if (usedItem) return say(world, 'Mira', 'Nothing to use on dusty crates.');
      if (flag(world, 'ribbonFound')) return say(world, 'Mira', LINES['market.crates.empty']);
      setFlag(world, 'ribbonFound');
      giveItem(world, 'ribbon');
      return say(world, 'Mira', LINES['market.crates'] + ' — got the red ribbon!');
    }
    case 'market.stall':
      return talkTo(world, 'odra', usedItem);
    case 'market.cart':
      return talkTo(world, 'nan', usedItem);
    case 'market.fountain':
      return say(world, 'Mira', LINES['market.fountain']);
    case 'market.gate': {
      if (usedItem) return say(world, 'Mira', 'The road east needs feet, not things.');
      return travelTo(world, 'dock');
    }
    case 'dock.lamp': {
      if (world.lampGreen) return say(world, 'Mira', LINES['dock.lamp.green']);
      if (usedItem === 'oil') {
        takeItem(world, 'oil');
        setFlag(world, 'lampOiled');
        return say(world, 'Mira', 'Oil in the lamp. It needs a spark — and something to burn green.');
      }
      if (usedItem === 'petal') {
        if (!flag(world, 'lampOiled')) return say(world, 'Mira', 'The petal needs oil to burn in. Oil first, then the petal.');
        takeItem(world, 'petal');
        setFlag(world, 'lampPetalled');
        return say(world, 'Mira', 'The moonpetal settles in the oil. Now a spark, and it should burn green.');
      }
      if (usedItem === 'flint') {
        if (!flag(world, 'lampOiled')) return say(world, 'Mira', 'Nothing to light yet. The lamp is dry.');
        if (!flag(world, 'lampPetalled')) return say(world, 'Mira', 'The lamp catches — yellow flame. Yellow means rocks. It needs a moonpetal to burn green.');
        world.lampGreen = true;
        world.lanternsLit += 1;
        doDeed(world, DEED_LAMP);
        return say(world, 'Mira', 'Green flame! The dock lamp burns green and steady — the ferry can sail.');
      }
      if (usedItem) return say(world, 'Mira', 'That won’t light the dock lamp.');
      return say(world, 'Mira', LINES['dock.lamp']);
    }
    case 'dock.boards': {
      if (usedItem) return say(world, 'Mira', 'Nothing to use under the loose boards.');
      if (flag(world, 'hookFound')) return say(world, 'Mira', LINES['dock.boards.empty']);
      setFlag(world, 'hookFound');
      giveItem(world, 'hook');
      return say(world, 'Mira', LINES['dock.boards'] + ' — got the brass hook!');
    }
    case 'dock.ferry':
      return talkTo(world, 'bram', usedItem);
    case 'dock.barrels':
      return talkTo(world, 'wren', usedItem);
    case 'dock.gate': {
      if (usedItem) return say(world, 'Mira', 'The path climbs on foot.');
      if (!world.lampGreen) {
        say(world, 'Bram', '“Green lamp first, keeper. The Loft can wait — the river can’t.”');
        return world.dialogue;
      }
      return travelTo(world, 'loft');
    }
    case 'loft.table': {
      if (usedItem && ITEMS[usedItem] && RECIPE.includes(usedItem)) {
        if (world.bowl.includes(usedItem)) return say(world, 'Mira', `The ${ITEMS[usedItem].name.toLowerCase()} is already in the bowl.`);
        if (RECIPE[world.bowl.length] !== usedItem) {
          return say(world, 'Ansel', `“Not yet — ${ITEMS[RECIPE[world.bowl.length]].name.toLowerCase()} first. Spice, petal, salt, in that order.”`);
        }
        world.bowl.push(usedItem);
        takeItem(world, usedItem);
        if (world.bowl.length === RECIPE.length) {
          giveItem(world, 'blend');
          doDeed(world, DEED_BLEND);
          return say(world, 'Ansel', '“There it is — the Dawn Blend, glowing like sunrise in a bowl. Now the great lantern.”');
        }
        return say(world, 'Mira', `In goes the ${ITEMS[usedItem].name.toLowerCase()}. ${3 - world.bowl.length} more to go.`);
      }
      if (usedItem) return say(world, 'Mira', 'That doesn’t belong in the mixing bowl.');
      return say(world, 'Mira', LINES['loft.table']);
    }
    case 'loft.lantern': {
      if (world.greatLit) return say(world, 'Mira', 'The great lantern burns warm and gold. Dawn is coming.');
      if (usedItem === 'blend') {
        takeItem(world, 'blend');
        world.greatLit = true;
        world.lanternsLit += 1;
        doDeed(world, DEED_GREAT);
        return finishGame(world);
      }
      if (usedItem === 'flint') return say(world, 'Mira', 'Flint alone won’t wake the great lantern. It needs the Dawn Blend.');
      if (usedItem) return say(world, 'Mira', 'The great lantern only drinks the Dawn Blend.');
      return say(world, 'Mira', LINES['loft.lantern']);
    }
    case 'loft.window':
      return say(world, 'Mira', LINES['loft.window']);
    case 'loft.keeper':
      return talkTo(world, 'ansel', usedItem);
    default:
      return say(world, 'Mira', 'Nothing happens.');
  }
}

/** Talk to an NPC, or hand them the armed item. */
export function talkTo(world, npcId, usedItem) {
  const npc = NPCS[npcId];
  if (!npc) return say(world, 'Mira', 'Nobody there.');
  switch (npcId) {
    case 'odra': {
      if (usedItem === 'ribbon') {
        takeItem(world, 'ribbon');
        giveItem(world, 'spice');
        setFlag(world, 'odraHelped');
        doDeed(world, DEED_RIBBON);
        world.lanternsLit += 1; // Odra lights her stall lamp in thanks
        return say(world, 'Odra', TALK.odra.ribbon);
      }
      if (flag(world, 'odraHelped')) return say(world, 'Odra', TALK.odra.after);
      return say(world, 'Odra', TALK.odra.first);
    }
    case 'pip': {
      if (usedItem) return say(world, 'Pip', '*mrrp.* Pip is not interested in that. Pip is interested in being admired.');
      return say(world, 'Pip', flag(world, 'ribbonFound') ? TALK.pip.after : TALK.pip.first);
    }
    case 'nan': {
      if (usedItem) return say(world, 'Nan', '“Flowers don’t eat that, dear. Kindness, though — they drink it up.”');
      if (flag(world, 'nanHelped')) return say(world, 'Nan', TALK.nan.after);
      if (flag(world, 'odraHelped')) {
        setFlag(world, 'nanHelped');
        giveItem(world, 'petal');
        return say(world, 'Nan', TALK.nan.first + ' — got a moonpetal!');
      }
      return say(world, 'Nan', TALK.nan.locked);
    }
    case 'bram': {
      if (usedItem) return say(world, 'Bram', '“Keep it, keeper. I need a green lamp, not things.”');
      return say(world, 'Bram', world.lampGreen ? TALK.bram.after : TALK.bram.first);
    }
    case 'wren': {
      if (usedItem === 'hook') {
        takeItem(world, 'hook');
        giveItem(world, 'salt');
        setFlag(world, 'wrenHelped');
        doDeed(world, DEED_HOOK);
        return say(world, 'Wren', TALK.wren.hook);
      }
      if (flag(world, 'wrenHelped')) return say(world, 'Wren', TALK.wren.after);
      return say(world, 'Wren', TALK.wren.first);
    }
    case 'gull':
      return say(world, 'Old Gull', flag(world, 'lampGreen') ? TALK.gull.after : TALK.gull.first);
    case 'ansel': {
      if (usedItem) return say(world, 'Ansel', '“Into the bowl, child, not into my hands. Spice, petal, salt.”');
      return say(world, 'Ansel', flag(world, 'greatLit') ? TALK.ansel.after : TALK.ansel.first);
    }
    case 'selene': {
      if (!world.greatLit) return say(world, 'The hooded passenger', TALK.selene.first);
      return say(world, 'Selene', TALK.selene.after);
    }
    case 'moth':
      return say(world, 'A pale moth', world.greatLit ? TALK.moth.after : TALK.moth.first);
    default:
      return say(world, npc.name, npc.line);
  }
}

/** Walk to another stop. The market gate needs nothing; the dock gate needs the green lamp. */
export function travelTo(world, scene) {
  if (!STOPS.includes(scene)) return world.dialogue;
  world.scene = scene;
  world.mira.x = 120;
  world.mira.targetX = null;
  world.mira.walking = false;
  world.selected = null;
  clearDialogue(world);
  say(world, 'Mira', scene === 'dock'
    ? 'The Ferry Dock. Bram’s ferry waits, and the dock lamp is dark.'
    : 'The Lantern Loft. The great lantern sleeps under the east window.');
  return world.dialogue;
}

/** Light the great lantern: the ending, tallied from the deeds the critic saw. */
export function finishGame(world) {
  const kindnesses = [DEED_RIBBON, DEED_HOOK].filter((d) => world.deeds.includes(d)).length;
  const lanterns = world.lanternsLit; // market stall, dock lamp, great lantern
  const ending = lanterns >= 3 && kindnesses === 2 ? ENDINGS.full
    : lanterns >= 2 ? ENDINGS.good : ENDINGS.bare;
  world.won = true;
  world.screen = 'ending';
  say(world, 'Dawn', ending);
  return world.dialogue;
}

/** The one-line tally the ending screen and the map show. */
export function tally(world) {
  return {
    lanterns: world.lanternsLit,
    kindnesses: [DEED_RIBBON, DEED_HOOK].filter((d) => world.deeds.includes(d)).length,
    deeds: [...world.deeds],
    bowl: [...world.bowl],
  };
}
