import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Coins, Landmark, ReceiptText, Smartphone } from 'lucide-react';
import NetworkGraphic from '../components/NetworkGraphic';
import PageHero from '../components/PageHero';

const STEPS = [
  { icon: Smartphone, title: 'Money comes in', text: 'Pay with mobile money or a bank account, deposit USDT or USDC, or receive from someone else on SwiftSend.' },
  { icon: Coins, title: 'It’s converted', text: 'You see the rate and the fee before you confirm. The rate locks when you send, so the amount they get doesn’t change.' },
  { icon: Landmark, title: 'Money goes out', text: 'It’s paid into the recipient’s mobile money or bank account, or waits in their SwiftSend wallet until they withdraw it.' },
  { icon: ReceiptText, title: 'You can follow it', text: 'Every transfer shows where it is, step by step, and has a receipt you can print or save.' },
];

/** How money moves through SwiftSend. */
const HowItWorks = () => (
  <div className="mx-auto max-w-6xl space-y-12 pb-12">
    <PageHero eyebrow="How it works" title="How money moves through SwiftSend">
      SwiftSend sits between the networks people already use: mobile money, banks and stablecoins. You choose how money comes in and how it goes out.
    </PageHero>

    <section className="ss-surface rounded-[28px] p-4 sm:p-8">
      <NetworkGraphic />
    </section>

    <ol className="grid gap-4 md:grid-cols-4">
      {STEPS.map(({ icon: Icon, title, text }, i) => (
        <li key={title} className="ss-surface relative rounded-[24px] p-6">
          <span className="absolute right-5 top-5 text-4xl font-black" style={{ color: 'var(--border)' }}>{i + 1}</span>
          <span className="grid h-11 w-11 place-items-center rounded-2xl" style={{ background: 'var(--accent)', color: '#17140c' }}><Icon size={20} /></span>
          <h2 className="mt-5 text-base font-black">{title}</h2>
          <p className="ss-copy mt-2 text-sm leading-6">{text}</p>
        </li>
      ))}
    </ol>

    <section className="grid gap-4 md:grid-cols-3">
      {[
        ['Fees up front', 'The fee and the exact amount they’ll get are shown before you pay.'],
        ['You approve every payment', 'Payments are approved by you, for example with your mobile money PIN. Saved accounts never let us take money.'],
        ['Not collected? Get it back', 'If someone doesn’t withdraw money you sent in time, you choose an account and it comes back to you.'],
      ].map(([title, text]) => (
        <div key={title} className="flex gap-3 rounded-[22px] p-5" style={{ background: 'var(--accent-soft)' }}>
          <BadgeCheck size={20} className="shrink-0" style={{ color: 'var(--accent-strong)' }} />
          <div><h3 className="text-sm font-black">{title}</h3><p className="ss-copy mt-1 text-sm">{text}</p></div>
        </div>
      ))}
    </section>

    <div className="flex flex-col items-center gap-3 text-center">
      <p className="text-lg font-black">See it for yourself</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Link to="/demo" className="ss-primary ss-press min-h-12 px-6 text-sm">Try the demo <ArrowRight size={16} /></Link>
        <Link to="/register" className="ss-press inline-flex min-h-12 items-center rounded-2xl border px-6 text-sm font-black" style={{ borderColor: 'var(--border)' }}>Get started</Link>
      </div>
    </div>
  </div>
);

export default HowItWorks;
