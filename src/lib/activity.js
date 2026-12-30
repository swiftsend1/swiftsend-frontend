import { money } from './money';
import { RECEIVED_STATUS, SENT_STATUS, WITHDRAWAL_STATUS } from './status';

/**
 * Transfers sent, money received and withdrawals as one list, newest first.
 * `only`: 'sent' | 'in' | 'out'.
 */
export function activityItems(sent = [], received = [], only) {
  const items = [];
  for (const t of received) {
    items.push({
      id: `in-${t.id}`,
      kind: 'in',
      title: `From ${t.sender.name}`,
      status: RECEIVED_STATUS[t.status],
      amount: `+ ${money(t.currency, t.amount)}`,
      incoming: true,
      date: t.receivedAt,
      href: `/received/${t.id}`,
      reference: t.reference,
    });
    if (t.withdrawal) {
      const w = WITHDRAWAL_STATUS[t.withdrawal.status];
      items.push({
        id: `out-${t.withdrawal.id}`,
        kind: 'out',
        title: 'Withdrawal',
        status: { ...w, label: `${w.label} · ${t.withdrawal.accountHint}` },
        amount: `− ${money(t.withdrawal.currency, t.withdrawal.amount)}`,
        incoming: false,
        date: t.withdrawal.createdAt,
        href: `/received/${t.id}`,
        reference: t.reference,
      });
    }
  }
  for (const t of sent) {
    items.push({
      id: `sent-${t.id}`,
      kind: 'sent',
      title: `To ${t.recipient.name}`,
      status: SENT_STATUS[t.status],
      amount: `− ${money(t.sourceCurrency, t.totalAmount)}`,
      incoming: false,
      date: t.createdAt,
      href: `/transfers/${t.id}`,
      reference: t.reference,
    });
  }
  return items.filter((i) => !only || i.kind === only).sort((a, b) => b.date.localeCompare(a.date));
}
