// THE SPICE ROAD — physics.js
// Fixed-timestep, substepped ball physics: gravity, wall bounce, bumper kick,
// swept flipper collision with a tip kick, plunger launch, drain + ball save.
import * as C from './config.js';
import { WALLS, BUMPERS, FLIPPERS, DRAIN, flipperTip } from './table.js';
import { addScore, addSpice, spendSpice } from './state.js';

export function freshBall() {
  return { x: 961, y: 540, vx: 0, vy: 0, r: 11, trail: [], launched: false, saveArmed: true };
}

export function stepPhysics(st, balls, input, dt) {
  for (const b of balls) {
    b.vy += C.GRAVITY * dt;
    b.vx *= (1 - 0.12 * dt); b.vy *= (1 - 0.02 * dt);
    b.x += b.vx * dt; b.y += b.vy * dt;
    collideWalls(b);
    collideBumpers(st, b);
    collideFlippers(st, b, input, dt);
    // trail for the motion cue
    b.trail.unshift({ x: b.x, y: b.y });
    if (b.trail.length > 7) b.trail.pop();
    // drain
    if (b.y > DRAIN.y + 14 && b.x > DRAIN.x0 && b.x < DRAIN.x1) drainBall(st, balls, b);
  }
}

function collideWalls(b) {
  for (const [x1, y1, x2, y2] of WALLS) {
    const dx = x2 - x1, dy = y2 - y1;
    const len2 = dx * dx + dy * dy;
    let t = ((b.x - x1) * dx + (b.y - y1) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    const cx = x1 + dx * t, cy = y1 + dy * t;
    const ox = b.x - cx, oy = b.y - cy;
    const d = Math.hypot(ox, oy);
    if (d < b.r && d > 0.001) {
      const nx = ox / d, ny = oy / d;
      b.x = cx + nx * b.r; b.y = cy + ny * b.r;
      const vn = b.vx * nx + b.vy * ny;
      if (vn < 0) {
        b.vx -= (1 + C.RESTITUTION) * vn * nx;
        b.vy -= (1 + C.RESTITUTION) * vn * ny;
      }
    }
  }
}

function collideBumpers(st, b) {
  for (const bp of BUMPERS) {
    const dx = b.x - bp.x, dy = b.y - bp.y;
    const d = Math.hypot(dx, dy);
    if (d < b.r + bp.r && d > 0.001) {
      const nx = dx / d, ny = dy / d;
      b.x = bp.x + nx * (b.r + bp.r); b.y = bp.y + ny * (b.r + bp.r);
      b.vx = nx * C.BUMPER_KICK; b.vy = ny * C.BUMPER_KICK;
      bp.flash = 0.25;
      st.bumperHits++;
      addScore(st, bp.value, bp.x, bp.y - 34, bp.name);
      addSpice(st, C.SPICE_PER_BUMPER, bp.x, bp.y + 30);
      st.ledger.bumpers += bp.value * st.multiplier;
      st.combo++; st.bestCombo = Math.max(st.bestCombo, st.combo);
    }
  }
  for (const bp of BUMPERS) if (bp.flash > 0) bp.flash -= 1 / 240;
}

// Flipper: rotating segment, swept collision; moving flipper imparts tip kick.
export function flipperAngle(f, active, t) {
  const target = active ? f.active : f.rest;
  const from = active ? f.rest : f.active;
  const k = Math.min(1, t / 0.055); // 0.055 s snap, lazy return
  return from + (target - from) * (active ? k * k : 1 - (1 - k) * (1 - k));
}

function collideFlippers(st, b, input, dt) {
  for (const side of ['left', 'right']) {
    const f = FLIPPERS[side];
    const active = input['flip_' + side];
    const ang = flipperAngle(f, active, input.flipT);
    const tip = flipperTip(f, ang);
    const dx = tip.x - f.px, dy = tip.y - f.py;
    const len2 = dx * dx + dy * dy;
    let t = ((b.x - f.px) * dx + (b.y - f.py) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    const cx = f.px + dx * t, cy = f.py + dy * t;
    const ox = b.x - cx, oy = b.y - cy;
    const d = Math.hypot(ox, oy);
    if (d < b.r + 7 && d > 0.001) {
      const nx = ox / d, ny = oy / d;
      b.x = cx + nx * (b.r + 7); b.y = cy + ny * (b.r + 7);
      const vn = b.vx * nx + b.vy * ny;
      if (vn < 0) {
        b.vx -= (1 + 0.5) * vn * nx; b.vy -= (1 + 0.5) * vn * ny;
      }
      if (active) {
        // tip kick: upward + outward, stronger near the tip
        const kick = C.FLIPPER_KICK * (0.5 + t);
        b.vx += Math.cos(ang - Math.PI / 2) * kick * 0.35 + (side === 'left' ? 120 : -120);
        b.vy -= kick * 0.85;
        st.combo = 0;
      }
    }
  }
}

function drainBall(st, balls, b) {
  const i = balls.indexOf(b);
  if (i >= 0) balls.splice(i, 1);
  if (st.ballSaveMs > 0 || (st.buybacksUsed > 0 && st.buybackArmed)) {
    st.ballsSaved++; st.buybackArmed = false;
    st.banner = 'BALL SAVED — SPICE STASH SAFE'; st.bannerMs = 2000;
    balls.push(Object.assign(freshBall(), { x: 961, y: 300, vy: -300, launched: true }));
    return;
  }
  st.ballsLeft--;
  if (st.ballsLeft <= 0) { endBall(st); return; }
  st.ball++; st.ballSaveMs = C.BALL_SAVE_MS;
  st.rivalTarget += 5000;
  balls.push(freshBall());
}

function endBall(st) {
  // Bonus countdown: banked spice + hurry-up remainder, times multiplier
  const bonus = (st.banked * 2500 + st.ledger.ramps) * st.multiplier;
  st.ledger.bonus = bonus; st.score += bonus;
  st.gameOver = true; st.phase = 'gameover';
  st.banner = 'BONUS ' + bonus.toLocaleString('en-US') + ' — GAME OVER'; st.bannerMs = 4000;
}

// Plunger: hold to charge, release to launch up the lane.
export function launchBall(b, power) {
  b.vy = -(520 + power * 900);
  b.vx = 0; b.launched = true;
}
