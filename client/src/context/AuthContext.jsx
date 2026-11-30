// Who is signed in, available everywhere via useAuth().
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { auth } from '../api/index.js';
import { claimTokens, clearClaimTokens } from '../utils/storage.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    auth
      .me()
      .then((d) => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  // Login/register also attach any requests this browser submitted as a guest.
  const login = useCallback(async (email, password) => {
    const d = await auth.login({ email, password, claimTokens: claimTokens() });
    clearClaimTokens();
    setUser(d.user);
    return d;
  }, []);

  const register = useCallback(async (fields) => {
    const d = await auth.register({ ...fields, claimTokens: claimTokens() });
    clearClaimTokens();
    setUser(d.user);
    return d;
  }, []);

  const logout = useCallback(async () => {
    await auth.logout().catch(() => {});
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, isAdmin: user?.role === 'admin', login, register, logout }), [user, loading, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
