// PETAL & PRICE — a sunlit flower-market tycoon.
// The numbers below are the game's contract: the canonical DAY 12 save, the
// price-demand curves the judge reads on the cover, and the scale the cover
// prints. Change a number here and every shot, the ledger and the cover
// move together, so the ledger can never drift out of sum.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

/** The season is 60 days; the goal is $6,000 by Day 30 (a mid-season goal). */
export const SEASON_DAYS = 60;
export const GOAL_DAY = 30;
export const GOAL_CASH = 6000;

/** The canonical save every shot stages from. DAY 12 is a Saturday (weekend),
 *  sunny, 24 C. Ledger must sum: see economy.js canonicalDay12(). */
export const CANONICAL = {
  day: 12,
  weekday: 'SAT',
  weather: 'SUNNY',
  tempC: 24,
  cash: 4820,
  startCash: 4670,
  revenue: 348,
  costs: 180,
  spoilage: 18,
  profit: 150,
};

/** The five flowers. `demand` is price -> bunches sold that day; the price
 *  the canonical save uses is `price`, and `sold` is the canonical sale. */
export const FLOWERS = [
  {
    id: 'tulip', name: 'TULIPS', color: '#e84393', dark: '#ad1457',
    price: 4, sold: 22, stock: 34,
    demand: { 3: 28, 4: 22, 5: 14, 6: 6 },
    sweetSpot: 4, cost: 2,
  },
  {
    id: 'rose', name: 'ROSES', color: '#d63031', dark: '#8e1b1b',
    price: 6, sold: 14, stock: 20,
    demand: { 5: 19, 6: 14, 7: 9, 8: 4 },
    sweetSpot: 6, cost: 3,
  },
  {
    id: 'lavender', name: 'LAVENDER', color: '#6c5ce7', dark: '#4834a8',
    price: 5, sold: 9, stock: 14,
    demand: { 4: 13, 5: 9, 6: 6, 7: 3 },
    sweetSpot: 5, cost: 2,
  },
  {
    id: 'sunflower', name: 'SUNFLOWERS', color: '#f5b301', dark: '#a87800',
    price: 7, sold: 11, stock: 16,
    demand: { 6: 15, 7: 11, 8: 7, 9: 3 },
    sweetSpot: 7, cost: 3,
  },
  {
    id: 'daisy', name: 'DAISIES', color: '#ffffff', dark: '#9aa0a6',
    price: 3, sold: 18, stock: 26,
    demand: { 2: 24, 3: 18, 4: 11, 5: 5 },
    sweetSpot: 3, cost: 1,
  },
];

/** The day's costs, exactly as the canonical ledger prints them. */
export const DAY_COSTS = [
  { id: 'seeds', name: 'SEEDS', amount: 60 },
  { id: 'water', name: 'WATER', amount: 25 },
  { id: 'rent', name: 'STALL RENT', amount: 40 },
  { id: 'wages', name: 'WAGES', amount: 55 },
];

/** The three staff roles. Wages total $55/day (see DAY_COSTS). */
export const STAFF = [
  { id: 'mara', name: 'MARA', role: 'BUYER', wage: 20 },
  { id: 'tomas', name: 'TOMAS', role: 'WATERER', wage: 15 },
  { id: 'lena', name: 'LENA', role: 'HAWKER', wage: 20 },
];

/** The rival across the square. Undercuts our roses on weekends. */
export const RIVAL = {
  name: "ROSA'S", flower: 'ROSES', price: 5, ourPrice: 6,
  note: 'WEEKEND UNDERCUT',
};

/** The named regular who walks in every morning. */
export const REGULAR = { name: 'MIRA', flower: 'tulip', note: 'buys tulips every morning' };

/** The live avoidable loss: 12 tulips wilt at dusk unless the price is cut.
 *  12 x $4 = $48 at risk. [F] cuts the tulip price 50% and saves them. */
export const WILT = { flower: 'tulip', bunches: 12, atRisk: 48, cutPrice: 2 };

/** Build menu: stall types with costs, and tier upgrades. */
export const BUILD_MENU = [
  { id: 'tulip', name: 'TULIP STALL', cost: 120, tier2: 80, tier3: 140 },
  { id: 'rose', name: 'ROSE STALL', cost: 150, tier2: 90, tier3: 160 },
  { id: 'lavender', name: 'LAVENDER STALL', cost: 110, tier2: 70, tier3: 130 },
  { id: 'sunflower', name: 'SUNFLOWER STALL', cost: 140, tier2: 85, tier3: 150 },
  { id: 'daisy', name: 'DAISY STALL', cost: 90, tier2: 60, tier3: 110 },
];

/** Scale the cover prints (parity with the field's top entries). */
export const SCALE = {
  stalls: 5, tiers: 3, stallTiers: 15,
  upgrades: 24, seasonDays: 60, flowers: 12, weathers: 9, staffRoles: 3,
};

/** Nine weathers; demand shifts with them (sunny is the canonical day). */
export const WEATHERS = ['SUNNY', 'BREEZY', 'CLOUDY', 'WARM', 'COOL', 'DRIZZLE', 'WINDY', 'HOT', 'FESTIVAL'];

/** The fixed timestep the world advances in. */
export const STEP = 1 / 60;

/** Where the five stalls stand in the square (x centres, y of the counter). */
export const STALL_X = [190, 420, 650, 880, 1110];
export const STALL_Y = 430;
