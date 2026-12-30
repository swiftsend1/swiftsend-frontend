import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHero from '../components/PageHero';

const GROUPS = [
  {
    status: 'Available now',
    tone: '#047857',
    cta: ['Get started', '/register'],
    items: [
      ['Send', 'Across borders to mobile money, a bank account or another SwiftSend user. The rate locks when you send and the fee is shown up front.'],
      ['Receive', 'Share your username or QR code. Money waits in your wallet, or goes straight to your account with auto-withdraw.'],
      ['Withdraw', 'To M-Pesa, MTN, Airtel or a bank account in Kenya, Tanzania, Uganda or Nigeria.'],
    ],
  },
  {
    status: 'Try it in the demo',
    tone: 'var(--accent-strong)',
    cta: ['Open the demo', '/demo'],
    items: [
      ['Wallet', 'Local currencies and stablecoins (USDT and USDC) side by side, with every transaction and its receipt.'],
      ['Swap', 'USDT or USDC into shillings or naira, with the rate and fee shown before you confirm.'],
      ['Deposit', 'Fund your wallet from mobile money, a bank transfer or a stablecoin deposit.'],
    ],
  },
  {
    status: 'Coming next',
    tone: 'var(--muted)',
    cta: ['Talk to us', '/partners'],
    items: [['Business payments', 'Collect from customers and pay suppliers and staff across borders from one place.']],
  },
];

/** What SwiftSend does, grouped by what you can use today. */
const Solutions = () => {
  let n = 0;
  return (
    <div className="mx-auto max-w-6xl pb-16">
      <PageHero title="Move it, convert it," accent="manage it.">
        SwiftSend connects local currencies, stablecoins and the payment networks people already use. Here’s what works today, and what’s next.
      </PageHero>
      {GROUPS.map((g) => (
        <section key={g.status} className="border-t-2 py-8" style={{ borderColor: 'var(--text)' }}>
          <div className="mb-2 flex items-center justify-between gap-4">
            <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-[.14em]" style={{ color: g.tone }}><span className="h-2 w-2 rounded-full" style={{ background: g.tone }} />{g.status}</h2>
            <Link to={g.cta[1]} className="inline-flex items-center gap-1.5 text-sm font-black" style={{ color: 'var(--text)' }}>{g.cta[0]} <ArrowRight size={15} /></Link>
          </div>
          {g.items.map(([title, text]) => {
            n += 1;
            return (
              <article key={title} className="grid gap-2 border-b py-6 sm:grid-cols-[90px_260px_1fr] sm:items-baseline sm:gap-6" style={{ borderColor: 'var(--border)' }}>
                <span className="font-display text-sm font-bold tabular-nums" style={{ color: 'var(--muted)' }}>{String(n).padStart(2, '0')}</span>
                <h3 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h3>
                <p className="ss-copy max-w-xl text-base leading-7">{text}</p>
              </article>
            );
          })}
        </section>
      ))}
    </div>
  );
};

export default Solutions;
