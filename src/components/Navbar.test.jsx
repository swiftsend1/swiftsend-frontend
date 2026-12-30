import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from './Navbar';
import { AuthProvider, TOKEN_STORAGE_KEY } from '../auth/AuthContext';
import { setAuthToken } from '../lib/api';
import { mockApi, USER } from '../test/mockApi';

afterEach(() => {
  setAuthToken(null);
  vi.unstubAllGlobals();
});

const renderNavbar = (path = '/rates') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Navbar />
      </AuthProvider>
    </MemoryRouter>,
  );

describe('Navbar', () => {
  it('shows the public pages and sign up to visitors', () => {
    mockApi();
    renderNavbar();
    for (const page of ['Solutions', 'How it works', 'Demo', 'Partners', 'About']) {
      expect(screen.getAllByText(page).length).toBeGreaterThan(0);
    }
    expect(screen.getByText('Sign up')).toBeInTheDocument();
    expect(screen.queryByText('Waitlist')).not.toBeInTheDocument();
  });

  it('shows home and log out once signed in', async () => {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, 'token');
    mockApi({ 'GET /api/me': { body: { user: USER } } });
    renderNavbar();
    expect(await screen.findByRole('button', { name: /log out/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /go to home/i })).toHaveAttribute('href', '/dashboard');
    expect(screen.queryByText('Sign up')).not.toBeInTheDocument();
  });
});
