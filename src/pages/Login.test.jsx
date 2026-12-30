import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import Login from './Login';
import { AuthProvider, TOKEN_STORAGE_KEY } from '../auth/AuthContext';
import { setAuthToken } from '../lib/api';
import { bodyOf, mockApi, USER } from '../test/mockApi';

afterEach(() => {
  setAuthToken(null);
  vi.unstubAllGlobals();
});

const VerifyProbe = () => <p>verify page for {useLocation().state?.email}</p>;

const renderLogin = (entry = '/login') =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<p>dashboard page</p>} />
          <Route path="/wallet" element={<p>wallet page</p>} />
          <Route path="/verify" element={<VerifyProbe />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );

const fill = (email, password) => {
  fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: email } });
  fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: /log in/i }));
};

describe('Login page', () => {
  it('signs in with the API and opens the page the user asked for', async () => {
    const fetchMock = mockApi({
      'POST /api/auth/sign-in/email': { body: { user: USER }, headers: { 'set-auth-token': 'new-token' } },
      'GET /api/me': { body: { user: USER } },
    });
    renderLogin({ pathname: '/login', state: { from: { pathname: '/wallet' } } });
    fill(' Ada@Example.test ', 'correct horse');
    expect(await screen.findByText('wallet page')).toBeInTheDocument();
    expect(bodyOf(fetchMock, 'POST /api/auth/sign-in/email')).toEqual({ email: 'ada@example.test', password: 'correct horse' });
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBe('new-token');
  });

  it('shows the error and stays put when the password is wrong', async () => {
    mockApi({ 'POST /api/auth/sign-in/email': { status: 401, body: { code: 'INVALID_EMAIL_OR_PASSWORD', message: 'Invalid email or password' } } });
    renderLogin();
    fill('ada@example.test', 'wrong');
    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument();
    expect(screen.queryByText('dashboard page')).not.toBeInTheDocument();
  });

  it('sends a fresh code and asks to verify when the email is not verified', async () => {
    const fetchMock = mockApi({
      'POST /api/auth/sign-in/email': { status: 403, body: { code: 'EMAIL_NOT_VERIFIED', message: 'Email not verified' } },
      'POST /api/auth/email-otp/send-verification-otp': { body: { success: true } },
    });
    renderLogin();
    fill('ada@example.test', 'correct horse');
    expect(await screen.findByText('verify page for ada@example.test')).toBeInTheDocument();
    await waitFor(() => expect(bodyOf(fetchMock, 'POST /api/auth/email-otp/send-verification-otp')).toEqual({ email: 'ada@example.test', type: 'email-verification' }));
  });
});
