import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { setAuthToken, setSessionExpiredHandler } from '../lib/api';
import * as auth from '../services/auth';
import { getCatalog } from '../services/swiftsend';

const AuthContext = createContext(null);
export const TOKEN_STORAGE_KEY = 'swiftsend.token';

const readToken = () => {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
};

/**
 * The signed-in session: a bearer token kept for this browser tab, the user
 * it belongs to and the catalog of countries and corridors.
 */
export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [status, setStatus] = useState(() => (readToken() ? 'loading' : 'signedOut'));
  const [user, setUser] = useState(null);
  const [catalog, setCatalog] = useState(null);

  const endSession = useCallback(() => {
    setAuthToken(null);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
    setStatus('signedOut');
  }, []);

  const startSession = useCallback(async (token) => {
    setAuthToken(token);
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    setUser(await auth.fetchMe());
    setStatus('signedIn');
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      setCatalog(await getCatalog());
    } catch {
      // Pages show their own errors; keep the last catalog.
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
    const token = readToken();
    if (token) startSession(token).catch(endSession);
  }, [refreshCatalog, startSession, endSession]);

  useEffect(() => {
    // Sessions end after 15 idle minutes on the server.
    setSessionExpiredHandler(() => {
      endSession();
      navigate('/login', { replace: true, state: { expired: true } });
    });
    return () => setSessionExpiredHandler(null);
  }, [endSession, navigate]);

  const signOut = useCallback(async () => {
    await auth.signOut();
    endSession();
    navigate('/login', { replace: true });
  }, [endSession, navigate]);

  const value = useMemo(
    () => ({
      status,
      user,
      catalog,
      isAuthenticated: status === 'signedIn',
      startSession,
      signOut,
      refreshUser: async () => setUser(await auth.fetchMe()),
      setUser,
      refreshCatalog,
    }),
    [status, user, catalog, startSession, signOut, refreshCatalog],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider.');
  return context;
};
