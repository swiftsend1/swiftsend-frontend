/**
 * Stablecoin swaps are a simulation for now: fixed demo rates and balances,
 * nothing is sent to the backend or the payment provider.
 */

export const STABLECOINS = [
  { code: 'USDT', name: 'Tether USD', network: 'Tron (TRC-20)', color: '#26A17B' },
  { code: 'USDC', name: 'USD Coin', network: 'Base', color: '#2775CA' },
];

export const stablecoinOf = (code) => STABLECOINS.find((s) => s.code === code);

/** Starting demo balances, in cents. */
export const DEMO_BALANCES = { USDT: 25_000, USDC: 12_000 };

/** Demo rates: local currency per 1 US dollar. */
export const DEMO_RATES = { KES: 129.2, TZS: 2450, UGX: 3650, NGN: 1480 };

/** 1% conversion fee, at least $0.50. */
const FEE_RATE = 0.01;
const MIN_FEE = 50;
/** Swaps from $5 to $5,000. */
export const SWAP_MIN = 500;
export const SWAP_MAX = 500_000;
/** How long a reviewed rate is held. */
export const RATE_LOCK_SECONDS = 30;

/** A quote for converting `amount` cents of `asset`; `wobble` nudges the rate as a live one would. */
export function quoteSwap(asset, currency, amount, wobble = 0) {
  const rate = Math.round(DEMO_RATES[currency] * (1 + wobble) * 10_000) / 10_000;
  const fee = Math.max(MIN_FEE, Math.round(amount * FEE_RATE));
  const receive = Math.max(0, Math.round((amount - fee) * rate));
  return { asset, currency, amount, fee, rate, receive };
}

/** Up to ±0.3%, for a refreshed rate. */
export const rateWobble = () => (Math.random() - 0.5) * 0.006;
