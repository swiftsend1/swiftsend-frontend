import PropTypes from 'prop-types';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { countryOf } from '../data/countries';
import { formatMinor, money, parseAmount } from '../lib/money';
import { Flag } from './ui';

const START_AMOUNT = 100_000;

/** Type an amount once and see what it becomes in every country you can send to. */
const QuickConvert = ({ from, corridors, onSend, sendLabel }) => {
  const [text, setText] = useState(formatMinor(START_AMOUNT));
  const [selected, setSelected] = useState(null);
  const amount = parseAmount(text);
  const chosen = corridors.find((c) => c.to === selected && c.available) ?? corridors.find((c) => c.available) ?? null;
  const outOfRange = chosen && amount !== null && (amount < chosen.minAmount || amount > chosen.maxAmount);

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="convert-amount" className="ss-copy mb-2 block text-xs font-bold">You send</label>
        <div className="flex items-center gap-3 rounded-2xl border px-3" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
          <span className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm font-extrabold" style={{ background: 'var(--surface-muted)' }}><Flag country={from} size={20} />{from.currency}</span>
          <input id="convert-amount" value={text} onChange={(e) => setText(e.target.value)} onBlur={() => amount !== null && setText(formatMinor(amount))} inputMode="decimal" className="min-h-14 w-full min-w-0 bg-transparent text-2xl font-black outline-none" aria-label={`Amount in ${from.currency}`} />
        </div>
      </div>

      <div>
        <p className="ss-copy mb-2 text-xs font-bold">They get</p>
        <div className="space-y-2" role="radiogroup" aria-label="Destination">
          {corridors.map((c) => {
            const to = countryOf(c.to);
            const rate = c.indicativeRate ? Number(c.indicativeRate) : null;
            const converted = amount !== null && rate !== null ? Math.round(amount * rate) : null;
            const on = chosen?.to === c.to;
            return (
              <button
                key={c.to}
                type="button"
                role="radio"
                aria-checked={on}
                disabled={!c.available}
                onClick={() => setSelected(c.to)}
                className="ss-press flex w-full items-center gap-3 rounded-2xl border p-3 text-left disabled:opacity-50"
                style={{ borderColor: on ? 'var(--accent)' : 'var(--border)', background: on ? 'var(--accent-soft)' : 'var(--surface)' }}
              >
                <Flag country={to} size={32} />
                <span className="min-w-0 flex-1">
                  <b className="block text-sm">{to.name}</b>
                  <span className="ss-copy block text-xs">
                    {!c.available ? 'Can’t receive money yet' : rate !== null ? `1 ${from.currencyLabel} = ${c.indicativeRate} ${to.currencyLabel}` : 'Rate unavailable'}
                  </span>
                </span>
                <span className="shrink-0 text-right text-sm font-black tabular-nums" style={{ color: on ? 'var(--accent-strong)' : 'var(--text)' }}>
                  {converted !== null && c.available ? money(c.targetCurrency, converted) : '—'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {chosen && (
        <p className={`text-xs ${outOfRange ? 'font-bold text-red-600' : 'ss-copy'}`}>
          {outOfRange
            ? `You can send ${money(from.currency, chosen.minAmount)} to ${money(from.currency, chosen.maxAmount)}.`
            : `Fee ${money(from.currency, chosen.feeAmount)}. Rates move: yours locks when you send.`}
        </p>
      )}

      {onSend && (
        <button type="button" disabled={!chosen || amount === null || !!outOfRange} onClick={() => onSend(chosen.to, amount)} className="ss-primary ss-press min-h-12 w-full disabled:opacity-50">
          {sendLabel ?? (chosen && amount ? `Send to ${countryOf(chosen.to).name}` : 'Send money')} <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
};

QuickConvert.propTypes = {
  from: PropTypes.object.isRequired,
  corridors: PropTypes.array.isRequired,
  onSend: PropTypes.func,
  sendLabel: PropTypes.string,
};

export default QuickConvert;
