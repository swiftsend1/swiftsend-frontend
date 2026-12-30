import { vi } from 'vitest';

export const USER = {
  id: 'u1',
  name: 'Ada Lovelace',
  email: 'ada@example.test',
  handle: 'ada',
  countryCode: 'KE',
  phone: null,
  createdAt: '2026-01-01T00:00:00.000Z',
};

export const CATALOG = {
  countries: [],
  corridors: [{ from: 'KE', to: 'TZ', minAmount: 10000, maxAmount: 10000000 }],
  testMode: true,
};

/**
 * Replaces fetch with a fake SwiftSend API. `routes` maps "METHOD /path" to a
 * response `{ status?, body?, headers? }` or a function of the request returning one.
 */
export function mockApi(routes = {}) {
  const all = { 'GET /api/catalog': { body: CATALOG }, ...routes };
  const fetchMock = vi.fn(async (url, init = {}) => {
    const { pathname } = new URL(url);
    const key = `${init.method ?? 'GET'} ${pathname}`;
    const route = all[key];
    const res = typeof route === 'function' ? route(init) : route;
    if (!res) return new Response(JSON.stringify({ error: { code: 'not_found', message: `No mock for ${key}` } }), { status: 404 });
    return new Response(res.body === undefined ? '' : JSON.stringify(res.body), { status: res.status ?? 200, headers: res.headers });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

/** The parsed JSON body of the n-th call to a route. */
export const bodyOf = (fetchMock, key, n = 0) => {
  const calls = fetchMock.mock.calls.filter(([url, init = {}]) => `${init.method ?? 'GET'} ${new URL(url).pathname}` === key);
  return calls[n] && JSON.parse(calls[n][1].body);
};
