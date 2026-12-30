import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Globe2,
  LockKeyhole,
  Send,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import AppPreview from '../components/AppPreview';
import NetworkGraphic from '../components/NetworkGraphic';
import PlaneCalculator from '../components/PlaneCalculator';
import { Flag } from '../components/ui';
import { countryOf } from '../data/countries';
import { formatDateTime } from '../lib/format';

const formatMoney = (value, max = 2) =>
  new Intl.NumberFormat('en-US', { maximumFractionDigits: max }).format(Number.isFinite(value) ? value : 0);

const Home = () => {
  return (
    <div className="overflow-x-hidden bg-[#eeede8] text-[#161616]">
      <section className="relative overflow-hidden px-3 pb-10 pt-6 sm:px-6 sm:pb-20 sm:pt-12 lg:px-8">
        <div className="pointer-events-none absolute inset-0 block w-full overflow-hidden">
          <div className="absolute inset-0 bg-cover bg-center opacity-[.38] sm:opacity-[.48] lg:opacity-[.62]" style={{ backgroundImage: "url('https://images.pexels.com/photos/6969933/pexels-photo-6969933.jpeg?auto=compress&cs=tinysrgb&w=1600'), url('/swiftsend-hero.svg')" }} />
          <div className="absolute inset-0 bg-[#161616]/10" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#eeede8]/82 via-[#eeede8]/36 to-[#161616]/22 lg:bg-gradient-to-r lg:from-[#eeede8]/80 lg:via-[#eeede8]/32 lg:to-[#161616]/25" />
        </div>
        <div className="relative z-10 mx-auto max-w-[1320px]">
          <div className="grid min-w-0 items-center gap-8 lg:grid-cols-[.9fr_1.1fr] lg:gap-16">
            <div className="min-w-0 max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#deded8] bg-white/90 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.16em] text-[#74746e] shadow-sm backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-[#c59620]" /> SwiftSend
              </span>
              <h1 className="mt-6 text-[clamp(2.8rem,11vw,5rem)] font-black leading-[.92] tracking-[-.07em] text-[#161616]">Move money <span className="text-[#b28214]">beyond borders.</span></h1>
              <p className="mt-5 max-w-md text-base leading-7 text-[#6f6f68] sm:text-lg">Connected financial infrastructure for moving, converting and managing money across borders.</p>
              <div className="mt-7 grid w-full gap-3 sm:flex sm:w-auto">
                <Link to="/register" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#161616] px-6 py-3.5 text-sm font-black text-white shadow-xl shadow-black/10 transition hover:-translate-y-0.5 hover:bg-[#302f2b] sm:w-auto">Get Started <ArrowUpRight size={16} className="text-[#e3bb49]" /></Link>
                <Link to="/solutions" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#d8d8d2] bg-white/90 px-6 py-3.5 text-sm font-black text-[#161616] backdrop-blur transition hover:-translate-y-0.5 hover:bg-white sm:w-auto">Our Solutions <ArrowRight size={16} /></Link>
              </div>
              <Link to="/demo" className="mt-4 inline-flex items-center gap-1.5 text-sm font-black text-[#8a6410] underline-offset-4 hover:underline">Or try the interactive demo, no sign-up needed <ArrowRight size={15} /></Link>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-bold text-[#888881]"><span className="inline-flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-[#e7f1e6] text-[#498b50]"><Check size={12} /></span>Transparent fees</span><span className="inline-flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-[#e7f1e6] text-[#498b50]"><Check size={12} /></span>Trackable transfers</span></div>
            </div>
            <div className="mt-6 lg:mt-0"><AppPreview /></div>
          </div>
          <HeroCTAGrid />
          <HeroRatesTicker />
        </div>
      </section>

      <section className="px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto grid max-w-[1320px] items-center gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-[#b28214]">Connected networks</p>
            <h2 className="mt-2 text-3xl font-black tracking-[-.055em] sm:text-5xl">Fiat, stablecoins and mobile money, working as one.</h2>
            <p className="mt-4 max-w-md text-base leading-7 text-[#6f6f68]">SwiftSend links the payment networks people already use, so money can come in one way and go out another: from M-Pesa to a Nigerian bank, or from USDT to Ugandan shillings.</p>
            <Link to="/how-it-works" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#161616] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#302f2b]">How it works <ArrowRight size={15} /></Link>
          </div>
          <div className="rounded-[1.75rem] border border-[#dfdfda] bg-white p-3 sm:p-6"><NetworkGraphic /></div>
        </div>
      </section>

      <section className="bg-[#161616] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto grid max-w-[1320px] items-center gap-10 lg:grid-cols-2">
          <div className="text-white">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-[#e3bb49]">Today’s rates</p>
            <h2 className="mt-2 text-3xl font-black tracking-[-.055em] sm:text-5xl">See what your money becomes.</h2>
            <p className="mt-4 max-w-md text-base leading-7 text-white/60">Type an amount and watch it land. The fee is shown up front, and the rate locks when you send.</p>
          </div>
          <PlaneCalculator />
        </div>
      </section>

      <section className="hidden border-y border-[#e1e1dc] bg-white px-4 py-14 sm:block sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-[1320px]">
          <div className="flex items-end justify-between gap-6">
            <div><p className="text-xs font-black uppercase tracking-[0.16em] text-[#b28214]">What you can do</p><h2 className="mt-2 text-3xl font-black tracking-[-.055em] sm:text-5xl">Your money, in motion.</h2></div>
            <span className="hidden rounded-full bg-[#f5f5f2] px-3 py-1.5 text-xs font-bold text-[#8b8b84] sm:inline-flex">Built for everyday transfers</span>
          </div>
          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <SolutionCard icon={<Send />} label="Send money" detail="To wallets and banks" to="/send" />
            <SolutionCard icon={<ArrowDownLeft />} label="Receive money" detail="Share your details" to="/receive" />
            <SolutionCard icon={<Globe2 />} label="Exchange rates" detail="Compare launch corridors" to="/rates" />
            <SolutionCard icon={<LockKeyhole />} label="Stay protected" detail="Secure every step" to="/help" dark />
          </div>
        </div>
      </section>

      <section className="hidden px-4 py-14 sm:block sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto grid max-w-[1320px] gap-4 lg:grid-cols-[.8fr_1.2fr]">
          <div className="rounded-[1.75rem] bg-[#161616] p-6 text-white sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#e3bb49]">Transfer status</p>
            <h2 className="mt-3 max-w-sm text-3xl font-black leading-tight tracking-[-.055em] sm:text-4xl">Know where your money is.</h2>
            <p className="mt-4 max-w-xs text-sm leading-6 text-white/50">Every transfer has a clear next step.</p>
            <Link to="/history" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#161616] transition hover:bg-[#f0eee7]">See your transfers <ArrowRight size={15} /></Link>
            <div className="mt-12 flex items-center gap-3 text-xs font-semibold text-white/50"><span className="grid h-8 w-8 place-items-center rounded-xl bg-white/10 text-[#e3bb49]"><Clock3 size={15} /></span> Live updates</div>
          </div>

          <div className="rounded-[1.75rem] border border-[#dfdfda] bg-white p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-[#ededeb] pb-5"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#999991]">Example transfer</p><p className="mt-1 font-black text-[#161616]">KES → TZS</p></div><span className="rounded-full bg-[#e7f1e6] px-3 py-1.5 text-xs font-bold text-[#498b50]">On track</span></div>
            <div className="grid gap-8 pt-6 md:grid-cols-[.8fr_1.2fr] md:items-center">
              <div><p className="text-4xl font-black tracking-[-.06em] text-[#161616]">$1,000</p><p className="mt-1 text-sm text-[#85857e]">To Kenya · #SS-2048</p><div className="mt-5 flex items-center gap-2 text-xs font-bold text-[#498b50]"><Check size={14} /> Recipient gets {formatMoney(129420)} KES</div></div>
              <div className="space-y-4">
                <StatusRow title="Transfer created" time="10:42 AM" done />
                <StatusRow title="Funds secured" time="10:43 AM" done />
                <StatusRow title="Payout to Kenya" time="In progress" active />
                <StatusRow title="Recipient paid" time="Next" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="hidden px-4 pb-14 sm:block sm:px-6 sm:pb-20 lg:px-8">
        <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-6 rounded-[1.75rem] bg-[#e9e3ce] px-6 py-8 sm:flex-row sm:items-center sm:px-10 sm:py-10">
          <div><p className="text-xs font-black uppercase tracking-[0.16em] text-[#a47712]">Ready when you are</p><h2 className="mt-2 text-2xl font-black tracking-[-.045em] sm:text-3xl">Make your next move.</h2></div>
          <Link to="/register" className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#161616] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#302f2b] sm:w-auto">Get started <ArrowUpRight size={16} className="text-[#e3bb49]" /></Link>
        </div>
      </section>
    </div>
  );
};

const HeroCTAGrid = () => {
  const actions = [
    { icon: <Wallet size={15} />, label: 'Try the demo', to: '/demo' },
    { icon: <ArrowDownLeft size={15} />, label: 'How it works', to: '/how-it-works' },
    { icon: <Globe2 size={15} />, label: 'Exchange rates', to: '/rates' },
  ];
  return (
    <div className="mx-auto mt-7 hidden max-w-[760px] flex-wrap justify-center gap-2 sm:mt-9 lg:flex">
      {actions.map((action) => (
        <Link key={action.to} to={action.to} className="group inline-flex min-h-10 items-center gap-2 rounded-full border border-[#d8d8d2] bg-white/80 px-3.5 py-2 text-xs font-black text-[#6f6f68] backdrop-blur transition hover:-translate-y-0.5 hover:border-[#c9a73b] hover:bg-white hover:text-[#161616]">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#f5edcf] text-[#ae7d0d] transition group-hover:bg-[#e9d994]">{action.icon}</span>
          <span className="whitespace-nowrap">{action.label}</span>
        </Link>
      ))}
    </div>
  );
};

const SolutionCard = ({ icon, label, detail, to, dark = false }) => <Link to={to} className={`group rounded-[1.5rem] border p-5 transition hover:-translate-y-1 hover:shadow-xl ${dark ? 'border-[#161616] bg-[#161616] text-white' : 'border-[#e1e1dc] bg-[#f9f9f7]'}`}><div className="flex items-start justify-between"><span className={`grid h-10 w-10 place-items-center rounded-xl ${dark ? 'bg-[#e3bb49] text-[#161616]' : 'bg-[#f5edcf] text-[#ae7d0d]'}`}>{icon}</span><ArrowUpRight size={17} className={dark ? 'text-white/40' : 'text-[#aaa9a1]'} /></div><p className="mt-9 text-base font-black">{label}</p><p className={`mt-1 text-xs font-semibold ${dark ? 'text-white/45' : 'text-[#898981]'}`}>{detail}</p></Link>;

const StatusRow = ({ title, time, done = false, active = false }) => <div className="flex items-center gap-3"><span className={`grid h-7 w-7 place-items-center rounded-full ${done ? 'bg-[#e7f1e6] text-[#498b50]' : active ? 'bg-[#f5edcf] text-[#ae7d0d]' : 'bg-[#f5f5f2] text-[#b0b0a8]'}`}>{done ? <Check size={13} /> : active ? <Clock3 size={13} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}</span><span className={`text-sm font-bold ${done || active ? 'text-[#34342f]' : 'text-[#aaa9a1]'}`}>{title}</span><span className="ml-auto text-xs font-semibold text-[#aaa9a1]">{time}</span></div>;

const HeroRatesTicker = () => {
  const { catalog } = useAuth();
  const pairs = (catalog?.corridors ?? []).filter((c) => c.available && c.indicativeRate);
  if (pairs.length === 0) return null;
  const label = (code) => countryOf(code).currency;
  return (
    <div className="mx-auto mt-8 max-w-[1320px] overflow-hidden rounded-2xl border border-[#d8d8d2] bg-white/80 shadow-sm backdrop-blur">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-[#ededeb] px-5 py-3 text-[10px] font-black uppercase tracking-[0.16em] text-[#999991]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#4e9b59]" /> Today’s rates
        {catalog.ratesAsOf && new Date(catalog.ratesAsOf).getFullYear() > 2000 && <span className="font-semibold normal-case tracking-normal text-[#b3b3ab]">updated {formatDateTime(catalog.ratesAsOf)}</span>}
      </div>
      <div className="ss-rate-viewport">
        <div className="ss-rate-track flex w-max">
          {[...pairs, ...pairs, ...pairs].map((c, index) => (
            <div key={`${c.from}${c.to}${index}`} className="flex min-w-[200px] items-center gap-3 border-r border-[#ededeb] px-6 py-4">
              <Flag country={countryOf(c.from)} size={18} />
              <span className="text-xs font-black text-[#44443e]">{label(c.from)} → {label(c.to)}</span>
              <span className="text-base font-black tabular-nums text-[#161616]">{c.indicativeRate}</span>
              <Flag country={countryOf(c.to)} size={18} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

SolutionCard.propTypes = { icon: PropTypes.node.isRequired, label: PropTypes.string.isRequired, detail: PropTypes.string.isRequired, to: PropTypes.string.isRequired, dark: PropTypes.bool };
StatusRow.propTypes = { title: PropTypes.string.isRequired, time: PropTypes.string.isRequired, done: PropTypes.bool, active: PropTypes.bool };

export default Home;
