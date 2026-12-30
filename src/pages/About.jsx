import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Eye, Globe2, HeartHandshake, Smartphone, Scale } from 'lucide-react';
import { Flag } from '../components/ui';
import PageHero from '../components/PageHero';
import { COUNTRY_LIST } from '../data/countries';

/** Mission, vision and where SwiftSend is focused. */
const About = () => (
  <div className="mx-auto max-w-5xl space-y-10 pb-12">
    <PageHero eyebrow="About us" title="Money that moves as freely as people do">
      SwiftSend is building connected financial infrastructure for Africa: one place where local currencies, stablecoins and payment networks work together.
    </PageHero>

    <div className="grid gap-4 md:grid-cols-2">
      <section className="ss-surface rounded-[26px] p-7">
        <Compass size={26} style={{ color: 'var(--accent-strong)' }} />
        <h2 className="mt-4 text-xl font-black">Our mission</h2>
        <p className="ss-copy mt-2 text-sm leading-7">To make sending money across African borders as simple as sending a text: fair rates, fees shown before you pay, and money that arrives where people actually use it, in mobile money and bank accounts.</p>
      </section>
      <section className="rounded-[26px] p-7 text-white" style={{ background: 'linear-gradient(125deg,#171717,#29251a 68%,#5b4618)' }}>
        <Eye size={26} className="text-[#e4b638]" />
        <h2 className="mt-4 text-xl font-black">Our vision</h2>
        <p className="mt-2 text-sm leading-7 text-white/70">A connected network where fiat, stablecoins and local payment rails work as one, so any person or business can move, convert and manage money anywhere on the continent and beyond.</p>
      </section>
    </div>

    <section className="ss-surface rounded-[26px] p-7">
      <div className="flex items-center gap-3"><Globe2 size={24} style={{ color: 'var(--accent-strong)' }} /><h2 className="text-xl font-black">Where we’re focused</h2></div>
      <p className="ss-copy mt-3 text-sm leading-7">We’re starting with the corridors between Kenya, Tanzania, Uganda and Nigeria: East Africa’s mobile-money economies and West Africa’s largest market. These are places where families, freelancers and small businesses send money across borders every day, and where doing it is still slower and more expensive than it should be.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {COUNTRY_LIST.map((c) => <span key={c.code} className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-bold" style={{ borderColor: 'var(--border)' }}><Flag country={c} size={20} />{c.name}</span>)}
      </div>
    </section>

    <section className="grid gap-4 md:grid-cols-3">
      {[
        [Scale, 'Transparent', 'The rate and the fee are shown before you confirm. No surprises when the money lands.'],
        [Smartphone, 'Built for mobile', 'Designed around the phones and mobile money accounts people already rely on.'],
        [HeartHandshake, 'In your control', 'You approve every payment, and money nobody collects comes back to you.'],
      ].map(([Icon, title, text]) => (
        <div key={title} className="rounded-[22px] p-6" style={{ background: 'var(--accent-soft)' }}>
          <Icon size={22} style={{ color: 'var(--accent-strong)' }} />
          <h3 className="mt-3 text-base font-black">{title}</h3>
          <p className="ss-copy mt-1 text-sm leading-6">{text}</p>
        </div>
      ))}
    </section>

    <div className="flex flex-wrap justify-center gap-2">
      <Link to="/partners" className="ss-primary ss-press min-h-12 px-6 text-sm">Partner with us <ArrowRight size={16} /></Link>
      <Link to="/demo" className="ss-press inline-flex min-h-12 items-center rounded-2xl border px-6 text-sm font-black" style={{ borderColor: 'var(--border)' }}>Try the demo</Link>
    </div>
  </div>
);

export default About;
