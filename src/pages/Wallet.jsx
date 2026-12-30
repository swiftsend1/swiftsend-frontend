import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowRight, Download, Eye, EyeOff, Link2, Send, Repeat } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import ActivityList from '../components/ActivityList';
import { Card, ErrorBox, Flag, Loading } from '../components/ui';
import { countryOf, countryOfCurrency } from '../data/countries';
import { STABLECOINS } from '../data/stablecoins';
import { activityItems } from '../lib/activity';
import { formatMinor, money } from '../lib/money';
import { useResource } from '../lib/useResource';
import { listPaymentSources, listPayoutMethods, listReceived, listTransfers } from '../services/swiftsend';
import { useSwapDemo } from '../state/SwapDemo';

/**
 * Acts like a wallet without holding funds: the balance is money sent to the
 * user that the payment provider holds until they withdraw it.
 */
const Wallet = () => {
  const { user } = useAuth();
  const demo = useSwapDemo();
  const received = useResource(() => listReceived());
  const sent = useResource(() => listTransfers());
  const payoutMethods = useResource(listPayoutMethods);
  const sources = useResource(listPaymentSources);
  const [hidden, setHidden] = useState(false);

  const home = countryOf(user.countryCode);
  const withdrawable = (received.data?.transfers ?? []).filter((t) => t.withdrawable);
  const totals = new Map([[home.currency, 0]]);
  for (const t of withdrawable) totals.set(t.currency, (totals.get(t.currency) ?? 0) + t.amount);
  const show = (text) => (hidden ? '••••••' : text);
  const auto = payoutMethods.data?.find((m) => m.autoWithdraw && m.available !== false && m.currency === home.currency);
  const paysFrom = sources.data?.find((s) => s.isDefault);
  const activity = activityItems(sent.data?.transfers, received.data?.transfers).slice(0, 5);
  const loading = (received.loading && !received.data) || (sent.loading && !sent.data);
  const withdrawTo = withdrawable.length === 1 ? `/received/${withdrawable[0].id}` : '/history?tab=received';

  const actions = [
    { to: '/receive', label: 'Receive', icon: ArrowDownLeft },
    { to: withdrawTo, label: 'Withdraw', icon: Download, disabled: withdrawable.length === 0 },
    { to: '/send', label: 'Send', icon: Send },
    { to: '/wallet/swap', label: 'Swap', icon: Repeat },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="ss-enter overflow-hidden rounded-[26px] p-5 text-white sm:p-7" style={{ background: 'linear-gradient(125deg,#171717,#29251a 68%,#5b4618)' }}>
        <div className="flex items-start justify-between gap-4">
          <p className="text-xs font-semibold text-white/60">Ready to withdraw</p>
          <button type="button" onClick={() => setHidden((v) => !v)} className="ss-press grid h-10 w-10 place-items-center rounded-xl border border-white/15 bg-white/10" aria-label={hidden ? 'Show amounts' : 'Hide amounts'}>{hidden ? <EyeOff size={17} /> : <Eye size={17} />}</button>
        </div>
        <p className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">{show(money(home.currency, totals.get(home.currency) ?? 0))}</p>
        <div className="mt-6 grid grid-cols-4 gap-2">
          {actions.map(({ to, label, icon: Icon, disabled }) => (
            <Link key={label} to={to} aria-disabled={disabled} onClick={(e) => disabled && e.preventDefault()} className={`ss-press flex flex-col items-center gap-2 text-xs font-bold ${disabled ? 'opacity-40' : ''}`} style={{ color: '#e4b638' }}>
              <span className="grid h-12 w-12 place-items-center rounded-full" style={{ background: '#e4b638', color: '#17140c' }}><Icon size={20} /></span>
              {label}
            </Link>
          ))}
        </div>
      </section>
      <p className="ss-copy -mt-3 text-xs">There’s no balance to top up: what people send you waits with our payment partner until it’s paid into your account.</p>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-3 text-base font-extrabold">Your currencies</h3>
          <ul className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {[...totals].map(([currency, amount]) => {
              const country = countryOfCurrency(currency);
              return (
                <li key={currency} className="flex items-center gap-3 py-3">
                  {country && <Flag country={country} size={30} />}
                  <span className="flex-1"><b className="text-sm" style={{ color: 'var(--accent-strong)' }}>{currency}</b>{currency === home.currency && <span className="ml-2 rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: 'var(--accent-soft)' }}>Primary</span>}<span className="ss-copy block text-xs">{country?.name}</span></span>
                  <b className="text-sm tabular-nums">{show(money(currency, amount))}</b>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-extrabold">Linked accounts</h3>
            <Link to="/linked-accounts" className="text-xs font-bold" style={{ color: 'var(--accent-strong)' }}>Manage</Link>
          </div>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-3"><Download size={18} style={{ color: 'var(--accent-strong)' }} /><span><b className="block">Money in</b><span className="ss-copy text-xs">{auto ? `Auto-withdraw to ${auto.methodName} ${auto.accountHint}` : 'Turn on auto-withdraw to skip pressing Withdraw'}</span></span></li>
            <li className="flex gap-3"><Link2 size={18} style={{ color: 'var(--accent-strong)' }} /><span><b className="block">Pay from</b><span className="ss-copy text-xs">{paysFrom ? `${paysFrom.methodName} ${paysFrom.accountHint ?? ''}`.trim() : 'Save how you pay to send in one step'}</span></span></li>
          </ul>
        </Card>
      </div>

      <Card>
        <div className="mb-3 flex items-center gap-2">
          <h3 className="text-base font-extrabold">Stablecoins</h3>
          <span className="rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}>Demo</span>
        </div>
        <ul className="divide-y" style={{ borderColor: 'var(--border)' }}>
          {STABLECOINS.map((c) => (
            <li key={c.code} className="flex items-center gap-3 py-3">
              <span className="grid h-8 w-8 place-items-center rounded-full text-sm font-black text-white" style={{ background: c.color }}>$</span>
              <span className="flex-1"><b className="text-sm">{c.code}</b><span className="ss-copy block text-xs">{c.name}</span></span>
              <b className="text-sm tabular-nums">{show(formatMinor(demo.coins[c.code]))}</b>
            </li>
          ))}
          {Object.entries(demo.local).map(([currency, amount]) => (
            <li key={currency} className="flex items-center gap-3 py-3">
              <Repeat size={18} style={{ color: 'var(--accent-strong)' }} />
              <span className="flex-1"><b className="text-sm">{currency} from swaps</b><span className="ss-copy block text-xs">{demo.swaps.filter((w) => w.currency === currency).length} swap(s)</span></span>
              <b className="text-sm tabular-nums">{show(money(currency, amount))}</b>
            </li>
          ))}
        </ul>
        <Link to="/wallet/swap" className="mt-3 inline-flex items-center gap-1.5 text-sm font-black" style={{ color: 'var(--accent-strong)' }}>Swap to local currency <ArrowRight size={15} /></Link>
        <p className="ss-copy mt-2 text-xs">A preview of swaps: balances and rates are simulated and reset when the page reloads.</p>
      </Card>

      <Card>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-base font-extrabold">Recent activity</h3>
          <Link to="/history" className="ss-copy text-xs font-bold underline underline-offset-4">View all</Link>
        </div>
        <ErrorBox>{received.error || sent.error}</ErrorBox>
        {loading ? <Loading /> : <ActivityList items={activity} hidden={hidden} empty="No activity yet. Money you send, receive or withdraw shows up here." />}
      </Card>
    </div>
  );
};

export default Wallet;
