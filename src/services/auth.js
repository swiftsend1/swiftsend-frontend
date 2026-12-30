import { api, request } from '../lib/api';

/** Better Auth endpoints. The session token arrives in the set-auth-token header. */

function tokenFrom(headers) {
  const token = headers.get('set-auth-token');
  if (!token) throw new Error('The server did not return a session');
  return token;
}

export async function signIn(email, password) {
  const { headers } = await request('/api/auth/sign-in/email', { method: 'POST', body: { email, password } });
  return tokenFrom(headers);
}

/** { name, email, password, countryCode, phone? } */
export async function signUp(input) {
  await request('/api/auth/sign-up/email', { method: 'POST', body: input });
}

/** Verifies the emailed code; signs the user in. */
export async function verifyEmail(email, otp) {
  const { headers } = await request('/api/auth/email-otp/verify-email', { method: 'POST', body: { email, otp } });
  return tokenFrom(headers);
}

/** type: 'email-verification' | 'forget-password' */
export async function sendCode(email, type) {
  await request('/api/auth/email-otp/send-verification-otp', { method: 'POST', body: { email, type } });
}

export async function resetPassword(email, otp, password) {
  await request('/api/auth/email-otp/reset-password', { method: 'POST', body: { email, otp, password } });
}

export async function signOut() {
  await request('/api/auth/sign-out', { method: 'POST', body: {} }).catch(() => {});
}

export async function fetchMe() {
  return (await api('/api/me')).user;
}

/** { name?, phone?, handle? } */
export async function updateMe(patch) {
  return (await api('/api/me', { method: 'PATCH', body: patch })).user;
}

/** With `signOutOthers`, every other session ends and this one gets a new token, returned here. */
export async function changePassword(currentPassword, newPassword, signOutOthers) {
  const { headers } = await request('/api/auth/change-password', {
    method: 'POST',
    body: { currentPassword, newPassword, revokeOtherSessions: signOutOthers },
  });
  return headers.get('set-auth-token');
}

export async function signOutOtherDevices() {
  await request('/api/auth/revoke-other-sessions', { method: 'POST', body: {} });
}
