import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { COUNTRY_LIST, countryOf } from '../data/countries';
import { formatMinor, money, parseAmount } from '../lib/money';
import { useFlight, useSettled } from '../lib/motion';
import PlaneMark from './PlaneMark';
import { Flag } from './ui';

const CITY = { KE: 'Nairobi', TZ: 'Dar es Salaam', UG: 'Kampala', NG: 'Lagos' };
const START = 1_000_000;

// The flight path: a quadratic curve from origin to destination.
const P0 = [46, 128];
const P1 = [180, -96];
const P2 = [314, 128];
const point = (t) => [0, 1].map((i) => (1 - t) ** 2 * P0[i] + 2 * (1 - t) * t * P1[i] + t ** 2 * P2[i]);
const heading = (t) => {
  const [dx, dy] = [0, 1].map((i) => 2 * (1 - t) * (P1[i] - P0[i]) + 2 * t * (P2[i] - P1[i]));
  return (Math.atan2(dy, dx) * 180) / Math.PI;
};

/** Landing-page rate check: type an amount and watch it fly to the destination at today's rate. */
const PlaneCalculator = () => {
  const navigate = useNavigate();
  const { catalog, isAuthenticated } = useAuth();
  const senders = COUNTRY_LIST.filter((c) => catalog?.corridors.some((x) => x.from === c.code && x.available));
  const [fromCode, setFromCode] = useState('KE');
  const from = countryOf(senders.some((c) => c.code === fromCode) ? fromCode : senders[0]?.code ?? 'KE');
  const corridors = catalog?.corridors.filter((c) => c.from === from.code && c.available && c.indicativeRate) ?? [];
  const [toCode, setToCode] = useState(null);
  const corridor = corridors.find((c) => c.to === toCode) ?? corridors[0];
  const to = corridor ? countryOf(corridor.to) : null;
  const [text, setText] = useState(formatMinor(START));
  const amount = parseAmount(text);
  const outOfRange = corridor && amount !== null && (amount < corridor.minAmount || amount > corridor.maxAmount);
  const receive = corridor && amount !== null ? Math.round(amount * Number(corridor.indicativeRate)) : null;

  // Fly again once typing settles or the route changes.
  const settled = useSettled(`${from.code}:${corridor?.to}:${amount}`);
  const progress = useFlight(corridor ? settled : null);
  const [x, y] = point(progress);
  const shown = receive === null ? null : Math.round(receive * progress);

  const send = () => {
    const search = `?to=${corridor.to}&amount=${amount}`;
    if (isAuthenticated) navigate(`/send${search}`);
    else navigate('/register', { state: { from: { pathname: '/send', search } } });
  };

  return (
    <div className="mx-auto w-full max-w-[440px] rounded-[1.75rem] bg-[#161616] p-5 text-[#f6f3eb] shadow-2xl shadow-black/25 ring-1 ring-[#e3bb49]/40 sm:p-6" aria-label="Check a rate">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] font-black uppercase tracking-[.18em] text-[#e3bb49]">Check a rate</p>
        {senders.length > 1 && (
          <label className="flex items-center gap-2 text-[11px] font-bold text-[#9a9688]">
            From
            <select value={from.code} onChange={(e) => { setFromCode(e.target.value); setToCode(null); }} className="rounded-lg border border-[#2a261c] bg-black px-2 py-1 text-xs font-black text-[#f6f3eb] outline-none focus:border-[#e3bb49]" aria-label="Sending from">
              {senders.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
          </label>
        )}
      </div>

      <label htmlFor="hero-amount" className="mt-4 block text-[11px] font-bold text-[#9a9688]">You send</label>
      <div className="mt-1.5 flex items-center gap-3 rounded-2xl bg-black px-3 ring-1 ring-[#2a261c] focus-within:ring-[#e3bb49]">
        <span className="flex items-center gap-2 text-sm font-black"><Flag country={from} size={22} />{from.currency}</span>
        <input id="hero-amount" value={text} onChange={(e) => setText(e.target.value)} onBlur={() => amount !== null && setText(formatMinor(amount))} inputMode="decimal" className="min-h-14 w-full min-w-0 bg-transparent text-right text-2xl font-black tabular-nums outline-none" />
      </div>

      <svg viewBox="0 0 360 160" className="mt-2 w-full" role="img" aria-label={to ? `From ${CITY[from.code]} to ${CITY[to.code]}` : 'Flight path'}>
        <path d={`M${P0} Q${P1} ${P2}`} fill="none" stroke="#3a3426" strokeWidth="2" strokeDasharray="3 7" strokeLinecap="round" />
        <path d={`M${P0} Q${P1} ${P2}`} fill="none" stroke="#e3bb49" strokeWidth="2.5" strokeLinecap="round" pathLength="1" strokeDasharray={`${progress} 1`} />
        <circle cx={P0[0]} cy={P0[1]} r="5" fill="#e3bb49" />
        <circle cx={P2[0]} cy={P2[1]} r={progress >= 1 ? 7 : 5} fill={progress >= 1 ? '#e3bb49' : '#3a3426'} style={{ transition: 'r .3s, fill .3s' }} />
        {progress >= 1 && <circle cx={P2[0]} cy={P2[1]} r="7" fill="none" stroke="#e3bb49" className="ss-landed" />}
        <text x={P0[0]} y="152" textAnchor="middle" fill="#9a9688" fontSize="11" fontWeight="700">{CITY[from.code]}</text>
        <text x={P2[0]} y="152" textAnchor="middle" fill={progress >= 1 ? '#f6f3eb' : '#9a9688'} fontSize="11" fontWeight="700">{to ? CITY[to.code] : ''}</text>
        {corridor && <g style={{ opacity: progress >= 1 ? 0 : 1, transition: 'opacity .35s' }}><PlaneMark x={x} y={y} angle={heading(progress)} size={30} /></g>}
      </svg>

      {corridors.length > 1 && (
        <div className="mt-1 flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Send to">
          {corridors.map((c) => {
            const on = c.to === corridor?.to;
            const country = countryOf(c.to);
            return (
              <button key={c.to} type="button" role="radio" aria-checked={on} onClick={() => setToCode(c.to)} className="flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-black transition" style={on ? { background: '#e3bb49', color: '#161616' } : { background: '#000', color: '#9a9688', boxShadow: 'inset 0 0 0 1px #2a261c' }}>
                <Flag country={country} size={16} />{country.name}
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-4 rounded-2xl bg-black p-4 ring-1 ring-[#2a261c]">
        <p className="text-[11px] font-bold text-[#9a9688]">{to ? `They get in ${to.name}` : 'They get'}</p>
        <p className="mt-1 text-3xl font-black tabular-nums text-[#e3bb49]" aria-live="polite">{!catalog ? '…' : shown === null ? '—' : money(corridor.targetCurrency, shown)}</p>
        {corridor && (
          <p className={`mt-1.5 text-[11px] ${outOfRange ? 'font-bold text-[#e58a6f]' : 'text-[#8a857d]'}`}>
            {outOfRange
              ? `Send ${money(from.currency, corridor.minAmount)} to ${money(from.currency, corridor.maxAmount)}.`
              : `1 ${from.currencyLabel} = ${corridor.indicativeRate} ${to.currencyLabel} · fee ${money(from.currency, corridor.feeAmount)} · rate locks when you send`}
          </p>
        )}
      </div>

      <button type="button" onClick={send} disabled={!corridor || amount === null || !!outOfRange} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#e3bb49] px-5 py-3.5 text-sm font-black text-[#161616] transition hover:brightness-105 disabled:opacity-50">
        {to ? `Send to ${to.name}` : 'Send money'} <ArrowRight size={16} />
      </button>
    </div>
  );
};

export default PlaneCalculator;
