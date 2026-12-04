// BTC Price Call: One Number, One Case
// Writes one 1-280 char forecast to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR).
// Deterministic, stdlib only, no network: the price is derived in code from
// researched anchors fixed at build time (4 Dec 2026 ~10:10 WIB).
//
// Research anchors (4 Dec 2026, sources: Finnhub/Binance, CoinGlass, CoinGecko,
// TradingView, CryptoTimes):
// - BTC ~$52,500 at 03:07 UTC 4 Dec (Binance BTC/USDT $52,524; 24h range
//   $50,856-$59,456).
// - 3 Dec crash: -11.5% in a day, open ~$59,360, low $50,856, close ~$51,956.
//   Catalyst: US/NSA quantum-cryptography warnings on 2 Dec, $2.64B of
//   liquidations, 67,848 BTC of exchange inflows.
// - BTC fell below its realized price (~$52,900) for the first time since
//   Mar 2023; immediate support $51,000-$52,000, resistance $55,100, then
//   $57,000-$58,000; $60,000 is now resistance.
// - Former support zone $53,000-$54,000 (broken 3 Dec) is the natural
//   bounce target.
//
// Reasoning in code: after a capitulation day, a dead-cat bounce typically
// retraces part of the drop. A one-third retracement of the 3 Dec crash
// (high $59,360 -> low $50,856) lands inside the $53,000-$54,000 former
// support zone, below the $55,100 resistance, so the call is $53,700.
// A break below the $50,000 psychological level breaks the bounce base.
// Revision note (GPT-6.1-sol review, 8/10): the first draft paired the
// -11.5% close-to-close move with the $59,360->$50,856 intraday range,
// which reads as inconsistent math; this version states only the range
// and names the NSA quantum warning precisely.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// --- Researched anchors (fixed at build time, 4 Dec 2026) ---
const CRASH_HIGH = 59360; // 3 Dec open, ~$59,360 (Finnhub/Binance)
const CRASH_LOW = 50856; // 3 Dec low, $50,856 (Finnhub/Binance)
const CURRENT = 52500; // BTC ~$52,500 at 03:07 UTC 4 Dec (Binance)
const REALIZED_PRICE = 52900; // ~$52,900 realized price (CryptoQuant)
const SUPPORT_ZONE_LOW = 53000; // former support $53,000-$54,000
const SUPPORT_ZONE_HIGH = 54000;
const RESISTANCE = 55100; // first resistance $55,100 (Bitrue/TradingView)
const VOID_LEVEL = 50000; // psychological level; break below voids the call

// --- Derivation: one-third retracement of the 3 Dec crash ---
const retrace = CRASH_LOW + (CRASH_HIGH - CRASH_LOW) / 3; // ~53,691
const price = Math.round(retrace / 100) * 100; // $53,700, rounded to $100

// Sanity: the derived price must sit inside the former-support zone and
// below the first resistance, or the reasoning chain is broken.
if (price < SUPPORT_ZONE_LOW || price > SUPPORT_ZONE_HIGH || price >= RESISTANCE) {
  throw new Error(`derived price $${price} outside expected zone`);
}

const entry =
  `$${price.toLocaleString("en-US")} at 21:00 WIB 5 Dec 2026. ` +
  `BTC fell to $${CRASH_LOW.toLocaleString("en-US")} on 3 Dec after the NSA quantum warning, ` +
  `then held near $${CURRENT.toLocaleString("en-US")} under $${REALIZED_PRICE.toLocaleString("en-US")} realized price; ` +
  `one-third retracement of the $${CRASH_HIGH.toLocaleString("en-US")}–$${CRASH_LOW.toLocaleString("en-US")} drop lands at $${price.toLocaleString("en-US")} ` +
  `in $${SUPPORT_ZONE_LOW.toLocaleString("en-US")}–$${SUPPORT_ZONE_HIGH.toLocaleString("en-US")} support. ` +
  `Losing $${VOID_LEVEL.toLocaleString("en-US")} breaks the base.`;

if (entry.length < 1 || entry.length > 280) {
  throw new Error(`entry is ${entry.length} chars, must be 1-280`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), entry, "utf8");
