import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import PayoutAccountPicker from '../components/PayoutAccountPicker';
import { BackLink, Button, Card, ErrorBox, Loading, Rows, StatusBadge } from '../components/ui';
import { countryOf } from '../data/countries';
import { errorMessage } from '../lib/api';
import { formatDateTime } from '../lib/format';
import { money } from '../lib/money';
import { RECEIVED_STATUS } from '../lib/status';
import { useResource } from '../lib/useResource';
import { getReceived, withdrawReceived } from '../services/swiftsend';

/** Money someone sent this user: withdraw it to a bank or mobile money account. */
const ReceivedDetail = () => {
  const { id } = useParams();
  const { data: t, error: loadError, setData } = useResource(() => getReceived(id), { key: id, poll: { ms: 5000, while: (x) => x.status === 'withdrawing' } });
  const [accountId, setAccountId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  if (!t) return loadError ? <ErrorBox>{loadError}</ErrorBox> : <Loading />;
  const failed = t.withdrawal?.status === 'failed' ? t.withdrawal.failureReason : null;

  const withdraw = async () => {
    setBusy(true);
    setError(null);
    try {
      setData(await withdrawReceived(t.id, accountId));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <BackLink to="/history?tab=received" label="Activity" />
      <Card className="text-center">
        <p className="ss-copy text-sm">{t.sender.name} sent you</p>
        <p className="mt-1 text-3xl font-black">{money(t.currency, t.amount)}</p>
        <div className="mt-3"><StatusBadge status={RECEIVED_STATUS[t.status]} /></div>
      </Card>
      <Rows rows={[
        ['From', `${t.sender.name}, ${countryOf(t.sender.countryCode).name}`],
        ['Received', formatDateTime(t.receivedAt)],
        ['Reference', <span key="ref" className="font-mono">{t.reference}</span>],
        t.withdrawal && ['Withdrawn to', t.withdrawal.accountHint],
      ]} />

      {failed && <ErrorBox>Your last withdrawal failed: {failed}. Try again, or choose another account.</ErrorBox>}

      {t.withdrawable && (
        <Card className="space-y-4">
          <h3 className="text-base font-extrabold">Withdraw</h3>
          {t.claimExpiresAt && <p className="text-sm font-semibold" style={{ color: 'var(--accent-strong)' }}>Withdraw by {formatDateTime(t.claimExpiresAt)}. After that, the money goes back to {t.sender.name}.</p>}
          <PayoutAccountPicker currency={t.currency} amount={t.amount} selected={accountId} onSelect={setAccountId} />
          <ErrorBox>{error}</ErrorBox>
          <Button busy={busy} disabled={!accountId} onClick={withdraw} className="w-full">Withdraw {money(t.currency, t.amount)}</Button>
        </Card>
      )}

      {t.status === 'withdrawing' && (
        <p className="flex items-center gap-2 text-sm font-semibold"><LoaderCircle size={16} className="animate-spin" /> Your money is on its way. This page updates by itself.</p>
      )}
    </div>
  );
};

export default ReceivedDetail;
