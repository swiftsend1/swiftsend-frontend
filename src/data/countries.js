/** The countries SwiftSend works in. Matches the API's catalog. */
export const COUNTRIES = {
  KE: { code: 'KE', name: 'Kenya', currency: 'KES', currencyLabel: 'Ksh', flag: '/flags/ke.png', dialCode: '254', phoneExample: '+254712345678' },
  TZ: { code: 'TZ', name: 'Tanzania', currency: 'TZS', currencyLabel: 'TSh', flag: '/flags/tz.svg', dialCode: '255', phoneExample: '+255712345678' },
  UG: { code: 'UG', name: 'Uganda', currency: 'UGX', currencyLabel: 'USh', flag: '/flags/ug.svg', dialCode: '256', phoneExample: '+256712345678' },
  NG: { code: 'NG', name: 'Nigeria', currency: 'NGN', currencyLabel: '₦', flag: '/flags/ng.svg', dialCode: '234', phoneExample: '+2348012345678' },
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
