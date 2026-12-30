import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { BadgeCheck, Building2, LoaderCircle, Search, Smartphone, UserRound } from 'lucide-react';
import { Button, Choice, ErrorBox, Field, Loading } from '../../components/ui';
import { MOBILE_MONEY_MAX } from '../../data/countries';
import { ApiError, errorMessage } from '../../lib/api';
import { localExample, toInternational } from '../../lib/format';
import { money } from '../../lib/money';
import { useResource } from '../../lib/useResource';
import {
  addBankAccountRecipient,
  addMobileMoneyRecipient,
  addSwiftsendRecipient,
  listPaymentMethods,
  listRecipients,
  resolveAccount,
  searchUsers,
} from '../../services/swiftsend';
import { paidToOf } from '../../lib/accounts';

const toChoice = (r) => ({ id: r.id, name: r.fullName, paidTo: paidToOf(r) });

/** Pick who gets the money: someone saved, a new number or account, or a SwiftSend user. */
const RecipientStep = ({ destination, quote, handle, onChoose }) => {
  const saved = useResource(listRecipients);
  const bankOnly = destination.code === 'NG';
  const [tab, setTab] = useState(handle ? 'user' : bankOnly ? 'bank' : 'mobile');

  const eligible = (saved.data ?? []).filter((r) => r.countryCode === destination.code && r.type !== 'bank');
  const cap = MOBILE_MONEY_MAX[destination.currency];
  const overCap = (r) => r.type === 'mobile_money' && cap !== undefined && quote && quote.targetAmount > cap;

  const tabs = [
    bankOnly
      ? { id: 'bank', label: 'Bank account', icon: Building2 }
      : { id: 'mobile', label: 'Mobile money', icon: Smartphone },
    { id: 'user', label: 'SwiftSend user', icon: UserRound },
  ];

  return (
    <div className="space-y-6">
      {saved.loading ? (
        <Loading />
      ) : eligible.length > 0 ? (
        <section>
          <h3 className="mb-3 text-sm font-extrabold">Sent to before</h3>
          <ul className="space-y-2">
            {eligible.map((r) => (
              <li key={r.id}>
                <button type="button" disabled={overCap(r)} onClick={() => onChoose(toChoice(r))} className="ss-press ss-surface flex w-full items-center gap-3 rounded-2xl p-3 text-left disabled:opacity-50">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-black" style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}>{r.fullName.charAt(0).toUpperCase()}</span>
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-sm">{r.fullName}</b>
                    <span className="ss-copy block truncate text-xs">{paidToOf(r) ?? `@${r.handle} · withdraws in SwiftSend`}</span>
                  </span>
                  <span className="text-sm font-black" style={{ color: 'var(--accent-strong)' }}>Send</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <ErrorBox>{saved.error}</ErrorBox>

      <section>
        <h3 className="mb-3 text-sm font-extrabold">{eligible.length > 0 ? 'Or someone new' : 'Who are you sending to?'}</h3>
        <div className="mb-4 grid grid-cols-2 gap-2" role="tablist">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className="ss-pill flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold" style={tab === id ? { borderColor: 'var(--accent)', background: 'var(--accent-soft)' } : { borderColor: 'var(--border)', background: 'var(--surface)' }}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>
        {tab === 'mobile' && <MobileMoneyForm destination={destination} quote={quote} onChoose={onChoose} />}
        {tab === 'bank' && <BankAccountForm destination={destination} onChoose={onChoose} />}
        {tab === 'user' && <SwiftsendSearch destination={destination} saved={saved.data ?? []} initialQuery={handle ? `@${handle}` : ''} onChoose={onChoose} />}
      </section>
    </div>
  );
};

RecipientStep.propTypes = { destination: PropTypes.object.isRequired, quote: PropTypes.object, handle: PropTypes.string, onChoose: PropTypes.func.isRequired };

/** Reuses an already-saved recipient when the API says it exists. */
async function findExisting(type, methodName, last4) {
  const fresh = await listRecipients().catch(() => []);
  return fresh.find((r) => r.type === type && r.methodName === methodName && r.accountHint?.endsWith(last4));
}

const MobileMoneyForm = ({ destination, quote, onChoose }) => {
  const methods = useResource(() => listPaymentMethods(destination.code, 'payout'), { key: destination.code });
  const services = (methods.data ?? []).filter((m) => m.type === 'mobile_money');
  const [methodId, setMethodId] = useState(null);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [issues, setIssues] = useState({});
  const service = services.find((m) => m.id === methodId) ?? (services.length === 1 ? services[0] : undefined);
  const cap = MOBILE_MONEY_MAX[destination.currency];
  const overCap = cap !== undefined && quote && quote.targetAmount > cap;

  const submit = async (event) => {
    event.preventDefault();
    if (!service) return;
    setBusy(true);
    setError(null);
    setIssues({});
    const number = toInternational(phone, destination);
    setPhone(number);
    try {
      onChoose(toChoice(await addMobileMoneyRecipient({ fullName: name.trim(), countryCode: destination.code, methodId: service.id, phone: number })));
    } catch (e) {
      if (e instanceof ApiError && e.code === 'recipient_exists') {
        const match = await findExisting('mobile_money', service.name, number.slice(-4));
        if (match) return onChoose(toChoice(match));
      }
      if (e instanceof ApiError) setIssues({ phone: e.issue('phone'), fullName: e.issue('fullName') });
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (methods.loading) return <Loading />;
  if (services.length === 0) return <ErrorBox>{methods.error ?? `Mobile money payouts to ${destination.name} aren’t available yet.`}</ErrorBox>;
  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="ss-copy text-sm">We pay it straight into their mobile money as soon as your payment arrives, and text them. They don’t need SwiftSend.</p>
      {overCap && <ErrorBox>Mobile money takes at most {money(destination.currency, cap)}. Go back and send less.</ErrorBox>}
      <Choice label="Their mobile money" options={services.map((m) => ({ value: m.id, label: m.name }))} value={service?.id} onChange={setMethodId} />
      <Field id="mm-phone" label="Their phone number" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={localExample(destination)} error={issues.phone} />
      <Field id="mm-name" label="Their full name" required value={name} onChange={(e) => setName(e.target.value)} hint="As registered with their mobile money." error={issues.fullName} />
      <ErrorBox>{error}</ErrorBox>
      <Button type="submit" busy={busy} disabled={!service || !phone.trim() || !name.trim() || overCap} className="w-full">Continue</Button>
    </form>
  );
};
MobileMoneyForm.propTypes = { destination: PropTypes.object.isRequired, quote: PropTypes.object, onChoose: PropTypes.func.isRequired };

/** Nigerian account numbers (NUBAN) are 10 digits. */
const ACCOUNT_DIGITS = 10;

const BankAccountForm = ({ destination, onChoose }) => {
  const methods = useResource(() => listPaymentMethods(destination.code, 'payout'), { key: destination.code });
  const banks = (methods.data ?? []).filter((m) => m.type === 'bank');
  const [methodId, setMethodId] = useState(null);
  const [account, setAccount] = useState('');
  const [name, setName] = useState('');
  const [lookup, setLookup] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const bank = banks.find((m) => m.id === methodId);
  const complete = account.length === ACCOUNT_DIGITS;
  const key = `${bank?.id}:${account}`;
  const result = lookup?.key === key ? lookup : null;
  const checking = !!bank && complete && !result;

  useEffect(() => {
    if (!bank || !complete) return undefined;
    let current = true;
    resolveAccount({ countryCode: destination.code, methodId: bank.id, account })
      .then((r) => current && setLookup({ key, supported: r.supported, name: r.accountName }))
      .catch(() => current && setLookup({ key, supported: false, name: null, failed: true }));
    return () => { current = false; };
  }, [bank, complete, destination.code, account, key]);

  // Where the bank confirms names, only a confirmed account can be paid.
  const confirmed = result?.supported ? result.name : null;
  const needsName = !!result && !result.supported;
  const ready = !!bank && complete && !!result && (confirmed ? true : needsName && !!name.trim());

  const submit = async (event) => {
    event.preventDefault();
    if (!ready) return;
    setBusy(true);
    setError(null);
    try {
      onChoose(toChoice(await addBankAccountRecipient({ fullName: confirmed ?? name.trim(), countryCode: destination.code, methodId: bank.id, account })));
    } catch (e) {
      if (e instanceof ApiError && e.code === 'recipient_exists') {
        const match = await findExisting('bank_account', bank.name, account.slice(-4));
        if (match) return onChoose(toChoice(match));
      }
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (methods.loading) return <Loading />;
  if (banks.length === 0) return <ErrorBox>{methods.error ?? `Bank payouts to ${destination.name} aren’t available yet.`}</ErrorBox>;
  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="ss-copy text-sm">We check the account with their bank, then pay it straight in as soon as your payment arrives.</p>
      <Choice label="Their bank" options={banks.map((m) => ({ value: m.id, label: m.name }))} value={methodId} onChange={setMethodId} placeholder="Search banks, e.g. GTBank or OPay" />
      {bank && (
        <div>
          <Field id="bank-account" label="Their account number" inputMode="numeric" required value={account} onChange={(e) => setAccount(e.target.value.replace(/\D/g, '').slice(0, ACCOUNT_DIGITS))} placeholder="10 digits" />
          {checking && <p className="ss-copy mt-2 flex items-center gap-2 text-xs"><LoaderCircle size={13} className="animate-spin" /> Checking with {bank.name}…</p>}
          {confirmed && (
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-emerald-400 p-3">
              <BadgeCheck size={20} className="text-emerald-500" />
              <div><b className="block text-sm">{confirmed}</b><span className="ss-copy text-xs">Confirmed by {bank.name}. Make sure this is who you mean to pay.</span></div>
            </div>
          )}
          {result?.supported && !confirmed && <p className="mt-2 text-xs font-bold text-red-600">{bank.name} doesn’t have an account with that number.</p>}
          {result?.failed && <p className="ss-copy mt-2 text-xs">We couldn’t reach the bank to check the name.</p>}
        </div>
      )}
      {needsName && <Field id="bank-name" label="Their full name" required value={name} onChange={(e) => setName(e.target.value)} />}
      <ErrorBox>{error}</ErrorBox>
      <Button type="submit" busy={busy} disabled={!ready} className="w-full">{confirmed ? `Pay ${confirmed.split(' ')[0]}` : 'Continue'}</Button>
    </form>
  );
};
BankAccountForm.propTypes = { destination: PropTypes.object.isRequired, onChoose: PropTypes.func.isRequired };

const SwiftsendSearch = ({ destination, saved, initialQuery = '', onChoose }) => {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const q = query.trim().replace(/^@/, '');

  useEffect(() => {
    if (q.length < 2) return undefined;
    let current = true;
    const id = setTimeout(() => {
      searchUsers(q)
        .then((users) => current && setResults({ q, users: users.filter((u) => u.countryCode === destination.code) }))
        .catch((e) => current && setError(errorMessage(e)));
    }, 250);
    return () => { current = false; clearTimeout(id); };
  }, [q, destination.code]);

  const choose = async (user) => {
    setBusyId(user.id);
    setError(null);
    try {
      const existing = saved.find((r) => r.userId === user.id);
      const recipient = existing ?? (await addSwiftsendRecipient(user.id));
      onChoose({ id: recipient.id, name: recipient.fullName });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusyId(null);
    }
  };

  const shown = results?.q === q ? results.users : null;
  return (
    <div className="space-y-3">
      <p className="ss-copy text-sm">They get it in their SwiftSend account and withdraw it to their own mobile money or bank. If they don’t within 7 days, you can get it back.</p>
      <label className="relative block">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or @username" className="ss-input min-h-12 pl-9 text-sm" aria-label="Search SwiftSend users" />
      </label>
      <ErrorBox>{error}</ErrorBox>
      {q.length >= 2 && !shown && <Loading label="Searching…" />}
      {shown && shown.length === 0 && <p className="ss-copy text-sm">Nobody in {destination.name} matches “{q}”.</p>}
      {shown && shown.length > 0 && (
        <ul className="space-y-2">
          {shown.map((u) => (
            <li key={u.id} className="ss-surface flex items-center gap-3 rounded-2xl p-3">
              <span className="min-w-0 flex-1"><b className="block truncate text-sm">{u.name}</b><span className="ss-copy text-xs">@{u.handle}</span></span>
              <Button variant="secondary" busy={busyId === u.id} onClick={() => choose(u)} className="min-h-10 px-4 py-2">Send</Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
SwiftsendSearch.propTypes = { destination: PropTypes.object.isRequired, saved: PropTypes.array.isRequired, initialQuery: PropTypes.string, onChoose: PropTypes.func.isRequired };

export default RecipientStep;
