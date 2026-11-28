import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  LoaderCircle,
  Mail,
  Sparkles,
} from 'lucide-react';
import { apiUrl, getApiErrorMessage } from '../auth/api';
import { trackWaitlistSignup } from '../lib/analytics';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Waitlist = () => {
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // honeypot (hidden)
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null); // null | { alreadyRegistered }

  const fieldClass = 'ss-input mt-2 min-h-12 pl-10 text-sm';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_RE.test(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(apiUrl('/api/waitlist/'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: normalizedEmail,
          source: 'waitlist-page',
          website, // honeypot — left blank by real people
        }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(getApiErrorMessage(data, 'We could not add you to the waitlist. Please check your email and try again.'));
        return;
      }

      // GA4 lead event — no email or other personal data is sent.
      trackWaitlistSignup({ already_registered: Boolean(data.already_registered) });
      setSubmitted({ alreadyRegistered: Boolean(data.already_registered) });
    } catch (submitError) {
      setError(
        submitError instanceof TypeError
          ? 'We could not reach SwiftSend. Check your connection and try again.'
          : submitError.message || 'We could not add you to the waitlist. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[var(--page)] px-3 py-6 sm:px-6 sm:py-10">
      <section className="mx-auto w-full max-w-2xl" aria-labelledby="waitlist-heading">
        <div className="overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] shadow-[0_24px_80px_-45px_rgba(22,22,22,.45)]">
          <div className="border-b border-[var(--border)] bg-[var(--surface-muted)] p-6 sm:p-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-[var(--accent-strong)]">
              <Sparkles size={12} /> Early access
            </span>
            <h1 id="waitlist-heading" className="ss-title mt-4 text-3xl font-black tracking-[-.05em] sm:text-4xl">
              Join the SwiftSend waitlist
            </h1>
            <p className="ss-copy mt-3 text-sm leading-6">
              Be first to know when new corridors, features, and early access open up. Enter your email and we&apos;ll keep you posted.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            {submitted ? (
              <div role="status" aria-live="polite" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
                <div className="flex items-start gap-3">
                  <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-lg font-black">
                      {submitted.alreadyRegistered ? "You're already on the list!" : "You're on the list!"}
                    </p>
                    <p className="mt-1 text-sm leading-6">
                      {submitted.alreadyRegistered
                        ? 'We already have your email. We’ll send you an update as soon as there’s something new.'
                        : 'Thanks for your interest. We’ll send you an update as soon as there’s something new.'}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <Link to="/register" className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 text-sm font-black text-[#17140c]">
                        Create your account <ArrowRight size={15} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => { setSubmitted(null); setEmail(''); }}
                        className="inline-flex min-h-10 items-center rounded-xl border border-emerald-300 px-4 text-sm font-bold text-emerald-900 hover:bg-emerald-100"
                      >
                        Add another email
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <form className="space-y-5" onSubmit={handleSubmit} noValidate>
                {error && (
                  <div role="alert" aria-live="polite" className="flex gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
                    <AlertCircle size={17} className="mt-0.5 shrink-0" />
                    <p className="leading-5">{error}</p>
                  </div>
                )}

                <div>
                  <label htmlFor="waitlist-email" className="text-xs font-black text-[var(--text)]">Email address</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3.5 top-1/2 mt-1 -translate-y-1/2 text-[var(--muted)]" />
                    <input
                      id="waitlist-email"
                      name="email"
                      type="email"
                      required
                      maxLength={254}
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className={fieldClass}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                {/* Honeypot — hidden from people, catches naive bots. */}
                <div className="absolute left-[-9999px] top-[-9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                  <label htmlFor="waitlist-website">Website</label>
                  <input
                    id="waitlist-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(event) => setWebsite(event.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="ss-primary min-h-12 w-full disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting
                    ? <><LoaderCircle size={17} className="animate-spin" /> Adding you…</>
                    : <>Join the waitlist <ArrowRight size={17} /></>}
                </button>

                <p className="ss-copy text-center text-xs">
                  We only use your email to contact you about SwiftSend. No spam.
                </p>
              </form>
            )}

            <p className="ss-copy mt-6 flex items-center justify-center gap-1.5 text-sm">
              <Check size={14} className="text-emerald-600" />
              Already have an account? <Link to="/login" className="font-black text-[var(--accent-strong)] underline underline-offset-4">Log in</Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Waitlist;
