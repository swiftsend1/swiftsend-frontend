import { api } from '../lib/api';

/** Must match the backend's list. */
export const PARTNERSHIP_TYPES = [
  'Payment network or provider',
  'Liquidity or stablecoins',
  'Business payments',
  'Investment',
  'Other',
];

/** { name, email, company, country?, partnershipType, message, website? } */
export const sendPartnerEnquiry = (enquiry) => api('/api/partners/enquiries', { method: 'POST', body: enquiry });
