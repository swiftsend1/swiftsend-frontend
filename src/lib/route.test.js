import { describe, expect, it } from 'vitest';
import { checkpoints } from './route';

const base = {
  recipient: { name: 'Neema Mushi', type: 'mobile_money', accountHint: 'M-Pesa •••• 5678', countryCode: 'TZ' },
  targetCurrency: 'TZS',
  createdAt: '2026-12-01T10:00:00Z',
  updatedAt: '2026-12-01T10:05:00Z',
  fundedAt: null,
  completedAt: null,
  claimExpiresAt: null,
  payment: null,
};
const states = (t) => checkpoints({ ...base, ...t }).map((s) => s.state);
const titles = (t) => checkpoints({ ...base, ...t }).map((s) => s.title);

describe('transfer route checkpoints', () => {
  it('waits on the sender while unpaid', () => {
    expect(states({ status: 'pending' })).toEqual(['done', 'now', 'next', 'next']);
  });

  it('pays mobile money straight after payment', () => {
    expect(states({ status: 'processing', fundedAt: '2026-12-01T10:01:00Z' })).toEqual(['done', 'done', 'done', 'now']);
    expect(titles({ status: 'completed', fundedAt: 'x', completedAt: 'y' }).at(-1)).toBe('Paid into M-Pesa •••• 5678');
  });

  it('waits for a SwiftSend user to withdraw', () => {
    const swiftsend = { recipient: { ...base.recipient, type: 'swiftsend' }, fundedAt: 'x' };
    expect(titles({ ...swiftsend, status: 'funded' })[2]).toBe('Waiting for Neema to withdraw');
    expect(states({ ...swiftsend, status: 'funded' })).toEqual(['done', 'done', 'now', 'next']);
  });

  it('shows cancellations and refunds as their own endings', () => {
    expect(states({ status: 'cancelled' })).toEqual(['done', 'bad']);
    expect(titles({ status: 'unclaimed', fundedAt: 'x' }).at(-1)).toBe('Choose where to refund it');
  });
});
