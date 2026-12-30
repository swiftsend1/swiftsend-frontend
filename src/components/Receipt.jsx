import PropTypes from 'prop-types';
import { Printer } from 'lucide-react';
import Logo from './Logo';
import PlaneMark from './PlaneMark';
import { Button } from './ui';

/** Decorative bars derived from the reference, like the barcode on a ticket. */
function bars(reference) {
  let seed = [...reference].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7);
  return Array.from({ length: 44 }, () => {
    seed = (seed * 1103515245 + 12345) >>> 0;
    return 1 + (seed % 3);
  });
}

const Stop = ({ stop, align = 'left' }) => (
  <div className={align === 'right' ? 'text-right' : ''}>
    <p className="font-display text-5xl font-extrabold leading-none tracking-tight sm:text-6xl">{stop.code}</p>
    <p className="ss-copy mt-1.5 text-xs font-semibold">{stop.label}</p>
  </div>
);
Stop.propTypes = { stop: PropTypes.shape({ code: PropTypes.string.isRequired, label: PropTypes.string.isRequired }).isRequired, align: PropTypes.string };

/**
 * A printable receipt styled as a boarding pass: where the money went from and to,
 * the amount, its status as a stamp, the details, and a tear-off stub with the reference.
 */
const Receipt = ({ title, amount, status, rows, reference, date, route, demo = false, note, printable = true }) => (
  <div className="mx-auto max-w-xl space-y-4">
    <article className="ss-surface overflow-hidden rounded-[26px] print:border print:shadow-none">
      <div className="flex items-center gap-2.5 px-6 pt-6 sm:px-8">
        <Logo size={28} />
        <span className="text-xs font-black uppercase tracking-[.14em]">SwiftSend · Money pass</span>
        {demo && <span className="ml-auto rounded-md border-2 border-dashed px-2 py-0.5 text-[10px] font-black uppercase tracking-wider" style={{ borderColor: 'var(--accent)', color: 'var(--accent-strong)' }}>Demo · no real money</span>}
      </div>

      {route && (
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-6 pt-7 sm:px-8">
          <Stop stop={route.from} />
          <svg width="92" height="30" viewBox="0 0 92 30" aria-hidden="true">
            <path d="M2 24 Q46 -6 90 24" fill="none" stroke="var(--border)" strokeWidth="2" strokeDasharray="3 5" />
            <PlaneMark x={46} y={9} size={22} angle={0} />
          </svg>
          <Stop stop={route.to} align="right" />
        </div>
      )}

      <div className="relative px-6 pb-6 pt-7 sm:px-8">
        <p className="ss-copy text-sm">{title}</p>
        <p className="font-display mt-1 text-4xl font-extrabold tabular-nums tracking-tight">{amount}</p>
        {status && (
          <span className="ss-stamp absolute right-6 top-6 inline-block rounded-lg border-[3px] px-3 py-1 text-sm font-black uppercase tracking-[.12em] text-emerald-600 sm:right-8" style={{ borderColor: 'currentColor' }}>
            {status}
          </span>
        )}
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4">
          {rows.filter(Boolean).map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="ss-copy text-[10px] font-bold uppercase tracking-[.12em]">{label}</dt>
              <dd className="mt-0.5 break-words text-sm font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="ss-perf mx-6 sm:mx-8" />

      <div className="flex flex-wrap items-end justify-between gap-4 px-6 py-5 sm:px-8">
        <div>
          <p className="ss-copy text-[10px] font-bold uppercase tracking-[.12em]">Reference</p>
          <p className="font-mono text-base font-black tracking-wider">{reference}</p>
          <p className="ss-copy mt-1 text-xs">{date}</p>
        </div>
        <svg height="40" viewBox={`0 0 ${bars(reference).reduce((a, b) => a + b + 1.5, 0)} 40`} className="w-40" aria-hidden="true" preserveAspectRatio="none">
          {bars(reference).reduce((acc, w) => {
            const x = acc.x;
            acc.x += w + 1.5;
            acc.el.push(<rect key={x} x={x} y="0" width={w} height="40" fill="var(--text)" />);
            return acc;
          }, { x: 0, el: [] }).el}
        </svg>
      </div>
      {note && <p className="ss-copy px-6 pb-5 text-xs sm:px-8">{note}</p>}
    </article>
    {printable && <Button variant="secondary" onClick={() => window.print()} className="w-full print:hidden"><Printer size={16} /> Print or save as PDF</Button>}
  </div>
);

const stopShape = PropTypes.shape({ code: PropTypes.string.isRequired, label: PropTypes.string.isRequired });
Receipt.propTypes = {
  title: PropTypes.string.isRequired,
  amount: PropTypes.string.isRequired,
  status: PropTypes.string,
  rows: PropTypes.array.isRequired,
  reference: PropTypes.string.isRequired,
  date: PropTypes.string.isRequired,
  route: PropTypes.shape({ from: stopShape.isRequired, to: stopShape.isRequired }),
  demo: PropTypes.bool,
  note: PropTypes.string,
  printable: PropTypes.bool,
};

export default Receipt;
