import { useParams } from 'react-router-dom';
import Receipt from '../components/Receipt';
import { BackLink, ErrorBox, Loading } from '../components/ui';
import { countryOf, countryOfCurrency, stopOf } from '../data/countries';
import { formatDateTime } from '../lib/format';
import { money, rateText } from '../lib/money';
import { isDirect, SENT_STATUS } from '../lib/status';
import { useResource } from '../lib/useResource';
import { getTransfer } from '../services/swiftsend';

/** A printable receipt for one sent transfer. */
const TransferReceipt = () => {
  const { id } = useParams();
  const { data: t, error } = useResource(() => getTransfer(id), { key: id });
  if (!t) return error ? <ErrorBox>{error}</ErrorBox> : <Loading />;
  const charged = t.payment?.status === 'succeeded' && t.payment.amountDue ? t.payment.amountDue : t.totalAmount;

  return (
    <div className="space-y-4">
      <div className="mx-auto max-w-xl print:hidden"><BackLink to={`/transfers/${t.id}`} label="Transfer details" /></div>
      <Receipt
        title={`Sent to ${t.recipient.name}`}
        amount={money(t.targetCurrency, t.targetAmount)}
        status={SENT_STATUS[t.status].label}
        rows={[
          ['Amount sent', money(t.sourceCurrency, t.sourceAmount)],
          ['Fee', money(t.sourceCurrency, t.feeAmount)],
          ['Total charged', money(t.sourceCurrency, charged)],
          ['Rate', rateText(t.sourceCurrency, t.targetCurrency, t.rate)],
          ['Recipient', t.recipient.name],
          isDirect(t.recipient.type) && t.recipient.accountHint && ['Paid into', t.recipient.accountHint],
          ['Destination', countryOf(t.recipient.countryCode).name],
          t.completedAt && ['Completed', formatDateTime(t.completedAt)],
        ]}
        route={{ from: stopOf(countryOfCurrency(t.sourceCurrency)?.code), to: stopOf(t.recipient.countryCode) }}
        reference={t.reference}
        date={formatDateTime(t.createdAt)}
      />
    </div>
  );
};

export default TransferReceipt;
