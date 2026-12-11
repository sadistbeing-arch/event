import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

const getOrganization = (response) => {
  const data = response.data?.data ?? response.data;

  return (
    data?.organization ??
    data?.org ??
    data?.user ??
    null
  );
};

export function AuthProvider({ children }) {
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = async () => {
    try {
      const response = await api.get('/auth/me');
      setOrganization(getOrganization(response));
    } catch {
      setOrganization(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const signup = async (formData) => {
    const response = await api.post('/auth/signup', formData);
    setOrganization(getOrganization(response));
    return response.data;
  };

  const login = async (formData) => {
    const response = await api.post('/auth/login', formData);
    setOrganization(getOrganization(response));
    return response.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setOrganization(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        organization,
        loading,
        signup,
        login,
        logout,
        checkAuth
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}