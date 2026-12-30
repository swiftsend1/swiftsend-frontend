/** The countries SwiftSend works in. Matches the API's catalog. */
export const COUNTRIES = {
  KE: { code: 'KE', city: 'Nairobi', airport: 'NBO', name: 'Kenya', currency: 'KES', currencyLabel: 'Ksh', flag: '/flags/ke.svg', dialCode: '254', phoneExample: '+254712345678' },
  TZ: { code: 'TZ', city: 'Dar es Salaam', airport: 'DAR', name: 'Tanzania', currency: 'TZS', currencyLabel: 'TSh', flag: '/flags/tz.svg', dialCode: '255', phoneExample: '+255712345678' },
  UG: { code: 'UG', city: 'Kampala', airport: 'KLA', name: 'Uganda', currency: 'UGX', currencyLabel: 'USh', flag: '/flags/ug.svg', dialCode: '256', phoneExample: '+256712345678' },
  NG: { code: 'NG', city: 'Lagos', airport: 'LOS', name: 'Nigeria', currency: 'NGN', currencyLabel: '₦', flag: '/flags/ng.svg', dialCode: '234', phoneExample: '+2348012345678' },
};

export const COUNTRY_LIST = Object.values(COUNTRIES);

export function countryOf(code) {
  return COUNTRIES[code ?? 'KE'] ?? COUNTRIES.KE;
}

export function countryOfCurrency(currency) {
  return COUNTRY_LIST.find((c) => c.currency === currency);
}

/** Kenyan mobile money takes at most KES 250,000 per transaction (CBK). */
export const MOBILE_MONEY_MAX = { KES: 25_000_000 };

/** A country as a stop on a receipt: its main airport code and city. */
export function stopOf(code) {
  const c = countryOf(code);
  return { code: c.airport, label: `${c.city}, ${c.name}` };
}
