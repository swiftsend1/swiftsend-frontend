import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import AuthFrame from '../components/AuthFrame';
import { Field } from '../components/ui';
import { errorMessage } from '../lib/api';
import * as auth from '../services/auth';

/** Enter the code emailed after signing up; a correct code signs you in. */
const Verify = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { startSession } = useAuth();
  const email = location.state?.email;
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  if (!email) return <Navigate to="/login" replace />;

  const verify = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await startSession(await auth.verifyEmail(email, code.trim()));
      navigate('/dashboard', { replace: true });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setError('');
    try {
      await auth.sendCode(email, 'email-verification');
      setNotice('We sent a new code.');
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <AuthFrame
      headingId="verify-heading"
      eyebrow="One more step"
      title="Check your email"
      subtitle={<>We sent a 6-digit code to <b className="text-[var(--text)]">{email}</b>.</>}
      sideEyebrow="Almost there"
      sideTitle="Confirm it's you."
      sideText="We check your email so receipts and security alerts reach you."
    >
      {notice && <div role="status" className="mt-6 rounded-2xl border border-[var(--accent)] bg-[var(--accent-soft)] p-3.5 text-sm font-semibold">{notice}</div>}
      {error && <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm font-semibold text-red-800">{error}</div>}
      <form className="mt-7 space-y-5" onSubmit={verify}>
        <Field id="verify-code" label="Verification code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="123456" className="[&_input]:text-center [&_input]:text-lg [&_input]:font-black [&_input]:tracking-[.4em]" />
        <button type="submit" disabled={busy || code.length !== 6} className="ss-primary min-h-12 w-full disabled:cursor-not-allowed disabled:opacity-50">{busy ? <><LoaderCircle size={17} className="animate-spin" /> Checking…</> : <>Verify email <ArrowRight size={17} /></>}</button>
      </form>
      <p className="ss-copy mt-6 text-center text-sm">No email? Check spam, or <button type="button" onClick={resend} className="font-black text-[var(--accent-strong)] underline underline-offset-4">send a new code</button>.</p>
      <p className="ss-copy mt-3 text-center text-sm"><Link to="/login" className="font-bold underline underline-offset-4">Back to log in</Link></p>
    </AuthFrame>
  );
};

export default Verify;
