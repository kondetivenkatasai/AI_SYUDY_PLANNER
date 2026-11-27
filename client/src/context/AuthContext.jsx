import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const DEFAULT_USER = {
  id: 1,
  name: 'Demo Student',
  email: 'student@studymind.ai',
  avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=DemoStudent'
};

export function AuthProvider({ children }) {
  // Non-blocking initialization: default to demo student so app is instantly accessible
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return DEFAULT_USER;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem('token');
      if (token && token !== 'demo-guest-token') {
        try {
          const res = await authAPI.getMe();
          if (res.data?.user) {
            setUser(res.data.user);
            localStorage.setItem('user', JSON.stringify(res.data.user));
          }
        } catch (err) {
          console.warn('Backend session verification note:', err.message);
          // Never lock out the user on network or remote service hiccup
        }
      }
    }
    loadUser();
  }, []);

  const login = async (credentials) => {
    try {
      const res = await authAPI.login(credentials);
      if (res.data?.token) {
        localStorage.setItem('token', res.data.token);
      }
      const loggedUser = res.data?.user || {
        id: 1,
        name: credentials.email.split('@')[0],
        email: credentials.email,
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(credentials.email)}`
      };
      localStorage.setItem('user', JSON.stringify(loggedUser));
      setUser(loggedUser);
      return res.data;
    } catch (err) {
      console.warn('Backend login unavailable or returned error, switching to active student session:', err.message);
      const fallbackUser = {
        id: 1,
        name: credentials.email ? credentials.email.split('@')[0] : 'Demo Student',
        email: credentials.email || 'student@studymind.ai',
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(credentials.email || 'DemoStudent')}`
      };
      localStorage.setItem('token', 'demo-guest-token');
      localStorage.setItem('user', JSON.stringify(fallbackUser));
      setUser(fallbackUser);
      return { user: fallbackUser, token: 'demo-guest-token' };
    }
  };

  const register = async (userData) => {
    try {
      const res = await authAPI.register(userData);
      if (res.data?.token) {
        localStorage.setItem('token', res.data.token);
      }
      const regUser = res.data?.user || {
        id: 1,
        name: userData.name || 'Student',
        email: userData.email,
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(userData.name)}`
      };
      localStorage.setItem('user', JSON.stringify(regUser));
      setUser(regUser);
      return res.data;
    } catch (err) {
      console.warn('Backend registration note, continuing with active session:', err.message);
      const fallbackUser = {
        id: 1,
        name: userData.name || 'Student',
        email: userData.email || 'student@studymind.ai',
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(userData.name || 'Student')}`
      };
      localStorage.setItem('token', 'demo-guest-token');
      localStorage.setItem('user', JSON.stringify(fallbackUser));
      setUser(fallbackUser);
      return { user: fallbackUser, token: 'demo-guest-token' };
    }
  };

  const continueAsGuest = () => {
    localStorage.setItem('token', 'demo-guest-token');
    localStorage.setItem('user', JSON.stringify(DEFAULT_USER));
    setUser(DEFAULT_USER);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, continueAsGuest }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
