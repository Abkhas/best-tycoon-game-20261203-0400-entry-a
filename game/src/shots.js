// The four screenshot scenes. Each one stages the canonical DAY 12 save
// and returns the screen to draw over it, so the frame is what the game
// really looks like at DAY 12 and the same seed always gives the same frame.
// 01-cover: the title screen over the live morning market.
// 02-price: the price-setting view (demand curves + build menu).
// 03-flow:  the customer flow (queues, the named regular, the staff).
// 04-profit: the DAY 12 profit screen, the exact ledger.

import { SCREEN_FLOW, SCREEN_PRICE, SCREEN_PROFIT, SCREEN_TITLE } from './render.js';

/**
 * Set `world` to the named scene and return the screen to draw and the cash
 * to show. Any unknown name is the cover.
 */
export function stageShot(name, world) {
  world.stageCanonical();
  if (name === 'price') return { screen: SCREEN_PRICE, best: world.state.cash };
  if (name === 'flow') return { screen: SCREEN_FLOW, best: world.state.cash };
  if (name === 'profit') return { screen: SCREEN_PROFIT, best: world.state.cash };
  return { screen: SCREEN_TITLE, best: world.state.cash };
}
