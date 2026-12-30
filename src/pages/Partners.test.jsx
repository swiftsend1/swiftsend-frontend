import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Partners from './Partners';
import { bodyOf, mockApi } from '../test/mockApi';

afterEach(() => vi.unstubAllGlobals());

const fill = () => {
  fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Amina Yusuf' } });
  fireEvent.change(screen.getByLabelText('Work email'), { target: { value: 'amina@payco.example' } });
  fireEvent.change(screen.getByLabelText('Company or organisation'), { target: { value: 'PayCo' } });
  fireEvent.click(screen.getByRole('radio', { name: 'Payment network or provider' }));
  fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'We run a payout network and would like to talk.' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send enquiry' }));
};

const renderPage = () => render(<MemoryRouter><Partners /></MemoryRouter>);

describe('Partners page', () => {
  it('sends the enquiry and thanks the sender', async () => {
    const fetchMock = mockApi({ 'POST /api/partners/enquiries': { status: 202, body: { ok: true } } });
    renderPage();
    fill();
    expect(await screen.findByText(/we’ve got your message/)).toBeInTheDocument();
    expect(bodyOf(fetchMock, 'POST /api/partners/enquiries')).toMatchObject({ name: 'Amina Yusuf', company: 'PayCo', partnershipType: 'Payment network or provider', website: '' });
  });

  it('shows the API’s field errors next to the fields', async () => {
    mockApi({ 'POST /api/partners/enquiries': { status: 400, body: { error: { code: 'validation_error', message: 'Check the highlighted fields', issues: [{ path: 'email', message: 'Enter a valid email address' }] } } } });
    renderPage();
    fill();
    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
  });
});
