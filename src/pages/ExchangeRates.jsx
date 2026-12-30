import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import QuickConvert from '../components/QuickConvert';
import { Card, Flag, Loading } from '../components/ui';
import { COUNTRY_LIST, countryOf } from '../data/countries';
import { formatDateTime } from '../lib/format';

/** Live indicative rates between the countries SwiftSend serves. */
const ExchangeRates = () => {
  const navigate = useNavigate();
  const { catalog, user, isAuthenticated } = useAuth();
  const [fromCode, setFromCode] = useState(user?.countryCode ?? 'KE');
  const from = countryOf(fromCode);
  const corridors = catalog?.corridors.filter((c) => c.from === from.code) ?? [];
  const senders = COUNTRY_LIST.filter((c) => catalog?.corridors.some((x) => x.from === c.code));

  const send = (to, amount) => {
    const path = `/send?to=${to}&amount=${amount}`;
    navigate(isAuthenticated ? path : '/register', isAuthenticated ? undefined : { state: { from: { pathname: '/send', search: `?to=${to}&amount=${amount}` } } });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-6 sm:py-10">
      <header className="space-y-2">
        <p className="text-[10px] font-extrabold uppercase tracking-[.18em]" style={{ color: 'var(--accent-strong)' }}>Exchange rates</p>
        <h1 className="ss-title text-3xl font-black sm:text-4xl">See what your money becomes</h1>
        <p className="ss-copy text-sm">Today’s rates between the countries we serve. The rate locks when you send, and the fee is shown up front.</p>
      </header>
      <Card className="space-y-5">
        {!catalog ? <Loading label="Loading rates…" /> : (
          <>
            {!isAuthenticated && senders.length > 1 && (
              <div>
                <p className="ss-copy mb-2 text-xs font-bold">Sending from</p>
                <div className="flex flex-wrap gap-2">
                  {senders.map((c) => (
                    <button key={c.code} type="button" onClick={() => setFromCode(c.code)} aria-pressed={c.code === from.code} className="ss-pill flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-bold" style={c.code === from.code ? { borderColor: 'var(--accent)', background: 'var(--accent-soft)' } : { borderColor: 'var(--border)' }}>
                      <Flag country={c} size={18} />{c.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <QuickConvert key={from.code} from={from} corridors={corridors} onSend={send} sendLabel={isAuthenticated ? undefined : 'Create an account to send'} />
            {catalog.ratesAsOf && new Date(catalog.ratesAsOf).getFullYear() > 2000 && (
              <p className="ss-copy text-xs">
                Rates as of {formatDateTime(catalog.ratesAsOf)}.{' '}
                {catalog.attribution?.url ? <a href={catalog.attribution.url} target="_blank" rel="noreferrer" className="underline">{catalog.attribution.text}</a> : catalog.attribution?.text}
              </p>
            )}
          </>
        )}
      </Card>
    </div>
  );
};

export default ExchangeRates;
