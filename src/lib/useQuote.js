import { useCallback, useEffect, useState } from 'react';
import { errorMessage } from './api';
import { createQuote } from '../services/swiftsend';

/**
 * A locked quote for `amount` from one country to another, with the seconds
 * left before it expires. `refresh` gets a new one.
 */
export function useQuote(from, to, amount, enabled = true) {
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const refresh = useCallback(async () => {
    if (!from || !to || !amount) return null;
    setRefreshing(true);
    setError(null);
    try {
      const next = await createQuote(from, to, amount);
      setQuote(next);
      setNow(Date.now());
      return next;
    } catch (e) {
      setError(errorMessage(e));
      return null;
    } finally {
      setRefreshing(false);
    }
  }, [from, to, amount]);

  useEffect(() => {
    if (!enabled) return;
    setQuote(null);
    refresh();
  }, [enabled, refresh]);

  useEffect(() => {
    if (!quote) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [quote]);

  const secondsLeft = quote ? Math.max(0, Math.floor((new Date(quote.expiresAt).getTime() - now) / 1000)) : 0;
  return { quote, error, refreshing, secondsLeft, valid: !!quote && secondsLeft > 0 && !quote.used, refresh };
}
