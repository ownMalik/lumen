import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api, getToken, setToken } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiStatus, setAiStatus] = useState({ enabled: false, model: 'gemini-helium' });
  const [authModal, setAuthModal] = useState(null); // 'login' | 'register' | null
  const pendingRef = useRef(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const status = await api('/ai/status');
        if (active) setAiStatus(status);
      } catch { /* ignore */ }
      if (getToken()) {
        try {
          const me = await api('/auth/me');
          if (active) setUser(me.user);
        } catch {
          setToken(null);
        }
      }
      if (active) setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  const finishAuth = useCallback(({ token, user: nextUser }) => {
    setToken(token);
    setUser(nextUser);
    setAuthModal(null);
    const pending = pendingRef.current;
    pendingRef.current = null;
    if (pending) setTimeout(pending, 60);
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await api('/auth/login', { method: 'POST', body: credentials });
    finishAuth(data);
    return data.user;
  }, [finishAuth]);

  const register = useCallback(async (payload) => {
    const data = await api('/auth/register', { method: 'POST', body: payload });
    finishAuth(data);
    return data.user;
  }, [finishAuth]);

  const demo = useCallback(async () => {
    const data = await api('/auth/demo', { method: 'POST' });
    finishAuth(data);
    return data.user;
  }, [finishAuth]);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const openAuth = useCallback((mode = 'login', onSuccess = null) => {
    pendingRef.current = onSuccess;
    setAuthModal(mode);
  }, []);

  const requireAuth = useCallback((action) => {
    if (user) return action();
    openAuth('login', action);
    return undefined;
  }, [user, openAuth]);

  return (
    <AuthContext.Provider value={{
      user, loading, aiStatus, authModal, setAuthModal,
      login, register, demo, logout, openAuth, requireAuth,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
