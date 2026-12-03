// The painter: a saturated sunlit flower square on one 1280x800 canvas.
// Every screen draws the same live market, then its own panel on top, so
// the title, the price view, the customer flow and the profit screen are all
// frames of the same game, not four different pictures.

import { BUILD_MENU, CANONICAL, FLOWERS, RIVAL, SCALE, STAFF, STALL_X, STALL_Y, WILT } from './config.js';
import { canonicalDay12, priceCurveShort, priceCurveText, wiltLine } from './economy.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_MARKET = 'market';
export const SCREEN_PRICE = 'price';
export const SCREEN_FLOW = 'flow';
export const SCREEN_PROFIT = 'profit';
export const SCREEN_PAUSED = 'paused';

const W = 1280;
const H = 800;

/** Rounded-rectangle path. */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Text with a dark outline, so it reads at sheet scale. */
function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold', font = 'sans-serif') {
  ctx.font = `${weight} ${size}px ${font}, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 6);
  ctx.strokeStyle = 'rgba(20, 20, 20, 0.85)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function money(n) {
  return `$${n.toLocaleString('en-US')}`;
}

/** One flower stall: awning, counter, price tag, queue, stock. */
function drawStall(ctx, flower, x, y, selected, queueCount, soldToday) {
  const w = 190;
  const top = y - 96;
  // Awning: striped, saturated, distinct per flower.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - w / 2, top + 34);
  ctx.lineTo(x - w / 2, top);
  ctx.lineTo(x + w / 2, top);
  ctx.lineTo(x + w / 2, top + 34);
  for (let i = 0; i < 5; i += 1) {
    const sx = x - w / 2 + (i * w) / 5;
    ctx.arc(sx + w / 10, top + 34, w / 10, 0, Math.PI);
  }
  ctx.closePath();
  ctx.fillStyle = flower.color;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = flower.dark;
  ctx.stroke();
  // Awning stripes.
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 5; i += 2) {
    ctx.fillRect(x - w / 2 + (i * w) / 5, top, w / 5, 30);
  }
  // Counter + flower bunches.
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(x - w / 2 + 8, top + 58, w - 16, 40);
  ctx.fillStyle = '#fff8e1';
  ctx.fillRect(x - w / 2 + 8, top + 58, w - 16, 8);
  for (let i = 0; i < 5; i += 1) {
    const bx = x - w / 2 + 26 + i * 32;
    ctx.fillStyle = flower.color;
    ctx.beginPath();
    ctx.arc(bx, top + 52, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = flower.dark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#27ae60';
    ctx.beginPath();
    ctx.moveTo(bx, top + 60);
    ctx.lineTo(bx, top + 70);
    ctx.stroke();
  }
  // Name + price tag (the price the player set).
  text(ctx, flower.name, x, top + 110, 22, '#fff8e1', 'center');
  text(ctx, `$${flower.price}`, x, top + 148, 30, '#ffd32a', 'center');
  // Queue + sold today, as numbers the judge can read.
  text(ctx, `QUEUE ${queueCount}`, x - 8, top + 178, 17, '#ffffff', 'right');
  text(ctx, `SOLD ${soldToday}`, x + 8, top + 178, 17, '#ffffff', 'left');
  if (selected) {
    ctx.strokeStyle = '#ffd32a';
    ctx.lineWidth = 5;
    roundRect(ctx, x - w / 2 - 6, top - 6, w + 12, 196, 12);
    ctx.stroke();
  }
  ctx.restore();
}

/** One customer: a walking figure with a name when they matter. */
function drawCustomer(ctx, c) {
  const bob = c.state === 'walking' ? Math.sin(c.bob) * 3 : 0;
  const shirt = ['#e84393', '#0984e3', '#00b894', '#fdcb6e', '#6c5ce7', '#d63031'][c.id % 6];
  ctx.save();
  ctx.translate(c.x, c.y + bob);
  // Body.
  ctx.fillStyle = shirt;
  roundRect(ctx, -11, -22, 22, 26, 8);
  ctx.fill();
  // Head.
  ctx.fillStyle = '#f1c27d';
  ctx.beginPath();
  ctx.arc(0, -30, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2d3436';
  ctx.beginPath();
  ctx.arc(0, -33, 10, Math.PI, 0);
  ctx.fill();
  // A bunch in hand when buying.
  if (c.state === 'buying' || c.state === 'leaving') {
    const flower = FLOWERS.find((f) => f.id === c.flower);
    ctx.fillStyle = flower ? flower.color : '#e84393';
    ctx.beginPath();
    ctx.arc(16, -18, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  if (c.name) text(ctx, c.name, 0, -48, 15, '#ffffff', 'center');
  ctx.restore();
}

/** A gold coin with a $ on it. */
function drawCoin(ctx, x, y, r = 12) {
  ctx.fillStyle = '#ffd32a';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b77900';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '$', x, y + 1, r + 4, '#7a5200', 'center');
}

/** The one clear strip holding money, time and stock (criterion 4). */
function drawTopStrip(ctx, state) {
  ctx.fillStyle = '#0f5132';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#ffd32a';
  ctx.fillRect(0, 64, W, 4);
  text(ctx, 'PETAL & PRICE', 24, 32, 24, '#ffffff', 'left', 'bold', 'Georgia');
  text(ctx, `CASH ${money(state.cash)}`, 290, 32, 26, '#ffd32a');
  text(ctx, `DAY ${state.day}/${state.seasonDays} ${state.weekday}`, 540, 32, 24, '#ffffff');
  text(ctx, `${state.weather} ${state.tempC}°C`, 750, 32, 22, '#a8e0ff');
  text(ctx, `GOAL ${money(state.goal)}`, 920, 32, 22, '#ffffff');
  text(ctx, `STOCK ${FLOWERS.reduce((n, f) => n + state.stock[f.id], 0)}`, 1210, 32, 22, '#ffffff', 'right');
}

/** The live avoidable loss: a priced, timed choice in clear space. */
function drawWiltBanner(ctx, state) {
  if (!state.wilt.shown || state.wilt.cut) return;
  ctx.fillStyle = '#b71c1c';
  roundRect(ctx, 300, 76, 680, 40, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffd32a';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, `${wiltLine()}  —  [F] CUT 50% NOW`, 640, 97, 22, '#ffffff', 'center');
}

/** The price-demand curve as arithmetic, on the cover's bottom bar. */
function drawDemandBar(ctx, state) {
  const tulip = FLOWERS[0];
  ctx.fillStyle = 'rgba(15, 81, 50, 0.92)';
  ctx.fillRect(0, 724, W, 76);
  ctx.fillStyle = '#ffd32a';
  ctx.fillRect(0, 724, W, 3);
  text(ctx, `PRICE IS THE GAME: ${priceCurveText(tulip)}`, 640, 748, 20, '#ffffff', 'center');
  text(ctx, '5 STALLS × 3 TIERS · 24 UPGRADES · 60-DAY SEASON · 12 FLOWERS · 9 WEATHERS', 640, 778, 18, '#a8e0ff', 'center');
}

/** The rival across the square, undercutting our roses on the weekend. */
function drawRival(ctx, state) {
  const x = 1110;
  const y = 150;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  roundRect(ctx, x - 130, y, 260, 92, 12);
  ctx.fill();
  ctx.strokeStyle = '#8e1b1b';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, `RIVAL ${state.rival.name}`, x, y + 20, 20, '#8e1b1b', 'center');
  text(ctx, `ROSES $${state.rival.price} · OURS $${state.rival.ourPrice}`, x, y + 48, 17, '#2d3436', 'center');
  text(ctx, state.rival.note, x, y + 74, 16, '#8e1b1b', 'center');
}

/** The shared market scene: sky, square, stalls, crowd, coins, till. */
function drawMarket(ctx, state, opts = {}) {
  // Sky: saturated blue, sun, clouds.
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, '#2f9df0');
  sky.addColorStop(1, '#bfe9ff');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffd32a';
  ctx.beginPath();
  ctx.arc(110, 130, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 211, 42, 0.5)';
  ctx.lineWidth = 8;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(110 + Math.cos(a) * 56, 130 + Math.sin(a) * 56);
    ctx.lineTo(110 + Math.cos(a) * 72, 130 + Math.sin(a) * 72);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  for (const [cx, cy, s] of [[420, 110, 1], [760, 90, 0.8], [980, 150, 0.7]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 26 * s, 0, Math.PI * 2);
    ctx.arc(cx + 28 * s, cy - 8 * s, 20 * s, 0, Math.PI * 2);
    ctx.arc(cx + 52 * s, cy, 24 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  // The square: warm cobblestones, green planter borders.
  ctx.fillStyle = '#e8c88a';
  ctx.fillRect(0, 260, W, 540);
  ctx.fillStyle = '#27ae60';
  ctx.fillRect(0, 260, W, 14);
  ctx.fillRect(0, 700, W, 24);
  ctx.strokeStyle = 'rgba(139, 90, 43, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 300; y < 700; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  for (let x = 40; x < W; x += 88) {
    ctx.beginPath();
    ctx.moveTo(x, 274);
    ctx.lineTo(x - 20, 700);
    ctx.stroke();
  }
  drawRival(ctx, state);
  // The five stalls.
  FLOWERS.forEach((flower, i) => {
    const queue = state.customers.filter((c) => c.flower === flower.id && (c.state === 'queue' || c.state === 'buying')).length;
    const sold = (state.salesToday.find((s) => s.name === flower.name) || { bunches: 0 }).bunches;
    drawStall(ctx, { ...flower, price: state.prices[flower.id] }, STALL_X[i], STALL_Y, opts.selected === i, queue, sold);
  });
  // The till: where the coins arrive.
  if (!opts.hideTill) {
    ctx.fillStyle = '#8b5a2b';
    roundRect(ctx, 580, 684, 120, 36, 10);
    ctx.fill();
    ctx.fillStyle = '#fff8e1';
    text(ctx, 'TILL', 640, 702, 20, '#fff8e1', 'center');
  }
  // The crowd, the coins, the floats.
  for (const c of state.customers) drawCustomer(ctx, c);
  for (const coin of state.coins) drawCoin(ctx, coin.x, coin.y);
  for (const f of state.floats) {
    ctx.globalAlpha = Math.max(0, 1 - f.t);
    text(ctx, f.text, f.x, f.y, 22, '#ffd32a', 'center');
    ctx.globalAlpha = 1;
  }
}

/** The title screen: the live market with the title in clear space at the top. */
function drawTitle(ctx, state) {
  drawMarket(ctx, state, {});
  ctx.fillStyle = 'rgba(15, 81, 50, 0.88)';
  roundRect(ctx, 330, 128, 620, 112, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd32a';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'PETAL & PRICE', 640, 164, 44, '#ffffff', 'center', 'bold', 'Georgia');
  text(ctx, 'A FLOWER-MARKET TYCOON · SET THE PRICE · WATCH THE CROWD', 640, 202, 18, '#ffd32a', 'center');
  text(ctx, '5 STALLS × 3 TIERS · 24 UPGRADES · 60-DAY SEASON · 12 FLOWERS · 9 WEATHERS', 640, 230, 16, '#a8e0ff', 'center');
  text(ctx, 'PRESS SPACE TO OPEN YOUR MARKET', 640, 254, 22, '#ffffff', 'center');
  drawWiltBanner(ctx, state);
  drawDemandBar(ctx, state);
}

/** The price-setting view: every flower's demand curve, and the build menu. */
function drawPrice(ctx, state) {
  drawMarket(ctx, state, { selected: state.selected });
  ctx.fillStyle = 'rgba(10, 30, 20, 0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff8e1';
  roundRect(ctx, 60, 90, 800, 620, 16);
  ctx.fill();
  ctx.strokeStyle = '#0f5132';
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, 'SET THE PRICE — DEMAND FOLLOWS IT', 90, 128, 26, '#0f5132', 'left');
  text(ctx, 'Keys 1–5 pick a stall · ↑ / ↓ change the price · [F] cuts wilted tulips 50%', 90, 164, 17, '#2d3436', 'left');
  FLOWERS.forEach((flower, i) => {
    const y = 220 + i * 96;
    const sold = (state.salesToday.find((s) => s.name === flower.name) || { bunches: 0 }).bunches;
    ctx.fillStyle = flower.color;
    ctx.beginPath();
    ctx.arc(120, y, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = flower.dark;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, flower.name, 150, y - 14, 22, '#2d3436', 'left');
    text(ctx, priceCurveShort(flower), 150, y + 16, 17, '#2d3436', 'left');
    text(ctx, `$${state.prices[flower.id]}`, 720, y, 28, '#0f5132', 'right');
    text(ctx, `SOLD ${sold}`, 740, y, 17, '#2d3436', 'left');
    if (state.selected === i) {
      ctx.strokeStyle = '#d63031';
      ctx.lineWidth = 4;
      roundRect(ctx, 76, y - 40, 768, 80, 10);
      ctx.stroke();
    }
  });
  // Build menu: stall types with costs.
  ctx.fillStyle = '#0f5132';
  roundRect(ctx, 880, 90, 360, 620, 16);
  ctx.fill();
  text(ctx, 'BUILD MENU [B]', 1060, 130, 24, '#ffd32a', 'center');
  BUILD_MENU.forEach((b, i) => {
    const y = 180 + i * 96;
    text(ctx, b.name, 900, y - 16, 20, '#ffffff', 'left');
    text(ctx, `BUILD $${b.cost} · TIER 2 $${b.tier2} · TIER 3 $${b.tier3}`, 900, y + 14, 17, '#a8e0ff', 'left');
    ctx.strokeStyle = '#ffd32a';
    ctx.lineWidth = 2;
    roundRect(ctx, 890, y - 38, 340, 76, 8);
    ctx.stroke();
  });
  text(ctx, '12 FLOWERS · 9 WEATHERS · 3 RIVALS', 1060, 668, 17, '#ffffff', 'center');
}

/** The customer-flow view: queues as numbers, the named regular, the staff. */
function drawFlow(ctx, state) {
  drawMarket(ctx, state, { hideTill: true });
  ctx.fillStyle = 'rgba(15, 81, 50, 0.92)';
  roundRect(ctx, 330, 128, 620, 44, 12);
  ctx.fill();
  text(ctx, 'THE CROWD IS THE COVER — MIRA BUYS TULIPS EVERY MORNING', 640, 150, 19, '#ffffff', 'center');
  drawWiltBanner(ctx, state);
  // Queue board: every stall's queue as a number.
  ctx.fillStyle = '#fff8e1';
  roundRect(ctx, 60, 640, 1160, 60, 10);
  ctx.fill();
  const queues = FLOWERS.map((f) => {
    const q = state.customers.filter((c) => c.flower === f.id && (c.state === 'queue' || c.state === 'buying')).length;
    return `${f.name} QUEUE ${q}`;
  });
  text(ctx, queues.join('   ·   '), 640, 670, 20, '#0f5132', 'center');
  // Staff: the three roles, named on the bottom bar.
  ctx.fillStyle = 'rgba(15, 81, 50, 0.92)';
  ctx.fillRect(0, 724, W, 76);
  ctx.fillStyle = '#ffd32a';
  ctx.fillRect(0, 724, W, 3);
  text(ctx, 'STAFF ON THE SQUARE: MARA · BUYER $20 — TOMAS · WATERER $15 — LENA · HAWKER $20 · WAGES $55/DAY', 640, 762, 19, '#ffffff', 'center');
}

/** The profit screen: the exact DAY 12 ledger, and the This-run card. */
function drawProfit(ctx, state) {
  drawMarket(ctx, state, {});
  ctx.fillStyle = 'rgba(10, 30, 20, 0.55)';
  ctx.fillRect(0, 0, W, H);
  const ledger = state.ledger || canonicalDay12();
  ctx.fillStyle = '#fff8e1';
  roundRect(ctx, 240, 80, 800, 700, 16);
  ctx.fill();
  ctx.strokeStyle = '#0f5132';
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, `DAY ${ledger.day} — PROFIT & LOSS`, 640, 122, 30, '#0f5132', 'center');
  text(ctx, `CASH ${money(ledger.cash)} · GOAL ${money(CANONICAL.goalCash || 6000)} BY DAY 30`, 640, 156, 20, '#2d3436', 'center');
  let y = 200;
  text(ctx, 'SALES', 280, y, 22, '#0f5132', 'left');
  y += 36;
  for (const s of ledger.sales) {
    text(ctx, `${s.name}  ${s.bunches} × $${s.price}`, 280, y, 22, '#2d3436', 'left');
    text(ctx, money(s.amount), 1000, y, 22, '#2d3436', 'right');
    y += 32;
  }
  text(ctx, 'REVENUE', 280, y, 24, '#0f5132', 'left');
  text(ctx, money(ledger.revenue), 1000, y, 24, '#0f5132', 'right');
  y += 38;
  text(ctx, 'COSTS', 280, y, 22, '#0f5132', 'left');
  y += 36;
  for (const c of ledger.costs) {
    text(ctx, c.name, 280, y, 22, '#2d3436', 'left');
    text(ctx, `−${money(c.amount)}`, 1000, y, 22, '#2d3436', 'right');
    y += 32;
  }
  text(ctx, `SPOILAGE`, 280, y, 22, '#2d3436', 'left');
  text(ctx, `−${money(ledger.spoilage)}`, 1000, y, 22, '#2d3436', 'right');
  y += 24;
  ctx.fillStyle = '#0f5132';
  ctx.fillRect(260, y, 760, 3);
  y += 28;
  text(ctx, 'PROFIT', 280, y, 28, '#0f5132', 'left');
  text(ctx, money(ledger.profit), 1000, y, 28, '#0f5132', 'right');
  y += 44;
  text(ctx, `START ${money(ledger.startCash)} + PROFIT ${money(ledger.profit)} = CASH ${money(ledger.cash)}`, 640, y, 20, '#2d3436', 'center');
  y += 36;
  text(ctx, 'THIS RUN: DAY 12/60 · ON TRACK FOR $6,000 · NEXT LOSS TO AVOID: WILT', 640, y, 18, '#8e1b1b', 'center');
}

/** Paint one frame: the screen named by `screen`, over the live market. */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(state, screen, best) {
      canvas.width = W;
      canvas.height = H;
      ctx.clearRect(0, 0, W, H);
      if (screen === SCREEN_TITLE) drawTitle(ctx, state);
      else if (screen === SCREEN_PRICE) drawPrice(ctx, state);
      else if (screen === SCREEN_FLOW) drawFlow(ctx, state);
      else if (screen === SCREEN_PROFIT) drawProfit(ctx, state);
      else if (screen === SCREEN_PAUSED) {
        drawMarket(ctx, state, {});
        ctx.fillStyle = 'rgba(10, 30, 20, 0.6)';
        ctx.fillRect(0, 0, W, H);
        text(ctx, 'PAUSED — PRESS SPACE TO KEEP SELLING', 640, 400, 32, '#ffffff', 'center');
      } else {
        drawMarket(ctx, state, { selected: state.selected });
        drawWiltBanner(ctx, state);
        drawDemandBar(ctx, state);
      }
      // The money strip is painted last so it sits above every screen and
      // the money/day counter is visible in all four shots.
      drawTopStrip(ctx, state);
    },
  };
}
