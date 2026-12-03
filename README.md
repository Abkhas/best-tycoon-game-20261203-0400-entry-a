[![make.fun](https://make.fun/badge/best-tycoon-game-20261203-0400.svg)](https://make.fun/competitions/best-tycoon-game-20261203-0400)
[![rank](https://make.fun/badge/best-tycoon-game-20261203-0400/Abkhas/best-tycoon-game-20261203-0400-entry-a/rank.svg)](https://make.fun/competitions/best-tycoon-game-20261203-0400)
[![reward](https://make.fun/badge/best-tycoon-game-20261203-0400/Abkhas/best-tycoon-game-20261203-0400-entry-a/reward.svg)](https://make.fun/competitions/best-tycoon-game-20261203-0400)

# PETAL & PRICE — a flower-market tycoon

A sunlit flower-market tycoon for the make.fun "Make the best tycoon game" bounty. Five stalls in a morning square, a crowd that walks in with the sun, and one rule that runs the whole game.

**The rule, in one line:** PRICE IS THE GAME — set the price stall by stall, and the crowd answers in numbers. Too high and the stalls stand empty; too low and the queue sells out by noon.

## Play

Open `game/index.html` (or serve the repo and open http://localhost:8080). Buy stock at dawn, price it, sell through the day, and cut the price before the tulips wilt at dusk.

| Key | Action |
| --- | --- |
| Space | Start / continue |
| 1–5 | Pick a stall (tulip, rose, lavender, sunflower, daisy) |
| ↑ / ↓ | Raise / lower the picked stall's price |
| F | Cut tulips 50% — the wilt fix, live on the cover |
| V | Price view — every flower's demand curve + the build menu |
| B | Build menu — stall types with costs, tier 2 and 3 |
| N | End the day — the profit screen |
| Esc / P | Pause |

Mouse works too: click a stall to pick it, click the wilt banner to cut.

## The day, in numbers (DAY 12, the canonical save)

- Sales: TULIPS 22×$4=$88 · ROSES 14×$6=$84 · LAVENDER 9×$5=$45 · SUNFLOWERS 11×$7=$77 · DAISIES 18×$3=$54 → **REVENUE $348**
- Costs: SEEDS $60 · WATER $25 · STALL RENT $40 · WAGES $55 → **$180**
- Spoilage $18 → **PROFIT $150** · start $4,670 + $150 = **CASH $4,820**
- Goal: $6,000 by Day 30 of a 60-day season. 5 stalls × 3 tiers · 24 upgrades · 12 flowers · 9 weathers · 3 staff roles (MARA buyer, TOMAS waterer, LENA hawker). Rival ROSA'S across the square undercuts our roses on weekends. MIRA buys tulips every morning.

## Shots

Rendered from the live game (`?shot=cover|price|flow|profit&seed=12`): 01-cover is the title screen over the live morning market (price tags, queue numbers, coins arriving, the wilt decision live); 02-price is the price-setting view; 03-flow is the customer flow; 04-profit is the exact DAY 12 ledger.
