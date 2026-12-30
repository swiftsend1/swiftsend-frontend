import { api } from '../lib/api';

/** SwiftSend API calls (see the backend's /api/openapi.json). Money is in minor units. */

export const getCatalog = () => api('/api/catalog');

export const createQuote = async (from, to, amount) =>
  (await api('/api/quotes', { method: 'POST', body: { from, to, amount } })).quote;

export const searchUsers = async (q) => (await api(`/api/users/search?q=${encodeURIComponent(q)}`)).users;

export const listRecipients = async () => (await api('/api/recipients')).recipients;

export const addSwiftsendRecipient = async (userId) =>
  (await api('/api/recipients', { method: 'POST', body: { type: 'swiftsend', userId } })).recipient;

/** { fullName, countryCode, methodId, phone }: paid straight into their mobile money. */
export const addMobileMoneyRecipient = async (input) =>
  (await api('/api/recipients', { method: 'POST', body: { type: 'mobile_money', ...input } })).recipient;

/** { fullName, countryCode, methodId, account }: a local bank account, saved under the bank's name. */
export const addBankAccountRecipient = async (input) =>
  (await api('/api/recipients', { method: 'POST', body: { type: 'bank_account', ...input } })).recipient;

export const deleteRecipient = (id) => api(`/api/recipients/${id}`, { method: 'DELETE' });

/** { quoteId, recipientId, reason } */
export const createTransfer = async (input, idempotencyKey) =>
  (await api('/api/transfers', { method: 'POST', body: input, headers: { 'Idempotency-Key': idempotencyKey } }))
    .transfer;

export const listTransfers = (cursor) => api(`/api/transfers?limit=20${cursor ? `&cursor=${cursor}` : ''}`);

export const getTransfer = async (id) => (await api(`/api/transfers/${id}`)).transfer;

/** payWith: { methodId, phone? } | { sourceId } */
export const payTransfer = async (id, payWith) =>
  (await api(`/api/transfers/${id}/pay`, { method: 'POST', body: payWith })).transfer;

export const submitPaymentOtp = async (id, otp) =>
  (await api(`/api/transfers/${id}/pay/otp`, { method: 'POST', body: { otp } })).transfer;

/** Test mode only: the API answers 404 when real money is in use. */
export const simulatePayment = async (id) =>
  (await api(`/api/transfers/${id}/simulate-payment`, { method: 'POST' })).transfer;

export const cancelTransfer = async (id) => (await api(`/api/transfers/${id}/cancel`, { method: 'POST' })).transfer;

export const refundTransfer = async (id, payoutMethodId) =>
  (await api(`/api/transfers/${id}/refund`, { method: 'POST', body: { payoutMethodId } })).transfer;

export const listReceived = (cursor) => api(`/api/received?limit=20${cursor ? `&cursor=${cursor}` : ''}`);

export const getReceived = async (id) => (await api(`/api/received/${id}`)).transfer;

export const withdrawReceived = async (id, payoutMethodId) =>
  (await api(`/api/received/${id}/withdraw`, { method: 'POST', body: { payoutMethodId } })).transfer;

/** direction: 'collect' | 'payout' */
export const listPaymentMethods = async (country, direction) =>
  (await api(`/api/payment-methods?country=${country}&direction=${direction}`)).methods;

export const listPayoutMethods = async () => (await api('/api/payout-methods')).payoutMethods;

/** { countryCode, methodId, account, accountName } */
export const addPayoutMethod = async (input) =>
  (await api('/api/payout-methods', { method: 'POST', body: input })).payoutMethod;

export const deletePayoutMethod = (id) => api(`/api/payout-methods/${id}`, { method: 'DELETE' });

export const setAutoWithdraw = async (id, autoWithdraw) =>
  (await api(`/api/payout-methods/${id}`, { method: 'PATCH', body: { autoWithdraw } })).payoutMethod;

/** { countryCode, methodId, account } → { supported, accountName } */
export const resolveAccount = (input) => api('/api/payout-methods/resolve', { method: 'POST', body: input });

export const listPaymentSources = async () => (await api('/api/payment-sources')).paymentSources;

/** { methodId, phone? } */
export const addPaymentSource = async (input) =>
  (await api('/api/payment-sources', { method: 'POST', body: input })).paymentSource;

export const setDefaultPaymentSource = async (id) =>
  (await api(`/api/payment-sources/${id}`, { method: 'PATCH', body: { isDefault: true } })).paymentSource;

export const deletePaymentSource = (id) => api(`/api/payment-sources/${id}`, { method: 'DELETE' });

export const TRANSFER_REASONS = [
  { value: 'family_support', label: 'Family support' },
  { value: 'education', label: 'Education' },
  { value: 'medical', label: 'Medical' },
  { value: 'business', label: 'Business' },
  { value: 'savings', label: 'Savings' },
  { value: 'gift', label: 'Gift' },
  { value: 'other', label: 'Other' },
];
