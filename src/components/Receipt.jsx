import PropTypes from 'prop-types';
import { Printer } from 'lucide-react';
import Logo from './Logo';
import { Button, Rows } from './ui';

/** A printable receipt: amount, status, the details and a reference. */
const Receipt = ({ title, amount, status, rows, reference, date, demo = false, note }) => (
  <div className="mx-auto max-w-xl space-y-4">
    <article className="ss-surface relative overflow-hidden rounded-[26px] p-6 print:border-0 print:shadow-none sm:p-8">
      {demo && <span className="absolute right-5 top-5 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider" style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}>Demo · no real money</span>}
      <div className="flex items-center gap-2.5">
        <Logo size={32} />
        <span className="text-sm font-black">SwiftSend receipt</span>
      </div>
      <p className="ss-copy mt-6 text-sm">{title}</p>
      <p className="mt-1 text-3xl font-black tabular-nums">{amount}</p>
      {status && <p className="mt-2 text-sm font-bold text-emerald-600">{status}</p>}
      <div className="mt-6"><Rows rows={rows} /></div>
      <div className="mt-6 flex flex-wrap justify-between gap-2 border-t pt-4 text-xs" style={{ borderColor: 'var(--border)' }}>
        <span className="ss-copy">Reference <b className="font-mono" style={{ color: 'var(--text)' }}>{reference}</b></span>
        <span className="ss-copy">{date}</span>
      </div>
      {note && <p className="ss-copy mt-4 text-xs">{note}</p>}
    </article>
    <Button variant="secondary" onClick={() => window.print()} className="w-full print:hidden"><Printer size={16} /> Print or save as PDF</Button>
  </div>
);

Receipt.propTypes = {
  title: PropTypes.string.isRequired,
  amount: PropTypes.string.isRequired,
  status: PropTypes.string,
  rows: PropTypes.array.isRequired,
  reference: PropTypes.string.isRequired,
  date: PropTypes.string.isRequired,
  demo: PropTypes.bool,
  note: PropTypes.string,
};

export default Receipt;
