// main.js — the loop of Mira and the Lantern Road: wires the canvas to the
// input, ticks the world, paints the frame, and stages a screenshot when the
// page opens with ?shot=start|play|mix|end.

import { VIEW } from './config.js';
import { newWorld, tick } from './world.js';
import { render } from './render.js';
import { newInput, onHover, onClick, onKey, updateInput, eventPos } from './input.js';
import { stageShot } from './shots.js';
import { unlockAudio, playClick, playChime, playSpark, playDawn } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const input = newInput();
let world;

if (shot) {
  // Screenshot mode: stage the named scene from the real rules and paint one
  // frame. No loop runs, so the frame never drifts from the staged moment.
  world = stageShot(shot, input);
  fitCanvas();
  render(ctx, world);
  document.title = `shot-ready:${shot}`;
  window.__shotReady = true;
} else {
  world = newWorld();
  fitCanvas();
  window.addEventListener('resize', fitCanvas);

  canvas.addEventListener('mousemove', (event) => {
    const pos = eventPos(canvas, event);
    onHover(canvas, world, input, pos.x, pos.y);
  });
  canvas.addEventListener('click', (event) => {
    unlockAudio();
    const pos = eventPos(canvas, event);
    const before = world.dialogue ? world.dialogue.text : '';
    const fresh = onClick(world, input, pos.x, pos.y);
    if (fresh) world = fresh;
    playClick();
    if (world.dialogue && world.dialogue.text !== before) announce();
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') event.preventDefault();
    unlockAudio();
    onKey(world, input, event.key);
  });

  // The sounds follow the deeds, not the clicks: a chime when a lamp or the
  // blend lands, a spark for the flint, the dawn chord at the ending.
  let lastDeeds = 0;
  let lastScreen = world.screen;
  function soundFor(worldNow) {
    if (worldNow.deeds.length > lastDeeds) {
      lastDeeds = worldNow.deeds.length;
      if (worldNow.screen === 'ending') playDawn();
      else playChime();
    }
    if (worldNow.flags.lampOiled && !soundFor.oiled) {
      soundFor.oiled = true;
      playSpark();
    }
    if (worldNow.screen !== lastScreen) {
      lastScreen = worldNow.screen;
      if (worldNow.screen === 'ending') playDawn();
    }
  }

  function announce() {
    if (!status || !world.dialogue) return;
    status.textContent = `${world.dialogue.speaker}: ${world.dialogue.text}`;
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (world.screen === 'play' || world.screen === 'map' || world.screen === 'help') {
      tick(world, dt);
      updateInput(world, input);
      soundFor(world);
    }
    render(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
