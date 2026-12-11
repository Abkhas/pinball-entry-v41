// THE SPICE ROAD — config.js
// Every price, value and ladder rung of the caravan-bazaar table.
// One contested resource (SPICE) feeds five priced spenders.
export const CANVAS_W = 1024;
export const CANVAS_H = 640;

export const GRAVITY = 1400;        // px / s^2, fixed-timestep physics
export const RESTITUTION = 0.42;    // wall / rubber bounce
export const BUMPER_KICK = 620;     // pop-bumper rebound speed
export const FLIPPER_KICK = 980;    // flipper tip impulse
export const SUBSTEPS = 4;          // physics substeps per 60 Hz frame
export const FIXED_DT = 1 / 240;    // substep length in seconds

export const BALLS_PER_GAME = 3;
export const BALL_SAVE_MS = 8000;
export const JACKPOT = 500000;      // identical in every screenshot where it appears

// --- The contested resource: SPICE (sacks) ---
export const SPICE_PER_BUMPER = 1;
export const SPICE_PER_RAMP = 3;
export const SPICE_PER_DROP = 2;
export const SPICE_PER_STALL = 2;
export const SPICE_PER_SPIN = 1;
export const SPICE_PER_LANE = 1;

// --- Five spenders, all competing for the same spice ---
export const BANK_COST = 10;            // BANK: vault spice before the bank-timer expires
export const BANK_TIMER_S = 30;
export const BANK_PAYOUT_PER_SPICE = 2500;
export const TRADE_COST = 8;            // TRADE: buy low / sell high at 3 stalls, rates shift per ball
export const STAKES_COST = 12;          // STAKES: bet spice vs the RIVAL MERCHANT's live target
export const BUYBACK_COST = 15;         // BUYBACK: rescue a drained ball (priced, limited to 1/game)
export const BUYBACK_LIMIT = 1;
export const CARAVAN_TIERS = [20, 35, 50]; // CARAVAN: fund a route tier, compounding returns
export const CARAVAN_RETURN_PER_TIER = [40000, 90000, 180000];

// --- Scored features (every shot is named, priced, labeled) ---
export const BUMPER_VALUE = 5000;
export const RAMP_VALUE = 25000;
export const LOOP_VALUE = 15000;
export const DROP_VALUE = 10000;
export const DROP_BANK_BONUS = 50000;
export const STALL_VALUES = { SILK: 20000, GOLD: 30000, GEM: 40000 };
export const SPINNER_VALUE = 2500;
export const LANE_VALUE = 5000;
export const SLING_VALUE = 1000;
export const MYSTERY_VALUE = 15000;
export const SKILL_SHOT_VALUES = [10000, 25000, 50000]; // tiered plunger skill shot
export const LOCK_VALUE = 20000;

// --- Wizard ladder: MASTER TRADER, 5 rungs + ENCORE ---
export const WIZARD_RUNGS = [
  { name: 'APPRENTICE', need: 'Bank 10 spice once', reward: 50000 },
  { name: 'PEDDLER', need: 'Trade at all 3 stalls', reward: 100000 },
  { name: 'MERCHANT', need: 'Win a stake vs the rival', reward: 150000 },
  { name: 'MAGNATE', need: 'Fund caravan tier 2', reward: 250000 },
  { name: 'GRAND VIZIER', need: 'Complete S-P-I-C-E twice', reward: 500000 },
];
export const WIZARD_ENCORE = { name: 'ENCORE: SPICE KING', need: 'All 5 rungs + caravan tier 3', reward: 1000000 };

// --- Hurry-up, mystery, multiball ---
export const HURRY_UP_START = 75000;    // decays 2,500 / second once lit
export const HURRY_UP_DECAY = 2500;
export const MYSTERY_AWARDS = ['+25,000', 'BANK TIMER +15s', 'SPICE +10', 'BALL SAVE +8s', 'JACKPOT LIT'];
export const LOCKS_NEEDED = 3;
export const MULTIBALL_JACKPOT_MULT = 5;

export const RIVAL_START_TARGET = 150000; // rival merchant target grows during the ball
export const RIVAL_GROWTH_PER_S = 1200;

// Moving exchange rates (shift per ball): spice -> score per stall
export const TRADE_RATES = [
  { SILK: 3000, GOLD: 2200, GEM: 1800 },
  { SILK: 2200, GOLD: 3200, GEM: 2100 },
  { SILK: 1900, GOLD: 2400, GEM: 3600 },
];

export const HIGH_SCORES = [
  { name: 'ZARA THE VIZIER', score: 950000 },
  { name: 'RASHID', score: 640000 },
  { name: 'LAYLA', score: 580000 },
  { name: 'OMAR', score: 410000 },
  { name: 'FATIMA', score: 260000 },
];
