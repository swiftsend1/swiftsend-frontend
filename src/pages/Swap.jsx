import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, Check, Clock3, FlaskConical, LoaderCircle, LockKeyhole } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { BackLink, Button, Card, Field, Flag, Notice, Rows } from '../components/ui';
import { COUNTRY_LIST, countryOf, countryOfCurrency } from '../data/countries';
import { quoteSwap, RATE_LOCK_SECONDS, rateWobble, STABLECOINS, stablecoinOf, SWAP_MAX, SWAP_MIN } from '../data/stablecoins';
import { formatMinor, money, parseAmount } from '../lib/money';
import { useSwapDemo } from '../state/SwapDemo';

const coins = (code, cents) => `${formatMinor(cents)} ${code}`;
const rateLine = (q) => `1 ${q.asset} = ${q.rate.toLocaleString('en-US', { maximumFractionDigits: 4 })} ${q.currency}`;

/** Simulated swap of a stablecoin into a local currency: choose, review, confirm. */
const Swap = () => {
  const { user } = useAuth();
  const demo = useSwapDemo();
  const [step, setStep] = useState('choose');
  const [asset, setAsset] = useState('USDT');
  const [currency, setCurrency] = useState(countryOf(user.countryCode).currency);
  const [text, setText] = useState('');
  const [quote, setQuote] = useState(null);
  const [left, setLeft] = useState(RATE_LOCK_SECONDS);
  const [result, setResult] = useState(null);

  const balance = demo.coins[asset];
  const amount = parseAmount(text);
  const problem =
    text.trim() === '' ? null
      : amount === null ? 'Enter an amount like 100 or 25.50.'
        : amount > balance ? `You have ${coins(asset, balance)}.`
          : amount < SWAP_MIN ? `Swap at least ${coins(asset, SWAP_MIN)}.`
            : amount > SWAP_MAX ? `Swap at most ${coins(asset, SWAP_MAX)} at a time.`
              : null;
  const preview = amount && !problem ? quoteSwap(asset, currency, amount) : null;

  // Counts the held rate down while it's on screen.
  useEffect(() => {
    if (step !== 'review' || left === 0) return undefined;
    const id = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(id);
  }, [step, left]);

  const lockRate = () => {
    setQuote(quoteSwap(asset, currency, amount, rateWobble()));
    setLeft(RATE_LOCK_SECONDS);
  };

  const confirm = () => {
    setStep('converting');
    setTimeout(() => {
      setResult(demo.swap(quote));
      setStep('done');
    }, 1800);
  };

  const again = () => {
    setText('');
    setQuote(null);
    setResult(null);
    setStep('choose');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {step === 'review' ? <BackLink onClick={() => setStep('choose')} /> : <BackLink to="/wallet" label="Wallet" />}
      <h2 className="ss-title text-2xl font-black">{step === 'done' ? 'Swap complete' : 'Swap'}</h2>
      <Notice icon={FlaskConical}>Demo: no real money moves. Rates and balances are simulated.</Notice>

      {step === 'choose' && (
        <Card className="space-y-5">
          <fieldset>
            <legend className="mb-2 text-xs font-bold">Convert from</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {STABLECOINS.map((s) => {
                const on = s.code === asset;
                return (
                  <button key={s.code} type="button" role="radio" aria-checked={on} onClick={() => setAsset(s.code)} className="ss-press flex items-center gap-3 rounded-2xl border p-3 text-left" style={{ borderColor: on ? 'var(--accent)' : 'var(--border)', background: on ? 'var(--accent-soft)' : 'var(--surface)' }}>
                    <span className="grid h-9 w-9 place-items-center rounded-full font-black text-white" style={{ background: s.color }}>$</span>
                    <span className="flex-1"><b className="block text-sm">{s.code}</b><span className="ss-copy text-xs">{s.name}</span></span>
                    <b className="text-sm tabular-nums">{formatMinor(demo.coins[s.code])}</b>
                  </button>
                );
              })}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-xs font-bold">Convert to</legend>
            <div className="flex flex-wrap gap-2">
              {COUNTRY_LIST.map((c) => {
                const on = c.currency === currency;
                return (
                  <button key={c.code} type="button" role="radio" aria-checked={on} aria-label={`${c.currency}, ${c.name}`} onClick={() => setCurrency(c.currency)} className="ss-pill flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-bold" style={on ? { borderColor: 'var(--accent)', background: 'var(--accent)', color: '#17140c' } : { borderColor: 'var(--border)' }}>
                    <Flag country={c} size={18} />{c.currency}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <div>
            <Field id="swap-amount" label="Amount" inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} placeholder="0.00" suffix={asset} error={problem} />
            <div className="mt-2 flex justify-between text-xs">
              <span className="ss-copy">Available: {coins(asset, balance)}</span>
              <button type="button" onClick={() => setText(formatMinor(Math.min(balance, SWAP_MAX)).replace(/,/g, ''))} className="font-black" style={{ color: 'var(--accent-strong)' }}>Use max</button>
            </div>
          </div>
          <div className="rounded-2xl p-4" style={{ background: 'var(--surface-muted)' }}>
            <p className="ss-copy text-xs">You get about</p>
            <p className="text-2xl font-black" style={{ color: 'var(--accent-strong)' }}>{money(currency, preview ? preview.receive : 0)}</p>
            <p className="ss-copy text-xs">{rateLine(quoteSwap(asset, currency, 0))} · 1% fee</p>
          </div>
          <Button disabled={!preview} onClick={() => { lockRate(); setStep('review'); }} className="w-full">Review swap</Button>
        </Card>
      )}

      {step === 'review' && quote && (
        <Card className="space-y-4">
          <div className="rounded-2xl p-5 text-center" style={{ background: 'var(--surface-muted)' }}>
            <p className="ss-copy text-xs">You swap</p>
            <p className="text-2xl font-black">{coins(quote.asset, quote.amount)}</p>
            <span className="mx-auto my-2 grid h-8 w-8 place-items-center rounded-full" style={{ background: 'var(--accent)', color: '#17140c' }}><ArrowDown size={16} /></span>
            <p className="ss-copy text-xs">You get</p>
            <p className="text-3xl font-black" style={{ color: 'var(--accent-strong)' }}>{money(quote.currency, quote.receive)}</p>
          </div>
          <Rows rows={[
            ['Exchange rate', rateLine(quote)],
            ['Conversion fee (1%)', coins(quote.asset, quote.fee)],
            ['Converted', coins(quote.asset, quote.amount - quote.fee)],
            ['Network fee', 'None'],
            ['Paid from', `${stablecoinOf(quote.asset).name} · ${stablecoinOf(quote.asset).network}`],
            ['Arrives', `Instantly, in your ${quote.currency} balance`],
          ]} />
          <div className="flex items-center gap-2 rounded-xl border p-3 text-sm font-semibold" style={{ borderColor: left > 0 ? '#10b981' : '#f59e0b' }}>
            {left > 0 ? <LockKeyhole size={16} className="text-emerald-500" /> : <Clock3 size={16} className="text-amber-500" />}
            {left > 0 ? `Rate held for 0:${String(left).padStart(2, '0')}` : 'The rate expired. Refresh it to continue.'}
          </div>
          {left > 0 ? <Button onClick={confirm} className="w-full">Confirm swap</Button> : <Button onClick={lockRate} className="w-full">Refresh rate</Button>}
        </Card>
      )}

      {step === 'converting' && (
        <Card className="flex flex-col items-center gap-3 py-12 text-center">
          <LoaderCircle size={36} className="animate-spin" style={{ color: 'var(--accent-strong)' }} />
          <p className="text-xl font-black">Converting…</p>
          <p className="ss-copy text-sm">Swapping your {quote?.asset} for {quote?.currency}.</p>
        </Card>
      )}

      {step === 'done' && result && (
        <Card className="space-y-5">
          <div className="flex flex-col items-center gap-2 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-500 text-white"><Check size={32} strokeWidth={3} /></span>
            <p className="text-2xl font-black">{money(result.currency, result.receive)}</p>
            <p className="ss-copy text-sm">added to your {countryOfCurrency(result.currency)?.name ?? result.currency} balance</p>
          </div>
          <Rows rows={[
            ['Swapped', coins(result.asset, result.amount)],
            ['Rate', rateLine(result)],
            [`${result.asset} left`, coins(result.asset, demo.coins[result.asset])],
            [`${result.currency} balance`, money(result.currency, demo.local[result.currency] ?? 0)],
            ['Reference', result.reference],
          ]} />
          <Link to="/wallet" className="ss-primary ss-press min-h-12 w-full">Back to wallet</Link>
          <button type="button" onClick={again} className="block w-full text-center text-sm font-black" style={{ color: 'var(--accent-strong)' }}>Swap again</button>
        </Card>
      )}
    </div>
  );
};

export default Swap;
