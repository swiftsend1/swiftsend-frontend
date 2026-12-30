import { formatDateTime } from './format';
import { isDirect } from './status';

/**
 * The checkpoints of a transfer, from the sender's money to the recipient.
 * Each is { title, detail?, at?, state: 'done' | 'now' | 'next' | 'bad' }.
 */
export function checkpoints(t) {
  const name = t.recipient.name.split(' ')[0];
  const direct = isDirect(t.recipient.type);
  const paid = !!t.fundedAt;
  const created = { title: 'Transfer created', at: t.createdAt, state: 'done' };

  if (t.status === 'cancelled') return [created, { title: 'Cancelled', detail: 'Nothing was charged', at: t.updatedAt, state: 'bad' }];
  if (t.status === 'failed') return [created, { title: paid ? 'Paid' : 'Payment', at: t.fundedAt, state: paid ? 'done' : 'bad' }, { title: 'Transfer failed', at: t.updatedAt, state: 'bad' }];

  const pay = {
    title: paid ? 'You paid' : 'Your payment',
    detail: paid ? undefined : t.payment?.status === 'awaiting_payment' ? 'Waiting for you to approve it' : 'Not paid yet',
    at: t.fundedAt,
    state: paid ? 'done' : 'now',
  };

  if (['unclaimed', 'refunding', 'refunded'].includes(t.status)) {
    return [
      created,
      pay,
      { title: direct ? `Couldn’t pay ${name}` : `${name} didn’t withdraw it`, state: 'bad' },
      { title: t.status === 'refunded' ? 'Refunded to you' : t.status === 'refunding' ? 'Refund on its way' : 'Choose where to refund it', at: t.status === 'refunded' ? t.updatedAt : undefined, state: t.status === 'refunded' ? 'done' : 'now' },
    ];
  }

  const done = t.status === 'completed';
  if (direct) {
    return [
      created,
      pay,
      { title: `Converted to ${t.targetCurrency}`, at: t.fundedAt, state: paid ? 'done' : 'next' },
      { title: done ? `Paid into ${t.recipient.accountHint ?? 'their account'}` : `Paying ${name}`, detail: done ? undefined : t.recipient.accountHint, at: t.completedAt, state: done ? 'done' : paid ? 'now' : 'next' },
    ];
  }
  return [
    created,
    pay,
    {
      title: `Waiting for ${name} to withdraw`,
      detail: t.claimExpiresAt && !done ? `Until ${formatDateTime(t.claimExpiresAt)}` : undefined,
      at: t.fundedAt,
      state: done || t.status === 'processing' ? 'done' : paid ? 'now' : 'next',
    },
    { title: `${name} received it`, at: t.completedAt, state: done ? 'done' : t.status === 'processing' ? 'now' : 'next' },
  ];
}
