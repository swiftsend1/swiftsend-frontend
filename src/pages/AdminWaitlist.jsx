import { useCallback, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  LoaderCircle,
  RefreshCw,
  Search,
  Send,
  Users,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { apiUrl, getApiErrorMessage } from '../auth/api';

const STATUSES = ['pending', 'notified', 'converted', 'unsubscribed'];

const formatDateTime = (value) => (value ? new Date(value).toLocaleString() : '—');

const StatusBadge = ({ status }) => {
  const s = String(status || '').toLowerCase();
  const styles = {
    pending: 'bg-stellar-yellow/20 text-stellar-black ring-stellar-yellow/50',
    notified: 'bg-sky-50 text-sky-700 ring-sky-200',
    converted: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    unsubscribed: 'bg-slate-100 text-slate-500 ring-slate-200',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ${styles[s] || 'bg-[var(--surface-muted)] text-[var(--text)] ring-[var(--border)]'}`}>
      {s || 'unknown'}
    </span>
  );
};

StatusBadge.propTypes = { status: PropTypes.string };

const AdminWaitlist = () => {
  const { authFetch } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');

  // Notify composer
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [onlyPending, setOnlyPending] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState(null);

  const load = useCallback(async (mode = 'initial') => {
    if (mode === 'refresh') setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const qs = params.toString();
      const res = await authFetch(apiUrl(`/api/admin/waitlist/${qs ? `?${qs}` : ''}`));
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(getApiErrorMessage(data, 'Failed to load the waitlist.'));
      const list = Array.isArray(data) ? data : (data.results ?? []);
      setEntries(list);
    } catch (e) {
      setError(e.message || 'Failed to load the waitlist.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [authFetch, statusFilter, search]);

  useEffect(() => { load('initial'); }, [load]);

  const counts = useMemo(() => {
    const base = { total: entries.length, pending: 0, notified: 0, converted: 0, unsubscribed: 0 };
    for (const e of entries) {
      const s = String(e.status || '').toLowerCase();
      if (s in base) base[s] += 1;
    }
    return base;
  }, [entries]);

  const downloadCsv = async () => {
    setNotice('');
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      const qs = params.toString();
      const res = await authFetch(apiUrl(`/api/admin/waitlist/export/${qs ? `?${qs}` : ''}`));
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(getApiErrorMessage(data, 'Failed to export CSV.'));
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'swiftsend-waitlist.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e.message || 'Failed to export CSV.');
    }
  };

  const updateStatus = async (id, status) => {
    setNotice('');
    try {
      const res = await authFetch(apiUrl(`/api/admin/waitlist/${id}/`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(getApiErrorMessage(data, 'Failed to update status.'));
      setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...data } : e)));
    } catch (e) {
      setError(e.message || 'Failed to update status.');
    }
  };

  const sendNotify = async (event) => {
    event.preventDefault();
    setSendResult(null);
    setNotice('');
    setSending(true);
    try {
      const res = await authFetch(apiUrl('/api/admin/waitlist/notify/'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject: subject.trim(), message: message.trim(), only_pending: onlyPending }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(getApiErrorMessage(data, 'Failed to send.'));
      setSendResult(data);
      setNotice(`Sent ${data.sent} of ${data.recipients} email${data.recipients === 1 ? '' : 's'}${data.failed ? `, ${data.failed} failed` : ''}.`);
      if (data.sent > 0) {
        setSubject('');
        setMessage('');
        load('refresh');
      }
    } catch (e) {
      setSendResult({ error: e.message || 'Failed to send.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">SwiftSend</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text)]">Waitlist register</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Individuals who have shown interest in our product.</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => load('refresh')} disabled={refreshing} className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-bold disabled:opacity-50" style={{ borderColor: 'var(--border)' }}>
            <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} /> Refresh
          </button>
          <button type="button" onClick={downloadCsv} className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-bold" style={{ borderColor: 'var(--border)' }}>
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
          <AlertCircle size={17} className="mt-0.5 shrink-0" /> <p className="leading-5">{error}</p>
        </div>
      )}
      {notice && (
        <div role="status" className="flex gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900">
          <CheckCircle2 size={17} className="mt-0.5 shrink-0" /> <p className="leading-5">{notice}</p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Total', value: counts.total },
          { label: 'Pending', value: counts.pending },
          { label: 'Notified', value: counts.notified },
          { label: 'Converted', value: counts.converted },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border p-4" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">{s.label}</p>
            <p className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--text)]">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
          <Search size={15} className="text-[var(--muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone…"
            className="w-56 bg-transparent text-sm outline-none"
            aria-label="Search waitlist"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border px-3 py-2 text-sm font-semibold"
          style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* List */}
      <div className="overflow-hidden rounded-2xl border" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-10 text-sm text-[var(--muted)]"><LoaderCircle size={18} className="animate-spin" /> Loading…</div>
        ) : entries.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-10 text-center text-sm text-[var(--muted)]">
            <Users size={22} /> No one on the waitlist yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-[var(--muted)]" style={{ background: 'var(--surface-muted)' }}>
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3 hidden md:table-cell">Phone</th>
                  <th className="px-4 py-3 hidden lg:table-cell">Source</th>
                  <th className="px-4 py-3 hidden lg:table-cell">Joined</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e.id} className="border-t" style={{ borderColor: 'var(--border)' }}>
                    <td className="px-4 py-3 font-semibold text-[var(--text)]">{e.name || '—'}</td>
                    <td className="px-4 py-3"><a href={`mailto:${e.email}`} className="text-[var(--accent-strong)] hover:underline">{e.email}</a></td>
                    <td className="px-4 py-3 hidden md:table-cell text-[var(--muted)]">{e.phone || '—'}</td>
                    <td className="px-4 py-3 hidden lg:table-cell text-[var(--muted)]">{e.source || '—'}</td>
                    <td className="px-4 py-3 hidden lg:table-cell text-[var(--muted)]">{formatDateTime(e.created_at)}</td>
                    <td className="px-4 py-3">
                      <select
                        value={e.status}
                        onChange={(ev) => updateStatus(e.id, ev.target.value)}
                        className="rounded-lg border px-2 py-1 text-xs font-semibold"
                        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
                        aria-label={`Status for ${e.email}`}
                      >
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <span className="ml-2 hidden xl:inline"><StatusBadge status={e.status} /></span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Notify */}
      <section className="rounded-2xl border p-5" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        <div className="flex items-center gap-2">
          <Send size={18} className="text-[var(--accent-strong)]" />
          <h2 className="text-lg font-extrabold tracking-tight text-[var(--text)]">Send an update to the waitlist</h2>
        </div>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Sends an individual email to each person (nothing is shared between recipients; anyone marked <em>unsubscribed</em> is skipped).
          Delivery requires email/SMTP to be configured on the backend.
        </p>

        <form className="mt-4 space-y-3" onSubmit={sendNotify}>
          <div>
            <label htmlFor="notify-subject" className="text-xs font-black text-[var(--text)]">Subject</label>
            <input
              id="notify-subject"
              type="text"
              required
              maxLength={200}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
              style={{ borderColor: 'var(--border)', background: 'var(--page)' }}
              placeholder="e.g. SwiftSend is live"
            />
          </div>
          <div>
            <label htmlFor="notify-message" className="text-xs font-black text-[var(--text)]">Message</label>
            <textarea
              id="notify-message"
              required
              rows={5}
              maxLength={5000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
              style={{ borderColor: 'var(--border)', background: 'var(--page)' }}
              placeholder="Write your update…"
            />
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
            <input type="checkbox" checked={onlyPending} onChange={(e) => setOnlyPending(e.target.checked)} />
            Only send to people not yet notified (pending)
          </label>
          <div className="flex items-center gap-3">
            <button type="submit" disabled={sending} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-sm font-black text-[#17140c] disabled:cursor-not-allowed disabled:opacity-50">
              {sending ? <><LoaderCircle size={15} className="animate-spin" /> Sending…</> : <><Send size={15} /> Send update</>}
            </button>
            {sendResult?.error && <span className="text-sm text-red-700">{sendResult.error}</span>}
          </div>
        </form>
      </section>
    </div>
  );
};

export default AdminWaitlist;
