import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider, TOKEN_STORAGE_KEY, useAuth } from './AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import PublicOnlyRoute from '../components/PublicOnlyRoute';
import { setAuthToken } from '../lib/api';
import { mockApi, USER } from '../test/mockApi';

afterEach(() => {
  setAuthToken(null);
  vi.unstubAllGlobals();
});

const Account = () => {
  const { user, signOut } = useAuth();
  return (
    <div>
      <p>Signed in as {user.name}</p>
      <button type="button" onClick={signOut}>Sign out</button>
    </div>
  );
};

const renderApp = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Account />} />
          </Route>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<p>Login page</p>} />
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );

describe('AuthProvider', () => {
  it('sends signed-out visitors to log in', async () => {
    mockApi();
    renderApp('/dashboard');
    expect(await screen.findByText('Login page')).toBeInTheDocument();
  });

  it('restores a saved session and opens signed-in pages', async () => {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, 'saved-token');
    const fetchMock = mockApi({ 'GET /api/me': { body: { user: USER } } });
    renderApp('/dashboard');
    expect(await screen.findByText('Signed in as Ada Lovelace')).toBeInTheDocument();
    const me = fetchMock.mock.calls.find(([url]) => url.endsWith('/api/me'));
    expect(me[1].headers.Authorization).toBe('Bearer saved-token');
  });

  it('drops a saved session the server no longer accepts', async () => {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, 'stale');
    mockApi({ 'GET /api/me': { status: 401, body: { error: { code: 'unauthorized', message: 'Sign in' } } } });
    renderApp('/dashboard');
    expect(await screen.findByText('Login page')).toBeInTheDocument();
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
  });

  it('keeps signed-in people off the login page', async () => {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, 'saved-token');
    mockApi({ 'GET /api/me': { body: { user: USER } } });
    renderApp('/login');
    expect(await screen.findByText('Signed in as Ada Lovelace')).toBeInTheDocument();
  });

  it('signs out on the server and forgets the session', async () => {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, 'saved-token');
    const fetchMock = mockApi({ 'GET /api/me': { body: { user: USER } }, 'POST /api/auth/sign-out': { body: { success: true } } });
    renderApp('/dashboard');
    fireEvent.click(await screen.findByRole('button', { name: 'Sign out' }));
    expect(await screen.findByText('Login page')).toBeInTheDocument();
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
    await waitFor(() => expect(fetchMock.mock.calls.some(([url]) => url.endsWith('/api/auth/sign-out'))).toBe(true));
  });
});
