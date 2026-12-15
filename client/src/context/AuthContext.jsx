import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const res = await api.getMe();
          if (res.success && res.user) {
            setUser(res.user);
          } else {
            logout();
          }
        } catch (err) {
          console.error('Auth verification error:', err);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.login(email, password);
    if (res.success) {
      localStorage.setItem('token', res.token);
      setToken(res.token);
      setUser(res.user);
      return { success: true, user: res.user };
    }
    return { success: false, message: res.message || 'Login failed' };
  };

  const adminLogin = async (email, password) => {
    const res = await api.adminLogin(email, password);
    if (res.success) {
      localStorage.setItem('token', res.token);
      setToken(res.token);
      setUser(res.user);
      return { success: true, user: res.user };
    }
    return { success: false, message: res.message || 'Admin authentication failed' };
  };

  const register = async (userData) => {
    const res = await api.register(userData);
    if (res.success) {
      localStorage.setItem('token', res.token);
      setToken(res.token);
      setUser(res.user);
      return {
        success: true,
        user: res.user,
        message: res.message,
        verificationToken: res.verificationToken,
        verificationLink: res.verificationLink,
        previewUrl: res.previewUrl
      };
    }
    return { success: false, message: res.message || 'Registration failed' };
  };

  const verifyEmail = async (verificationToken) => {
    const res = await api.verifyEmail(verificationToken);
    if (res.success) {
      if (res.token) {
        localStorage.setItem('token', res.token);
        setToken(res.token);
      }
      if (res.user) {
        setUser(res.user);
      }
      return { success: true, message: res.message };
    }
    return { success: false, message: res.message || 'Verification failed' };
  };

  const forgotPassword = async (email) => {
    return await api.forgotPassword(email);
  };

  const resetPassword = async (resetToken, newPassword) => {
    return await api.resetPassword(resetToken, newPassword);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        loading,
        login,
        adminLogin,
        register,
        verifyEmail,
        forgotPassword,
        resetPassword,
        logout,
        setUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
