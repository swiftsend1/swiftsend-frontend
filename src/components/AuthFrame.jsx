import PropTypes from 'prop-types';
import { Check } from 'lucide-react';

const paymentImage = 'https://images.pexels.com/photos/6969933/pexels-photo-6969933.jpeg?auto=compress&cs=tinysrgb&w=1200';
const handleImageFallback = (event) => {
  event.currentTarget.onerror = null;
  event.currentTarget.src = '/swiftsend-hero.svg';
};

export const BrandMark = ({ light = false }) => (
  <span className={light ? 'grid h-10 w-10 place-items-center rounded-xl bg-[#171717]' : 'grid h-10 w-10 place-items-center rounded-xl bg-[#e3bb49] text-[#171717]'}>
    <span className="relative block h-4 w-5">
      <i aria-hidden="true" className={light ? 'absolute left-0 top-1 block h-1.5 w-4 rounded-full bg-white' : 'absolute left-0 top-1 block h-1.5 w-4 rounded-full bg-[#171717]'} />
      <i aria-hidden="true" className={light ? 'absolute right-0 top-4 block h-1.5 w-5 rounded-full bg-[#e3bb49]' : 'absolute right-0 top-4 block h-1.5 w-5 rounded-full bg-[#171717]'} />
    </span>
  </span>
);
BrandMark.propTypes = { light: PropTypes.bool };

/** The two-panel layout of the log in, sign up and password pages. */
const AuthFrame = ({ eyebrow, title, subtitle, sideEyebrow, sideTitle, sideText, points = [], headingId, children }) => (
  <div className="flex min-h-[calc(100vh-76px)] items-center bg-[var(--page)] px-3 py-6 sm:px-6 sm:py-10">
    <section className="mx-auto grid min-w-0 w-full max-w-5xl overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] shadow-[0_24px_80px_-45px_rgba(22,22,22,.45)] lg:grid-cols-[.95fr_1.05fr]" aria-labelledby={headingId}>
      <aside className="relative hidden overflow-hidden p-8 text-white lg:block lg:p-10">
        <img src={paymentImage} onError={handleImageFallback} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#161616]/80 via-[#161616]/55 to-[#6c5116]/70" />
        <div className="relative flex h-full flex-col">
          <BrandMark />
          <div className="mt-auto">
            <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#e3bb49]">{sideEyebrow}</p>
            <p className="mt-3 max-w-xs text-4xl font-black leading-[.98] tracking-[-.06em]">{sideTitle}</p>
            <p className="mt-5 max-w-xs text-sm leading-6 text-white/60">{sideText}</p>
            {points.length > 0 && (
              <div className="mt-8 space-y-3">
                {points.map((item) => (
                  <div key={item} className="flex items-center gap-3 text-sm font-semibold text-white/75"><span className="grid h-6 w-6 place-items-center rounded-full bg-[#e3bb49]/20 text-[#e3bb49]"><Check size={13} strokeWidth={3} /></span>{item}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="min-w-0 p-5 sm:p-8 lg:p-10">
        <div className="mx-auto max-w-md">
          <div className="flex items-center gap-3 lg:hidden"><BrandMark light /><span className="text-sm font-black tracking-[-.03em] text-[var(--text)]">SwiftSend</span></div>
          <div className="mt-7 sm:mt-2">
            <p className="text-[10px] font-black uppercase tracking-[.2em] text-[var(--accent-strong)]">{eyebrow}</p>
            <h1 id={headingId} className="ss-title mt-2 text-3xl font-black tracking-[-.05em] sm:text-4xl">{title}</h1>
            {subtitle && <p className="ss-copy mt-3 text-sm">{subtitle}</p>}
          </div>
          {children}
        </div>
      </div>
    </section>
  </div>
);

AuthFrame.propTypes = {
  eyebrow: PropTypes.node,
  title: PropTypes.node.isRequired,
  subtitle: PropTypes.node,
  sideEyebrow: PropTypes.node,
  sideTitle: PropTypes.node,
  sideText: PropTypes.node,
  points: PropTypes.arrayOf(PropTypes.string),
  headingId: PropTypes.string.isRequired,
  children: PropTypes.node,
};

export default AuthFrame;
