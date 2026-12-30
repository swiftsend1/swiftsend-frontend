import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Briefcase, Plus, Repeat, Upload, WalletCards } from 'lucide-react';
import PageHero from '../components/PageHero';

const FEATURES = [
  { icon: ArrowUpRight, title: 'Send', text: 'Send money across borders to mobile money, bank accounts or another SwiftSend user. The rate locks when you send and the fee is shown up front.', status: 'live' },
  { icon: ArrowDownLeft, title: 'Receive', text: 'Share your username or QR code. Money sent to you waits in your wallet, or goes straight to your account with auto-withdraw.', status: 'live' },
  { icon: Upload, title: 'Withdraw', text: 'Move money to M-Pesa, MTN, Airtel or a bank account in Kenya, Tanzania, Uganda or Nigeria.', status: 'live' },
  { icon: WalletCards, title: 'Wallet', text: 'See local currencies and stablecoins (USDT and USDC) side by side, with every transaction and its receipt.', status: 'demo' },
  { icon: Repeat, title: 'Swap', text: 'Convert USDT or USDC into Kenyan shillings, Tanzanian shillings, Ugandan shillings or naira, with the rate and fee shown before you confirm.', status: 'demo' },
  { icon: Plus, title: 'Deposit', text: 'Fund your wallet from mobile money, a bank transfer or a stablecoin deposit.', status: 'demo' },
  { icon: Briefcase, title: 'Business payments', text: 'Collect from customers and pay suppliers and staff across borders from one place.', status: 'soon' },
];

const BADGE = {
  live: { label: 'Available now', style: { background: '#d1fae5', color: '#047857' } },
  demo: { label: 'Try it in the demo', style: { background: 'var(--accent-soft)', color: 'var(--accent-strong)' } },
  soon: { label: 'Coming soon', style: { background: 'var(--surface-muted)', color: 'var(--muted)' } },
};

/** What SwiftSend does, and what's live today. */
const Solutions = () => (
  <div className="mx-auto max-w-6xl pb-12">
    <PageHero eyebrow="Our solutions" title="One place to move, convert and manage money">
      SwiftSend connects local currencies, stablecoins and the payment networks people already use, so money moves where it’s needed.
    </PageHero>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {FEATURES.map(({ icon: Icon, title, text, status }) => (
        <article key={title} className="ss-surface flex flex-col rounded-[24px] p-6">
          <div className="flex items-start justify-between gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl" style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}><Icon size={22} /></span>
            <span className="rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider" style={BADGE[status].style}>{BADGE[status].label}</span>
          </div>
          <h2 className="mt-5 text-lg font-black">{title}</h2>
          <p className="ss-copy mt-2 flex-1 text-sm leading-6">{text}</p>
          {status === 'live' && <Link to="/register" className="mt-4 inline-flex items-center gap-1.5 text-sm font-black" style={{ color: 'var(--accent-strong)' }}>Get started <ArrowRight size={15} /></Link>}
          {status === 'demo' && <Link to="/demo" className="mt-4 inline-flex items-center gap-1.5 text-sm font-black" style={{ color: 'var(--accent-strong)' }}>Try the demo <ArrowRight size={15} /></Link>}
          {status === 'soon' && <Link to="/partners" className="mt-4 inline-flex items-center gap-1.5 text-sm font-black" style={{ color: 'var(--accent-strong)' }}>Talk to us <ArrowRight size={15} /></Link>}
        </article>
      ))}
    </div>
  </div>
);

export default Solutions;
