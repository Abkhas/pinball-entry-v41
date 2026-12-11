// THE SPICE ROAD — main.js
// Boot, game loop, fixed-timestep accumulator, feature hit detection.
// ?shot=cover|aim|proof|flood renders one deterministic staged frame.
import * as C from './config.js';
import { freshState, addScore, addSpice, checkWizard, fmt } from './state.js';
import { freshBall, stepPhysics, launchBall } from './physics.js';
import { render } from './render.js';
import { shotState } from './shots.js';
import { createInput } from './input.js';
import { RAMPS, LOOP, DROP_BANK, STALLS, SPINNER, LANES, SCOOP, BUMPERS } from './table.js';
import { sfx } from './audio.js';

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const staged = shotName ? shotState(shotName) : null;

let st, balls, input;
if (staged) {
  st = staged.st; balls = staged.balls; input = staged.input;
  render(ctx, st, balls, input, shotName);
  // Frozen staged frame: keep re-rendering the same state (no sim, deterministic).
  document.getElementById('status').textContent =
    'The Spice Road — score ' + fmt(st.score) + ', ball ' + st.ball + ', spice ' + st.spice;
} else {
  st = freshState();
  balls = [freshBall()];
  input = createInput();
  window.addEventListener('keydown', (e) => input.spendKey(st, e.code));

  let last = performance.now();
  let acc = 0;
  const STEP = 1 / 60;
  const cooldown = new Map(); // feature key -> seconds left

  function hit(key, secs) {
    if ((cooldown.get(key) || 0) > 0) return false;
    cooldown.set(key, secs); return true;
  }
  function tickCooldown(dt) { for (const [k, v] of cooldown) cooldown.set(k, v - dt); }

  function features(dt) {
    tickCooldown(dt);
    for (const b of balls) {
      for (const r of RAMPS) {
        if (Math.hypot(b.x - r.x, b.y - r.y) < r.r && hit('ramp' + r.name, 1.2)) {
          addScore(st, r.value, r.x, r.y - r.r - 8, r.name);
          addSpice(st, C.SPICE_PER_RAMP, r.x, r.y + r.r + 8);
          st.rampHits++; st.ledger.ramps += r.value * st.multiplier;
          st.combo++; sfx.ramp();
          if (st.rampHits % 3 === 0) { st.locks = Math.min(C.LOCKS_NEEDED, st.locks + 1); st.banner = 'LOCK ' + st.locks + '/3'; st.bannerMs = 1500; }
          if (st.locks >= C.LOCKS_NEEDED && !st.multiball) startMultiball();
        }
      }
      if (Math.hypot(b.x - LOOP.x, b.y - LOOP.y) < LOOP.r && hit('loop', 1.0)) {
        addScore(st, C.LOOP_VALUE, LOOP.x, LOOP.y - 56, 'SILK LOOP');
        addSpice(st, 2, LOOP.x, LOOP.y + 56);
        st.ledger.ramps += C.LOOP_VALUE * st.multiplier;
      }
      DROP_BANK.forEach((d, i) => {
        if (st.dropBank[i] && Math.abs(b.x - d.x) < 24 && Math.abs(b.y - d.y) < 26 && hit('drop' + i, 0.8)) {
          st.dropBank[i] = false;
          addScore(st, C.DROP_VALUE, d.x, d.y - 30, d.letter);
          addSpice(st, C.SPICE_PER_DROP, d.x, d.y + 30);
          st.ledger.ramps += C.DROP_VALUE * st.multiplier;
          if (st.dropBank.every((v) => !v)) {
            st.dropBank = [true, true, true, true, true];
            st.dropCompletions++;
            addScore(st, C.DROP_BANK_BONUS, 306, 240, 'S-P-I-C-E BANK');
            st.banner = 'S-P-I-C-E BANK COMPLETE — +' + fmt(C.DROP_BANK_BONUS); st.bannerMs = 2000;
            checkWizard(st);
          }
        }
      });
      for (const s of STALLS) {
        if (Math.abs(b.x - s.x) < 40 && Math.abs(b.y - s.y) < 26 && hit('stall' + s.name, 1.0)) {
          addScore(st, s.value, s.x, s.y - 30, s.name);
          addSpice(st, C.SPICE_PER_STALL, s.x, s.y + 30);
          st.stallHits++; st.ledger.trade += s.value * st.multiplier;
        }
      }
      if (Math.hypot(b.x - SPINNER.x, b.y - SPINNER.y) < SPINNER.r + 12 && Math.abs(b.vx) > 60 && hit('spin', 0.4)) {
        st.spinnerSpins++;
        addScore(st, C.SPINNER_VALUE, SPINNER.x, SPINNER.y - 36, 'SPIN');
        addSpice(st, C.SPICE_PER_SPIN, SPINNER.x, SPINNER.y + 36);
      }
      LANES.forEach((l, i) => {
        if (!st.lanesLit[i] && Math.hypot(b.x - l.x, b.y - l.y) < 18 && hit('lane' + i, 1.0)) {
          st.lanesLit[i] = true;
          addScore(st, C.LANE_VALUE, l.x, l.y - 24, 'LANE ' + l.name);
          addSpice(st, C.SPICE_PER_LANE, l.x, l.y + 24);
          if (st.lanesLit.every(Boolean)) {
            st.lanesLit = [false, false, false];
            st.locks = Math.min(C.LOCKS_NEEDED, st.locks + 1);
            st.banner = 'CARAVAN LANES COMPLETE — LOCK ' + st.locks + '/3'; st.bannerMs = 2000;
            if (st.locks >= C.LOCKS_NEEDED) startMultiball();
          }
        }
      });
      if (Math.hypot(b.x - SCOOP.x, b.y - SCOOP.y) < SCOOP.r + 6 && hit('scoop', 1.5)) {
        st.mysteryLevel = (st.mysteryLevel + 1) % C.MYSTERY_AWARDS.length;
        addScore(st, C.MYSTERY_VALUE, SCOOP.x, SCOOP.y - 34, 'MYSTERY');
        st.ledger.mystery += C.MYSTERY_VALUE * st.multiplier;
        st.banner = 'MYSTERY: ' + C.MYSTERY_AWARDS[st.mysteryLevel]; st.bannerMs = 2500;
      }
      // hurry-up decay
      if (st.hurryUpLit && st.hurryUp > 0) {
        st.hurryUp = Math.max(0, st.hurryUp - C.HURRY_UP_DECAY * dt);
      }
      // rival target grows during the ball
      st.rivalTarget += C.RIVAL_GROWTH_PER_S * dt * 0.02;
    }
  }

  function startMultiball() {
    st.multiball = true; st.multiballBalls = 2;
    balls.push(Object.assign(freshBall(), { x: 512, y: 200, vy: -200, launched: true }));
    st.banner = 'CARAVAN MULTIBALL — JACKPOT ' + fmt(C.JACKPOT) + ' ×5'; st.bannerMs = 3000;
    sfx.jackpot();
  }

  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      acc -= STEP;
      st.timeS += STEP;
      input.flipT += STEP;
      // plunger charge / launch
      const b0 = balls[0];
      if (input.plungerHeld && b0 && !b0.launched) {
        input.plungerCharge = Math.min(1, input.plungerCharge + STEP * 1.4);
      } else if (input.plungerCharge > 0 && b0 && !b0.launched) {
        const p = input.plungerCharge;
        launchBall(b0, p);
        st.skillTier = p > 0.66 ? 3 : p > 0.33 ? 2 : 1;
        const sv = C.SKILL_SHOT_VALUES[st.skillTier - 1];
        addScore(st, sv, 961, 200, 'SKILL SHOT T' + st.skillTier);
        st.ledger.skill += sv * st.multiplier;
        st.ballSaveMs = C.BALL_SAVE_MS;
        input.plungerCharge = 0;
        sfx.flipper();
      }
      if (st.ballSaveMs > 0) st.ballSaveMs -= STEP * 1000;
      if (st.bankTimer > 0) st.bankTimer -= STEP;
      if (st.bannerMs > 0) st.bannerMs -= STEP * 1000;
      for (const p of st.popups) { p.life -= STEP * 0.8; p.y -= STEP * 24; }
      st.popups = st.popups.filter((p) => p.life > 0);
      for (let s = 0; s < C.SUBSTEPS; s++) stepPhysics(st, balls, input, C.FIXED_DT);
      features(STEP);
      if (st.gameOver) { st.phase = 'gameover'; }
    }
    render(ctx, st, balls, input, 'play');
    if (!st.gameOver) requestAnimationFrame(frame);
    else render(ctx, st, balls, input, 'play');
  }
  requestAnimationFrame(frame);
}
