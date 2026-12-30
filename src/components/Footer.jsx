import { Link } from 'react-router-dom';
import Logo from './Logo';

const Footer = () => {
  return (
    <footer className="bg-[#161616] print:hidden px-4 py-7 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-5">
        <div className="flex items-center justify-between gap-5">
          <Link to="/" className="inline-flex items-center gap-2.5" aria-label="SwiftSend home">
            <Logo size={32} />
            <span className="text-base font-black tracking-[-0.04em] text-white">SwiftSend</span>
          </Link>
          <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2">
            <Link to="/solutions" className="text-xs font-bold text-white/60 transition hover:text-[#e3bb49]">Solutions</Link>
            <Link to="/how-it-works" className="text-xs font-bold text-white/60 transition hover:text-[#e3bb49]">How it works</Link>
            <Link to="/demo" className="text-xs font-bold text-white/60 transition hover:text-[#e3bb49]">Demo</Link>
            <Link to="/rates" className="text-xs font-bold text-white/60 transition hover:text-[#e3bb49]">Exchange rates</Link>
            <Link to="/partners" className="text-xs font-bold text-white/60 transition hover:text-[#e3bb49]">Partners</Link>
            <Link to="/about" className="text-xs font-bold text-white/60 transition hover:text-[#e3bb49]">About</Link>
            <Link to="/help" className="text-xs font-bold text-white/60 transition hover:text-[#e3bb49]">Help centre</Link>
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-white/10 pt-5 text-[11px] font-semibold text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <p>Move money simply.</p>
          <p>&copy; {new Date().getFullYear()} SwiftSend</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
