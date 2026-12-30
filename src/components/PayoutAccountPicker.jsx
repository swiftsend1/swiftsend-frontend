import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { countryOfCurrency } from '../data/countries';
import { payoutBlocker } from '../lib/accounts';
import { useResource } from '../lib/useResource';
import { listPayoutMethods } from '../services/swiftsend';
import { ErrorBox, Loading } from './ui';

/** The user's payout accounts in one currency, to choose where money goes. */
const PayoutAccountPicker = ({ currency, amount, selected, onSelect }) => {
  const { data, error, loading } = useResource(listPayoutMethods);
  const accounts = (data ?? []).filter((m) => m.currency === currency);
  const country = countryOfCurrency(currency);

  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-xs font-bold">Send it to</legend>
      <ErrorBox>{error}</ErrorBox>
      {loading && <Loading />}
      {accounts.map((m) => {
        const blocker = payoutBlocker(m, amount);
        const on = selected === m.id;
        return (
          <button key={m.id} type="button" role="radio" aria-checked={on} disabled={!!blocker} onClick={() => onSelect(m.id)} className="ss-press flex w-full flex-col items-start rounded-2xl border p-3 text-left disabled:opacity-50" style={{ borderColor: on ? 'var(--accent)' : 'var(--border)', background: on ? 'var(--accent-soft)' : 'var(--surface)' }}>
            <b className="text-sm">{m.methodName} · {m.accountHint}</b>
            <span className="ss-copy text-xs">{blocker ?? m.accountName}</span>
          </button>
        );
      })}
      {!loading && accounts.length === 0 && (
        <p className="ss-copy text-sm">You haven’t added a {country?.name ?? currency} account to receive money into yet.</p>
      )}
      <Link to="/linked-accounts/payout/new" className="inline-flex items-center gap-1.5 text-sm font-black" style={{ color: 'var(--accent-strong)' }}>
        <Plus size={15} /> Add an account
      </Link>
    </fieldset>
  );
};

PayoutAccountPicker.propTypes = {
  currency: PropTypes.string.isRequired,
  amount: PropTypes.number.isRequired,
  selected: PropTypes.string,
  onSelect: PropTypes.func.isRequired,
};

export default PayoutAccountPicker;
