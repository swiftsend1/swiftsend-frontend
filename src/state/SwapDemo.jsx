import PropTypes from 'prop-types';
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { DEMO_BALANCES } from '../data/stablecoins';

const SwapDemoContext = createContext(null);

const newReference = () => `SW-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

/** Demo wallet for the stablecoin swap simulation; kept in memory until the page reloads. */
export const SwapDemoProvider = ({ children }) => {
  const [coins, setCoins] = useState(DEMO_BALANCES);
  const [local, setLocal] = useState({});
  const [swaps, setSwaps] = useState([]);

  const swap = useCallback((quote) => {
    const done = { ...quote, id: String(Date.now()), reference: newReference(), at: new Date().toISOString() };
    setCoins((c) => ({ ...c, [quote.asset]: c[quote.asset] - quote.amount }));
    setLocal((l) => ({ ...l, [quote.currency]: (l[quote.currency] ?? 0) + quote.receive }));
    setSwaps((s) => [done, ...s]);
    return done;
  }, []);

  const value = useMemo(() => ({ coins, local, swaps, swap }), [coins, local, swaps, swap]);
  return <SwapDemoContext.Provider value={value}>{children}</SwapDemoContext.Provider>;
};

SwapDemoProvider.propTypes = { children: PropTypes.node.isRequired };

// eslint-disable-next-line react-refresh/only-export-components
export const useSwapDemo = () => {
  const ctx = useContext(SwapDemoContext);
  if (!ctx) throw new Error('useSwapDemo must be used inside SwapDemoProvider');
  return ctx;
};
