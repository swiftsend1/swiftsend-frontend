import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHero from '../components/PageHero';
import RouteMap from '../components/RouteMap';
import { COUNTRY_LIST } from '../data/countries';

/** Mission, vision and where SwiftSend is focused. */
const About = () => (
  <div className="mx-auto max-w-6xl pb-16">
    <PageHero title="Money should move as freely as" accent="people do.">
      SwiftSend is building connected financial infrastructure for Africa: one place where local currencies, stablecoins and payment networks work together.
    </PageHero>

    <section className="grid gap-10 border-t-2 py-10 md:grid-cols-2" style={{ borderColor: 'var(--text)' }}>
      <div>
        <h2 className="text-sm font-black uppercase tracking-[.14em]" style={{ color: 'var(--accent-strong)' }}>Our mission</h2>
        <p className="font-display mt-4 text-2xl font-bold leading-snug tracking-tight sm:text-3xl">To make sending money across African borders as simple as sending a text: a fair rate, the fee shown before you pay, and money that lands where people actually use it.</p>
      </div>
      <div>
        <h2 className="text-sm font-black uppercase tracking-[.14em]" style={{ color: 'var(--accent-strong)' }}>Our vision</h2>
        <p className="font-display mt-4 text-2xl font-bold leading-snug tracking-tight sm:text-3xl">A connected network where fiat, stablecoins and local payment rails work as one, so anyone can move, convert and manage money anywhere on the continent, and beyond.</p>
      </div>
    </section>

    <section className="grid items-center gap-10 border-t-2 py-10 lg:grid-cols-[1fr_1.2fr]" style={{ borderColor: 'var(--text)' }}>
      <div>
        <h2 className="text-sm font-black uppercase tracking-[.14em]" style={{ color: 'var(--accent-strong)' }}>Where we’re starting</h2>
        <p className="mt-4 text-base leading-7">Kenya, Tanzania, Uganda and Nigeria: East Africa’s mobile-money economies and West Africa’s largest market. Families, freelancers and small businesses send money between them every day, and it’s still slower and more expensive than it should be.</p>
        <ul className="mt-6 grid grid-cols-2 gap-3">
          {COUNTRY_LIST.map((c) => (
            <li key={c.code} className="border-l-2 pl-3" style={{ borderColor: 'var(--accent)' }}>
              <span className="font-display block text-2xl font-extrabold">{c.airport}</span>
              <span className="ss-copy text-xs font-semibold">{c.city}, {c.name}</span>
            </li>
          ))}
        </ul>
      </div>
      <RouteMap />
    </section>

    <section className="border-t-2 py-10" style={{ borderColor: 'var(--text)' }}>
      <h2 className="text-sm font-black uppercase tracking-[.14em]" style={{ color: 'var(--accent-strong)' }}>How we work</h2>
      <dl className="mt-6 grid gap-8 md:grid-cols-3">
        {[
          ['Show the numbers', 'The rate and the fee come before the button, never after.'],
          ['Start from the phone', 'Built around the mobile money accounts people already rely on.'],
          ['Leave people in control', 'You approve every payment, and money nobody collects comes back to you.'],
        ].map(([title, text]) => (
          <div key={title}><dt className="font-display text-xl font-extrabold">{title}</dt><dd className="ss-copy mt-2 text-sm leading-6">{text}</dd></div>
        ))}
      </dl>
    </section>

    <div className="flex flex-wrap gap-3">
      <Link to="/partners" className="ss-primary ss-press min-h-12 px-6 text-sm">Partner with us <ArrowRight size={16} /></Link>
      <Link to="/demo" className="ss-press inline-flex min-h-12 items-center rounded-2xl border px-6 text-sm font-black" style={{ borderColor: 'var(--border)' }}>Try the demo</Link>
    </div>
  </div>
);

export default About;
