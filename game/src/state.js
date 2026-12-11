// THE SPICE ROAD — state.js
// One game state: score, spice economy, wizard ladder, hurry-up, mystery,
// locks, multiball, rival, ball save, bonus. Every number the HUD shows lives here.
import * as C from './config.js';

export function freshState() {
  return {
    score: 0, ball: 1, ballsLeft: C.BALLS_PER_GAME,
    multiplier: 1, spice: 0, banked: 0,
    bankTimer: 0, // seconds left to bank before the stash decays
    tradeUsed: { SILK: false, GOLD: false, GEM: false },
    stakesWon: 0, buybacksUsed: 0,
    caravanTier: 0, caravanFunded: [false, false, false],
    wizardRung: 0, wizardDone: [false, false, false, false, false], encore: false,
    hurryUp: 0, hurryUpLit: false,
    mysteryLevel: 0,
    locks: 0, multiball: false, multiballBalls: 0,
    rivalTarget: C.RIVAL_START_TARGET, rivalBeaten: false,
    ballSaveMs: 0, tilt: 0, tiltWarn: false,
    dropBank: [true, true, true, true, true], // S P I C E letters standing
    dropCompletions: 0,
    lanesLit: [false, false, false],
    spinnerSpins: 0, bumperHits: 0, rampHits: 0, stallHits: 0,
    combo: 0, bestCombo: 0,
    longestBallS: 0, ballsSaved: 0,
    skillTier: 0, plunger: 0,
    popups: [], // {x,y,text,life}
    banner: '', bannerMs: 0,
    gameOver: false, bonusCounted: false,
    phase: 'play', // play | proof | gameover
    // per-shot ledger (proof screen)
    ledger: { banked: 0, trade: 0, ramps: 0, bumpers: 0, skill: 0, hurry: 0, mystery: 0, bonus: 0 },
    timeS: 0,
  };
}

export function fmt(n) { return Math.floor(n).toLocaleString('en-US'); }

export function addScore(st, n, x, y, label) {
  const v = n * st.multiplier;
  st.score += v;
  if (x !== undefined) st.popups.push({ x, y, text: '+' + fmt(v) + (label ? ' ' + label : ''), life: 1.2 });
  return v;
}

export function addSpice(st, n, x, y) {
  st.spice += n;
  if (x !== undefined) st.popups.push({ x, y, text: '+' + n + ' SPICE', life: 1.2, spice: true });
}

export function wizardName(st) {
  if (st.encore) return 'SPICE KING';
  if (st.wizardRung >= C.WIZARD_RUNGS.length) return 'GRAND VIZIER';
  return C.WIZARD_RUNGS[st.wizardRung].name;
}

// Advance the wizard ladder when its named objective is met.
export function checkWizard(st) {
  const r = st.wizardRung;
  if (r === 0 && st.banked >= 10) return completeRung(st, 0);
  if (r === 1 && st.tradeUsed.SILK && st.tradeUsed.GOLD && st.tradeUsed.GEM) return completeRung(st, 1);
  if (r === 2 && st.stakesWon >= 1) return completeRung(st, 2);
  if (r === 3 && st.caravanTier >= 2) return completeRung(st, 3);
  if (r === 4 && st.dropCompletions >= 2) return completeRung(st, 4);
  if (r >= 5 && st.caravanTier >= 3 && !st.encore) {
    st.encore = true; st.score += C.WIZARD_ENCORE.reward;
    st.banner = 'ENCORE: SPICE KING — 1,000,000'; st.bannerMs = 3000;
  }
  return false;
}

function completeRung(st, i) {
  st.wizardDone[i] = true; st.wizardRung = i + 1;
  st.score += C.WIZARD_RUNGS[i].reward;
  st.banner = 'WIZARD: ' + C.WIZARD_RUNGS[i].name + ' — +' + fmt(C.WIZARD_RUNGS[i].reward);
  st.bannerMs = 3000;
  return true;
}

// Spend spice on one of the five spenders. Returns a message or null.
export function spendSpice(st, kind) {
  if (kind === 'BANK') {
    if (st.spice < C.BANK_COST) return 'NEED 10 SPICE TO BANK';
    st.spice -= C.BANK_COST; st.banked += C.BANK_COST;
    const payout = C.BANK_COST * C.BANK_PAYOUT_PER_SPICE;
    st.score += payout; st.ledger.banked += payout;
    st.bankTimer = C.BANK_TIMER_S;
    st.banner = 'BANKED 10 SPICE — +' + fmt(payout); st.bannerMs = 2000;
    checkWizard(st); return 'BANKED';
  }
  if (kind === 'TRADE') {
    if (st.spice < C.TRADE_COST) return 'NEED 8 SPICE TO TRADE';
    st.spice -= C.TRADE_COST;
    const rates = C.TRADE_RATES[(st.ball - 1) % 3];
    const best = Object.entries(rates).sort((a, b) => b[1] - a[1])[0];
    const payout = C.TRADE_COST * best[1];
    st.score += payout; st.ledger.trade += payout;
    st.tradeUsed[best[0]] = true;
    st.banner = 'TRADED 8 SPICE AT ' + best[0] + ' — +' + fmt(payout); st.bannerMs = 2000;
    checkWizard(st); return 'TRADED';
  }
  if (kind === 'STAKES') {
    if (st.spice < C.STAKES_COST) return 'NEED 12 SPICE FOR STAKES';
    st.spice -= C.STAKES_COST;
    if (st.score >= st.rivalTarget) {
      st.stakesWon++; st.rivalBeaten = true;
      const payout = C.STAKES_COST * 5000;
      st.score += payout; st.ledger.trade += payout;
      st.banner = 'STAKES WON — RIVAL BEATEN +' + fmt(payout); st.bannerMs = 2500;
    } else {
      st.banner = 'STAKES LOST — RIVAL AT ' + fmt(st.rivalTarget); st.bannerMs = 2500;
    }
    checkWizard(st); return 'STAKED';
  }
  if (kind === 'BUYBACK') {
    if (st.buybacksUsed >= C.BUYBACK_LIMIT) return 'BUYBACK USED UP';
    if (st.spice < C.BUYBACK_COST) return 'NEED 15 SPICE FOR BUYBACK';
    st.spice -= C.BUYBACK_COST; st.buybacksUsed++;
    st.banner = 'BUYBACK ARMED — NEXT DRAIN SAVED'; st.bannerMs = 2500;
    return 'BUYBACK';
  }
  if (kind === 'CARAVAN') {
    const tier = st.caravanTier;
    if (tier >= 3) return 'CARAVAN COMPLETE';
    const cost = C.CARAVAN_TIERS[tier];
    if (st.spice < cost) return 'NEED ' + cost + ' SPICE FOR ROUTE ' + (tier + 1);
    st.spice -= cost; st.caravanTier = tier + 1; st.caravanFunded[tier] = true;
    const payout = C.CARAVAN_RETURN_PER_TIER[tier];
    st.score += payout; st.ledger.trade += payout;
    st.banner = 'CARAVAN ROUTE ' + (tier + 1) + ' FUNDED — +' + fmt(payout); st.bannerMs = 2500;
    if (st.caravanTier >= 1) st.locks = Math.min(C.LOCKS_NEEDED, st.locks + 1);
    checkWizard(st); return 'CARAVAN';
  }
  return null;
}
