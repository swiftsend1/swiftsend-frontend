import PropTypes from 'prop-types';
import { Clock3, LoaderCircle, LockKeyhole, RefreshCw } from 'lucide-react';
import { rateText } from '../lib/money';

/** Shows the locked rate and how long it's held, with a refresh once it runs out. */
const RateLock = ({ lock }) => {
  const { quote, secondsLeft, refreshing, refresh, error } = lock;
  if (error) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
        <span>{error}</span>
        <button type="button" onClick={refresh} className="inline-flex items-center gap-1 font-black underline"><RefreshCw size={14} /> Try again</button>
      </div>
    );
  }
  if (!quote) {
    return <p className="ss-copy flex items-center gap-2 text-sm"><LoaderCircle size={15} className="animate-spin" /> Getting today’s rate…</p>;
  }
  const expired = secondsLeft === 0;
  const m = Math.floor(secondsLeft / 60);
  const s = String(secondsLeft % 60).padStart(2, '0');
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 text-sm" style={{ borderColor: expired ? '#f59e0b' : '#10b981' }}>
      <span className="flex items-center gap-2 font-semibold">
        {expired ? <Clock3 size={16} className="text-amber-500" /> : <LockKeyhole size={16} className="text-emerald-500" />}
        {expired ? 'This rate expired.' : `${rateText(quote.sourceCurrency, quote.targetCurrency, quote.rate)} · held for ${m}:${s}`}
      </span>
      {expired && (
        <button type="button" onClick={refresh} disabled={refreshing} className="inline-flex items-center gap-1 text-sm font-black" style={{ color: 'var(--accent-strong)' }}>
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} /> Get a new rate
        </button>
      )}
    </div>
  );
};

RateLock.propTypes = { lock: PropTypes.object.isRequired };

export default RateLock;
