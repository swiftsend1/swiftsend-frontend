import { useState } from 'react';
import { Briefcase, CheckCircle2, Coins, LineChart, Network } from 'lucide-react';
import PageHero from '../components/PageHero';
import { Button, Choice, ErrorBox, Field } from '../components/ui';
import { ApiError, errorMessage } from '../lib/api';
import { PARTNERSHIP_TYPES, sendPartnerEnquiry } from '../services/partners';

const OPPORTUNITIES = [
  { icon: Network, title: 'Payment networks and providers', text: 'Mobile money operators, banks and payout partners who want to reach more corridors.' },
  { icon: Coins, title: 'Liquidity and stablecoins', text: 'Stablecoin issuers, exchanges and liquidity providers bridging digital dollars and local currencies.' },
  { icon: Briefcase, title: 'Businesses', text: 'Companies that collect from customers or pay suppliers and staff across borders.' },
  { icon: LineChart, title: 'Investors', text: 'Funds and angels backing financial infrastructure for Africa.' },
];

const EMPTY = { name: '', email: '', company: '', country: '', partnershipType: null, message: '', website: '' };

/** Partnership opportunities and an enquiry form that reaches the team by email. */
const Partners = () => {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [issues, setIssues] = useState({});
  const [sent, setSent] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setIssues({});
    try {
      await sendPartnerEnquiry({ ...form, country: form.country.trim() || undefined });
      setSent(true);
      setForm(EMPTY);
    } catch (e) {
      if (e instanceof ApiError && e.issues.length > 0) {
        setIssues(Object.fromEntries(e.issues.map((i) => [i.path, i.message])));
      }
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl pb-12">
      <PageHero eyebrow="Partners" title="Build the connected network with us">
        We work with payment networks, liquidity providers, businesses and investors to move money across Africa faster and more fairly.
      </PageHero>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {OPPORTUNITIES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="ss-surface flex gap-4 rounded-[22px] p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl" style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}><Icon size={20} /></span>
              <div><h2 className="text-base font-black">{title}</h2><p className="ss-copy mt-1 text-sm leading-6">{text}</p></div>
            </div>
          ))}
        </div>

        <section className="ss-surface rounded-[26px] p-6 sm:p-8" aria-labelledby="enquiry-title">
          {sent ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <CheckCircle2 size={44} className="text-emerald-500" />
              <h2 id="enquiry-title" className="text-xl font-black">Thanks, we’ve got your message</h2>
              <p className="ss-copy max-w-sm text-sm">Someone from the team will reply to the email address you gave us.</p>
              <Button variant="secondary" onClick={() => setSent(false)}>Send another enquiry</Button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4" noValidate>
              <h2 id="enquiry-title" className="text-xl font-black">Send us an enquiry</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="partner-name" label="Your name" autoComplete="name" value={form.name} onChange={set('name')} error={issues.name} />
                <Field id="partner-email" label="Work email" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={issues.email} />
                <Field id="partner-company" label="Company or organisation" autoComplete="organization" value={form.company} onChange={set('company')} error={issues.company} />
                <Field id="partner-country" label="Country (optional)" autoComplete="country-name" value={form.country} onChange={set('country')} error={issues.country} />
              </div>
              <div>
                <Choice label="What would you like to partner on?" options={PARTNERSHIP_TYPES.map((t) => ({ value: t, label: t }))} value={form.partnershipType} onChange={(v) => setForm((f) => ({ ...f, partnershipType: v }))} />
                {issues.partnershipType && <p className="mt-1.5 text-xs font-semibold text-red-600">{issues.partnershipType}</p>}
              </div>
              <div>
                <label htmlFor="partner-message" className="mb-2 block text-xs font-bold">Message</label>
                <textarea id="partner-message" rows={5} value={form.message} onChange={set('message')} className="ss-input w-full resize-y py-3 text-sm" placeholder="Tell us about your organisation and what you have in mind." aria-invalid={!!issues.message} />
                {issues.message && <p className="mt-1.5 text-xs font-semibold text-red-600">{issues.message}</p>}
              </div>
              {/* Hidden from people: bots fill it in. */}
              <input type="text" name="website" value={form.website} onChange={set('website')} tabIndex={-1} autoComplete="off" className="absolute -left-[9999px] h-0 w-0 opacity-0" aria-hidden="true" />
              <ErrorBox>{error}</ErrorBox>
              <Button type="submit" busy={busy} className="w-full">Send enquiry</Button>
              <p className="ss-copy text-xs">We only use these details to reply to you.</p>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};

export default Partners;
