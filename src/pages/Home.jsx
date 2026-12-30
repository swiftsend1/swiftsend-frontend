import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import AppPreview from '../components/AppPreview';
import DeparturesBoard from '../components/DeparturesBoard';
import Receipt from '../components/Receipt';
import RouteMap from '../components/RouteMap';
import PlaneCalculator from '../components/PlaneCalculator';
import { Flag } from '../components/ui';
import { countryOf, stopOf } from '../data/countries';
import { money } from '../lib/money';
import { formatDateTime } from '../lib/format';


const Home = () => {
  const { catalog } = useAuth();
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
              <h1 className="text-[clamp(2.8rem,11vw,5rem)] font-extrabold leading-[.9] tracking-[-.03em] text-[#161616]">Move money <span className="text-[#b28214]">beyond borders.</span></h1>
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
          <HeroRatesTicker />
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-[1320px]">
          <h2 className="max-w-4xl text-4xl font-extrabold leading-[.95] tracking-[-.04em] sm:text-6xl">Nairobi, Dar es Salaam, Kampala, Lagos. <span className="text-[#b28214]">One network between them.</span></h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#6f6f68]">Money can come in one way and go out another: from M-Pesa to a bank account in Lagos, or from USDT to shillings in Kampala.</p>
          <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-center">
            <RouteMap corridors={catalog?.corridors} />
            <div>
              <DeparturesBoard catalog={catalog} />
              <Link to="/how-it-works" className="mt-5 inline-flex items-center gap-2 text-sm font-black text-[#161616] underline decoration-[#e4b638] decoration-2 underline-offset-4">How money moves through SwiftSend <ArrowRight size={15} /></Link>
            </div>
          </div>
        </div>
      </section>

      <ProofLine catalog={catalog} />

      <section className="bg-[#161616] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto grid max-w-[1320px] items-center gap-10 lg:grid-cols-2">
          <div className="text-white">
            <h2 className="text-4xl font-extrabold leading-[.95] tracking-[-.04em] sm:text-6xl">Type an amount. <span className="text-[#e3bb49]">Watch it land.</span></h2>
            <p className="mt-5 max-w-md text-base leading-7 text-white/60">The fee is shown up front, and the rate locks when you send, so what they get is what you saw.</p>
          </div>
          <PlaneCalculator />
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto grid max-w-[1320px] items-center gap-12 lg:grid-cols-[1fr_1fr]">
          <div>
            <h2 className="text-4xl font-extrabold leading-[.95] tracking-[-.04em] sm:text-6xl">Every transfer gets a pass.</h2>
            <p className="mt-5 max-w-md text-base leading-7 text-[#6f6f68]">Follow it step by step until it lands, then keep the receipt: where it went, the rate, the fee and a reference you can quote if you ever need help.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/register" className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#161616] px-6 text-sm font-black text-white transition hover:bg-[#302f2b]">Send your first transfer <ArrowUpRight size={16} className="text-[#e3bb49]" /></Link>
              <Link to="/demo" className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-[#d8d8d2] px-6 text-sm font-black text-[#161616] transition hover:bg-white">Try it with demo money</Link>
            </div>
          </div>
          <div className="relative">
            <span className="absolute -top-3 left-6 z-10 rounded-md bg-[#161616] px-2 py-1 text-[10px] font-black uppercase tracking-wider text-white">Example</span>
            <Receipt
              printable={false}
              title="Sent to Neema Mushi"
              amount="TSh 99,000.00"
              status="Delivered"
              route={{ from: stopOf('KE'), to: stopOf('TZ') }}
              rows={[['Amount sent', 'Ksh 5,000.00'], ['Fee', 'Ksh 50.00'], ['Paid into', 'Vodacom M-Pesa •••• 4471'], ['Arrived in', '2 minutes']]}
              reference="SS-7QK4M2PA"
              date="Example receipt"
            />
          </div>
        </div>
      </section>
    </div>
  );
};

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


export default Home;

/** One concrete transfer at today's rate, instead of adjectives. */
const ProofLine = ({ catalog }) => {
  const c = catalog?.corridors.find((x) => x.from === 'KE' && x.to === 'TZ' && x.available && x.indicativeRate);
  if (!c) return null;
  const send = 500_000;
  return (
    <section className="border-y border-[#e1e1dc] bg-[#f3efe2] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <p className="mx-auto max-w-[1100px] text-3xl font-extrabold leading-[1.1] tracking-[-.035em] text-[#161616] sm:text-5xl" style={{ fontFamily: '"Bricolage Grotesque Variable", sans-serif' }}>
        Ksh 5,000 sent from Nairobi lands as <span className="text-[#9a700f]">{money('TZS', Math.round(send * Number(c.indicativeRate)))}</span> in Dar es Salaam. The fee is <span className="text-[#9a700f]">{money('KES', c.feeAmount)}</span>, and you see it before you pay.
      </p>
      <p className="mx-auto mt-4 max-w-[1100px] text-xs font-semibold text-[#8b8b84]">At today’s indicative rate. Your rate locks when you send.</p>
    </section>
  );
};
ProofLine.propTypes = { catalog: PropTypes.object };
