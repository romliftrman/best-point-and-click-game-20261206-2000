// config.js — the fixed numbers of Mira and the Lantern Road: canvas, palette,
// walk speed, and the geometry every scene shares. No story lives here.
export const VIEW = { width: 1280, height: 800 };
export const FLOOR_Y = 640; // the ground line every character stands on
export const WALK_SPEED = 150; // pixels per second
export const ARRIVE_DIST = 6;

// One painted palette per stop of the road: dusk market, night dock, pre-dawn loft.
export const PALETTES = {
  market: {
    skyTop: '#2e2a55', skyMid: '#7a4a6e', skyLow: '#e08a5a',
    ground: '#4a3428', groundDark: '#33241c', accent: '#ffb347', glow: '#ffd98a',
  },
  dock: {
    skyTop: '#0d1530', skyMid: '#1d2f55', skyLow: '#3a5a7a',
    ground: '#2c2620', groundDark: '#1e1a16', accent: '#7fd4c1', glow: '#bfe9ff',
  },
  loft: {
    skyTop: '#1a1030', skyMid: '#4a2a55', skyLow: '#c97a4a',
    ground: '#3a2a20', groundDark: '#281d15', accent: '#ff9d5c', glow: '#ffe9b0',
  },
};

// The three stops of the road, in the order Mira walks them.
export const STOPS = ['market', 'dock', 'loft'];
export const STOP_NAMES = {
  market: 'Stop 1 — Tallowmere Market',
  dock: 'Stop 2 — Ferry Dock',
  loft: 'Stop 3 — The Lantern Loft',
};
export const STOP_BLURBS = {
  market: 'Dusk. The market is closing and the lamps are still dark.',
  dock: 'Night. The ferry will not sail until the dock lamp burns green.',
  loft: 'Almost dawn. Mix the Dawn Blend and light the great lantern.',
};

// Inventory slots across the bottom strip.
export const INVENTORY = { x: 24, y: 716, slot: 64, gap: 10, max: 8 };

// Dialogue box geometry: at the TOP of the scene, so the box never hides
// Mira or the NPCs standing on the floor (the old bottom placement buried
// the character in every screenshot that had a line in it).
export const DIALOGUE = { x: 180, y: 56, width: 920, height: 140 };

// Where the journey map sits when the player opens it.
export const MAP = { x: 290, y: 130, width: 700, height: 480 };

// Deterministic seed for the staged screenshots (?shot=...).
export const SHOT_SEED = 20261207;
