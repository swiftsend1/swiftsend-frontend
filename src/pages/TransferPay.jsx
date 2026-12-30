import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { FlaskConical, LoaderCircle } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import PhonePrompt from '../components/PhonePrompt';
import { BackLink, Button, Card, Choice, ErrorBox, Field, Loading, Notice } from '../components/ui';
import { countryOfCurrency } from '../data/countries';
import { errorMessage } from '../lib/api';
import { localExample, toInternational } from '../lib/format';
import { money } from '../lib/money';
import { useResource } from '../lib/useResource';
import {
  addPaymentSource,
  getTransfer,
  listPaymentMethods,
  listPaymentSources,
  payTransfer,
  simulatePayment,
  submitPaymentOtp,
} from '../services/swiftsend';

const NEXT_ACTION = {
  ENTER_PIN: 'Check your phone: a payment request is waiting. Enter your PIN to approve it.',
  ENTER_OTP: 'Enter the code your payment provider sent you.',
  CONFIRM_QUOTE: 'Confirming the amount with your payment provider…',
};
const TEST_NEXT_ACTION = {
  ENTER_PIN: 'Test mode: no payment request is sent to your phone. Press “Test mode: mark as paid” below to continue.',
  ENTER_OTP: 'Test mode: no code is sent. Press “Test mode: mark as paid” below to continue.',
};

const isAwaiting = (t) => t.status === 'pending' && (t.payment?.status === 'awaiting_payment' || t.payment?.status === 'initiated');

/** Pay for a transfer: choose how, then approve it with the payment provider. */
const TransferPay = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: transfer, error, setData } = useResource(() => getTransfer(id), { key: id, poll: { ms: 4000, while: isAwaiting } });

  if (!transfer) return error ? <ErrorBox>{error}</ErrorBox> : <Loading />;
  if (transfer.status !== 'pending') return <Navigate to={`/transfers/${transfer.id}`} replace />;
  const payment = transfer.payment;
  const awaiting = isAwaiting(transfer);
  const due = awaiting && payment?.amountDue ? payment.amountDue : transfer.totalAmount;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <BackLink to={`/transfers/${transfer.id}`} label="Transfer details" />
      <Card className="text-center">
        <p className="ss-copy text-sm">Sending {money(transfer.targetCurrency, transfer.targetAmount)} to {transfer.recipient.name}</p>
        <p className="mt-1 text-3xl font-black">{money(transfer.sourceCurrency, due)}</p>
        {awaiting && payment?.amountDue > transfer.totalAmount && (
          <p className="ss-copy mt-1 text-xs">Includes {money(transfer.sourceCurrency, payment.amountDue - transfer.totalAmount)} charged by the payment provider.</p>
        )}
      </Card>
      <Card>
        {awaiting && payment ? <Awaiting transfer={transfer} onUpdate={setData} /> : <ChooseMethod transfer={transfer} defaultPhone={user.phone ?? ''} onUpdate={setData} />}
      </Card>
    </div>
  );
};

const ChooseMethod = ({ transfer, defaultPhone, onUpdate }) => {
  const country = countryOfCurrency(transfer.sourceCurrency);
  const methods = useResource(() => (country ? listPaymentMethods(country.code, 'collect') : Promise.resolve([])));
  const sources = useResource(listPaymentSources);
  const saved = (sources.data ?? []).filter((s) => s.currency === transfer.sourceCurrency);
  const [picked, setPicked] = useState(null);
  const [phone, setPhone] = useState(defaultPhone);
  const [save, setSave] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const list = methods.data ?? [];
  const fallback = saved[0] ? `source:${(saved.find((s) => s.isDefault) ?? saved[0]).id}` : list.length === 1 ? `method:${list[0].id}` : null;
  const choice = picked ?? (sources.loading && !sources.data ? null : fallback);
  const [kind, choiceId] = choice?.split(':') ?? [];
  const source = kind === 'source' ? saved.find((s) => s.id === choiceId) : undefined;
  const method = kind === 'method' ? list.find((m) => m.id === choiceId) : undefined;
  const needsPhone = method?.type === 'mobile_money';
  const previousFailure = transfer.payment?.status === 'failed' ? transfer.payment.failureReason : null;

  const pay = async () => {
    setBusy(true);
    setError(null);
    try {
      if (source) {
        onUpdate(await payTransfer(transfer.id, { sourceId: source.id }));
      } else if (method) {
        const number = needsPhone && country ? toInternational(phone, country) : undefined;
        if (save) await addPaymentSource({ methodId: method.id, phone: number });
        onUpdate(await payTransfer(transfer.id, { methodId: method.id, phone: number }));
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (methods.loading) return <Loading />;
  return (
    <div className="space-y-5">
      {previousFailure && <ErrorBox>Your last payment didn’t go through: {previousFailure}</ErrorBox>}
      <ErrorBox>{methods.error}</ErrorBox>
      {list.length === 0 && !methods.error && <p className="text-sm">There’s no way to pay from {country?.name ?? 'your country'} right now.</p>}
      {saved.length > 0 && (
        <Choice label="Pay with a saved account" options={saved.map((s) => ({ value: `source:${s.id}`, label: `${s.methodName}${s.accountHint ? ` ${s.accountHint}` : ''}${s.isDefault ? ' · Default' : ''}` }))} value={choice} onChange={setPicked} />
      )}
      {list.length > 0 && (
        <Choice label={saved.length > 0 ? 'Or pay another way' : 'Pay with'} options={list.map((m) => ({ value: `method:${m.id}`, label: m.name }))} value={choice} onChange={setPicked} placeholder="Search for the bank you pay from" />
      )}
      {needsPhone && (
        <Field id="pay-phone" label="Mobile money number" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} onBlur={() => country && setPhone((p) => toInternational(p, country))} placeholder={country ? localExample(country) : undefined} />
      )}
      {method && (
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} className="h-4 w-4 accent-[#e4b638]" /> Save this for next time
        </label>
      )}
      {(source?.type === 'mobile_money' || needsPhone) && <p className="ss-copy text-xs">You’ll get a request on your phone to approve the payment with your PIN.</p>}
      <ErrorBox>{error}</ErrorBox>
      <Button onClick={pay} busy={busy} disabled={(!source && !method) || (needsPhone && !phone.trim())} className="w-full">Pay now</Button>
    </div>
  );
};
ChooseMethod.propTypes = { transfer: PropTypes.object.isRequired, defaultPhone: PropTypes.string, onUpdate: PropTypes.func.isRequired };

function instructionFields(value) {
  if (!value || typeof value !== 'object') return [];
  const humanize = (key) => {
    const words = key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').toLowerCase();
    return words.charAt(0).toUpperCase() + words.slice(1);
  };
  return Object.entries(value).filter(([, v]) => typeof v === 'string' || typeof v === 'number').map(([k, v]) => [humanize(k), String(v)]);
}

const Awaiting = ({ transfer, onUpdate }) => {
  const { catalog } = useAuth();
  const testMode = catalog?.testMode ?? false;
  const payment = transfer.payment;
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const message = typeof payment.instructions?.message === 'string' ? payment.instructions.message : null;
  const details = instructionFields(payment.instructions?.paymentInstructions);

  useEffect(() => setError(null), [payment.status]);

  const run = async (action) => {
    setBusy(true);
    setError(null);
    try {
      onUpdate(await action());
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <LoaderCircle size={20} className="mt-0.5 shrink-0 animate-spin" style={{ color: 'var(--accent-strong)' }} />
        <p className="text-sm font-semibold">{(payment.nextAction && ((testMode && TEST_NEXT_ACTION[payment.nextAction]) || NEXT_ACTION[payment.nextAction])) ?? 'Waiting for your payment…'}</p>
      </div>
      {payment.nextAction === 'ENTER_PIN' && (
        <PhonePrompt
          amount={money(transfer.sourceCurrency, payment.amountDue ?? transfer.totalAmount)}
          caption={testMode ? 'With real payments, this pops up on your phone.' : 'Look for this on your phone, then enter your PIN.'}
        />
      )}
      {(message || details.length > 0) && (
        <div className="space-y-2 rounded-2xl border p-4 text-sm" style={{ borderColor: 'var(--border)' }}>
          <b>How to pay</b>
          {message && <p className="ss-copy">{message}</p>}
          {details.map(([label, value]) => <p key={label}>{label}: <b>{value}</b></p>)}
        </div>
      )}
      {payment.nextAction === 'ENTER_OTP' && (
        <form onSubmit={(e) => { e.preventDefault(); run(() => submitPaymentOtp(transfer.id, otp)); }} className="space-y-3">
          <Field id="pay-otp" label="Code" inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 8))} />
          <Button type="submit" busy={busy} disabled={otp.length < 4} className="w-full">Submit code</Button>
        </form>
      )}
      <p className="ss-copy text-xs">This page updates by itself once your payment arrives. You can leave and come back.</p>
      <ErrorBox>{error}</ErrorBox>
      {testMode && (
        <>
          <Notice icon={FlaskConical}>Payments are in test mode: no real money moves.</Notice>
          <Button variant="secondary" busy={busy} onClick={() => run(() => simulatePayment(transfer.id))} className="w-full">Test mode: mark as paid</Button>
        </>
      )}
    </div>
  );
};
Awaiting.propTypes = { transfer: PropTypes.object.isRequired, onUpdate: PropTypes.func.isRequired };

export default TransferPay;
