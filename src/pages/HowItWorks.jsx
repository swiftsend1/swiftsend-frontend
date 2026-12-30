import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import NetworkGraphic from '../components/NetworkGraphic';
import PageHero from '../components/PageHero';

const STEPS = [
  ['Check-in', 'Money comes in', 'Pay with mobile money or a bank account, deposit USDT or USDC, or receive from someone on SwiftSend.'],
  ['Take-off', 'It’s converted', 'You see the rate and the fee before you confirm. The rate locks when you send, so what they get doesn’t change.'],
  ['In flight', 'You can follow it', 'Every transfer shows where it is, step by step.'],
  ['Landed', 'Money goes out', 'Into the recipient’s mobile money or bank account, or their SwiftSend wallet until they withdraw. You keep a receipt.'],
];

/** How money moves through SwiftSend, told as a journey. */
const HowItWorks = () => (
  <div className="mx-auto max-w-6xl pb-16">
    <PageHero title="Every transfer is" accent="a short flight.">
      SwiftSend sits between the networks people already use: mobile money, banks and stablecoins. You choose how money comes in and how it goes out.
    </PageHero>

    <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
      <span className="absolute left-[11px] top-3 h-[calc(100%-24px)] border-l-2 border-dashed md:left-3 md:right-3 md:top-[11px] md:h-0 md:w-auto md:border-l-0 md:border-t-2" style={{ borderColor: 'var(--accent)' }} aria-hidden="true" />
      {STEPS.map(([stage, title, text], i) => (
        <li key={stage} className="relative pl-10 md:pl-0 md:pt-10">
          <span className="absolute left-0 top-0 grid h-6 w-6 place-items-center rounded-full text-[11px] font-black" style={{ background: i === STEPS.length - 1 ? 'var(--accent)' : 'var(--text)', color: i === STEPS.length - 1 ? '#17140c' : 'var(--page)' }}>{i + 1}</span>
          <p className="text-[11px] font-black uppercase tracking-[.16em]" style={{ color: 'var(--accent-strong)' }}>{stage}</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight">{title}</h2>
          <p className="ss-copy mt-2 text-sm leading-6">{text}</p>
        </li>
      ))}
    </ol>

    <section className="mt-20 grid items-center gap-10 lg:grid-cols-[1fr_1.3fr]">
      <div>
        <h2 className="text-4xl font-extrabold leading-[.95] tracking-[-.04em]">In one way, out another.</h2>
        <p className="ss-copy mt-4 text-base leading-7">From M-Pesa to a Nigerian bank, or from USDT to Ugandan shillings. SwiftSend handles the conversion in between.</p>
      </div>
      <NetworkGraphic />
    </section>

    <section className="mt-20 border-t-2 pt-8" style={{ borderColor: 'var(--text)' }}>
      <h2 className="text-sm font-black uppercase tracking-[.14em]">What we promise</h2>
      <dl className="mt-6 grid gap-8 md:grid-cols-3">
        {[
          ['The fee, before you pay', 'And the exact amount they’ll get. No surprises when it lands.'],
          ['You approve every payment', 'For example with your mobile money PIN. A saved account never lets us take money.'],
          ['Not collected? It comes back', 'If someone doesn’t withdraw money you sent in time, you choose an account and it returns to you.'],
        ].map(([title, text]) => (
          <div key={title}><dt className="font-display text-xl font-extrabold">{title}</dt><dd className="ss-copy mt-2 text-sm leading-6">{text}</dd></div>
        ))}
      </dl>
    </section>

    <div className="mt-16 flex flex-wrap gap-3">
      <Link to="/demo" className="ss-primary ss-press min-h-12 px-6 text-sm">Try it with demo money <ArrowRight size={16} /></Link>
      <Link to="/register" className="ss-press inline-flex min-h-12 items-center rounded-2xl border px-6 text-sm font-black" style={{ borderColor: 'var(--border)' }}>Get started</Link>
    </div>
  </div>
);

export default HowItWorks;
