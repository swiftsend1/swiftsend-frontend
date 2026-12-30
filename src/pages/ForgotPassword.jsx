import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import AuthFrame from '../components/AuthFrame';
import { Field } from '../components/ui';
import { errorMessage } from '../lib/api';
import * as auth from '../services/auth';

/** Email a reset code, then choose a new password with it. */
const ForgotPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(location.state?.email ?? '');
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const address = email.trim().toLowerCase();

  const sendCode = async (event) => {
    event?.preventDefault();
    setBusy(true);
    setError('');
    try {
      await auth.sendCode(address, 'forget-password');
      setSent(true);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const reset = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await auth.resetPassword(address, code.trim(), password);
      navigate('/login', { replace: true, state: { reset: true, email: address } });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthFrame
      headingId="forgot-heading"
      eyebrow="Account recovery"
      title={sent ? 'Choose a new password' : 'Reset your password'}
      subtitle={sent ? <>If <b className="text-[var(--text)]">{address}</b> has an account, we emailed it a 6-digit code.</> : 'We’ll email you a code to reset it.'}
      sideEyebrow="Locked out?"
      sideTitle="Back in, in a minute."
      sideText="Reset codes expire quickly and only work once."
    >
      {error && <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm font-semibold text-red-800">{error}</div>}
      {!sent ? (
        <form className="mt-7 space-y-5" onSubmit={sendCode}>
          <Field id="forgot-email" label="Email address" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          <button type="submit" disabled={busy} className="ss-primary min-h-12 w-full disabled:opacity-50">{busy ? <><LoaderCircle size={17} className="animate-spin" /> Sending…</> : <>Email me a code <ArrowRight size={17} /></>}</button>
        </form>
      ) : (
        <form className="mt-7 space-y-5" onSubmit={reset}>
          <Field id="forgot-code" label="Code from the email" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="123456" />
          <Field id="forgot-password" label="New password" type="password" minLength={8} required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} hint="At least 8 characters." />
          <button type="submit" disabled={busy || code.length !== 6 || password.length < 8} className="ss-primary min-h-12 w-full disabled:opacity-50">{busy ? <><LoaderCircle size={17} className="animate-spin" /> Saving…</> : <>Change password <ArrowRight size={17} /></>}</button>
          <p className="ss-copy text-center text-sm">No email? <button type="button" onClick={() => sendCode()} className="font-black text-[var(--accent-strong)] underline underline-offset-4">Send a new code</button></p>
        </form>
      )}
      <p className="ss-copy mt-6 text-center text-sm"><Link to="/login" className="font-bold underline underline-offset-4">Back to log in</Link></p>
    </AuthFrame>
  );
};

export default ForgotPassword;
