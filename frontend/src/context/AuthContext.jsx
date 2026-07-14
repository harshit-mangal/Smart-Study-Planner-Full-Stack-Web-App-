/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useState, useEffect } from 'react';
import api from '../api/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => !!localStorage.getItem('token'));
  const [connectionError, setConnectionError] = useState(false);

  const loadUser = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      return;
    }
    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
      setConnectionError(false);
    } catch {
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadUser();
    }
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    setConnectionError(false);
  };

  const register = async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    setConnectionError(false);
  };

  const loginAsGuest = async () => {
    const res = await api.post('/auth/guest');
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    setConnectionError(false);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const updateUser = (data) => {
    setUser((prev) => ({ ...prev, ...data }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        loginAsGuest,
        logout,
        updateUser,
        loading,
        connectionError,
        setConnectionError,
        refreshUser: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
