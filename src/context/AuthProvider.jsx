import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';
import { AuthContext } from './authContext.js';
import { normalizeUser } from '../utils/apiHelpers.js';

const TOKEN_KEY = 'toolshare_token';

 export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');  

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    delete api.defaults.headers.common.Authorization;
    setUser(null);
    setStatus('unauthenticated');
  }, []);

   useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setStatus('unauthenticated');
      return;
    }

    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    api
      .get('/auth/profile')
      .then(({ data }) => {
        setUser(normalizeUser(data.user));
        setStatus('authenticated');
      })
      .catch(clearSession);
  }, [clearSession]);
 
  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        const isLoginRequest = error.config?.url === '/auth/login';
        if (error.response?.status === 401 && !isLoginRequest) {
          clearSession();
        }
        return Promise.reject(error);
      },
    );
    return () => api.interceptors.response.eject(interceptor);
  }, [clearSession]);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', {
      email: email.trim().toLowerCase(),
      password,
    });

    localStorage.setItem(TOKEN_KEY, data.token);
    api.defaults.headers.common.Authorization = `Bearer ${data.token}`;
    const connectedUser = normalizeUser(data.user);
    setUser(connectedUser);
    setStatus('authenticated');
    return connectedUser;
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      status,
      isAuthenticated: status === 'authenticated',
      login,
      logout,
    }),
    [user, status, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
