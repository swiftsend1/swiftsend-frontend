import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ReceiptText } from 'lucide-react';
import PayoutAccountPicker from '../components/PayoutAccountPicker';
import TransferRoute from '../components/TransferRoute';
import { BackLink, Button, Card, ErrorBox, Loading, Rows, StatusBadge } from '../components/ui';
import { countryOf } from '../data/countries';
import { errorMessage } from '../lib/api';
import { formatDateTime } from '../lib/format';
import { money, rateText } from '../lib/money';
import { isDirect, SENT_STATUS, TONE_STYLE } from '../lib/status';
import { useResource } from '../lib/useResource';
import { cancelTransfer, getTransfer, refundTransfer } from '../services/swiftsend';

/** Statuses that change without the user: keep checking. */
const MOVING = new Set(['funded', 'processing', 'refunding']);

function explain(t) {
  const name = t.recipient.name;
  if (isDirect(t.recipient.type)) {
    const to = t.recipient.accountHint ?? 'account';
    if (t.status === 'funded' || t.status === 'processing') return `Paying it into ${name}'s ${to}.`;
    if (t.status === 'completed') return `Paid into ${name}'s ${to}.${t.recipient.type === 'mobile_money' ? " We've texted them." : ''}`;
    if (t.status === 'unclaimed') return `We couldn't pay ${name}'s ${to}. Check the details with them, then choose an account for your refund.`;
  }
  switch (t.status) {
    case 'pending':
      return t.payment?.status === 'awaiting_payment' ? 'Waiting for your payment.' : `Pay to send the money to ${name}. Unpaid transfers are cancelled after 24 hours.`;
    case 'funded':
      return `We've told ${name}. The money is waiting for them to withdraw${t.claimExpiresAt ? ` until ${formatDateTime(t.claimExpiresAt)}` : ''}. If they don't, you can get it back.`;
    case 'processing':
      return `${name} is withdrawing the money.`;
    case 'completed':
      return `${name} has received the money.`;
    case 'unclaimed':
      return `${name} didn't withdraw the money in time. Choose an account and we'll send it back to you.`;
    case 'refunding':
      return 'Your refund is on its way.';
    case 'refunded':
      return 'The money was returned to you.';
    case 'cancelled':
      return 'This transfer was cancelled. Nothing was charged.';
    default:
      return 'This transfer failed. If you were charged, contact support.';
  }
}

/** One sent transfer: where it is, what it cost, and pay, cancel or refund. */
const TransferDetail = () => {
  const { id } = useParams();
  const { data: t, error, setData } = useResource(() => getTransfer(id), { key: id, poll: { ms: 5000, while: (x) => MOVING.has(x.status) } });
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [refundTo, setRefundTo] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState(null);

  if (!t) return error ? <ErrorBox>{error}</ErrorBox> : <Loading />;
  const status = SENT_STATUS[t.status];

  const act = async (action) => {
    setBusy(true);
    setActionError(null);
    try {
      setData(await action());
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setBusy(false);
      setConfirmCancel(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <BackLink to="/history" label="Activity" />
      <h2 className="ss-title text-2xl font-black">To {t.recipient.name}</h2>
      <div className="rounded-2xl border-2 p-4" style={{ borderColor: TONE_STYLE[status.tone].color }}>
        <StatusBadge status={status} />
        <p className="mt-2 text-sm">{explain(t)}</p>
      </div>

      <Card>
        <TransferRoute transfer={t} />
      </Card>

      <Card className="space-y-4">
        <Rows rows={[
          ['Amount sent', money(t.sourceCurrency, t.sourceAmount)],
          ['Fee', money(t.sourceCurrency, t.feeAmount)],
          ['Total', money(t.sourceCurrency, t.totalAmount)],
          t.payment?.status === 'succeeded' && t.payment.amountDue && t.payment.amountDue !== t.totalAmount && ['Charged incl. provider fees', money(t.sourceCurrency, t.payment.amountDue)],
        ]} />
        <Rows rows={[
          ['Recipient gets', money(t.targetCurrency, t.targetAmount)],
          isDirect(t.recipient.type) && t.recipient.accountHint && ['Paid into', t.recipient.accountHint],
          ['Rate', rateText(t.sourceCurrency, t.targetCurrency, t.rate)],
          ['Destination', countryOf(t.recipient.countryCode).name],
          ['Reference', <span key="ref" className="font-mono">{t.reference}</span>],
          ['Created', formatDateTime(t.createdAt)],
          t.completedAt && ['Finished', formatDateTime(t.completedAt)],
          t.withdrawal?.purpose === 'refund' && ['Refund to', t.withdrawal.accountHint],
        ]} />
      </Card>

      {t.status !== 'pending' && t.status !== 'cancelled' && (
        <Link to={`/transfers/${t.id}/receipt`} className="ss-press inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border px-5 text-sm font-black" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}><ReceiptText size={16} /> View receipt</Link>
      )}

      <ErrorBox>{actionError}</ErrorBox>

      {t.status === 'pending' && (
        <Link to={`/transfers/${t.id}/pay`} className="ss-primary ss-press min-h-12 w-full">{t.payment?.status === 'awaiting_payment' ? 'Continue payment' : 'Pay now'}</Link>
      )}

      {t.refundable && (
        <Card className="space-y-4">
          <h3 className="text-base font-extrabold">Get your money back</h3>
          <p className="ss-copy text-sm">We’ll send <b style={{ color: 'var(--text)' }}>{money(t.sourceCurrency, t.totalAmount)}</b> back to you.</p>
          <PayoutAccountPicker currency={t.sourceCurrency} amount={t.totalAmount} selected={refundTo} onSelect={setRefundTo} />
          <Button busy={busy} disabled={!refundTo} onClick={() => act(() => refundTransfer(t.id, refundTo))} className="w-full">Refund {money(t.sourceCurrency, t.totalAmount)}</Button>
        </Card>
      )}

      {t.cancellable && (
        confirmCancel ? (
          <div className="space-y-3 rounded-2xl border p-4" style={{ borderColor: 'var(--border)' }}>
            <p className="text-sm font-semibold">Cancel this transfer? Nothing has been charged.</p>
            <div className="flex gap-2">
              <Button variant="danger" busy={busy} onClick={() => act(() => cancelTransfer(t.id))}>Yes, cancel it</Button>
              <Button variant="secondary" onClick={() => setConfirmCancel(false)}>Keep it</Button>
            </div>
          </div>
        ) : (
          <Button variant="secondary" onClick={() => setConfirmCancel(true)} className="w-full">Cancel transfer</Button>
        )
      )}
    </div>
  );
};

export default TransferDetail;
