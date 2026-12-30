import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { Button, Card, ErrorBox, Field, Flag, Notice } from '../components/ui';
import { countryOf } from '../data/countries';
import { ApiError, errorMessage } from '../lib/api';
import { formatDate, localExample, toInternational } from '../lib/format';
import * as auth from '../services/auth';

/** Personal details (name, username, phone) and security (password, other devices). */
const Profile = () => {
  const { user } = useAuth();
  const country = countryOf(user.countryCode);
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card className="flex flex-wrap items-center gap-4">
        <span className="grid h-14 w-14 place-items-center rounded-full text-xl font-black" style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}>{user.name.charAt(0).toUpperCase()}</span>
        <div className="min-w-0 flex-1">
          <b className="block truncate text-lg">{user.name}</b>
          <span className="ss-copy block truncate text-sm">{user.email}</span>
        </div>
        <span className="ss-copy flex items-center gap-2 text-xs"><Flag country={country} size={18} />{country.name} · member since {formatDate(user.createdAt)}</span>
      </Card>
      <PersonalDetails />
      <Security />
    </div>
  );
};

const PersonalDetails = () => {
  const { user, refreshUser } = useAuth();
  const country = countryOf(user.countryCode);
  const saved = { name: user.name, handle: user.handle, phone: user.phone ?? '' };
  const [form, setForm] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [issues, setIssues] = useState({});
  const [done, setDone] = useState(false);

  const set = (key) => (e) => { setForm((f) => ({ ...f, [key]: e.target.value })); setDone(false); };
  const changes = {};
  if (form.name.trim() !== saved.name) changes.name = form.name.trim();
  if (form.handle.trim().toLowerCase() !== saved.handle) changes.handle = form.handle.trim().toLowerCase();
  const phone = toInternational(form.phone, country);
  if (phone !== saved.phone) changes.phone = phone || null;
  const changed = Object.keys(changes).length > 0;

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setIssues({});
    try {
      await auth.updateMe(changes);
      await refreshUser();
      setForm((f) => ({ ...f, name: f.name.trim(), handle: f.handle.trim().toLowerCase(), phone }));
      setDone(true);
    } catch (e) {
      if (e instanceof ApiError && e.code === 'handle_taken') setIssues({ handle: e.message });
      else if (e instanceof ApiError && e.issues.length > 0) setIssues({ name: e.issue('name'), handle: e.issue('handle'), phone: e.issue('phone') });
      else setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <h3 className="mb-4 text-base font-extrabold">Personal information</h3>
      <form onSubmit={save} className="space-y-4">
        <Field id="profile-name" label="Full name" autoComplete="name" value={form.name} onChange={set('name')} error={issues.name} />
        <Field id="profile-handle" label="Username" value={form.handle} onChange={set('handle')} error={issues.handle} hint="People find you by this to send you money." />
        <Field id="profile-phone" label="Phone number" type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} placeholder={localExample(country)} error={issues.phone} />
        <Field id="profile-email" label="Email" value={user.email} readOnly disabled hint="Contact support to change your email." />
        <ErrorBox>{error}</ErrorBox>
        {done && <Notice tone="good">Saved.</Notice>}
        <Button type="submit" busy={busy} disabled={!changed}>Save changes</Button>
      </form>
    </Card>
  );
};

const Security = () => {
  const { startSession } = useAuth();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [signOutOthers, setSignOutOthers] = useState(true);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const change = async (event) => {
    event.preventDefault();
    setBusy('password');
    setError(null);
    setNotice(null);
    try {
      const token = await auth.changePassword(current, next, signOutOthers);
      if (token) await startSession(token);
      setCurrent('');
      setNext('');
      setNotice(signOutOthers ? 'Password changed. Your other devices were signed out.' : 'Password changed.');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const signOutDevices = async () => {
    setBusy('devices');
    setError(null);
    setNotice(null);
    try {
      await auth.signOutOtherDevices();
      setNotice('Every other device was signed out. You’re still signed in here.');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card className="space-y-5">
      <h3 className="text-base font-extrabold">Security</h3>
      <form onSubmit={change} className="space-y-4">
        <Field id="security-current" label="Current password" type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
        <Field id="security-new" label="New password" type="password" autoComplete="new-password" minLength={8} required value={next} onChange={(e) => setNext(e.target.value)} hint="At least 8 characters." />
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={signOutOthers} onChange={(e) => setSignOutOthers(e.target.checked)} className="h-4 w-4 accent-[#e4b638]" /> Sign out my other devices
        </label>
        <Button type="submit" busy={busy === 'password'} disabled={!current || next.length < 8}>Change password</Button>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5" style={{ borderColor: 'var(--border)' }}>
        <div>
          <b className="block text-sm">Signed in somewhere else?</b>
          <span className="ss-copy text-xs">Sign out of SwiftSend on every other phone and browser.</span>
        </div>
        <Button variant="secondary" busy={busy === 'devices'} onClick={signOutDevices}>Sign out other devices</Button>
      </div>
      <ErrorBox>{error}</ErrorBox>
      {notice && <Notice tone="good">{notice}</Notice>}
    </Card>
  );
};

export default Profile;
