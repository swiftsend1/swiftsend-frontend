import { MOBILE_MONEY_MAX } from '../data/countries';
import { money } from './money';

/** What a saved recipient is paid into, e.g. "M-Pesa •••• 5678". */
export const paidToOf = (r) =>
  r.type === 'mobile_money' || r.type === 'bank_account'
    ? `${r.methodName ?? (r.type === 'bank_account' ? 'Bank' : 'Mobile money')} ${r.accountHint ?? ''}`.trim()
    : undefined;

/** Why an account can't take this payout, if it can't. */
export function payoutBlocker(method, amount) {
  if (method.available === false) return 'No longer supported: add this account again';
  const max = method.type === 'mobile_money' ? MOBILE_MONEY_MAX[method.currency] : undefined;
  return max !== undefined && amount > max ? `Mobile money takes at most ${money(method.currency, max)}` : null;
}
