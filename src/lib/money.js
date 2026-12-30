import { countryOfCurrency } from '../data/countries';

/** Money is integer minor units (cents); convert to text only for display. */

const AMOUNT_PATTERN = /^\d{1,9}(\.\d{0,2})?$/;

/** "2,000.5" → 200050. Returns null if invalid or zero. */
export function parseAmount(text) {
  const cleaned = String(text).replace(/[,\s]/g, '');
  if (!AMOUNT_PATTERN.test(cleaned)) return null;
  const [whole, fraction = ''] = cleaned.split('.');
  const minor = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  return minor > 0 ? minor : null;
}

/** 200050 → "2,000.50" */
export function formatMinor(minor) {
  const sign = minor < 0 ? '-' : '';
  const abs = Math.abs(minor);
  const whole = Math.floor(abs / 100).toLocaleString('en-US');
  const cents = String(abs % 100).padStart(2, '0');
  return `${sign}${whole}.${cents}`;
}

/** "Ksh 2,000.00" */
export function money(currency, minor) {
  return `${countryOfCurrency(currency)?.currencyLabel ?? currency} ${formatMinor(minor)}`;
}

/** "1 Ksh = 21.27 TSh" for a rate string from the API. */
export function rateText(sourceCurrency, targetCurrency, rate) {
  if (!rate) return '';
  const label = (c) => countryOfCurrency(c)?.currencyLabel ?? c;
  return `1 ${label(sourceCurrency)} = ${Number(rate).toLocaleString('en-US', { maximumFractionDigits: 4 })} ${label(targetCurrency)}`;
}
