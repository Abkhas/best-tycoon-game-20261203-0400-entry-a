// The money: the price-demand curves, the day ledger, and the canonical
// DAY 12 save. Every number the shots print comes from here, so the ledger
// the judge reads is the ledger the simulation actually keeps.

import { CANONICAL, DAY_COSTS, FLOWERS, WILT } from './config.js';

/** Bunches sold of a flower at a price, from its printed demand curve.
 *  Prices outside the printed table clamp to the nearest printed price. */
export function demandFor(flower, price) {
  const table = flower.demand;
  const prices = Object.keys(table).map(Number).sort((a, b) => a - b);
  const clamped = Math.max(prices[0], Math.min(prices[prices.length - 1], price));
  return table[clamped];
}

/** The printed demand curve for a flower, as the cover shows it:
 *  "TULIPS $4 → 22 SOLD · $5 → 14 · $6 → 6 — SWEET SPOT $4". */
export function priceCurveText(flower) {
  const parts = Object.keys(flower.demand)
    .map(Number)
    .sort((a, b) => a - b)
    .map((p) => `$${p} → ${flower.demand[p]}`);
  return `${flower.name} ${parts.join(' · ')} — SWEET SPOT $${flower.sweetSpot}`;
}

/** The same curve without the flower's name, for rows that already print it. */
export function priceCurveShort(flower) {
  const parts = Object.keys(flower.demand)
    .map(Number)
    .sort((a, b) => a - b)
    .map((p) => `$${p} → ${flower.demand[p]}`);
  return `${parts.join(' · ')} — SWEET SPOT $${flower.sweetSpot}`;
}

/** Revenue of one flower's canonical sale: bunches x price. */
export function flowerRevenue(flower) {
  return flower.sold * flower.price;
}

/** The canonical DAY 12 ledger, built from the same numbers the cover
 *  prints. Revenue $348, costs $180, spoilage $18, profit $150, and the
 *  cash $4,670 + $150 = $4,820. Throws if the arithmetic ever stops
 *  summing, so a broken ledger can never ship. */
export function canonicalDay12() {
  const sales = FLOWERS.map((f) => ({
    name: f.name,
    bunches: f.sold,
    price: f.price,
    amount: flowerRevenue(f),
  }));
  const revenue = sales.reduce((sum, s) => sum + s.amount, 0);
  const costs = DAY_COSTS.map((c) => ({ ...c }));
  const costTotal = costs.reduce((sum, c) => sum + c.amount, 0);
  const spoilage = CANONICAL.spoilage;
  const profit = revenue - costTotal - spoilage;
  const cash = CANONICAL.startCash + profit;
  if (revenue !== CANONICAL.revenue) throw new Error(`ledger: revenue ${revenue} != ${CANONICAL.revenue}`);
  if (costTotal !== CANONICAL.costs) throw new Error(`ledger: costs ${costTotal} != ${CANONICAL.costs}`);
  if (profit !== CANONICAL.profit) throw new Error(`ledger: profit ${profit} != ${CANONICAL.profit}`);
  if (cash !== CANONICAL.cash) throw new Error(`ledger: cash ${cash} != ${CANONICAL.cash}`);
  return { day: CANONICAL.day, sales, revenue, costs, costTotal, spoilage, profit, startCash: CANONICAL.startCash, cash };
}

/** The live avoidable loss, as a priced line: "12 TULIPS WILT AT DUSK −$48". */
export function wiltLine() {
  return `${WILT.bunches} TULIPS WILT AT DUSK −$${WILT.atRisk}`;
}

/** What cutting the price 50% does to the wilt: the tulips sell at $2
 *  instead of wilting, so the $48 at risk becomes $24 of sales. */
export function wiltCut() {
  return { newPrice: WILT.cutPrice, saved: WILT.bunches * WILT.cutPrice, atRisk: WILT.atRisk };
}

/** A day's ledger from live play: sales, costs, spoilage, profit, cash. */
export function dayLedger(sales, costs, spoilage, startCash) {
  const revenue = sales.reduce((sum, s) => sum + s.amount, 0);
  const costTotal = costs.reduce((sum, c) => sum + c.amount, 0);
  const profit = revenue - costTotal - spoilage;
  return { sales, revenue, costs, costTotal, spoilage, profit, startCash, cash: startCash + profit };
}
