import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import AuthFrame from '../components/AuthFrame';
import { ApiError, errorMessage } from '../lib/api';
import * as auth from '../services/auth';

const Login = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { startSession } = useAuth();
  const [email, setEmail] = useState(() => location.state?.email || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { reset, expired, from } = location.state ?? {};

  const handleSubmit = async (event) => {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    setError('');
    setIsSubmitting(true);
    try {
      await startSession(await auth.signIn(address, password));
      const fromPath = from?.pathname;
      const redirectTo = fromPath && !['/', '/login', '/register'].includes(fromPath)
        ? fromPath + (from?.search || '') + (from?.hash || '')
        : '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (e) {
      if (e instanceof ApiError && e.code === 'EMAIL_NOT_VERIFIED') {
        await auth.sendCode(address, 'email-verification').catch(() => {});
        navigate('/verify', { state: { email: address } });
      } else {
        setError(errorMessage(e));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldClass = 'ss-input min-h-12 pl-10 pr-11 text-sm';

  return (
    <AuthFrame
      headingId="login-heading"
      eyebrow="Welcome back"
      title="Log in to SwiftSend"
      subtitle="Log in to continue sending money across borders."
      sideEyebrow="Your money, in motion"
      sideTitle="Pick up right where you left off."
      sideText="One place to send, receive, and track every transfer."
    >
      {reset && <div role="status" className="mt-6 rounded-2xl border border-[var(--accent)] bg-[var(--accent-soft)] p-3.5 text-sm font-semibold text-[var(--text)]">Your password was changed. Log in with your new password.</div>}
      {expired && <div role="status" className="mt-6 rounded-2xl border border-[var(--accent)] bg-[var(--accent-soft)] p-3.5 text-sm font-semibold text-[var(--text)]">You were logged out after 15 minutes without activity.</div>}
      {error && <div role="alert" aria-live="polite" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm font-semibold text-red-800">{error}</div>}

      <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="login-email" className="mb-2 block text-xs font-black text-[var(--text)]">Email address</label>
          <div className="relative">
            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input id="login-email" name="email" type="email" required autoComplete="email" value={email} onChange={(event) => { setEmail(event.target.value); setError(''); }} className={fieldClass} placeholder="you@example.com" />
          </div>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between"><label htmlFor="login-password" className="block text-xs font-black text-[var(--text)]">Password</label><Link to="/forgot-password" state={{ email }} className="text-[11px] font-bold text-[var(--accent-strong)] hover:underline">Forgot password?</Link></div>
          <div className="relative">
            <LockKeyhole size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input id="login-password" name="password" type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={(event) => { setPassword(event.target.value); setError(''); }} className={fieldClass} placeholder="Enter your password" />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface-muted)]" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </div>
        </div>
        <button type="submit" disabled={isSubmitting} className="ss-primary min-h-12 w-full disabled:cursor-not-allowed disabled:opacity-50">{isSubmitting ? <><LoaderCircle size={17} className="animate-spin" /> Logging in…</> : <>Log in <ArrowRight size={17} /></>}</button>
      </form>

      <p className="ss-copy mt-7 text-center text-sm">Don&apos;t have an account? <Link to="/register" className="font-black text-[var(--accent-strong)] underline underline-offset-4">Create one free</Link></p>
    </AuthFrame>
  );
};

export default Login;
