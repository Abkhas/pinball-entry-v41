// THE SPICE ROAD — shots.js
// Deterministic staged states for the four screenshots. One consistent save
// state across all four shots: scores strictly increasing, balls 1→2→2→3,
// multiplier rising, JACKPOT 500,000 identical everywhere it appears.
// Proof ledger sums EXACTLY to the shot-3 score (512,000).
import * as C from './config.js';
import { freshState } from './state.js';
import { freshBall } from './physics.js';

function base(over) {
  const st = freshState();
  Object.assign(st, over);
  return st;
}

export function shotState(name) {
  if (name === 'cover') {
    const st = base({
      score: 128400, ball: 1, multiplier: 2, spice: 42, banked: 10,
      bankTimer: 18, locks: 1, wizardRung: 1, wizardDone: [true, false, false, false, false],
      rivalTarget: 150000, ballSaveMs: 5000,
      dropBank: [true, true, true, false, false], dropCompletions: 0,
      lanesLit: [true, false, false], skillTier: 0,
      bumperHits: 12, rampHits: 4, stallHits: 2, spinnerSpins: 6, combo: 3, bestCombo: 5,
      ledger: { banked: 42000, trade: 15000, ramps: 48000, bumpers: 14500, skill: 0, hurry: 0, mystery: 0, bonus: 0 },
    });
    const b = freshBall();
    b.x = 800; b.y = 210; b.vx = 260; b.vy = -320; b.launched = true;
    b.trail = [{ x: 770, y: 250 }, { x: 740, y: 290 }, { x: 712, y: 328 }, { x: 688, y: 362 }, { x: 668, y: 392 }];
    st.popups = [{ x: 400, y: 205, text: '+5,000 SAFFRON', life: 1 }];
    return { st, balls: [b], input: { flip_left: true, flip_right: false, flipT: 0.03, plungerCharge: 0 } };
  }
  if (name === 'aim') {
    const st = base({
      score: 308000, ball: 2, multiplier: 3, spice: 86, banked: 30,
      bankTimer: 24, locks: 1, wizardRung: 2, wizardDone: [true, true, false, false, false],
      tradeUsed: { SILK: true, GOLD: true, GEM: false },
      rivalTarget: 162000, ballSaveMs: 8000,
      dropBank: [true, false, true, false, true], dropCompletions: 1,
      lanesLit: [true, true, false], skillTier: 2, hurryUp: 62500, hurryUpLit: true,
      bumperHits: 28, rampHits: 9, stallHits: 6, spinnerSpins: 14, combo: 6, bestCombo: 9,
      ledger: { banked: 75000, trade: 42000, ramps: 96000, bumpers: 38000, skill: 25000, hurry: 12500, mystery: 0, bonus: 0 },
    });
    const b = freshBall();
    b.x = 330; b.y = 470; b.vx = -180; b.vy = -520; b.launched = true;
    b.trail = [{ x: 360, y: 520 }, { x: 380, y: 548 }, { x: 396, y: 564 }];
    st.popups = [{ x: 200, y: 120, text: '+25,000 CARAVAN RAMP', life: 1 }];
    return { st, balls: [b], input: { flip_left: true, flip_right: false, flipT: 0.028, plungerCharge: 0.65 } };
  }
  if (name === 'proof') {
    const st = base({
      score: 512000, ball: 2, multiplier: 3, spice: 120, banked: 84,
      bankTimer: 12, locks: 2, wizardRung: 3, wizardDone: [true, true, true, false, false],
      tradeUsed: { SILK: true, GOLD: true, GEM: true }, stakesWon: 1, rivalBeaten: true,
      rivalTarget: 162000, caravanTier: 1, caravanFunded: [true, false, false],
      dropBank: [false, false, false, false, false], dropCompletions: 1,
      lanesLit: [true, true, true], skillTier: 2, hurryUp: 18000, hurryUpLit: true, mysteryLevel: 2,
      bumperHits: 41, rampHits: 14, stallHits: 11, spinnerSpins: 22, combo: 8, bestCombo: 12,
      longestBallS: 96, ballsSaved: 2,
      // 210,000 + 96,000 + 84,500 + 38,500 + 25,000 + 18,000 + 15,000 + 25,000 = 512,000
      ledger: { banked: 210000, trade: 96000, ramps: 84500, bumpers: 38500, skill: 25000, hurry: 18000, mystery: 15000, bonus: 25000 },
    });
    const b = freshBall();
    b.x = 512; b.y = 420; b.vx = 0; b.vy = 0; b.launched = true;
    b.trail = [];
    return { st, balls: [b], input: { flip_left: false, flip_right: false, flipT: 0, plungerCharge: 0 } };
  }
  if (name === 'flood') {
    const st = base({
      score: 812900, ball: 3, multiplier: 5, spice: 210, banked: 120,
      bankTimer: 28, locks: 3, multiball: true, multiballBalls: 2,
      wizardRung: 4, wizardDone: [true, true, true, true, false],
      tradeUsed: { SILK: true, GOLD: true, GEM: true }, stakesWon: 2, rivalBeaten: true,
      rivalTarget: 174000, caravanTier: 3, caravanFunded: [true, true, true],
      dropBank: [false, false, false, false, false], dropCompletions: 2,
      lanesLit: [true, true, true], skillTier: 3, hurryUp: 0, mysteryLevel: 4,
      bumperHits: 63, rampHits: 22, stallHits: 18, spinnerSpins: 31, combo: 11, bestCombo: 14,
      longestBallS: 141, ballsSaved: 3,
      ledger: { banked: 300000, trade: 180000, ramps: 150000, bumpers: 62900, skill: 50000, hurry: 30000, mystery: 30000, bonus: 10000 },
      banner: 'CARAVAN MULTIBALL — JACKPOT 500,000 ×5', bannerMs: 99999,
    });
    const b1 = freshBall();
    b1.x = 500; b1.y = 220; b1.vx = 200; b1.vy = -260; b1.launched = true;
    b1.trail = [{ x: 480, y: 250 }, { x: 465, y: 275 }, { x: 450, y: 300 }];
    const b2 = freshBall();
    b2.x = 660; b2.y = 460; b2.vx = -240; b2.vy = -300; b2.launched = true;
    b2.trail = [{ x: 684, y: 500 }, { x: 700, y: 530 }, { x: 710, y: 552 }];
    st.popups = [
      { x: 850, y: 232, text: '+25,000 SPICE BAZAAR', life: 1 },
      { x: 600, y: 232, text: '+5,000 CUMIN', life: 1 },
    ];
    return { st, balls: [b1, b2], input: { flip_left: false, flip_right: true, flipT: 0.03, plungerCharge: 0 } };
  }
  return null;
}
