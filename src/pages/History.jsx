import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Send } from 'lucide-react';
import ActivityList from '../components/ActivityList';
import { Button, Card, ErrorBox, Loading } from '../components/ui';
import { activityItems } from '../lib/activity';
import { errorMessage } from '../lib/api';
import { listReceived, listTransfers } from '../services/swiftsend';

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'sent', label: 'Sent', kind: 'sent' },
  { id: 'received', label: 'Received', kind: 'in' },
  { id: 'withdrawals', label: 'Withdrawals', kind: 'out' },
];

/** Everything sent, received and withdrawn, newest first. */
const History = () => {
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((t) => t.id === params.get('tab')) ?? TABS[0];
  const [sent, setSent] = useState({ items: [], cursor: null, loaded: false });
  const [received, setReceived] = useState({ items: [], cursor: null, loaded: false });
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    let current = true;
    Promise.all([listTransfers(), listReceived()])
      .then(([s, r]) => {
        if (!current) return;
        setSent({ items: s.transfers, cursor: s.nextCursor, loaded: true });
        setReceived({ items: r.transfers, cursor: r.nextCursor, loaded: true });
      })
      .catch((e) => current && setError(errorMessage(e)));
    return () => { current = false; };
  }, []);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const [s, r] = await Promise.all([
        sent.cursor ? listTransfers(sent.cursor) : null,
        received.cursor ? listReceived(received.cursor) : null,
      ]);
      if (s) setSent((x) => ({ items: [...x.items, ...s.transfers], cursor: s.nextCursor, loaded: true }));
      if (r) setReceived((x) => ({ items: [...x.items, ...r.transfers], cursor: r.nextCursor, loaded: true }));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoadingMore(false);
    }
  };

  const term = query.trim().toLowerCase();
  const items = activityItems(sent.items, received.items, tab.kind).filter(
    (i) => !term || i.title.toLowerCase().includes(term) || i.reference?.toLowerCase().includes(term),
  );
  const loaded = sent.loaded && received.loaded;
  const more = !!(sent.cursor || received.cursor);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-2xl border p-1" role="tablist" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab.id === t.id} onClick={() => setParams(t.id === 'all' ? {} : { tab: t.id }, { replace: true })} className="ss-pill shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold" style={tab.id === t.id ? { background: 'var(--accent)', color: '#17140c' } : { color: 'var(--muted)' }}>{t.label}</button>
          ))}
        </div>
        <Link to="/send" className="ss-primary ss-press min-h-11 text-sm"><Send size={15} /> New transfer</Link>
      </div>

      <Card>
        <label className="relative mb-2 block">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or reference" className="ss-input min-h-11 pl-9 text-sm" aria-label="Search activity" />
        </label>
        <ErrorBox>{error}</ErrorBox>
        {!loaded && !error ? (
          <Loading label="Loading your activity…" />
        ) : (
          <ActivityList items={items} empty={term ? `Nothing matches “${query.trim()}”.` : 'Nothing here yet.'} />
        )}
        {loaded && more && !term && (
          <Button variant="secondary" busy={loadingMore} onClick={loadMore} className="mt-3 w-full">Load more</Button>
        )}
      </Card>
    </div>
  );
};

export default History;
