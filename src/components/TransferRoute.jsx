import PropTypes from 'prop-types';
import { Check, X } from 'lucide-react';
import { countryOf, countryOfCurrency } from '../data/countries';
import { formatDateTime } from '../lib/format';
import { checkpoints } from '../lib/route';
import PlaneMark from './PlaneMark';
import { Flag } from './ui';

/** How far along the route the money is, 0 to 1. */
const progressOf = (steps) => {
  const reached = steps.filter((s) => s.state === 'done').length;
  const now = steps.some((s) => s.state === 'now') ? 0.5 : 0;
  return Math.min(1, (reached - 1 + now) / (steps.length - 1));
};

const DOT = {
  done: { background: '#10b981', color: '#fff' },
  now: { background: 'var(--accent)', color: '#17140c' },
  next: { background: 'var(--surface-muted)', color: 'var(--muted)', boxShadow: 'inset 0 0 0 1.5px var(--border)' },
  bad: { background: '#dc2626', color: '#fff' },
};

/** The transfer as a journey: a flight bar from country to country, then its checkpoints. */
const TransferRoute = ({ transfer }) => {
  const steps = checkpoints(transfer);
  const failed = steps.some((s) => s.state === 'bad');
  const progress = failed ? progressOf(steps.filter((s) => s.state !== 'bad')) : progressOf(steps);
  const from = countryOfCurrency(transfer.sourceCurrency);
  const to = countryOf(transfer.recipient.countryCode);
  const moving = steps.some((s) => s.state === 'now');

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        {from && <Flag country={from} size={28} />}
        <div className="relative mx-1 h-10 min-w-0 flex-1" aria-hidden="true">
          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed" style={{ borderColor: 'var(--border)' }} />
          <span className="absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full" style={{ width: `${progress * 100}%`, background: failed ? '#dc2626' : 'var(--accent)', transition: 'width .8s ease' }} />
          <span className={`absolute top-1/2 block -translate-x-1/2 -translate-y-1/2 leading-none`} style={{ left: `${progress * 100}%`, transition: 'left .8s ease' }}>
            <svg viewBox="-16 -16 32 32" width="30" height="30" className={`block ${moving ? 'ss-hover' : ''}`}><PlaneMark size={26} angle={-45} color={failed ? '#dc2626' : '#e4b638'} /></svg>
          </span>
        </div>
        <Flag country={to} size={28} />
      </div>

      <ol className="relative space-y-4 pl-1">
        {steps.map((s, i) => (
          <li key={s.title} className="relative flex gap-3">
            {i < steps.length - 1 && <span className="absolute left-[13px] top-7 h-[calc(100%-4px)] w-0.5" style={{ background: s.state === 'done' ? '#10b981' : 'var(--border)' }} />}
            <span className={`relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full ${s.state === 'now' ? 'ss-pulse' : ''}`} style={DOT[s.state]}>
              {s.state === 'done' ? <Check size={14} strokeWidth={3} /> : s.state === 'bad' ? <X size={14} strokeWidth={3} /> : <span className="h-2 w-2 rounded-full bg-current" />}
            </span>
            <div className="min-w-0 pt-0.5">
              <p className={`text-sm font-bold ${s.state === 'next' ? 'ss-copy' : ''}`}>{s.title}</p>
              {(s.detail || (s.at && s.state !== 'next')) && <p className="ss-copy text-xs">{[s.detail, s.at && s.state !== 'next' ? formatDateTime(s.at) : null].filter(Boolean).join(' · ')}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
};

TransferRoute.propTypes = { transfer: PropTypes.object.isRequired };

export default TransferRoute;
