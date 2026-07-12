import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '../api/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
    setLoading(false);
  }, []);

  const restoreAuth = useCallback(async () => {
    const accessToken = localStorage.getItem('access_token');
    if (!accessToken) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const userData = await authService.me();
      setUser(userData);
    } catch (err) {
      console.error('Failed to restore auth:', err);
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const tokenData = await authService.refresh(refreshToken);
          localStorage.setItem('access_token', tokenData.access);
          const userData = await authService.me();
          setUser(userData);
        } catch (refreshErr) {
          console.error('Token refresh failed, logging out:', refreshErr);
          logout();
        }
      } else {
        logout();
      }
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    restoreAuth();
  }, [restoreAuth]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await authService.login(email, password);
      localStorage.setItem('access_token', data.access);
      localStorage.setItem('refresh_token', data.refresh);
      setUser(data.user);
      return data.user;
    } catch (error) {
      logout();
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return React.createElement(
    AuthContext.Provider,
    {
      value: {
        user,
        isAuthenticated: !!user,
        loading,
        login,
        logout,
        restoreAuth,
      },
    },
    children
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
