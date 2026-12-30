import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Send, Trash2 } from 'lucide-react';
import { Button, Card, ErrorBox, Flag, Loading } from '../components/ui';
import { countryOf } from '../data/countries';
import { errorMessage } from '../lib/api';
import { useResource } from '../lib/useResource';
import { deleteRecipient, listRecipients } from '../services/swiftsend';
import { paidToOf } from '../lib/accounts';

const KIND = { swiftsend: 'SwiftSend user', mobile_money: 'Mobile money', bank_account: 'Bank account', bank: 'International bank' };

/** People you've sent to, to send again or remove. */
const Recipients = () => {
  const { data, error, loading, reload } = useResource(listRecipients);
  const [query, setQuery] = useState('');
  const [confirming, setConfirming] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState(null);
  const q = query.trim().toLowerCase().replace(/^@/, '');
  const shown = (data ?? []).filter((r) => !q || r.fullName.toLowerCase().includes(q) || r.handle?.toLowerCase().includes(q));

  const remove = async (id) => {
    setBusy(true);
    setActionError(null);
    try {
      await deleteRecipient(id);
      setConfirming(null);
      await reload();
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search recipients" className="ss-input min-h-11 pl-9 text-sm" aria-label="Search recipients" />
        </label>
        <Link to="/send" className="ss-primary ss-press min-h-11 text-sm"><Send size={15} /> Send money</Link>
      </div>
      <ErrorBox>{error || actionError}</ErrorBox>
      {loading ? <Loading /> : shown.length === 0 ? (
        <Card><p className="ss-copy text-center text-sm">{q ? `Nobody matches “${query.trim()}”.` : 'People you send money to are saved here.'}</p></Card>
      ) : (
        <ul className="space-y-2">
          {shown.map((r) => (
            <li key={r.id} className="ss-surface rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <Flag country={countryOf(r.countryCode)} size={32} />
                <div className="min-w-0 flex-1">
                  <b className="block truncate text-sm">{r.fullName}</b>
                  <span className="ss-copy block truncate text-xs">{KIND[r.type]} · {paidToOf(r) ?? (r.handle ? `@${r.handle}` : r.accountHint)}</span>
                </div>
                {r.type !== 'bank' && <Link to={`/send?to=${r.countryCode}`} className="hidden text-sm font-black sm:inline" style={{ color: 'var(--accent-strong)' }}>Send</Link>}
                <button type="button" onClick={() => setConfirming(r.id)} className="grid h-9 w-9 place-items-center rounded-lg text-red-600 hover:bg-red-50" aria-label={`Remove ${r.fullName}`}><Trash2 size={16} /></button>
              </div>
              {confirming === r.id && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
                  <span className="flex-1 text-sm font-semibold">Remove {r.fullName}? Past transfers stay in your activity.</span>
                  <Button variant="danger" busy={busy} onClick={() => remove(r.id)} className="min-h-9 px-3 py-1.5 text-xs">Remove</Button>
                  <Button variant="secondary" onClick={() => setConfirming(null)} className="min-h-9 px-3 py-1.5 text-xs">Keep</Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Recipients;
