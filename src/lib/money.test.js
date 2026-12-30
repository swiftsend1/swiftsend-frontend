import { describe, expect, it } from 'vitest';
import { formatMinor, parseAmount } from './money';
import { payoutBlocker } from './accounts';
import { activityItems } from './activity';

describe('money', () => {
  it('parses typed amounts into minor units', () => {
    expect(parseAmount('2,000.5')).toBe(200050);
    expect(parseAmount('10')).toBe(1000);
    expect(parseAmount('0')).toBeNull();
    expect(parseAmount('1.234')).toBeNull();
    expect(parseAmount('abc')).toBeNull();
  });

  it('formats minor units', () => {
    expect(formatMinor(200050)).toBe('2,000.50');
    expect(formatMinor(-5)).toBe('-0.05');
  });
});

describe('payoutBlocker', () => {
  const mpesa = { type: 'mobile_money', currency: 'KES', available: true };
  it('allows amounts mobile money takes', () => expect(payoutBlocker(mpesa, 100_000)).toBeNull());
  it('blocks amounts over the mobile money limit', () => expect(payoutBlocker(mpesa, 30_000_000)).toMatch(/at most/));
  it('blocks accounts the provider no longer supports', () => expect(payoutBlocker({ ...mpesa, available: false }, 1)).toMatch(/no longer supported/i));
});

describe('activityItems', () => {
  const received = [{
    id: 'r1', sender: { name: 'Bo' }, status: 'withdrawn', currency: 'KES', amount: 5000, receivedAt: '2026-01-02T00:00:00Z', reference: 'SS-1',
    withdrawal: { id: 'w1', status: 'completed', accountHint: 'M-Pesa •••• 5678', currency: 'KES', amount: 5000, createdAt: '2026-01-03T00:00:00Z' },
  }];
  const sent = [{ id: 's1', recipient: { name: 'Cy', type: 'swiftsend' }, status: 'completed', sourceCurrency: 'KES', totalAmount: 1000, targetCurrency: 'TZS', targetAmount: 20000, createdAt: '2026-01-01T00:00:00Z', reference: 'SS-2' }];

  it('lists withdrawals, money in and money sent, newest first', () => {
    expect(activityItems(sent, received).map((i) => i.kind)).toEqual(['out', 'in', 'sent']);
  });

  it('filters to one kind', () => {
    expect(activityItems(sent, received, 'in').map((i) => i.href)).toEqual(['/received/r1']);
  });
});
