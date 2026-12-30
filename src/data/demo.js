/**
 * The public interactive demo: a pre-funded wallet in the browser. Rates and
 * fees are fixed examples; nothing reaches the backend or moves real money.
 */
import { DEMO_RATES, quoteSwap } from './stablecoins';

export const FIAT = ['KES', 'TZS', 'UGX', 'NGN'];
export const COINS = ['USDT', 'USDC'];
export const isCoin = (c) => COINS.includes(c);

/** Local currency per 1 US dollar; stablecoins are 1:1 with the dollar. */
const perUsd = (c) => (isCoin(c) ? 1 : DEMO_RATES[c]);
/** How much 1 `from` buys in `to`. */
export const rateBetween = (from, to) => perUsd(to) / perUsd(from);
export const convert = (minor, from, to) => Math.round(minor * rateBetween(from, to));

/** 1% (at least $0.50) to send; 0.5% (at least $0.25) to withdraw; deposits are free. */
export function feeFor(kind, currency, amount) {
  if (kind === 'deposit' || kind === 'receive') return 0;
  const [pct, minUsd] = kind === 'withdraw' ? [0.005, 25] : [0.01, 50];
  return Math.max(convert(minUsd, 'USDT', currency), Math.round(amount * pct));
}

export const DESTINATIONS = [
  { code: 'TZ', currency: 'TZS', methods: ['Vodacom M-Pesa', 'Airtel Money', 'Bank account'] },
  { code: 'UG', currency: 'UGX', methods: ['MTN Mobile Money', 'Airtel Money'] },
  { code: 'NG', currency: 'NGN', methods: ['Bank account', 'OPay'] },
  { code: 'KE', currency: 'KES', methods: ['M-Pesa', 'Airtel Money', 'Bank account'] },
];

export const DEPOSIT_METHODS = [
  { id: 'mpesa', label: 'M-Pesa', currency: 'KES', detail: 'Approve on your phone' },
  { id: 'bank', label: 'Bank transfer', currency: 'KES', detail: 'From a Kenyan bank' },
  { id: 'usdt', label: 'USDT', currency: 'USDT', detail: 'Tron (TRC-20)' },
  { id: 'usdc', label: 'USDC', currency: 'USDC', detail: 'Base' },
];

export const WITHDRAW_METHODS = ['M-Pesa', 'Airtel Money', 'Bank account'];

export const DEMO_SENDERS = [
  { name: 'Amani Juma', country: 'TZ', currency: 'TZS', amount: 5_000_000 },
  { name: 'Grace Nakato', country: 'UG', currency: 'UGX', amount: 9_000_000 },
  { name: 'Chioma Okafor', country: 'NG', currency: 'NGN', amount: 3_000_000 },
];

const ago = (hours) => new Date(Date.now() - hours * 3_600_000).toISOString();
const ref = () => `DM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

export function initialDemo() {
  return {
    balances: { KES: 5_000_000, TZS: 0, UGX: 0, NGN: 0, USDT: 25_000, USDC: 12_000 },
    history: [
      { id: 'seed-2', kind: 'receive', title: 'From Amani Juma', currency: 'KES', amount: 263_673, fee: 0, counter: { currency: 'TZS', amount: 5_000_000 }, detail: 'Sent from Tanzania', at: ago(26), reference: ref() },
      { id: 'seed-1', kind: 'deposit', title: 'Deposit from M-Pesa', currency: 'KES', amount: 5_000_000, fee: 0, detail: 'M-Pesa •••• 5678', at: ago(50), reference: ref() },
    ],
  };
}

/** Applies a demo transaction; returns the new state and the entry. Throws if unaffordable. */
export function applyDemo(state, tx) {
  const balances = { ...state.balances };
  const entry = { ...tx, id: `${Date.now()}`, at: new Date().toISOString(), reference: ref() };
  const debit = (c, n) => {
    if ((balances[c] ?? 0) < n) throw new Error('Not enough balance');
    balances[c] -= n;
  };
  const credit = (c, n) => { balances[c] = (balances[c] ?? 0) + n; };

  if (tx.kind === 'send' || tx.kind === 'withdraw') debit(tx.currency, tx.amount + tx.fee);
  else if (tx.kind === 'swap') { debit(tx.currency, tx.amount); credit(tx.counter.currency, tx.counter.amount); }
  else credit(tx.currency, tx.amount);

  return { state: { balances, history: [entry, ...state.history] }, entry };
}

export const swapQuote = quoteSwap;
