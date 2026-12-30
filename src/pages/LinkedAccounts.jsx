import PropTypes from 'prop-types';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { Button, Card, ErrorBox, Loading } from '../components/ui';
import { countryOf } from '../data/countries';
import { errorMessage } from '../lib/api';
import { useResource } from '../lib/useResource';
import {
  deletePaymentSource,
  deletePayoutMethod,
  listPaymentSources,
  listPayoutMethods,
  setAutoWithdraw,
  setDefaultPaymentSource,
} from '../services/swiftsend';

const Toggle = ({ checked, onChange, disabled, label }) => (
  <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)} className="relative h-7 w-12 shrink-0 rounded-full transition disabled:opacity-50" style={{ background: checked ? 'var(--accent)' : 'var(--border)' }}>
    <span className="absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all" style={{ left: checked ? 26 : 4 }} />
  </button>
);
Toggle.propTypes = { checked: PropTypes.bool, onChange: PropTypes.func.isRequired, disabled: PropTypes.bool, label: PropTypes.string.isRequired };

/** Accounts money is paid into (with auto-withdraw) and saved accounts to pay from. */
const LinkedAccounts = () => {
  const payout = useResource(listPayoutMethods);
  const sources = useResource(listPaymentSources);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);

  const run = async (key, action, reload) => {
    setBusy(key);
    setError(null);
    try {
      await action();
      await reload();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <ErrorBox>{error}</ErrorBox>

      <Card className="space-y-4">
        <div>
          <h3 className="text-base font-extrabold">Receive money into</h3>
          <p className="ss-copy mt-1 text-sm">Where money sent to you goes, and refunds of transfers nobody collected.</p>
        </div>
        <ErrorBox>{payout.error}</ErrorBox>
        {payout.loading && <Loading />}
        {payout.data?.map((m) => (
          <div key={m.id} className="space-y-3 rounded-2xl border p-4" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <b className="block text-sm">{m.methodName} · {m.accountHint}</b>
                <span className="ss-copy block text-xs">{m.accountName} · {countryOf(m.countryCode).name} ({m.currency})</span>
              </div>
              <button type="button" onClick={() => run(`rm-${m.id}`, () => deletePayoutMethod(m.id), payout.reload)} disabled={busy !== null} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-red-600 hover:bg-red-50" aria-label={`Remove ${m.methodName} ${m.accountHint}`}><Trash2 size={16} /></button>
            </div>
            {m.available === false ? (
              <p className="text-xs font-semibold text-red-600">Our payment partner no longer pays out to {m.methodName}. Remove it and add an account that’s offered now.</p>
            ) : (
              <div className="flex items-center justify-between gap-3 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
                <div>
                  <p className="text-sm font-bold">Auto-withdraw</p>
                  <p className="ss-copy text-xs">{m.autoWithdraw ? `${m.currency} sent to you is paid in here straight away.` : `Pay ${m.currency} sent to you in here straight away.`}</p>
                </div>
                <Toggle checked={m.autoWithdraw} disabled={busy !== null} onChange={(on) => run(`auto-${m.id}`, () => setAutoWithdraw(m.id, on), payout.reload)} label={`Auto-withdraw to ${m.methodName} ${m.accountHint}`} />
              </div>
            )}
          </div>
        ))}
        {!payout.loading && payout.data?.length === 0 && <p className="ss-copy text-sm">No accounts yet.</p>}
        <Link to="/linked-accounts/payout/new" className="ss-primary ss-press min-h-11 text-sm"><Plus size={15} /> Add an account</Link>
      </Card>

      <Card className="space-y-4">
        <div>
          <h3 className="text-base font-extrabold">Pay from</h3>
          <p className="ss-copy mt-1 text-sm">Saved so sending takes one tap. You still approve every payment, for example on your phone: we can never take money from these accounts.</p>
        </div>
        <ErrorBox>{sources.error}</ErrorBox>
        {sources.loading && <Loading />}
        {sources.data?.map((s) => (
          <div key={s.id} className="flex items-center gap-3 rounded-2xl border p-4" style={{ borderColor: 'var(--border)' }}>
            <div className="min-w-0 flex-1">
              <b className="block text-sm">{s.methodName}{s.accountHint ? ` ${s.accountHint}` : ''}</b>
              <span className="ss-copy text-xs">{s.isDefault ? 'Default' : countryOf(s.countryCode).name}</span>
            </div>
            {!s.isDefault && <Button variant="secondary" disabled={busy !== null} onClick={() => run(`def-${s.id}`, () => setDefaultPaymentSource(s.id), sources.reload)} className="min-h-9 px-3 py-1.5 text-xs">Make default</Button>}
            <button type="button" onClick={() => run(`rmsrc-${s.id}`, () => deletePaymentSource(s.id), sources.reload)} disabled={busy !== null} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-red-600 hover:bg-red-50" aria-label={`Remove ${s.methodName}`}><Trash2 size={16} /></button>
          </div>
        ))}
        {!sources.loading && sources.data?.length === 0 && <p className="ss-copy text-sm">Nothing saved yet.</p>}
        <Link to="/linked-accounts/source/new" className="ss-primary ss-press min-h-11 text-sm"><Plus size={15} /> Add an account to pay from</Link>
      </Card>
    </div>
  );
};

export default LinkedAccounts;
