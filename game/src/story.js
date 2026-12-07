// story.js — everything Mira and the Lantern Road says and hides: the three
// stops, the nine regulars, the hotspots, the dialogue lines and the items.
// No rendering and no rules live here; world.js reads this data and decides
// what happens when the player acts on it.

// Item catalogue: id -> how it reads in the inventory strip.
export const ITEMS = {
  oil:    { name: 'Lantern oil',  blurb: 'Warm, amber, half a flask left.' },
  flint:  { name: 'Flint striker', blurb: 'Sparks on the second try, usually.' },
  ribbon: { name: 'Red ribbon',  blurb: 'Odra’s ribbon. Pip the cat stole it.' },
  spice:  { name: 'Ember spice', blurb: 'Smells of cinnamon and woodsmoke.' },
  petal:  { name: 'Moonpetal',   blurb: 'A white petal that glows faintly green.' },
  hook:   { name: 'Brass hook',  blurb: 'Wren’s fishing hook, dropped under the dock.' },
  salt:   { name: 'River salt',  blurb: 'Coarse salt from the river’s edge.' },
  blend:  { name: 'Dawn Blend',  blurb: 'Spice, petal and salt — the secret recipe.' },
};

// The nine regulars of the road. `memory` names the flag world.js sets when
// Mira does something an NPC will remember.
export const NPCS = {
  odra:  { name: 'Odra the baker',  scene: 'market',
           line: '“My ribbon’s gone, love — and Pip won’t say where he hid it.”' },
  pip:   { name: 'Pip the cat',     scene: 'market',
           line: 'Pip watches you with one amber eye, tail curled round something red.' },
  nan:   { name: 'Nan the flower-seller', scene: 'market',
           line: '“Moonpetals only open for kind hands, dear. Kind hands.”' },
  bram:  { name: 'Bram the ferryman', scene: 'dock',
           line: '“No green lamp, no sailing. The river takes the careless.”' },
  wren:  { name: 'Wren the fisher-girl', scene: 'dock',
           line: '“Lost my brass hook under the boards. The fish are laughing at me.”' },
  gull:  { name: 'Old Gull',        scene: 'dock',
           line: 'The gull eyes your oil flask, then the lamp, then you. It knows.' },
  ansel: { name: 'Ansel the keeper', scene: 'loft',
           line: '“Three things in the bowl, child. Spice, petal, salt. In that order.”' },
  selene:{ name: 'The hooded passenger', scene: 'loft',
           line: 'The hooded passenger says nothing. Her lantern is already lit.' },
  moth:  { name: 'A pale moth',     scene: 'loft',
           line: 'The moth circles the great lantern, waiting for the dawn.' },
};

// Hotspots per scene. `x,y,w,h` is the painted hit box on the 1280x800 canvas.
// `verb` is what the cursor says the spot answers to.
export const HOTSPOTS = {
  market: [
    { id: 'crates',  label: 'Stacked crates',  x: 90,  y: 470, w: 150, h: 170, verb: 'look' },
    { id: 'stall',   label: 'Odra’s bakery stall', x: 300, y: 430, w: 210, h: 210, verb: 'talk' },
    { id: 'cart',    label: 'Nan’s flower cart',   x: 560, y: 470, w: 180, h: 170, verb: 'talk' },
    { id: 'fountain',label: 'The dry fountain',    x: 820, y: 500, w: 170, h: 140, verb: 'look' },
    { id: 'gate',    label: 'Road to the Ferry Dock', x: 1060, y: 440, w: 150, h: 200, verb: 'walk' },
  ],
  dock: [
    { id: 'lamp',    label: 'The dock lamp',   x: 150, y: 330, w: 110, h: 310, verb: 'use' },
    { id: 'boards',  label: 'Loose dock boards', x: 380, y: 560, w: 190, h: 80, verb: 'look' },
    { id: 'ferry',   label: 'Bram’s ferry',    x: 640, y: 470, w: 260, h: 170, verb: 'talk' },
    { id: 'barrels', label: 'Salt barrels',    x: 960, y: 500, w: 150, h: 140, verb: 'look' },
    { id: 'gate',    label: 'Road to the Lantern Loft', x: 1150, y: 440, w: 110, h: 200, verb: 'walk' },
  ],
  loft: [
    { id: 'table',   label: 'The mixing table', x: 120, y: 480, w: 220, h: 160, verb: 'use' },
    { id: 'lantern', label: 'The great lantern', x: 560, y: 240, w: 160, h: 400, verb: 'use' },
    { id: 'window',  label: 'The east window',  x: 800, y: 300, w: 200, h: 240, verb: 'look' },
    { id: 'keeper',  label: 'Ansel’s chair',    x: 1030, y: 460, w: 130, h: 180, verb: 'talk' },
  ],
};

// Which NPC stands near which hotspot, for the painted scene.
export const NPC_SPOTS = {
  market: { odra: [400, 560], pip: [180, 600], nan: [640, 570] },
  dock:   { bram: [760, 560], wren: [480, 580], gull: [1060, 520] },
  loft:   { ansel: [1090, 560], selene: [880, 560], moth: [640, 380] },
};

// Dialogue the game speaks when Mira looks, talks, or uses something.
// Keys are "scene.hotspot" or "npc.id" with a suffix for the memory state.
export const LINES = {
  'market.crates': 'Dusty crates. Something red winks between two slats — a ribbon!',
  'market.crates.empty': 'Just crates now. Pip has moved on to grander thefts.',
  'market.stall': 'Warm bread, cold coins, and Odra’s worried face above them all.',
  'market.cart': 'Moonpetals, river-mint, and one jar labelled “do not sniff”.',
  'market.fountain': 'The fountain has been dry since the summer the river ran low.',
  'market.gate': 'The road east, down to the Ferry Dock. The lamps there are dark too.',
  'dock.lamp': 'The dock lamp, unlit. Its glass is green — a green flame will sail the ferry.',
  'dock.lamp.green': 'The lamp burns green and steady. Bram is already untying the rope.',
  'dock.boards': 'A loose board. Under it, something brass glints in the dark.',
  'dock.boards.empty': 'Only river water under the boards now, black and patient.',
  'dock.ferry': 'Bram’s ferry, freshly caulked, waiting on a lamp that is not lit.',
  'dock.barrels': 'Salt barrels, stencilled with the river’s mark. Wren guards them like gold.',
  'dock.gate': 'The path climbs to the Lantern Loft, where the great lantern sleeps.',
  'loft.table': 'The mixing table: a brass bowl, a pestle, and Ansel’s careful handwriting.',
  'loft.lantern': 'The great lantern, cold and dark. It has waited all night for dawn.',
  'loft.window': 'East. The sky is thinning — dawn is perhaps an hour away.',
  'loft.keeper': 'Ansel’s chair, worn smooth by forty years of keeping.',
};

// What each NPC says when Mira talks, by memory state. `first` is the first
// talk; `after` is every talk once their deed is done.
export const TALK = {
  odra: {
    first: 'Odra: “Pip stole my ribbon and hid it in the crates. Find it, love, and I’ll owe you a kindness.”',
    ribbon: 'Odra: “My ribbon! Oh, you darling. Take this ember spice — and mind the cat, he collects debts.”',
    after: 'Odra: “The market feels warmer already. Go on, the ferry won’t wait forever.”',
  },
  pip: {
    first: 'Pip: *mrrp.* The cat does not move. The ribbon is his now, by right of theft.',
    after: 'Pip: *mrrp.* Pip allows you to pass. Magnanimous, for a cat.',
  },
  nan: {
    first: 'Nan: “A moonpetal for a kind hand. You found the ribbon, didn’t you? The flowers saw. Take one.”',
    locked: 'Nan: “Moonpetals only open for kind hands, dear. Do a kindness first, then come back.”',
    after: 'Nan: “That petal will burn green, mind. Green is the colour of safe passage.”',
  },
  bram: {
    first: 'Bram: “Green lamp, then we sail. Oil alone burns yellow — yellow means rocks. You’ll need a moonpetal in that lamp.”',
    after: 'Bram: “Green and steady! All aboard for the Loft, then. Hold tight — the river’s in a mood.”',
  },
  wren: {
    first: 'Wren: “My brass hook’s under the loose boards. Get it back and I’ll give you river salt — fair trade.”',
    hook: 'Wren: “My hook! You’re alright, Mira. Here — river salt, as promised. Don’t spill it.”',
    after: 'Wren: “The fish are scared of me again. Good. That’s how it should be.”',
  },
  gull: {
    first: 'Old Gull: *kraa.* It has seen a hundred keepers come and go. It is not impressed. Yet.',
    after: 'Old Gull: *kraa.* Approval, gull-style. It hops aside, almost politely.',
  },
  ansel: {
    first: 'Ansel: “Spice, petal, salt — in that order, in the brass bowl. Then light the great lantern before dawn.”',
    after: 'Ansel: “You did it, child. Forty years I kept this light. Tonight it’s yours.”',
  },
  selene: {
    first: 'The hooded passenger watches the great lantern. “Three lanterns lit, and every kindness kept. I was watching.”',
    after: 'Selene, Guildmaster of the Lantern Guild: “You passed, Mira. The road is yours now — keep it lit.”',
  },
  moth: {
    first: 'The moth bumps softly against the cold glass, patient as dawn.',
    after: 'The moth settles on the warm glass, wings open to the new day.',
  },
};

// The secret recipe, in order. world.js checks the bowl against this.
export const RECIPE = ['spice', 'petal', 'salt'];

// Endings, by how many of the road's three lanterns Mira lit and how many
// kindnesses (ribbon, hook) she kept. The hidden critic reads this tally.
export const ENDINGS = {
  full: 'DAWN BREAKS. Three lanterns lit, every kindness kept — Guildmaster Selene names Mira Keeper of the Lantern Road.',
  good: 'DAWN BREAKS. The great lantern burns, but the road remembers what was left undone. Selene nods, once: “Next time, all of it.”',
  bare: 'DAWN BREAKS. The great lantern burns alone. Selene’s hood hides her face. “A keeper lights every lamp,” she says, “not just the last one.”',
};

// Title-screen and help text.
export const TITLE = 'Mira and the Lantern Road';
export const SUBTITLE = '3 stops · 9 regulars · 1 secret blend · 1 hidden critic';
export const HOW_TO = 'Click a glowing spot to walk there. Click a person to talk. Click an item, then a spot, to use it. Press M for the road map, H for help.';
