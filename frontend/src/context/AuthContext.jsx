import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    try {
      const { profile } = await api.get('/profile');
      setProfile(profile);
      return profile;
    } catch (e) {
      setProfile(null);
      return null;
    }
  }, []);

  const bootstrap = useCallback(async () => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    try {
      const { user } = await api.get('/auth/me');
      setUser(user);
      await loadProfile();
    } catch (e) {
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [loadProfile]);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const login = async (email, password) => {
    const { token, user } = await api.post('/auth/login', { email, password }, { auth: false });
    setToken(token);
    setUser(user);
    await loadProfile();
    return user;
  };

  const register = async (name, email, password) => {
    const { token, user } = await api.post('/auth/register', { name, email, password }, { auth: false });
    setToken(token);
    setUser(user);
    await loadProfile();
    return user;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setProfile(null);
  };

  const saveProfile = async (payload) => {
    const { profile } = await api.put('/profile', payload);
    setProfile(profile);
    return profile;
  };

  return (
    <AuthContext.Provider
      value={{ user, profile, loading, login, register, logout, saveProfile, refreshProfile: loadProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
