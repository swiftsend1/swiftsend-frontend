import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { BackLink, Button, Card, Choice, ErrorBox, Field, Loading } from '../components/ui';
import { countryOf } from '../data/countries';
import { ApiError, errorMessage } from '../lib/api';
import { localExample, toInternational } from '../lib/format';
import { useResource } from '../lib/useResource';
import { addPaymentSource, listPaymentMethods } from '../services/swiftsend';

/** Save how you pay for transfers; each payment is still approved by you. */
const AddPaymentSource = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const country = countryOf(user.countryCode);
  const methods = useResource(() => listPaymentMethods(country.code, 'collect'));
  const [methodId, setMethodId] = useState(null);
  const [phone, setPhone] = useState(user.phone ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [fieldError, setFieldError] = useState(null);
  const list = methods.data ?? [];
  const method = list.find((m) => m.id === methodId) ?? (list.length === 1 ? list[0] : undefined);
  const mobile = method?.type === 'mobile_money';

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setFieldError(null);
    try {
      await addPaymentSource({ methodId: method.id, phone: mobile ? toInternational(phone, country) : undefined });
      navigate('/linked-accounts', { replace: true });
    } catch (e) {
      setFieldError(e instanceof ApiError ? e.issue('phone') : null);
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <BackLink to="/linked-accounts" label="Linked accounts" />
      <h2 className="ss-title text-2xl font-black">Add an account to pay from</h2>
      <Card>
        <form onSubmit={save} className="space-y-5">
          <p className="ss-copy text-sm">You pay for transfers from {country.name}. Saving an account skips retyping it; you still approve each payment.</p>
          {methods.loading ? <Loading /> : list.length === 0 ? (
            <ErrorBox>{methods.error ?? `Paying from ${country.name} isn’t available yet.`}</ErrorBox>
          ) : (
            <Choice label="Pay with" options={list.map((m) => ({ value: m.id, label: m.name }))} value={method?.id} onChange={setMethodId} placeholder="Search for the bank you pay from" />
          )}
          {mobile && <Field id="source-phone" label="Mobile money number" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={localExample(country)} error={fieldError} />}
          <ErrorBox>{error}</ErrorBox>
          <Button type="submit" busy={busy} disabled={!method || (mobile && !phone.trim())} className="w-full">Save</Button>
        </form>
      </Card>
    </div>
  );
};

export default AddPaymentSource;
