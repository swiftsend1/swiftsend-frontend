import PropTypes from 'prop-types';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { applyDemo, initialDemo } from '../data/demo';

const KEY = 'swiftsend.demo.v1';
const DemoContext = createContext(null);

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved?.balances && Array.isArray(saved.history) ? saved : initialDemo();
  } catch {
    return initialDemo();
  }
};

/** The visitor's demo wallet, kept in this browser until they reset it. */
export const DemoWalletProvider = ({ children }) => {
  const [state, setState] = useState(load);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: keep it in memory */ }
  }, [state]);

  const run = useCallback((tx) => {
    const { state: next, entry } = applyDemo(state, tx);
    setState(next);
    return entry;
  }, [state]);

  const reset = useCallback(() => setState(initialDemo()), []);
  const value = useMemo(() => ({ ...state, run, reset }), [state, run, reset]);
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
};

DemoWalletProvider.propTypes = { children: PropTypes.node.isRequired };

// eslint-disable-next-line react-refresh/only-export-components
export const useDemoWallet = () => {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemoWallet must be used inside DemoWalletProvider');
  return ctx;
};
