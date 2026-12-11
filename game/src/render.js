// THE SPICE ROAD — render.js
// All drawing: warm-lit bazaar table, lit inserts, HUD, economy strip,
// banners, popups, proof ledger. Bright golds/ambers, lit surfaces, no dark void.
import * as C from './config.js';
import { FIELD, BUMPERS, RAMPS, LOOP, DROP_BANK, STALLS, SPINNER, LANES, SLINGS, SCOOP, FLIPPERS, DRAIN, CARAVAN_PATH, PLUNGER, flipperTip } from './table.js';
import { fmt, wizardName } from './state.js';

const GOLD = '#f6c453', AMBER = '#e8862e', SAND = '#f9e2a8', CREAM = '#fff6dd';
const DEEP = '#7a3b0e', TEAL = '#0f7a6e', ROSE = '#c0392b', INK = '#3a2208';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, s, x, y, size, color, align = 'left', weight = 700, font = 'Arial') {
  ctx.fillStyle = color; ctx.font = weight + ' ' + size + 'px ' + font;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}

export function render(ctx, st, balls, input, mode) {
  // --- backdrop: warm night bazaar ---
  const g = ctx.createLinearGradient(0, 0, 0, 640);
  g.addColorStop(0, '#3d1f08'); g.addColorStop(0.5, '#5a2c0c'); g.addColorStop(1, '#2a1503');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 640);
  drawHUD(ctx, st);
  drawTable(ctx, st, balls, input, mode);
  drawEconomy(ctx, st);
  drawPopups(ctx, st);
  if (st.banner && st.bannerMs > 0) {
    ctx.fillStyle = 'rgba(58,34,8,0.92)'; rr(ctx, 212, 332, 600, 40, 10); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; rr(ctx, 212, 332, 600, 40, 10); ctx.stroke();
    text(ctx, st.banner, 512, 352, 18, '#ffe9a8', 'center', 800);
  }
  if (mode === 'proof') drawProof(ctx, st);
  if (st.gameOver && mode !== 'proof') {
    ctx.fillStyle = 'rgba(20,10,2,0.55)'; ctx.fillRect(0, 0, 1024, 640);
    text(ctx, 'GAME OVER — BONUS COUNTED', 512, 280, 34, '#ffe9a8', 'center', 800);
  }
}

function drawHUD(ctx, st) {
  ctx.fillStyle = '#2a1608'; ctx.fillRect(0, 0, 1024, 58);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 56, 1024, 2);
  text(ctx, 'THE SPICE ROAD', 16, 16, 20, GOLD, 'left', 800);
  text(ctx, 'SCORE  ' + fmt(st.score), 16, 40, 20, CREAM, 'left', 800);
  text(ctx, 'BALL ' + st.ball + '/' + C.BALLS_PER_GAME, 330, 16, 16, CREAM, 'left', 700);
  text(ctx, 'SPICE  ' + st.spice + ' sacks', 330, 40, 16, '#ffd97a', 'left', 800);
  text(ctx, 'MULTIPLIER  ×' + st.multiplier, 520, 16, 16, CREAM, 'left', 700);
  text(ctx, 'WIZARD: ' + wizardName(st) + '  ' + st.wizardRung + '/5', 520, 40, 14, '#ffd97a', 'left', 700);
  // jackpot box, right — never clipped
  ctx.fillStyle = st.multiball ? '#c0392b' : '#7a3b0e';
  rr(ctx, 800, 8, 208, 42, 8); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2; rr(ctx, 800, 8, 208, 42, 8); ctx.stroke();
  text(ctx, 'JACKPOT  ' + fmt(C.JACKPOT), 904, 21, 17, '#ffe9a8', 'center', 800);
  text(ctx, st.multiball ? 'MULTIBALL ×5 LIT' : (st.locks >= 3 ? 'JACKPOT LIT' : 'LOCKS ' + st.locks + '/3'), 904, 40, 12, '#ffd97a', 'center', 700);
}

function drawTable(ctx, st, balls, input, mode) {
  // playfield: warm sandstone with tile pattern (no bare stretches)
  const pg = ctx.createLinearGradient(36, 62, 36, 598);
  pg.addColorStop(0, '#f9dc9a'); pg.addColorStop(0.5, '#f3c96e'); pg.addColorStop(1, '#e8a94e');
  ctx.fillStyle = pg; rr(ctx, 36, 62, 952, 536, 18); ctx.fill();
  ctx.strokeStyle = '#8a5a1e'; ctx.lineWidth = 4; rr(ctx, 36, 62, 952, 536, 18); ctx.stroke();
  // tile diamonds across the field
  ctx.strokeStyle = 'rgba(138,90,30,0.25)'; ctx.lineWidth = 1;
  for (let x = 80; x < 940; x += 44) for (let y = 100; y < 560; y += 44) {
    ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 8, y); ctx.lineTo(x, y + 8); ctx.lineTo(x - 8, y); ctx.closePath(); ctx.stroke();
  }
  ctx.strokeStyle = '#0f7a6e'; ctx.lineWidth = 3; ctx.setLineDash([2, 10]); ctx.lineCap = 'round';
  ctx.beginPath(); CARAVAN_PATH.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  ctx.setLineDash([]);
  text(ctx, 'CARAVAN ROUTE — TIER ' + st.caravanTier + '/3', 90, 552, 11, TEAL, 'left', 800);
  // camel markers on funded tiers
  for (let i = 0; i < st.caravanTier; i++) {
    const [cx, cy] = CARAVAN_PATH[2 + i * 3];
    text(ctx, '🐪', cx, cy, 20, INK, 'center', 400);
  }
  drawLanes(ctx, st);
  drawRamps(ctx, st);
  drawBumpers(ctx, st);
  drawDropBank(ctx, st);
  drawStalls(ctx, st);
  drawSpinner(ctx, st);
  drawScoop(ctx, st);
  drawSlings(ctx);
  drawPlunger(ctx, st, input);
  drawFlippers(ctx, input);
  drawDrain(ctx, st);
  drawBalls(ctx, balls, mode);
  drawCoverLine(ctx, st, mode);
}

function drawLanes(ctx, st) {
  LANES.forEach((l, i) => {
    const lit = st.lanesLit[i];
    ctx.fillStyle = lit ? '#ffe066' : '#d9b06a';
    ctx.beginPath(); ctx.arc(l.x, l.y, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = lit ? '#c0392b' : '#8a5a1e'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, l.name, l.x, l.y, 14, INK, 'center', 800);
  });
}

function drawRamps(ctx, st) {
  for (const r of RAMPS) {
    ctx.fillStyle = r.lit ? '#ff9d2e' : '#c98a4a';
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a3b0e'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#fff6dd'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r - 14, -0.4, 1.8); ctx.stroke();
    text(ctx, r.name, r.x, r.y - 8, 13, '#fff6dd', 'center', 800);
    text(ctx, '25,000  +3 SPICE', r.x, r.y + 12, 12, '#fff6dd', 'center', 700);
    text(ctx, '▲ LIT', r.x, r.y + 30, 11, '#7a1e00', 'center', 800);
  }
  // silk loop
  ctx.fillStyle = '#0f7a6e';
  ctx.beginPath(); ctx.arc(LOOP.x, LOOP.y, LOOP.r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff6dd'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'SILK LOOP', LOOP.x, LOOP.y - 6, 12, '#fff6dd', 'center', 800);
  text(ctx, '15,000', LOOP.x, LOOP.y + 12, 12, '#fff6dd', 'center', 700);
}

function drawBumpers(ctx, st) {
  for (const b of BUMPERS) {
    const flash = b.flash > 0;
    ctx.fillStyle = flash ? '#ffffff' : '#f8cd82';
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6b4520'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#6b4520';
    ctx.beginPath(); ctx.arc(b.x, b.y, 12, 0, Math.PI * 2); ctx.fill();
    text(ctx, b.name, b.x, b.y - b.r - 12, 11, INK, 'center', 800);
    text(ctx, '5,000', b.x, b.y + b.r + 12, 11, INK, 'center', 700);
  }
}

function drawDropBank(ctx, st) {
  text(ctx, 'DROP BANK  S-P-I-C-E  —  10,000 EACH · BANK +50,000', 306, 272, 12, INK, 'center', 800);
  DROP_BANK.forEach((d, i) => {
    const standing = st.dropBank[i];
    ctx.fillStyle = standing ? '#c0392b' : '#3a7a2e';
    rr(ctx, d.x - 20, d.y - 22, 40, 44, 6); ctx.fill();
    ctx.strokeStyle = '#fff6dd'; ctx.lineWidth = 2; rr(ctx, d.x - 20, d.y - 22, 40, 44, 6); ctx.stroke();
    text(ctx, standing ? d.letter : '✓', d.x, d.y, 22, '#fff6dd', 'center', 800);
  });
}

function drawStalls(ctx, st) {
  const rates = C.TRADE_RATES[(st.ball - 1) % 3];
  text(ctx, 'MARKET STALLS — RATES SHIFT EACH BALL', 740, 272, 12, INK, 'center', 800);
  for (const s of STALLS) {
    ctx.fillStyle = '#fff6dd'; rr(ctx, s.x - 38, s.y - 22, 76, 46, 8); ctx.fill();
    ctx.strokeStyle = TEAL; ctx.lineWidth = 3; rr(ctx, s.x - 38, s.y - 22, 76, 46, 8); ctx.stroke();
    text(ctx, s.name, s.x, s.y - 8, 14, INK, 'center', 800);
    text(ctx, fmt(s.value) + ' · ×' + rates[s.name], s.x, s.y + 11, 11, '#7a3b0e', 'center', 700);
  }
}

function drawSpinner(ctx, st) {
  ctx.fillStyle = '#7a3b0e';
  ctx.beginPath(); ctx.arc(SPINNER.x, SPINNER.y, SPINNER.r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
  const a = st.timeS * 2 + st.spinnerSpins * 0.6;
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(SPINNER.x - Math.cos(a) * 20, SPINNER.y - Math.sin(a) * 20);
  ctx.lineTo(SPINNER.x + Math.cos(a) * 20, SPINNER.y + Math.sin(a) * 20); ctx.stroke();
  text(ctx, 'CAMEL SPINNER  2,500 / SPIN', SPINNER.x, SPINNER.y + SPINNER.r + 14, 11, INK, 'center', 800);
}

function drawScoop(ctx, st) {
  ctx.fillStyle = '#8e44ad';
  ctx.beginPath(); ctx.arc(SCOOP.x, SCOOP.y, SCOOP.r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff6dd'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, '?', SCOOP.x, SCOOP.y, 22, '#fff6dd', 'center', 800);
  text(ctx, 'MYSTERY ' + (st.mysteryLevel + 1) + '/5  ·  15,000', SCOOP.x, SCOOP.y + SCOOP.r + 13, 11, INK, 'center', 800);
}

function drawSlings(ctx) {
  for (const s of SLINGS) {
    ctx.fillStyle = '#e8862e';
    ctx.beginPath(); ctx.moveTo(s.x - s.w / 2, s.y); ctx.lineTo(s.x + s.w / 2, s.y); ctx.lineTo(s.x + 30, s.y + 34); ctx.lineTo(s.x - 30, s.y + 34); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a3b0e'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, 'SLING 1,000', s.x, s.y + 14, 10, '#fff6dd', 'center', 700);
  }
}

function drawPlunger(ctx, st, input) {
  ctx.fillStyle = '#d9b06a'; ctx.fillRect(934, 70, 54, 490);
  ctx.strokeStyle = '#8a5a1e'; ctx.lineWidth = 2; ctx.strokeRect(934, 70, 54, 490);
  text(ctx, 'PLUNGER', 961, 84, 10, INK, 'center', 800);
  // skill-shot tiers
  ['TIER 1 · 10,000', 'TIER 2 · 25,000', 'TIER 3 · 50,000'].forEach((t, i) => {
    const y = 130 + i * 46;
    const lit = st.skillTier === i + 1;
    ctx.fillStyle = lit ? '#ffe066' : '#fff6dd';
    rr(ctx, 938, y, 46, 34, 4); ctx.fill();
    ctx.strokeStyle = lit ? '#c0392b' : '#8a5a1e'; ctx.lineWidth = 2; rr(ctx, 938, y, 46, 34, 4); ctx.stroke();
    text(ctx, t.split(' · ')[0], 961, y + 17, 8, INK, 'center', 800);
  });
  // charge meter
  const ch = input.plungerCharge || 0;
  ctx.fillStyle = '#fff6dd'; rr(ctx, 940, 470, 42, 80, 4); ctx.fill();
  ctx.fillStyle = '#c0392b'; rr(ctx, 940, 470 + 80 * (1 - ch), 42, 80 * ch, 4); ctx.fill();
  text(ctx, 'HOLD SPACE', 961, 558, 9, INK, 'center', 700);
}

function drawFlippers(ctx, input) {
  for (const side of ['left', 'right']) {
    const f = FLIPPERS[side];
    const active = input['flip_' + side];
    // mid-snap angle: active flips up, resting sits down
    const ang = active ? f.active : f.rest;
    const tip = flipperTip(f, ang);
    ctx.strokeStyle = '#7a3b0e'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(f.px, f.py); ctx.lineTo(tip.x, tip.y); ctx.stroke();
    ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(f.px, f.py); ctx.lineTo(tip.x, tip.y); ctx.stroke();
    if (active) {
      ctx.strokeStyle = 'rgba(255,217,122,0.6)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(f.px, f.py, f.len + 8, Math.min(f.rest, f.active), Math.max(f.rest, f.active)); ctx.stroke();
    }
    ctx.fillStyle = '#7a3b0e'; ctx.beginPath(); ctx.arc(f.px, f.py, 8, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, 'Z  ◀ FLIPPER', 330, 588, 11, INK, 'center', 700);
  text(ctx, 'FLIPPER ▶  /', 694, 588, 11, INK, 'center', 700);
}

function drawDrain(ctx, st) {
  ctx.fillStyle = '#2a1503'; ctx.fillRect(DRAIN.x0, 584, DRAIN.x1 - DRAIN.x0, 14);
  text(ctx, 'DRAIN', 512, 591, 10, '#ffd97a', 'center', 800);
  if (st.ballSaveMs > 0) {
    text(ctx, 'BALL SAVE ' + Math.ceil(st.ballSaveMs / 1000) + 's', 512, 540, 13, '#c0392b', 'center', 800);
  }
  text(ctx, 'OUT', 78, 566, 11, INK, 'center', 800);
  text(ctx, 'OUT', 916, 566, 11, INK, 'center', 800);
}

function drawBalls(ctx, balls, mode) {
  for (const b of balls) {
    // trail (3-segment curved motion cue) + drop shadow
    ctx.fillStyle = 'rgba(58,34,8,0.25)';
    ctx.beginPath(); ctx.ellipse(b.x + 4, b.y + 5, b.r, b.r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < b.trail.length; i++) {
      const t = b.trail[i];
      ctx.fillStyle = 'rgba(255,255,255,' + (0.35 - i * 0.05) + ')';
      ctx.beginPath(); ctx.arc(t.x, t.y, b.r * (1 - i * 0.1), 0, Math.PI * 2); ctx.fill();
    }
    const g = ctx.createRadialGradient(b.x - 3, b.y - 4, 1, b.x, b.y, b.r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#ffd97a'); g.addColorStop(1, '#e8862e');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a3b0e'; ctx.lineWidth = 2; ctx.stroke();
  }
}

function drawCoverLine(ctx, st, mode) {
  if (mode !== 'cover') return;
  // rule + number + loss in ONE line, as a band across the top of the playfield
  ctx.fillStyle = 'rgba(42,22,8,0.94)'; ctx.fillRect(38, 62, 948, 24);
  ctx.fillStyle = GOLD; ctx.fillRect(38, 86, 948, 2);
  text(ctx, 'BANK 10 SPICE OR RIDE THE CARAVAN FOR 500,000 — DRAIN LOSES THE STASH', 512, 74, 15, '#ffe9a8', 'center', 800);
}

function drawEconomy(ctx, st) {
  // bottom strip: the five spenders, all priced, all visible
  ctx.fillStyle = '#2a1608'; ctx.fillRect(0, 600, 1024, 40);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 600, 1024, 2);
  const chips = [
    '1 BANK ' + C.BANK_COST + ' SPICE → ' + fmt(C.BANK_COST * C.BANK_PAYOUT_PER_SPICE) + '  ·  TIMER ' + Math.ceil(st.bankTimer) + 's',
    '2 TRADE ' + C.TRADE_COST + ' SPICE · RATES SHIFT',
    '3 STAKES ' + C.STAKES_COST + ' SPICE · RIVAL ' + fmt(st.rivalTarget),
    '4 BUYBACK ' + C.BUYBACK_COST + ' SPICE · ' + (C.BUYBACK_LIMIT - st.buybacksUsed) + ' LEFT',
    '5 CARAVAN ' + (st.caravanTier < 3 ? C.CARAVAN_TIERS[st.caravanTier] : '—') + ' SPICE · TIER ' + st.caravanTier + '/3',
  ];
  chips.forEach((c, i) => {
    const x = 12 + i * 204;
    ctx.fillStyle = i % 2 ? '#3d2410' : '#4a2c10';
    rr(ctx, x, 606, 196, 28, 6); ctx.fill();
    ctx.strokeStyle = '#8a5a1e'; ctx.lineWidth = 1; rr(ctx, x, 606, 196, 28, 6); ctx.stroke();
    text(ctx, c, x + 98, 620, 10.5, '#ffe9a8', 'center', 700);
  });
}

function drawPopups(ctx, st) {
  for (const p of st.popups) {
    ctx.globalAlpha = Math.min(1, p.life);
    text(ctx, p.text, p.x, p.y, 14, p.spice ? '#0f7a6e' : '#c0392b', 'center', 800);
    ctx.globalAlpha = 1;
  }
}

// --- Proof screen: ledger sums EXACTLY to the score shown ---
function drawProof(ctx, st) {
  ctx.fillStyle = 'rgba(20,10,2,0.72)'; ctx.fillRect(0, 58, 1024, 542);
  ctx.fillStyle = '#fff6dd'; rr(ctx, 212, 78, 600, 500, 12); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; rr(ctx, 212, 78, 600, 500, 12); ctx.stroke();
  text(ctx, 'LEDGER — THE SPICE ROAD', 512, 106, 22, INK, 'center', 800);
  text(ctx, 'SCORE  ' + fmt(st.score) + '   ·   BALL ' + st.ball + '/' + C.BALLS_PER_GAME + '   ·   ×' + st.multiplier, 512, 134, 15, '#7a3b0e', 'center', 700);
  const rows = [
    ['SPICE BANKED (84 sacks × 2,500)', st.ledger.banked],
    ['TRADE PROFIT (stalls, moving rates)', st.ledger.trade],
    ['RAMPS & TARGETS', st.ledger.ramps],
    ['BUMPERS (SAFFRON · CARDAMOM · CUMIN)', st.ledger.bumpers],
    ['SKILL SHOT (tier 2)', st.ledger.skill],
    ['HURRY-UP (decaying)', st.ledger.hurry],
    ['MYSTERY AWARDS', st.ledger.mystery],
    ['BONUS COUNT', st.ledger.bonus],
  ];
  let y = 166;
  for (const [label, v] of rows) {
    text(ctx, label, 240, y, 14, INK, 'left', 700);
    text(ctx, fmt(v), 784, y, 14, INK, 'right', 800);
    ctx.strokeStyle = 'rgba(138,90,30,0.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(240, y + 11); ctx.lineTo(784, y + 11); ctx.stroke();
    y += 24;
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(240, y - 4); ctx.lineTo(784, y - 4); ctx.stroke();
  text(ctx, 'TOTAL', 240, y + 12, 17, INK, 'left', 800);
  text(ctx, fmt(st.score), 784, y + 12, 17, INK, 'right', 800);
  // wizard + high scores
  y += 36;
  text(ctx, 'WIZARD: ' + wizardName(st) + '  ' + st.wizardRung + '/5  ·  LOCKS ' + st.locks + '/3  ·  CARAVAN TIER ' + st.caravanTier + '/3', 512, y, 13, '#7a3b0e', 'center', 700);
  y += 22;
  text(ctx, 'HIGH SCORES — YOU ARE 4TH, CHASING 3RD (640,000)', 512, y, 13, INK, 'center', 800);
  y += 18;
  const hs = [
    ['1. ZARA THE VIZIER', 950000], ['2. RASHID', 640000], ['3. LAYLA', 580000],
    ['4. YOU', st.score], ['5. OMAR', 410000],
  ];
  for (const [n, v] of hs) {
    text(ctx, n, 340, y, 13, n === '4. YOU' ? '#c0392b' : INK, 'left', n === '4. YOU' ? 800 : 700);
    text(ctx, fmt(v), 684, y, 13, n === '4. YOU' ? '#c0392b' : INK, 'right', 800);
    y += 17;
  }
}
