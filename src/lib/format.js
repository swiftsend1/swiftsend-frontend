export function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function firstName(name = '') {
  return name.split(/\s+/)[0] ?? name;
}

/** "19 Dec 2026" */
export function formatDate(value) {
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** "19 Dec 2026, 14:05" */
export function formatDateTime(value) {
  return new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Turns a number typed the local way ("0799 503 165", "254799503165") into
 * international format ("+254799503165") for the given country.
 */
export function toInternational(text, country) {
  const raw = text.trim();
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (raw.startsWith('+')) return `+${digits}`;
  if (digits.startsWith('00')) return `+${digits.slice(2)}`;
  const nationalLength = country.phoneExample.length - 1 - country.dialCode.length;
  if (digits.startsWith(country.dialCode) && digits.length > nationalLength) return `+${digits}`;
  return `+${country.dialCode}${digits.replace(/^0+/, '')}`;
}

/** The example number the way people write it at home, e.g. "0712 345 678". */
export function localExample(country) {
  const national = `0${country.phoneExample.slice(1 + country.dialCode.length)}`;
  return national.replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3');
}
