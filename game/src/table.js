// THE SPICE ROAD — table.js
// Playfield layout: every wall, lane, ramp, bumper, target and stall, named
// for what it does. One source of truth for physics and rendering.
import * as C from './config.js';

// Playfield bounds (canvas 1024x640; HUD 0..58; economy strip 600..640)
export const FIELD = { x0: 36, y0: 62, x1: 988, y1: 598 };
export const PLUNGER = { x: 946, y0: 70, y1: 560 }; // launch lane, right edge

// Outer + inner walls as segments [x1,y1,x2,y2]. Ball bounces off these.
export const WALLS = [
  [36, 62, 934, 62],            // top (stops at the plunger divider — the lane exits over it)
  [934, 62, 988, 110],          // lane deflector: launched ball curves left into the playfield
  [36, 62, 36, 596],            // left wall, full height
  [988, 62, 988, 596],          // right wall, full height
  [36, 596, 380, 580],          // left floor: rolls stray balls to the left flipper
  [644, 580, 934, 596],         // right floor: rolls stray balls to the right flipper
  [934, 520, 904, 560],         // right outlane guide (starts at the divider — never crosses the lane)
  [934, 62, 934, 560],          // plunger divider
  [934, 596, 988, 596],         // plunger-lane floor (ball rests here before launch)
];

// Pop bumpers: SAFFRON, CARDAMOM, CUMIN — 5,000 + 1 spice each
export const BUMPERS = [
  { name: 'SAFFRON', x: 470, y: 170, r: 30, value: C.BUMPER_VALUE },
  { name: 'CARDAMOM', x: 580, y: 150, r: 30, value: C.BUMPER_VALUE },
  { name: 'CUMIN', x: 690, y: 170, r: 30, value: C.BUMPER_VALUE },
];

// Named ramps (drawn arcs + lit lane arrows) — 25,000 + 3 spice
export const RAMPS = [
  { name: 'CARAVAN RAMP', x: 150, y: 150, r: 62, value: C.RAMP_VALUE, lit: true },
  { name: 'SPICE BAZAAR', x: 850, y: 150, r: 62, value: C.RAMP_VALUE, lit: true },
];
// Silk orbit loop — 15,000 + 2 spice
export const LOOP = { name: 'SILK LOOP', x: 512, y: 240, r: 40, value: C.LOOP_VALUE };

// Drop-target bank S-P-I-C-E — 10,000 each, bank completes +50,000
export const DROP_BANK = [
  { letter: 'S', x: 210, y: 300 }, { letter: 'P', x: 258, y: 300 },
  { letter: 'I', x: 306, y: 300 }, { letter: 'C', x: 354, y: 300 },
  { letter: 'E', x: 402, y: 300 },
];

// Market stalls (standups) with moving rates — SILK 20,000 / GOLD 30,000 / GEM 40,000
export const STALLS = [
  { name: 'SILK', x: 660, y: 300, value: C.STALL_VALUES.SILK },
  { name: 'GOLD', x: 740, y: 300, value: C.STALL_VALUES.GOLD },
  { name: 'GEM', x: 820, y: 300, value: C.STALL_VALUES.GEM },
];

// Camel spinner — 2,500 per spin + 1 spice
export const SPINNER = { name: 'CAMEL SPINNER', x: 512, y: 400, r: 26, value: C.SPINNER_VALUE };

// Top rollover lanes (CARAVAN lanes) — 5,000 + 1 spice
export const LANES = [
  { name: 'C', x: 330, y: 112 }, { name: 'A', x: 512, y: 112 }, { name: 'R', x: 694, y: 112 },
];

// Slingshots above the flippers — 1,000
export const SLINGS = [
  { x: 300, y: 520, w: 110 }, { x: 724, y: 520, w: 110 },
];

// Mystery scoop — 15,000, mystery ladder advances
export const SCOOP = { name: 'MYSTERY', x: 512, y: 480, r: 24, value: C.MYSTERY_VALUE };

// Flippers: pivots, rest/active angles (radians, 0 = pointing right)
export const FLIPPERS = {
  left: { px: 380, py: 566, len: 92, rest: 0.52, active: -0.42 },
  right: { px: 644, py: 566, len: 92, rest: Math.PI - 0.52, active: Math.PI + 0.42 },
};

export const DRAIN = { x0: 458, x1: 566, y: 596 }; // open drain between the flipper tips
export const OUTLANES = [
  { x0: 36, x1: 120, y: 560, name: 'OUT' },
  { x0: 904, x1: 988, y: 560, name: 'OUT' },
];

// Caravan route: dotted path the funded caravan travels (decor + progress)
export const CARAVAN_PATH = [
  [90, 540], [150, 470], [220, 430], [330, 410], [450, 400], [580, 395], [700, 410], [820, 440], [900, 500],
];

export function flipperTip(f, angle) {
  return { x: f.px + Math.cos(angle) * f.len, y: f.py + Math.sin(angle) * f.len };
}
