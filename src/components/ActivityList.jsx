import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import { formatDate } from '../lib/format';
import { StatusBadge } from './ui';

const ICONS = { in: ArrowDownLeft, out: Download, sent: ArrowUpRight };

/** Rows from lib/activity, each linking to its transfer. */
const ActivityList = ({ items, hidden = false, empty }) => {
  if (items.length === 0) return <p className="ss-copy px-1 py-6 text-center text-sm">{empty}</p>;
  return (
    <ul className="divide-y" style={{ borderColor: 'var(--border)' }}>
      {items.map((item, i) => {
        const Icon = ICONS[item.kind];
        return (
          <li key={item.id} className="ss-enter" style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}>
            <Link to={item.href} className="ss-press flex items-center gap-3 px-1 py-3.5 transition hover:bg-black/[.025] sm:px-2">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}><Icon size={17} /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-extrabold">{item.title}</span>
                <span className="mt-1 flex flex-wrap items-center gap-2">
                  <StatusBadge status={item.status} />
                  <span className="ss-copy text-[11px]">{formatDate(item.date)}</span>
                </span>
              </span>
              <span className="shrink-0 text-right text-sm font-extrabold tabular-nums" style={{ color: item.incoming ? '#059669' : 'var(--text)' }}>
                {hidden ? '••••' : item.amount}
              </span>
              <ArrowRight size={15} className="hidden shrink-0 sm:block" style={{ color: 'var(--muted)' }} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

ActivityList.propTypes = {
  items: PropTypes.array.isRequired,
  hidden: PropTypes.bool,
  empty: PropTypes.node,
};

export default ActivityList;
