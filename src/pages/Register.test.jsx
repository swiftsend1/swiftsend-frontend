import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import Register from './Register';
import { AuthProvider } from '../auth/AuthContext';
import { bodyOf, mockApi } from '../test/mockApi';

afterEach(() => vi.unstubAllGlobals());

const VerifyProbe = () => <p>verify page for {useLocation().state?.email}</p>;

const renderRegister = () =>
  render(
    <MemoryRouter initialEntries={['/register']}>
      <AuthProvider>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/verify" element={<VerifyProbe />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );

const fill = () => {
  fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Ada Lovelace' } });
  fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'Ada@Example.test' } });
  fireEvent.change(screen.getByLabelText(/country/i), { target: { value: 'TZ' } });
  fireEvent.change(screen.getByLabelText(/phone number/i), { target: { value: '0712 345 678' } });
  fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'correct horse' } });
  fireEvent.submit(screen.getByLabelText(/full name/i).closest('form'));
};

describe('Register page', () => {
  it('creates the account and asks for the emailed code', async () => {
    const fetchMock = mockApi({ 'POST /api/auth/sign-up/email': { body: { user: { id: 'u1' } } } });
    renderRegister();
    fill();
    expect(await screen.findByText('verify page for ada@example.test')).toBeInTheDocument();
    expect(bodyOf(fetchMock, 'POST /api/auth/sign-up/email')).toMatchObject({
      name: 'Ada Lovelace',
      email: 'ada@example.test',
      countryCode: 'TZ',
      phone: '+255712345678',
      password: 'correct horse',
    });
  });

  it('says so when the email already has an account', async () => {
    mockApi({ 'POST /api/auth/sign-up/email': { status: 422, body: { code: 'USER_ALREADY_EXISTS', message: 'User already exists' } } });
    renderRegister();
    fill();
    expect(await screen.findByText(/already/i)).toBeInTheDocument();
  });
});
