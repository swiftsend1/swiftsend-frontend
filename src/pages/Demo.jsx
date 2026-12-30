import PropTypes from 'prop-types';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Eye, FlaskConical, Plus, Repeat, RotateCcw, TrendingUp, Upload } from 'lucide-react';
import Receipt from '../components/Receipt';
import { Button, Card, Choice, ErrorBox, Field, Flag, Notice, Rows } from '../components/ui';
import { countryOf, countryOfCurrency, stopOf } from '../data/countries';
import { COINS, convert, DEMO_SENDERS, DEPOSIT_METHODS, DESTINATIONS, feeFor, FIAT, isCoin, rateBetween, swapQuote, WITHDRAW_METHODS } from '../data/demo';
import { STABLECOINS, stablecoinOf, SWAP_MAX, SWAP_MIN } from '../data/stablecoins';
import { formatDateTime } from '../lib/format';
import { formatMinor, money, parseAmount } from '../lib/money';
import { useDemoWallet } from '../state/DemoWallet';

const show = (currency, minor) => (isCoin(currency) ? `${formatMinor(minor)} ${currency}` : money(currency, minor));
const rateLine = (from, to) => `1 ${from} = ${rateBetween(from, to).toLocaleString('en-US', { maximumFractionDigits: 4 })} ${to}`;

const ACTIONS = [
  { id: 'send', label: 'Send', icon: ArrowUpRight },
  { id: 'receive', label: 'Receive', icon: ArrowDownLeft },
  { id: 'swap', label: 'Swap', icon: Repeat },
  { id: 'deposit', label: 'Deposit', icon: Plus },
  { id: 'withdraw', label: 'Withdraw', icon: Upload },
  { id: 'rates', label: 'Rates & fees', icon: TrendingUp },
];

const KIND_ICON = { send: ArrowUpRight, receive: ArrowDownLeft, swap: Repeat, deposit: Plus, withdraw: Upload };

/** A pre-funded wallet anyone can try: every transaction is simulated in this browser. */
const Demo = () => {
  const wallet = useDemoWallet();
  const navigate = useNavigate();
  const [action, setAction] = useState('send');
  const [confirmReset, setConfirmReset] = useState(false);
  const totalKes = Object.entries(wallet.balances).reduce((sum, [c, n]) => sum + convert(n, c, 'KES'), 0);
  const done = (entry) => navigate(`/demo/receipt/${entry.id}`);

  return (
    <div className="mx-auto max-w-6xl space-y-6 py-4 sm:py-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[.18em]" style={{ color: 'var(--accent-strong)' }}>Interactive demo</p>
          <h1 className="ss-title text-3xl font-black sm:text-4xl">Try SwiftSend with demo money</h1>
          <p className="ss-copy mt-1 text-sm">A pre-funded wallet to send, receive, swap, deposit and withdraw. Everything is simulated in your browser.</p>
        </div>
        {confirmReset ? (
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">Start over with a fresh wallet?</span>
            <Button variant="danger" onClick={() => { wallet.reset(); setConfirmReset(false); }} className="min-h-10 px-3 py-2 text-xs">Reset</Button>
            <Button variant="secondary" onClick={() => setConfirmReset(false)} className="min-h-10 px-3 py-2 text-xs">Keep</Button>
          </div>
        ) : (
          <Button variant="secondary" onClick={() => setConfirmReset(true)} className="min-h-10 px-4 py-2 text-sm"><RotateCcw size={15} /> Reset demo wallet</Button>
        )}
      </header>

      <Notice icon={FlaskConical}>Demo mode: no real money moves and nothing is sent to SwiftSend. Rates are examples.</Notice>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div className="space-y-6">
          <section className="ss-enter overflow-hidden rounded-[26px] p-5 text-white sm:p-7" style={{ background: 'linear-gradient(125deg,#171717,#29251a 68%,#5b4618)' }}>
            <p className="text-xs font-semibold text-white/60">Total balance (approx.)</p>
            <p className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">{money('KES', totalKes)}</p>
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {[...FIAT, ...COINS].filter((c) => wallet.balances[c] > 0 || c === 'KES' || isCoin(c)).map((c) => {
                const country = countryOfCurrency(c);
                const coin = stablecoinOf(c);
                return (
                  <div key={c} className="flex items-center gap-2 rounded-2xl bg-white/[.06] px-3 py-2.5 ring-1 ring-white/10">
                    {country ? <Flag country={country} size={22} /> : <span className="grid h-[22px] w-[22px] place-items-center rounded-full text-[11px] font-black" style={{ background: coin.color }}>$</span>}
                    <span className="min-w-0">
                      <span className="block text-[10px] font-bold text-white/50">{c}</span>
                      <span className="block truncate text-sm font-black tabular-nums">{formatMinor(wallet.balances[c])}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <nav className="grid grid-cols-3 gap-2 sm:grid-cols-6" role="tablist" aria-label="Demo actions">
            {ACTIONS.map(({ id, label, icon: Icon }) => {
              const on = id === action;
              return (
                <button key={id} type="button" role="tab" aria-selected={on} onClick={() => setAction(id)} className="ss-press flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-3 text-xs font-bold" style={{ borderColor: on ? 'var(--accent)' : 'var(--border)', background: on ? 'var(--accent-soft)' : 'var(--surface)' }}>
                  <span className="grid h-10 w-10 place-items-center rounded-xl" style={{ background: on ? 'var(--accent)' : 'var(--accent-soft)', color: on ? '#17140c' : 'var(--accent-strong)' }}><Icon size={18} /></span>
                  {label}
                </button>
              );
            })}
          </nav>

          <Card>
            {action === 'send' && <SendForm onDone={done} />}
            {action === 'receive' && <ReceiveForm onDone={done} />}
            {action === 'swap' && <SwapForm onDone={done} />}
            {action === 'deposit' && <DepositForm onDone={done} />}
            {action === 'withdraw' && <WithdrawForm onDone={done} />}
            {action === 'rates' && <RatesTable />}
          </Card>
        </div>

        <Card>
          <h2 className="mb-3 text-base font-extrabold">History</h2>
          <ul className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {wallet.history.map((h) => {
              const Icon = KIND_ICON[h.kind];
              const incoming = h.kind === 'receive' || h.kind === 'deposit';
              return (
                <li key={h.id}>
                  <Link to={`/demo/receipt/${h.id}`} className="flex items-center gap-3 py-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl" style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}><Icon size={16} /></span>
                    <span className="min-w-0 flex-1">
                      <b className="block truncate text-sm">{h.title}</b>
                      <span className="ss-copy text-xs">{formatDateTime(h.at)}</span>
                    </span>
                    <span className={`shrink-0 text-right text-sm font-black tabular-nums ${incoming ? 'text-emerald-600' : ''}`}>
                      {h.kind === 'swap' ? `+ ${show(h.counter.currency, h.counter.amount)}` : `${incoming ? '+' : '−'} ${show(h.currency, h.amount + (incoming ? 0 : h.fee))}`}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {wallet.history.length === 0 && <p className="ss-copy py-6 text-center text-sm">No transactions yet.</p>}
        </Card>
      </div>

      <section className="flex flex-col items-start justify-between gap-4 rounded-[26px] p-6 sm:flex-row sm:items-center" style={{ background: 'var(--accent-soft)' }}>
        <div>
          <h2 className="text-xl font-black">Ready for the real thing?</h2>
          <p className="ss-copy text-sm">Create an account to send real money between Kenya, Tanzania, Uganda and Nigeria.</p>
        </div>
        <Link to="/register" className="ss-primary ss-press min-h-12 px-6 text-sm">Get started <ArrowRight size={16} /></Link>
      </section>
    </div>
  );
};

/** Shared behaviour: a short "processing" pause, then the receipt. */
function useSubmit(onDone) {
  const { run } = useDemoWallet();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const submit = (tx) => {
    setError(null);
    setBusy(true);
    setTimeout(() => {
      try {
        onDone(run(tx));
      } catch (e) {
        setError(e.message);
        setBusy(false);
      }
    }, 1100);
  };
  return { busy, error, submit };
}

const amountProblem = (amount, text, max, currency) =>
  text.trim() === '' ? null : amount === null ? 'Enter an amount like 1000 or 25.50.' : amount > max ? `You have ${show(currency, max)}.` : null;

const Summary = ({ rows, busy, error, label, disabled, onConfirm }) => (
  <>
    <Rows rows={rows} />
    <ErrorBox>{error}</ErrorBox>
    <Button busy={busy} disabled={disabled} onClick={onConfirm} className="w-full">{busy ? 'Processing…' : label}</Button>
  </>
);
Summary.propTypes = { rows: PropTypes.array.isRequired, busy: PropTypes.bool, error: PropTypes.string, label: PropTypes.string.isRequired, disabled: PropTypes.bool, onConfirm: PropTypes.func.isRequired };

const SendForm = ({ onDone }) => {
  const { balances } = useDemoWallet();
  const [dest, setDest] = useState('TZ');
  const destination = DESTINATIONS.find((d) => d.code === dest);
  const [method, setMethod] = useState(destination.methods[0]);
  const [name, setName] = useState('Neema Mushi');
  const [text, setText] = useState('5,000');
  const amount = parseAmount(text);
  const fee = amount ? feeFor('send', 'KES', amount) : 0;
  const problem = amountProblem(amount, text, Math.max(0, balances.KES - fee), 'KES');
  const gets = amount ? convert(amount, 'KES', destination.currency) : 0;
  const { busy, error, submit } = useSubmit(onDone);
  const country = countryOf(dest);

  return (
    <div className="space-y-5">
      <h2 className="text-base font-extrabold">Send money</h2>
      <Choice label="To" options={DESTINATIONS.map((d) => ({ value: d.code, label: countryOf(d.code).name }))} value={dest} onChange={(v) => { setDest(v); setMethod(DESTINATIONS.find((d) => d.code === v).methods[0]); }} />
      <Choice label="Paid into" options={destination.methods.map((m) => ({ value: m, label: m }))} value={method} onChange={setMethod} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="demo-send-name" label="Their name" value={name} onChange={(e) => setName(e.target.value)} />
        <Field id="demo-send-amount" label="You send" inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} suffix="KES" error={problem} />
      </div>
      <Summary
        rows={[['They get', <b key="g" className="flex items-center gap-1.5"><Flag country={country} size={16} />{money(destination.currency, gets)}</b>], ['Rate', rateLine('KES', destination.currency)], ['Fee', money('KES', fee)], ['Total', money('KES', (amount ?? 0) + fee)]]}
        busy={busy}
        error={error}
        label={`Send ${amount ? money('KES', amount + fee) : ''}`}
        disabled={!amount || !!problem || name.trim().length < 2}
        onConfirm={() => submit({ kind: 'send', title: `To ${name.trim()}`, currency: 'KES', amount, fee, counter: { currency: destination.currency, amount: gets }, detail: `${method} · ${country.name}` })}
      />
    </div>
  );
};
SendForm.propTypes = { onDone: PropTypes.func.isRequired };

const ReceiveForm = ({ onDone }) => {
  const [who, setWho] = useState(DEMO_SENDERS[0].name);
  const sender = DEMO_SENDERS.find((s) => s.name === who);
  const arrives = convert(sender.amount, sender.currency, 'KES');
  const { busy, error, submit } = useSubmit(onDone);
  return (
    <div className="space-y-5">
      <h2 className="text-base font-extrabold">Receive money</h2>
      <p className="ss-copy text-sm">People find you by your username, like <b style={{ color: 'var(--text)' }}>@demo</b>, or scan your QR code. Pretend someone just paid you:</p>
      <Choice label="From" options={DEMO_SENDERS.map((s) => ({ value: s.name, label: `${s.name} · ${countryOf(s.country).name}` }))} value={who} onChange={setWho} />
      <Summary
        rows={[['They send', money(sender.currency, sender.amount)], ['Rate', rateLine(sender.currency, 'KES')], ['You get', money('KES', arrives)]]}
        busy={busy}
        error={error}
        label="Simulate this payment"
        onConfirm={() => submit({ kind: 'receive', title: `From ${sender.name}`, currency: 'KES', amount: arrives, fee: 0, counter: { currency: sender.currency, amount: sender.amount }, detail: `Sent from ${countryOf(sender.country).name}` })}
      />
    </div>
  );
};
ReceiveForm.propTypes = { onDone: PropTypes.func.isRequired };

const SwapForm = ({ onDone }) => {
  const { balances } = useDemoWallet();
  const [asset, setAsset] = useState('USDT');
  const [to, setTo] = useState('KES');
  const [text, setText] = useState('50');
  const amount = parseAmount(text);
  const problem = text.trim() === '' ? null : amount === null ? 'Enter an amount like 50 or 12.50.' : amount > balances[asset] ? `You have ${show(asset, balances[asset])}.` : amount < SWAP_MIN ? `Swap at least ${show(asset, SWAP_MIN)}.` : amount > SWAP_MAX ? `Swap at most ${show(asset, SWAP_MAX)}.` : null;
  const q = amount && !problem ? swapQuote(asset, to, amount) : null;
  const { busy, error, submit } = useSubmit(onDone);
  return (
    <div className="space-y-5">
      <h2 className="text-base font-extrabold">Swap stablecoins to local currency</h2>
      <Choice label="Convert" options={STABLECOINS.map((s) => ({ value: s.code, label: `${s.code} · ${formatMinor(balances[s.code])}` }))} value={asset} onChange={setAsset} />
      <Choice label="Into" options={FIAT.map((c) => ({ value: c, label: `${c} · ${countryOfCurrency(c).name}` }))} value={to} onChange={setTo} />
      <Field id="demo-swap-amount" label="Amount" inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} suffix={asset} error={problem} />
      <Summary
        rows={[['You get', q ? money(to, q.receive) : '—'], ['Rate', rateLine(asset, to)], ['Conversion fee (1%)', q ? show(asset, q.fee) : '—'], ['Network fee', 'None']]}
        busy={busy}
        error={error}
        label="Confirm swap"
        disabled={!q}
        onConfirm={() => submit({ kind: 'swap', title: `Swapped ${asset} to ${to}`, currency: asset, amount: q.amount, fee: q.fee, counter: { currency: to, amount: q.receive }, detail: `${stablecoinOf(asset).name} · ${stablecoinOf(asset).network}` })}
      />
    </div>
  );
};
SwapForm.propTypes = { onDone: PropTypes.func.isRequired };

const DepositForm = ({ onDone }) => {
  const [methodId, setMethodId] = useState('mpesa');
  const method = DEPOSIT_METHODS.find((m) => m.id === methodId);
  const [text, setText] = useState('10,000');
  const amount = parseAmount(text);
  const { busy, error, submit } = useSubmit(onDone);
  return (
    <div className="space-y-5">
      <h2 className="text-base font-extrabold">Deposit</h2>
      <Choice label="Add money with" options={DEPOSIT_METHODS.map((m) => ({ value: m.id, label: `${m.label} · ${m.detail}` }))} value={methodId} onChange={(v) => { setMethodId(v); setText(DEPOSIT_METHODS.find((m) => m.id === v).currency === 'KES' ? '10,000' : '100'); }} />
      <Field id="demo-deposit-amount" label="Amount" inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} suffix={method.currency} error={text.trim() && amount === null ? 'Enter an amount like 1000 or 25.50.' : null} />
      <Summary
        rows={[['You add', amount ? show(method.currency, amount) : '—'], ['Fee', 'None'], ['Arrives', 'Straight away (demo)']]}
        busy={busy}
        error={error}
        label="Simulate deposit"
        disabled={!amount}
        onConfirm={() => submit({ kind: 'deposit', title: `Deposit from ${method.label}`, currency: method.currency, amount, fee: 0, detail: method.detail })}
      />
    </div>
  );
};
DepositForm.propTypes = { onDone: PropTypes.func.isRequired };

const WithdrawForm = ({ onDone }) => {
  const { balances } = useDemoWallet();
  const held = FIAT.filter((c) => balances[c] > 0);
  const [currency, setCurrency] = useState(held[0] ?? 'KES');
  const [to, setTo] = useState(WITHDRAW_METHODS[0]);
  const [text, setText] = useState('2,000');
  const amount = parseAmount(text);
  const fee = amount ? feeFor('withdraw', currency, amount) : 0;
  const problem = amountProblem(amount, text, Math.max(0, balances[currency] - fee), currency);
  const { busy, error, submit } = useSubmit(onDone);
  return (
    <div className="space-y-5">
      <h2 className="text-base font-extrabold">Withdraw</h2>
      {held.length > 1 && <Choice label="From" options={held.map((c) => ({ value: c, label: `${c} · ${formatMinor(balances[c])}` }))} value={currency} onChange={setCurrency} />}
      <Choice label="To" options={WITHDRAW_METHODS.map((m) => ({ value: m, label: m }))} value={to} onChange={setTo} />
      <Field id="demo-withdraw-amount" label="Amount" inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} suffix={currency} error={problem} />
      <Summary
        rows={[['Fee', money(currency, fee)], ['Total from your balance', money(currency, (amount ?? 0) + fee)], ['Arrives in', `${to} •••• 5678`]]}
        busy={busy}
        error={error}
        label="Withdraw"
        disabled={!amount || !!problem}
        onConfirm={() => submit({ kind: 'withdraw', title: `Withdrawal to ${to}`, currency, amount, fee, detail: `${to} •••• 5678` })}
      />
    </div>
  );
};
WithdrawForm.propTypes = { onDone: PropTypes.func.isRequired };

const RatesTable = () => (
  <div className="space-y-5">
    <h2 className="text-base font-extrabold">Rates and fees</h2>
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead><tr className="ss-copy text-left text-xs"><th className="py-2 pr-3 font-bold">1 of</th>{FIAT.map((c) => <th key={c} className="py-2 pr-3 text-right font-bold">{c}</th>)}</tr></thead>
        <tbody>
          {[...COINS, ...FIAT].map((from) => (
            <tr key={from} className="border-t" style={{ borderColor: 'var(--border)' }}>
              <th className="py-2.5 pr-3 text-left font-black">{from}</th>
              {FIAT.map((to) => <td key={to} className="py-2.5 pr-3 text-right tabular-nums">{from === to ? '—' : rateBetween(from, to).toLocaleString('en-US', { maximumFractionDigits: 4 })}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <Rows rows={[['Send', '1%, at least $0.50'], ['Swap', '1% conversion fee, at least $0.50, no network fee'], ['Withdraw', '0.5%, at least $0.25'], ['Deposit and receive', 'Free']]} />
    <p className="ss-copy flex items-center gap-1.5 text-xs"><Eye size={13} /> Demo rates are examples. In the app, the rate locks when you send.</p>
  </div>
);

/** One demo transaction as a receipt. */
export const DemoReceipt = ({ entry }) => {
  const incoming = entry.kind === 'receive' || entry.kind === 'deposit';
  const total = entry.kind === 'swap' || incoming ? entry.amount : entry.amount + entry.fee;
  const rows = [
    entry.kind === 'swap' && ['You swapped', show(entry.currency, entry.amount)],
    entry.kind === 'swap' && ['You got', show(entry.counter.currency, entry.counter.amount)],
    entry.kind === 'send' && ['Amount', show(entry.currency, entry.amount)],
    entry.kind === 'send' && ['They got', show(entry.counter.currency, entry.counter.amount)],
    entry.kind === 'receive' && ['They sent', show(entry.counter.currency, entry.counter.amount)],
    entry.counter && ['Rate', entry.kind === 'receive' ? rateLine(entry.counter.currency, entry.currency) : rateLine(entry.currency, entry.counter.currency)],
    !incoming && ['Fee', show(entry.currency, entry.fee)],
    ['Details', entry.detail],
  ];
  const stop = (currency) => (isCoin(currency) ? { code: currency, label: `${stablecoinOf(currency).name} · ${stablecoinOf(currency).network}` } : stopOf(countryOfCurrency(currency).code));
  const route = entry.kind === 'send' || entry.kind === 'swap' ? { from: stop(entry.currency), to: stop(entry.counter.currency) }
    : entry.kind === 'receive' ? { from: stop(entry.counter.currency), to: stop(entry.currency) } : undefined;
  return (
    <>
      <div className="mx-auto mb-4 max-w-xl print:hidden">
        <Link to="/demo" className="ss-copy inline-flex items-center gap-1.5 text-xs font-bold"><ArrowRight size={14} className="rotate-180" /> Back to the demo</Link>
      </div>
      <Receipt
        demo
        title={entry.title}
        amount={entry.kind === 'swap' ? `${show(entry.counter.currency, entry.counter.amount)}` : `${incoming ? '+' : '−'} ${show(entry.currency, total)}`}
        status={route && entry.kind !== 'swap' ? 'Landed' : 'Done'}
        route={route}
        rows={rows}
        reference={entry.reference}
        date={formatDateTime(entry.at)}
        note="Demo receipt: no real money moved."
      />
    </>
  );
};
DemoReceipt.propTypes = { entry: PropTypes.object.isRequired };

export const DemoReceiptPage = () => {
  const { history } = useDemoWallet();
  const { id } = useParams();
  const entry = history.find((h) => h.id === id);
  return (
    <div className="py-6 sm:py-10">
      {entry ? <DemoReceipt entry={entry} /> : (
        <Card className="mx-auto max-w-md text-center"><p className="text-sm">This demo transaction isn’t in your wallet any more.</p><Link to="/demo" className="mt-3 inline-flex items-center gap-1 text-sm font-black" style={{ color: 'var(--accent-strong)' }}><ArrowRight size={14} className="rotate-180" /> Back to the demo</Link></Card>
      )}
    </div>
  );
};

export default Demo;
