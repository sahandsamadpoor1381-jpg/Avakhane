import { createContext, useContext, useEffect, useState } from 'react';
import { currentUser, initializeCsrf, register as registerApi, signIn, signOut, saveProfile } from '../api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    initializeCsrf().then(currentUser).then((result) => {
      if (!cancelled) setUser(result.user);
    }).catch((reason) => {
      if (!cancelled) setError(reason.message);
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, []);

  const login = async (data) => {
    const result = await signIn(data);
    setUser(result.user);
    return result.user;
  };
  const signup = async (data) => {
    const result = await registerApi(data);
    setUser(result.user);
    return result.user;
  };
  const logout = async () => {
    await signOut();
    setUser(null);
  };
  const editProfile = async (data) => {
    const result = await saveProfile(data);
    setUser(result.user);
    return result.user;
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, signup, logout, editProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be inside AuthProvider');
  return context;
}
