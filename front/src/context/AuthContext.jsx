import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { login as apiLogin, logout as apiLogout } from '../api/auth';
import { getMe } from '../api/users';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ── DEV MOCK USER ──────────────────────────────────────────
  // Set to true to bypass login and use a fake user for UI testing
  const DEV_MOCK = import.meta.env.VITE_DEV_MOCK === 'true';

  const MOCK_USER = {
    id: 1,
    username: 'dev_user',
    full_name: 'Jordan Lee',
    email: 'dev@mentixhub.com',
    role: 'student',
    status: 'active',
    avatar_url: null,
    bio: '2nd Year Computer Engineering',
    year_level: '2nd Year',
    token_version: 1,
  };
  // ────────────────────────────────────────────────────────────

  // On mount — restore session from localStorage
  useEffect(() => {
    // If DEV_MOCK is on, skip real auth
    if (DEV_MOCK) {
      setUser(MOCK_USER);
      setLoading(false);
      return;
    }

    const token = localStorage.getItem('accessToken');
    if (!token) {
      setLoading(false);
      return;
    }
    getMe()
      .then((res) => setUser(res.data?.data ?? null))
      .catch(() => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await apiLogin({ email, password });
    const { accessToken, user: userData } = res.data?.data ?? {};
    if (accessToken) {
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    }
    return res.data;
  }, []);

  const logout = useCallback(async () => {
    try { await apiLogout(); } catch (_) { /* ignore */ }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  const updateUser = useCallback((updated) => {
    setUser((prev) => ({ ...prev, ...updated }));
    localStorage.setItem('user', JSON.stringify({ ...user, ...updated }));
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
