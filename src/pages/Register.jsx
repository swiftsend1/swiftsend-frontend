import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, LoaderCircle } from 'lucide-react';
import AuthFrame from '../components/AuthFrame';
import { Field, Flag } from '../components/ui';
import { COUNTRY_LIST, countryOf } from '../data/countries';
import { ApiError, errorMessage } from '../lib/api';
import { localExample, toInternational } from '../lib/format';
import * as auth from '../services/auth';

const Register = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [countryCode, setCountryCode] = useState('KE');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const country = countryOf(countryCode);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    setError(null);
    setIsSubmitting(true);
    try {
      await auth.signUp({
        name: name.trim(),
        email: address,
        password,
        countryCode,
        ...(phone.trim() ? { phone: toInternational(phone, country) } : {}),
      });
      navigate('/verify', { state: { email: address } });
    } catch (e) {
      const duplicate = e instanceof ApiError && e.code.includes('EXIST');
      setError({ duplicate, message: duplicate ? 'This email is already registered. Try logging in instead.' : errorMessage(e) });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthFrame
      headingId="register-heading"
      eyebrow="Get started"
      title="Create your account"
      subtitle="Set up your account in under a minute."
      sideEyebrow="Start simple"
      sideTitle="Your money, one clear view."
      sideText="Create an account to send, receive, and keep your transfers moving."
      points={['Transparent quotes', 'Paid straight into mobile money or bank', 'Secure account access']}
    >
      {error && (
        <div role="alert" aria-live="polite" className={`mt-6 flex gap-2 rounded-2xl border p-3.5 text-sm ${error.duplicate ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-red-200 bg-red-50 text-red-800'}`}>
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-black">{error.duplicate ? 'Account already exists' : 'We could not create your account'}</p>
            <p className="mt-1 leading-5">{error.message}</p>
            {error.duplicate && <Link to="/login" state={{ email }} className="mt-2 inline-flex items-center gap-1 font-black underline">Log in instead <ArrowRight size={13} /></Link>}
          </div>
        </div>
      )}

      <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
        <Field id="register-name" label="Full name" required maxLength={100} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" />
        <Field id="register-email" label="Email address" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        <div>
          <label htmlFor="register-country" className="mb-2 block text-xs font-bold">Country you live in</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2"><Flag country={country} size={20} /></span>
            <select id="register-country" value={countryCode} onChange={(e) => setCountryCode(e.target.value)} className="ss-input min-h-12 pl-11 text-sm">
              {COUNTRY_LIST.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
          </div>
          <p className="ss-copy mt-1.5 text-xs">You send from here, in {country.currency}.</p>
        </div>
        <Field id="register-phone" label="Phone number (optional)" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={localExample(country)} hint="Used to pay with mobile money." />
        <div>
          <div className="mb-2 flex items-center justify-between"><label htmlFor="register-password" className="text-xs font-bold">Password</label><span className="ss-copy text-[10px]">8+ characters</span></div>
          <div className="relative">
            <input id="register-password" type={showPassword ? 'text' : 'password'} required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="ss-input min-h-12 pr-11 text-sm" placeholder="Create a secure password" />
            <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface-muted)]" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </div>
        </div>
        <button type="submit" disabled={isSubmitting} className="ss-primary min-h-12 w-full disabled:cursor-not-allowed disabled:opacity-50">{isSubmitting ? <><LoaderCircle size={17} className="animate-spin" /> Creating account…</> : <>Create free account <ArrowRight size={17} /></>}</button>
      </form>

      <p className="ss-copy mt-7 text-center text-sm">Already have an account? <Link to="/login" className="font-black text-[var(--accent-strong)] underline underline-offset-4">Log in</Link></p>
    </AuthFrame>
  );
};

export default Register;
