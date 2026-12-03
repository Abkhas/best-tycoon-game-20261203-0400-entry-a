// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between five screens: title, market, price, flow and profit.
// ?seed=N fixes the market's randomness. ?shot=cover|price|flow|profit
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.

import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_DAY_END } from './world.js';
import {
  ACTION_BUILD_VIEW, ACTION_CONFIRM, ACTION_CUT_WILT, ACTION_NEXT_DAY,
  ACTION_PAUSE, ACTION_PRICE_VIEW, createInput,
} from './input.js';
import {
  createRenderer, SCREEN_FLOW, SCREEN_MARKET, SCREEN_PAUSED, SCREEN_PRICE,
  SCREEN_PROFIT, SCREEN_TITLE,
} from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_MARKET;
    announce('Day 1. Set your prices, then watch the crowd.');
  }

  function endDayToProfit() {
    screen = SCREEN_PROFIT;
    announce(`Day ${world.state.day} done. Profit ${world.state.ledger ? world.state.ledger.profit : 0}.`);
  }

  /** Screen changes and price keys for this frame's drained input. */
  function handleActions(actions, priceDelta, clicks) {
    if (actions & ACTION_CONFIRM && screen === SCREEN_TITLE) startGame();
    else if (actions & ACTION_CONFIRM && screen === SCREEN_PROFIT) screen = SCREEN_MARKET;
    else if (actions & ACTION_PAUSE && screen === SCREEN_MARKET) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_MARKET;
      announce('Selling.');
    }
    if (actions & ACTION_PRICE_VIEW && (screen === SCREEN_MARKET || screen === SCREEN_PRICE)) {
      screen = screen === SCREEN_PRICE ? SCREEN_MARKET : SCREEN_PRICE;
    }
    if (actions & ACTION_BUILD_VIEW && (screen === SCREEN_MARKET || screen === SCREEN_PRICE)) {
      screen = SCREEN_PRICE;
    }
    if (actions & ACTION_NEXT_DAY && screen === SCREEN_MARKET) {
      world.endDay();
      endDayToProfit();
    }
    if (screen === SCREEN_MARKET || screen === SCREEN_PRICE) {
      world.state.selected = input.selectedStall();
      if (priceDelta !== 0) {
        const flower = ['tulip', 'rose', 'lavender', 'sunflower', 'daisy'][world.state.selected];
        world.setPrice(flower, world.state.prices[flower] + priceDelta);
      }
    }
    // Clicks: a stall click selects it; a click on the wilt banner cuts.
    for (const click of clicks) {
      if (screen !== SCREEN_MARKET && screen !== SCREEN_PRICE) continue;
      const stallXs = [190, 420, 650, 880, 1110];
      stallXs.forEach((x, i) => {
        if (Math.abs(click.x - x) < 100 && click.y > 330 && click.y < 560) {
          world.state.selected = i;
          input.selectStall(i);
        }
      });
      if (click.y > 76 && click.y < 116 && click.x > 300 && click.x < 980 && world.state.wilt.shown) {
        world.step(0, { cutWilt: true }, false);
      }
    }
  }

  /** One fixed step of the market, given this frame's drained actions. */
  function step(actions) {
    if (screen === SCREEN_TITLE) {
      world.step(STEP, {}, true);
      return;
    }
    if (screen !== SCREEN_MARKET) return;
    const events = world.step(STEP, { cutWilt: !!(actions & ACTION_CUT_WILT) }, false);
    if (events & EVENT_DAY_END) endDayToProfit();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    // Drain the input once per frame and hand it to both halves, so no
    // press is lost between the screen handler and the world step.
    const actions = input.takeActions();
    const priceDelta = input.takePriceDelta();
    const clicks = input.takeClicks();
    handleActions(actions, priceDelta, clicks);
    if (screen === SCREEN_TITLE || screen === SCREEN_MARKET) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_MARKET)) {
        step(actions);
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, world.state.cash);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_MARKET) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Petal and Price. Press Space to open your market.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
