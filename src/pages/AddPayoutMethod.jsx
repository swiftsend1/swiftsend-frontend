import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BadgeCheck, LoaderCircle } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { BackLink, Button, Card, Choice, ErrorBox, Field, Flag, Loading } from '../components/ui';
import { COUNTRY_LIST, countryOf, MOBILE_MONEY_MAX } from '../data/countries';
import { ApiError, errorMessage } from '../lib/api';
import { localExample, toInternational } from '../lib/format';
import { money } from '../lib/money';
import { useResource } from '../lib/useResource';
import { addPayoutMethod, listPaymentMethods, resolveAccount } from '../services/swiftsend';

/** Save a bank or mobile money account to receive money in. */
const AddPayoutMethod = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [countryCode, setCountryCode] = useState(user.countryCode);
  const country = countryOf(countryCode);
  const methods = useResource(() => listPaymentMethods(country.code, 'payout'), { key: country.code });
  const [methodId, setMethodId] = useState(null);
  const [account, setAccount] = useState('');
  const [accountName, setAccountName] = useState(user.name);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [fieldError, setFieldError] = useState(null);
  const [lookup, setLookup] = useState(null);

  const list = methods.data ?? [];
  const method = list.find((m) => m.id === methodId);
  const types = new Set(list.map((m) => m.type));
  const label = types.size === 1 && types.has('bank') ? 'Bank' : types.size === 1 && types.has('mobile_money') ? 'Mobile money' : 'Bank or mobile money';
  const mobile = method?.type === 'mobile_money';
  const cap = mobile ? MOBILE_MONEY_MAX[country.currency] : undefined;

  // Nigerian banks answer name enquiries: fill in the holder's name.
  const nuban = account.replace(/\D/g, '');
  const canLookUp = country.code === 'NG' && method?.type === 'bank' && nuban.length === 10;
  const key = `${method?.id}:${nuban}`;
  const checking = canLookUp && lookup?.key !== key;
  useEffect(() => {
    if (!canLookUp) return undefined;
    let current = true;
    resolveAccount({ countryCode: country.code, methodId: method.id, account: nuban })
      .then((r) => {
        if (!current) return;
        setLookup({ key, name: r.accountName });
        if (r.accountName) setAccountName(r.accountName);
      })
      .catch(() => current && setLookup({ key, name: null }));
    return () => { current = false; };
  }, [canLookUp, country.code, method, nuban, key]);
  const found = canLookUp && !checking ? lookup?.name : null;

  const save = async (event) => {
    event.preventDefault();
    if (!method) return;
    setBusy(true);
    setError(null);
    setFieldError(null);
    try {
      await addPayoutMethod({
        countryCode: country.code,
        methodId: method.id,
        account: mobile ? toInternational(account, country) : account.replace(/[\s-]/g, ''),
        accountName: accountName.trim(),
      });
      navigate('/linked-accounts', { replace: true });
    } catch (e) {
      setFieldError(e instanceof ApiError ? e.issue('account') : null);
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <BackLink to="/linked-accounts" label="Linked accounts" />
      <h2 className="ss-title text-2xl font-black">Add an account to receive into</h2>
      <Card>
        <form onSubmit={save} className="space-y-5">
          <div>
            <label htmlFor="payout-country" className="mb-2 block text-xs font-bold">Country</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2"><Flag country={country} size={20} /></span>
              <select id="payout-country" value={countryCode} onChange={(e) => { setCountryCode(e.target.value); setMethodId(null); setAccount(''); }} className="ss-input min-h-12 pl-11 text-sm">
                {COUNTRY_LIST.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
              </select>
            </div>
          </div>
          {methods.loading ? <Loading /> : list.length === 0 ? (
            <ErrorBox>{methods.error ?? `Paying out to ${country.name} isn’t available yet.`}</ErrorBox>
          ) : (
            <Choice label={label} options={list.map((m) => ({ value: m.id, label: m.name }))} value={methodId} onChange={setMethodId} placeholder="Search banks" />
          )}
          {method && (
            <>
              <div>
                <Field id="payout-account" label={mobile ? 'Phone number' : 'Account number'} type={mobile ? 'tel' : 'text'} inputMode={mobile ? 'tel' : 'numeric'} required value={account} onChange={(e) => setAccount(e.target.value)} placeholder={mobile ? localExample(country) : undefined} error={fieldError} hint={cap !== undefined ? `Mobile money takes at most ${money(country.currency, cap)} per payment.` : undefined} />
                {checking && <p className="ss-copy mt-2 flex items-center gap-2 text-xs"><LoaderCircle size={13} className="animate-spin" /> Checking with {method.name}…</p>}
                {found && <p className="mt-2 flex items-center gap-2 text-xs font-bold text-emerald-600"><BadgeCheck size={15} /> {found}</p>}
              </div>
              <Field id="payout-name" label="Name on the account" required value={accountName} onChange={(e) => setAccountName(e.target.value)} readOnly={!!found} />
            </>
          )}
          <ErrorBox>{error}</ErrorBox>
          <Button type="submit" busy={busy} disabled={!method || !account.trim() || !accountName.trim()} className="w-full">Save account</Button>
        </form>
      </Card>
    </div>
  );
};

export default AddPayoutMethod;
