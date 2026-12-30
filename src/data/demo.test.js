import { describe, expect, it } from 'vitest';
import { applyDemo, convert, feeFor, initialDemo } from './demo';

describe('demo wallet', () => {
  it('starts pre-funded with shillings and stablecoins', () => {
    const { balances, history } = initialDemo();
    expect(balances).toMatchObject({ KES: 5_000_000, USDT: 25_000, USDC: 12_000 });
    expect(history.length).toBeGreaterThan(0);
  });

  it('takes the amount and fee for a send', () => {
    const fee = feeFor('send', 'KES', 500_000);
    const { state, entry } = applyDemo(initialDemo(), { kind: 'send', title: 'To Neema', currency: 'KES', amount: 500_000, fee, counter: { currency: 'TZS', amount: convert(500_000, 'KES', 'TZS') } });
    expect(state.balances.KES).toBe(5_000_000 - 500_000 - fee);
    expect(state.history[0]).toBe(entry);
    expect(entry.reference).toMatch(/^DM-/);
  });

  it('turns stablecoins into local currency on a swap', () => {
    const { state } = applyDemo(initialDemo(), { kind: 'swap', currency: 'USDT', amount: 5_000, fee: 50, counter: { currency: 'NGN', amount: 7_000_000 } });
    expect(state.balances.USDT).toBe(20_000);
    expect(state.balances.NGN).toBe(7_000_000);
  });

  it('refuses to spend more than the balance', () => {
    expect(() => applyDemo(initialDemo(), { kind: 'withdraw', currency: 'KES', amount: 9_000_000, fee: 0 })).toThrow('Not enough balance');
  });

  it('charges no fee to deposit and at least $0.50 to send', () => {
    expect(feeFor('deposit', 'KES', 100)).toBe(0);
    expect(feeFor('send', 'KES', 100)).toBe(convert(50, 'USDT', 'KES'));
  });
});
