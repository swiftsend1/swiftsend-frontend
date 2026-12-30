import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import AppSidebar from './AppSidebar';
import Logo from './Logo';

const titles = {
  '/dashboard': ['Home', 'Your money, made simpler.'],
  '/send': ['Send money', 'Send across borders with confidence.'],
  '/receive': ['Receive money', 'How people send you money.'],
  '/wallet': ['Wallet', 'Money waiting for you, and your accounts.'],
  '/wallet/swap': ['Swap', 'Convert stablecoins to local currency.'],
  '/history': ['Activity', 'Everything sent, received and withdrawn.'],
  '/recipients': ['Recipients', 'People you send money to.'],
  '/linked-accounts': ['Linked accounts', 'Where money goes in and what you pay from.'],
  '/profile': ['Profile', 'Manage your account and security.'],
};

const titleOf = (path) => {
  if (titles[path]) return titles[path];
  if (path.startsWith('/transfers/')) return path.endsWith('/pay') ? ['Pay', 'Approve your payment.'] : ['Transfer', 'Where your money is.'];
  if (path.startsWith('/received/')) return ['Money received', 'Withdraw it to your account.'];
  if (path.startsWith('/linked-accounts/')) return ['Linked accounts', 'Add an account.'];
  return ['Your account', 'Welcome back to SwiftSend.'];
};

export default function AppShell() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [title, subtitle] = titleOf(location.pathname);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => { if (event.key === 'Escape') setMenuOpen(false); };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="ss-page min-h-screen" style={{ background: 'var(--page)' }}>
      <a href="#main-content" className="ss-skip-link">Skip to main content</a>

      <header className="glass-nav sticky top-0 z-40 flex h-16 print:hidden items-center justify-between gap-3 px-4 shadow-sm sm:px-6 lg:hidden" aria-label="Dashboard navigation">
        <Link to="/dashboard" className="inline-flex items-center gap-2.5 text-[17px] font-black tracking-tight text-[var(--text)]" aria-label="SwiftSend home">
          <Logo size={34} /> SwiftSend
        </Link>
        <button type="button" onClick={() => setMenuOpen(true)} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition hover:border-[var(--accent)]" aria-label="Open dashboard menu" aria-expanded={menuOpen} aria-controls="dashboard-mobile-menu">
          <Menu size={18} />
        </button>
      </header>

      <div className="mx-auto flex max-w-[1600px]">
        <AppSidebar />
        <div className="min-w-0 flex-1">
          {location.pathname !== '/dashboard' && <div className="flex items-center justify-between gap-4 border-b print:hidden px-4 py-5 sm:px-7 lg:px-10" style={{ borderColor: 'var(--border)' }}>
            <div className="min-w-0">
              <h1 className="ss-title text-2xl font-extrabold sm:text-[28px]">{title}</h1>
              <p className="ss-copy mt-1 hidden text-sm sm:block">{subtitle}</p>
            </div>
          </div>}
          <main id="main-content" className="p-3.5 sm:p-6 lg:p-8 xl:px-10"><Outlet /></main>
        </div>
      </div>

      {menuOpen && <div className="fixed inset-0 z-[100] lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard menu">
        <button type="button" className="absolute inset-0 h-full w-full cursor-default bg-black/45" aria-label="Close dashboard menu" onClick={() => setMenuOpen(false)} />
        <div id="dashboard-mobile-menu" className="relative h-full max-w-[340px] shadow-2xl">
          <button type="button" onClick={() => setMenuOpen(false)} className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]" aria-label="Close dashboard menu"><X size={18} /></button>
          <AppSidebar mobile onClose={() => setMenuOpen(false)} />
        </div>
      </div>}
    </div>
  );
}
