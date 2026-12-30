import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { countryOf } from '../data/countries';
import { formatDateTime } from '../lib/format';

/** Today's corridors as an airport departures board: route, destination, rate and whether it's open. */
const DeparturesBoard = ({ catalog }) => {
  const rows = catalog?.corridors ?? [];
  const asOf = catalog?.ratesAsOf && new Date(catalog.ratesAsOf).getFullYear() > 2000 ? formatDateTime(catalog.ratesAsOf) : null;
  return (
    <div className="overflow-hidden rounded-[22px] bg-[#0d0d0c] text-[#f3e7c4] ring-1 ring-black/60">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
        <span className="font-display text-lg font-extrabold tracking-wide text-[#e4b638]">Departures</span>
        <span className="font-mono text-[11px] text-white/45">{asOf ? `Rates as of ${asOf}` : 'Indicative rates'}</span>
      </div>
      <table className="w-full font-mono text-[13px]">
        <thead>
          <tr className="text-left text-[10px] uppercase tracking-[.16em] text-white/40">
            <th className="px-5 py-2 font-semibold">Route</th>
            <th className="hidden py-2 font-semibold sm:table-cell">To</th>
            <th className="py-2 text-right font-semibold">Rate</th>
            <th className="px-5 py-2 text-right font-semibold">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={4} className="px-5 py-6 text-center text-white/40">Loading today’s rates…</td></tr>}
          {rows.map((c) => {
            const from = countryOf(c.from), to = countryOf(c.to);
            return (
              <tr key={`${c.from}${c.to}`} className="border-t border-white/[.06]">
                <td className="whitespace-nowrap px-5 py-2.5 font-bold tracking-wider">{from.airport} <span className="text-white/35">→</span> {to.airport}</td>
                <td className="hidden py-2.5 text-white/70 sm:table-cell">{to.city}</td>
                <td className="whitespace-nowrap py-2.5 text-right tabular-nums">{c.indicativeRate ? <>1 {from.currency} = <b className="text-white">{Number(c.indicativeRate).toLocaleString('en-US', { maximumFractionDigits: 4 })}</b> {to.currency}</> : '—'}</td>
                <td className="whitespace-nowrap px-5 py-2.5 text-right">
                  {c.available ? <Link to={`/send?to=${c.to}`} className="font-bold text-emerald-400 hover:underline">Boarding</Link> : <span className="text-white/40">Soon</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

DeparturesBoard.propTypes = { catalog: PropTypes.object };

export default DeparturesBoard;
