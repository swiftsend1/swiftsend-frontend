import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError, setAuthToken, setSessionExpiredHandler } from './api';
import { mockApi } from '../test/mockApi';

afterEach(() => {
  setAuthToken(null);
  setSessionExpiredHandler(null);
  vi.unstubAllGlobals();
});

describe('api client', () => {
  it('sends the session as a bearer token and never sends cookies', async () => {
    const fetchMock = mockApi({ 'GET /api/me': { body: { user: { id: 'u1' } } } });
    setAuthToken('token-1');
    await expect(api('/api/me')).resolves.toEqual({ user: { id: 'u1' } });
    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers.Authorization).toBe('Bearer token-1');
    expect(init.credentials).toBe('omit');
  });

  it('turns API errors into ApiError with field issues', async () => {
    mockApi({
      'POST /api/recipients': {
        status: 400,
        body: { error: { code: 'validation_failed', message: 'Check the details', issues: [{ path: 'phone', message: 'Enter a valid number' }] } },
      },
    });
    const error = await api('/api/recipients', { method: 'POST', body: {} }).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.code).toBe('validation_failed');
    expect(error.issue('phone')).toBe('Enter a valid number');
  });

  it('reports an expired session on 401 from signed-in routes', async () => {
    mockApi({ 'GET /api/transfers': { status: 401, body: { error: { code: 'unauthorized', message: 'Sign in' } } } });
    const expired = vi.fn();
    setSessionExpiredHandler(expired);
    setAuthToken('old');
    await expect(api('/api/transfers')).rejects.toBeInstanceOf(ApiError);
    expect(expired).toHaveBeenCalledOnce();
  });

  it('explains when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(api('/api/catalog')).rejects.toMatchObject({ code: 'network_error' });
  });
});
