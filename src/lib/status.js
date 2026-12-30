/** How statuses read, with a tone for their badge: good, busy, bad or quiet. */

export const SENT_STATUS = {
  pending: { label: 'Awaiting payment', tone: 'busy' },
  funded: { label: 'Paid · waiting for recipient', tone: 'busy' },
  processing: { label: 'On its way', tone: 'busy' },
  completed: { label: 'Delivered', tone: 'good' },
  failed: { label: 'Failed', tone: 'bad' },
  cancelled: { label: 'Cancelled', tone: 'quiet' },
  unclaimed: { label: 'Not collected · refund available', tone: 'bad' },
  refunding: { label: 'Refund on its way', tone: 'busy' },
  refunded: { label: 'Refunded', tone: 'quiet' },
};

export const RECEIVED_STATUS = {
  available: { label: 'Ready to withdraw', tone: 'good' },
  withdrawing: { label: 'Withdrawal on its way', tone: 'busy' },
  withdrawn: { label: 'Withdrawn', tone: 'quiet' },
  expired: { label: 'Expired · returned to sender', tone: 'quiet' },
};

export const WITHDRAWAL_STATUS = {
  initiating: { label: 'Starting', tone: 'busy' },
  processing: { label: 'On its way', tone: 'busy' },
  completed: { label: 'Done', tone: 'good' },
  failed: { label: 'Failed', tone: 'bad' },
  unknown: { label: 'Checking with the provider', tone: 'busy' },
};

export const TONE_STYLE = {
  good: { background: 'rgba(16,185,129,.12)', color: '#059669' },
  busy: { background: 'var(--accent-soft)', color: 'var(--accent-strong)' },
  bad: { background: 'rgba(239,68,68,.12)', color: '#dc2626' },
  quiet: { background: 'var(--surface-muted)', color: 'var(--muted)' },
};

/** Direct recipients are paid straight into their account; SwiftSend users withdraw. */
export const isDirect = (type) => type === 'mobile_money' || type === 'bank_account';
