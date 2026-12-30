import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowDownLeft, ArrowRight, ArrowUpRight, ChevronsUpDown, CreditCard, Eye, EyeOff, WalletCards } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import ActivityList from '../components/ActivityList';
import QuickConvert from '../components/QuickConvert';
import { Card, ErrorBox, Flag, Loading } from '../components/ui';
import { countryOf } from '../data/countries';
import { activityItems } from '../lib/activity';
import { firstName } from '../lib/format';
import { money } from '../lib/money';
import { useResource } from '../lib/useResource';
import { listReceived, listTransfers } from '../services/swiftsend';

const actions = [
  { to: '/send', label: 'Send', icon: ArrowUpRight },
  { to: '/receive', label: 'Receive', icon: ArrowDownLeft },
  { to: '/history?tab=received', label: 'Withdraw', icon: WalletCards },
  { to: '/linked-accounts', label: 'Linked', icon: CreditCard },
];

/** Home: money waiting to be withdrawn, quick actions, a rate check and recent activity. */
const Dashboard = () => {
  const navigate = useNavigate();
  const { user, catalog } = useAuth();
  const received = useResource(() => listReceived());
  const sent = useResource(() => listTransfers());
  const [hidden, setHidden] = useState(false);
  const [currencyIndex, setCurrencyIndex] = useState(0);
  const from = countryOf(user.countryCode);

  // Money waiting to be withdrawn, per currency: held by the payment provider
  // until withdrawn, so it's not a wallet balance.
  const totals = new Map();
  for (const t of received.data?.transfers ?? []) {
    if (t.withdrawable) totals.set(t.currency, (totals.get(t.currency) ?? 0) + t.amount);
  }
  const currencies = totals.size > 0 ? [...totals.keys()] : [from.currency];
  const currency = currencies[currencyIndex % currencies.length];
  const waiting = received.data?.transfers.filter((t) => t.withdrawable).length ?? 0;
  const corridors = catalog?.corridors.filter((c) => c.from === from.code) ?? [];
  const activity = activityItems(sent.data?.transfers, received.data?.transfers).filter((i) => i.kind !== 'out').slice(0, 5);
  const loading = (sent.loading && !sent.data) || (received.loading && !received.data);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="ss-copy text-sm">Welcome back</p>
          <h2 className="ss-title truncate text-2xl font-black">{firstName(user.name)}</h2>
        </div>
        <span className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold" style={{ borderColor: 'var(--border)' }}><Flag country={from} size={18} />{from.name}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
        <div className="space-y-6">
          <section className="ss-enter overflow-hidden rounded-[26px] p-5 text-white sm:p-7" style={{ background: 'linear-gradient(125deg,#171717,#29251a 68%,#5b4618)' }}>
            <div className="flex items-start justify-between gap-4">
              <p className="pt-1 text-xs font-semibold text-white/60">Waiting for you to withdraw</p>
              <button type="button" onClick={() => setHidden((v) => !v)} className="ss-press grid h-10 w-10 place-items-center rounded-xl border border-white/15 bg-white/10" aria-label={hidden ? 'Show amount' : 'Hide amount'}>{hidden ? <EyeOff size={17} /> : <Eye size={17} />}</button>
            </div>
            <p className="-mt-2 text-3xl font-black tracking-tight sm:text-4xl">{hidden ? '••••••' : money(currency, totals.get(currency) ?? 0)}</p>
            <button type="button" onClick={() => setCurrencyIndex((i) => i + 1)} disabled={currencies.length < 2} className="mt-4 flex w-full items-center justify-between border-t border-white/15 pt-3.5 text-left text-xs font-bold" style={{ color: '#e4b638' }}>
              <span>● {currency} · {waiting === 1 ? '1 transfer' : `${waiting} transfers`}</span>
              {currencies.length > 1 && <ChevronsUpDown size={16} aria-label="Change currency" />}
            </button>
          </section>

          <nav className="grid grid-cols-4 gap-2 sm:gap-3" aria-label="Quick actions">
            {actions.map(({ to, label, icon: Icon }) => (
              <Link key={label} to={to} className="ss-press ss-surface flex flex-col items-center gap-2 rounded-2xl px-1 py-3.5 text-xs font-bold">
                <span className="grid h-11 w-11 place-items-center rounded-xl" style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}><Icon size={19} /></span>
                {label}
              </Link>
            ))}
          </nav>

          <Card>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-base font-extrabold">Recent activity</h3>
              <Link to="/history" className="ss-copy inline-flex items-center gap-1 text-xs font-bold underline underline-offset-4">View all <ArrowRight size={13} /></Link>
            </div>
            <ErrorBox>{sent.error || received.error}</ErrorBox>
            {loading ? <Loading /> : <ActivityList items={activity} hidden={hidden} empty={(
              <span className="flex flex-col items-center gap-3">
                No activity yet. Money you send and receive shows up here.
                <Link to="/send" className="ss-primary ss-press min-h-11 px-5 text-sm">Send money <ArrowRight size={15} /></Link>
              </span>
            )} />}
          </Card>
        </div>

        <Card>
          <h3 className="mb-4 text-base font-extrabold">Check a rate</h3>
          {catalog ? (
            <QuickConvert from={from} corridors={corridors} onSend={(to, amount) => navigate(`/send?to=${to}&amount=${amount}`)} />
          ) : (
            <Loading label="Loading rates…" />
          )}
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
