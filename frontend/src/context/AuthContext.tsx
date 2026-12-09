import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  AUTH_USER_STORAGE_KEY,
  clearStoredSession,
  getStoredToken,
  registerUnauthorizedHandler,
  stayheApi,
} from '../services/api';
import { UserProfile } from '../types';

interface AuthContextValue {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isAuthLoading: boolean;
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  login: (payload: {
    email: string;
    password: string;
    rememberMe?: boolean;
  }) => Promise<UserProfile>;
  register: (payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<UserProfile>;
  refreshUser: () => Promise<UserProfile | null>;
  logout: () => void;
  setOnUnauthorizedRedirect: (callback: (() => void) | null) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readCachedUser(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(AUTH_USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [user, setUser] = useState<UserProfile | null>(() =>
    getStoredToken() ? readCachedUser() : null
  );
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(() =>
    Boolean(getStoredToken())
  );
  const [unauthorizedRedirect, setUnauthorizedRedirect] = useState<
    (() => void) | null
  >(null);

  const syncCachedUser = useCallback((nextUser: UserProfile | null) => {
    setUser(nextUser);
    if (typeof window !== 'undefined') {
      if (nextUser) {
        localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(AUTH_USER_STORAGE_KEY);
      }
    }
  }, []);

  const logout = useCallback(() => {
    clearStoredSession();
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async (): Promise<UserProfile | null> => {
    const currentToken = getStoredToken();
    if (!currentToken) {
      logout();
      return null;
    }
    const res = await stayheApi.getCurrentUser();
    syncCachedUser(res.data);
    return res.data;
  }, [logout, syncCachedUser]);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      logout();
      if (unauthorizedRedirect) {
        unauthorizedRedirect();
      }
    });
    return () => registerUnauthorizedHandler(null);
  }, [logout, unauthorizedRedirect]);

  useEffect(() => {
    let active = true;
    const initialToken = getStoredToken();
    if (!initialToken) {
      setIsAuthLoading(false);
      return;
    }

    stayheApi
      .getCurrentUser()
      .then((res) => {
        if (active) {
          setToken(initialToken);
          syncCachedUser(res.data);
        }
      })
      .catch(() => {
        if (active) {
          logout();
        }
      })
      .finally(() => {
        if (active) {
          setIsAuthLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [logout, syncCachedUser]);

  const login = useCallback(
    async (payload: { email: string; password: string; rememberMe?: boolean }) => {
      const res = await stayheApi.login(payload);
      setToken(res.data.token);
      syncCachedUser(res.data.user);
      return res.data.user;
    },
    [syncCachedUser]
  );

  const register = useCallback(
    async (payload: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      phone?: string;
    }) => {
      const res = await stayheApi.register(payload);
      setToken(res.data.token);
      syncCachedUser(res.data.user);
      return res.data.user;
    },
    [syncCachedUser]
  );

  const setOnUnauthorizedRedirect = useCallback((cb: (() => void) | null) => {
    setUnauthorizedRedirect(() => cb);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === 'ROLE_ADMIN',
      isAuthLoading,
      setUser: (updater) => {
        setUser((prev) => {
          const next =
            typeof updater === 'function' ? updater(prev) : updater;
          if (typeof window !== 'undefined') {
            if (next) {
              localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(next));
            } else {
              localStorage.removeItem(AUTH_USER_STORAGE_KEY);
            }
          }
          return next;
        });
      },
      login,
      register,
      refreshUser,
      logout,
      setOnUnauthorizedRedirect,
    }),
    [
      user,
      token,
      isAuthLoading,
      login,
      register,
      refreshUser,
      logout,
      setOnUnauthorizedRedirect,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
