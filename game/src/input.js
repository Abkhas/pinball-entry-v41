// THE SPICE ROAD — input.js
// Keyboard + mouse: flippers, plunger, nudge, the five spice spenders (1–5).
import { spendSpice } from './state.js';

export function createInput() {
  const input = {
    flip_left: false, flip_right: false, flipT: 0,
    plungerCharge: 0, plungerHeld: false,
    nudgeX: 0, nudgeY: 0,
  };
  const keys = {};
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    keys[e.code] = true;
    if (e.code === 'KeyZ' || e.code === 'ArrowLeft') { input.flip_left = true; input.flipT = 0; }
    if (e.code === 'Slash' || e.code === 'ArrowRight') { input.flip_right = true; input.flipT = 0; }
    if (e.code === 'Space') { input.plungerHeld = true; e.preventDefault(); }
    if (e.code === 'KeyN') { input.nudgeX = (Math.random() - 0.5) * 14; input.nudgeY = -6; }
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === 'KeyZ' || e.code === 'ArrowLeft') input.flip_left = false;
    if (e.code === 'Slash' || e.code === 'ArrowRight') input.flip_right = false;
    if (e.code === 'Space') input.plungerHeld = false;
  });
  // Mouse: click left/right half for flippers; drag the plunger lane to charge.
  const cv = document.getElementById('game');
  cv.addEventListener('pointerdown', (e) => {
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 1024;
    if (x < 512) { input.flip_left = true; input.flipT = 0; }
    else { input.flip_right = true; input.flipT = 0; }
  });
  window.addEventListener('pointerup', () => { input.flip_left = false; input.flip_right = false; });
  input.spendKey = (st, code) => {
    const map = { Digit1: 'BANK', Digit2: 'TRADE', Digit3: 'STAKES', Digit4: 'BUYBACK', Digit5: 'CARAVAN' };
    if (map[code]) { const m = spendSpice(st, map[code]); if (m) { st.banner = m; st.bannerMs = 1500; } }
  };
  return input;
}
