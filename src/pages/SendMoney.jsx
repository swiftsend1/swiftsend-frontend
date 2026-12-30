import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import RateLock from '../components/RateLock';
import { BackLink, Button, Card, ErrorBox, Field, Flag, Loading, Rows } from '../components/ui';
import { countryOf } from '../data/countries';
import { ApiError, errorMessage, newIdempotencyKey } from '../lib/api';
import { formatMinor, money, parseAmount } from '../lib/money';
import { useQuote } from '../lib/useQuote';
import { createTransfer, TRANSFER_REASONS } from '../services/swiftsend';
import RecipientStep from './send/RecipientStep';

const STEPS = ['amount', 'recipient', 'reason', 'review'];
const STEP_LABELS = { amount: 'Amount', recipient: 'Recipient', reason: 'Reason', review: 'Review' };

/** Send money: where and how much, who gets it, why, then review and send. */
const SendMoney = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user, catalog } = useAuth();
  const from = countryOf(user.countryCode);
  const corridors = catalog?.corridors.filter((c) => c.from === from.code) ?? [];

  const [step, setStep] = useState('amount');
  const [to, setTo] = useState(params.get('to'));
  const [text, setText] = useState(() => (Number(params.get('amount')) > 0 ? formatMinor(Number(params.get('amount'))) : ''));
  const [recipient, setRecipient] = useState(null);
  const [reason, setReason] = useState(null);
  const [idempotencyKey, setIdempotencyKey] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const corridor = corridors.find((c) => c.to === to && c.available) ?? corridors.find((c) => c.available) ?? null;
  const destination = countryOf(corridor?.to);
  const amount = parseAmount(text);
  const amountError =
    text.trim() === '' || !corridor
      ? null
      : amount === null
        ? 'Enter an amount like 2000 or 2000.50.'
        : amount < corridor.minAmount
          ? `The smallest amount you can send is ${money(from.currency, corridor.minAmount)}.`
          : amount > corridor.maxAmount
            ? `The most you can send at once is ${money(from.currency, corridor.maxAmount)}.`
            : null;
  const lock = useQuote(from.code, corridor?.to, amount, step !== 'amount' && !!corridor && !!amount);
  const quote = lock.quote;
  const index = STEPS.indexOf(step);

  const back = () => {
    setError(null);
    setStep(STEPS[index - 1]);
  };

  const send = async () => {
    if (!quote || !recipient || !reason) return;
    setSending(true);
    setError(null);
    try {
      // Same key on a retry, so a lost response can't create a second transfer.
      const key = idempotencyKey ?? newIdempotencyKey();
      setIdempotencyKey(key);
      const created = await createTransfer({ quoteId: quote.id, recipientId: recipient.id, reason }, key);
      navigate(`/transfers/${created.id}/pay`, { replace: true });
    } catch (e) {
      if (e instanceof ApiError && (e.code === 'quote_used' || e.code === 'quote_expired')) {
        setIdempotencyKey(null);
        await lock.refresh();
        setError('The rate changed. Check the new amounts and press Send again.');
      } else {
        setError(errorMessage(e));
      }
    } finally {
      setSending(false);
    }
  };

  if (!catalog) return <Loading />;
  if (!corridors.some((c) => c.available)) {
    return <Card className="mx-auto max-w-2xl"><p className="text-sm font-bold">Sending from {from.name} isn’t open yet.</p></Card>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <ol className="grid grid-cols-4 gap-2" aria-label="Steps">
        {STEPS.map((s, i) => (
          <li key={s} className="flex items-center gap-2 text-xs font-bold" style={{ color: i <= index ? 'var(--text)' : 'var(--muted)' }} aria-current={s === step ? 'step' : undefined}>
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px]" style={i < index ? { background: 'var(--accent)', color: '#17140c' } : i === index ? { border: '2px solid var(--accent)' } : { border: '1px solid var(--border)' }}>
              {i < index ? <Check size={12} strokeWidth={3} /> : i + 1}
            </span>
            <span className="hidden sm:inline">{STEP_LABELS[s]}</span>
          </li>
        ))}
      </ol>

      <Card className="space-y-5">
        {index > 0 && <BackLink onClick={back} />}

        {step === 'amount' && (
          <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); if (amount && !amountError) setStep('recipient'); }}>
            <div>
              <h3 className="mb-3 text-sm font-extrabold">Where are you sending money?</h3>
              <div className="space-y-2" role="radiogroup">
                {corridors.map((c) => {
                  const country = countryOf(c.to);
                  const on = corridor?.to === c.to;
                  return (
                    <button key={c.to} type="button" role="radio" aria-checked={on} disabled={!c.available} onClick={() => setTo(c.to)} className="ss-press flex w-full items-center gap-3 rounded-2xl border p-3 text-left disabled:opacity-50" style={{ borderColor: on ? 'var(--accent)' : 'var(--border)', background: on ? 'var(--accent-soft)' : 'var(--surface)' }}>
                      <Flag country={country} size={32} />
                      <span className="flex-1"><b className="block text-sm">{country.name}</b><span className="ss-copy text-xs">{c.available ? (c.indicativeRate ? `1 ${from.currencyLabel} = ${c.indicativeRate} ${country.currencyLabel}` : 'Rate unavailable') : 'Can’t receive money yet'}</span></span>
                    </button>
                  );
                })}
              </div>
            </div>
            <Field id="send-amount" label={`Amount you send, in ${from.currency}`} inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} onBlur={() => amount && setText(formatMinor(amount))} suffix={from.currencyLabel} error={amountError} placeholder="0.00" />
            {corridor && amount && !amountError && corridor.indicativeRate && (
              <p className="ss-copy text-sm">They get about <b style={{ color: 'var(--text)' }}>{money(destination.currency, Math.round(amount * Number(corridor.indicativeRate)))}</b>. Fee {money(from.currency, corridor.feeAmount)}.</p>
            )}
            <Button type="submit" disabled={!amount || !!amountError} className="w-full">Continue <ArrowRight size={16} /></Button>
          </form>
        )}

        {step === 'recipient' && (
          <>
            <h3 className="text-lg font-black">Who in {destination.name} gets {quote ? money(destination.currency, quote.targetAmount) : 'the money'}?</h3>
            <RecipientStep destination={destination} quote={quote} handle={params.get('handle')} onChoose={(r) => { setRecipient(r); setStep('reason'); }} />
          </>
        )}

        {step === 'reason' && (
          <>
            <h3 className="text-lg font-black">Why are you sending money?</h3>
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
              {TRANSFER_REASONS.map((r) => (
                <button key={r.value} type="button" role="radio" aria-checked={reason === r.value} onClick={() => { setReason(r.value); setStep('review'); }} className="ss-press rounded-xl border px-4 py-3 text-left text-sm font-bold" style={reason === r.value ? { borderColor: 'var(--accent)', background: 'var(--accent-soft)' } : { borderColor: 'var(--border)' }}>{r.label}</button>
              ))}
            </div>
          </>
        )}

        {step === 'review' && (
          <>
            <h3 className="text-lg font-black">Check the details before sending</h3>
            <div className="rounded-2xl p-5 text-center" style={{ background: 'var(--surface-muted)' }}>
              <p className="ss-copy text-xs font-bold">You send</p>
              <p className="text-3xl font-black">{money(from.currency, amount)}</p>
              <p className="ss-copy mt-3 text-xs font-bold">{recipient?.name} gets</p>
              <p className="text-2xl font-black" style={{ color: 'var(--accent-strong)' }}>{quote ? money(destination.currency, quote.targetAmount) : '…'}</p>
            </div>
            <Rows rows={[
              ['Recipient', recipient?.name],
              recipient?.paidTo && ['Paid into', recipient.paidTo],
              ['From', from.name],
              ['To', destination.name],
              ['Reason', TRANSFER_REASONS.find((r) => r.value === reason)?.label],
              ['SwiftSend fee', quote ? money(from.currency, quote.feeAmount) : '…'],
              ['Total you pay', quote ? money(from.currency, quote.totalAmount) : '…'],
            ]} />
            <RateLock lock={lock} />
            <p className="ss-copy text-xs leading-5">
              Press Send, then pay. Your payment provider may add a small charge; you’ll see the exact amount before you pay.{' '}
              {recipient?.paidTo
                ? `We pay it into ${recipient.name}'s ${recipient.paidTo} as soon as your payment arrives. If it can't be paid in, you get it all back.`
                : `If ${recipient?.name ?? 'your recipient'} doesn't withdraw the money within 7 days, you can get it back.`}
            </p>
            <ErrorBox>{error}</ErrorBox>
            <Button onClick={send} busy={sending} disabled={!lock.valid || !recipient || !reason} className="w-full">Send {quote ? money(from.currency, quote.totalAmount) : ''}</Button>
          </>
        )}
      </Card>
    </div>
  );
};

export default SendMoney;
