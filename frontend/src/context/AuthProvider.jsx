import { useCallback, useEffect, useState } from 'react';
import {
  AUTH_API_BASE,
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
  AuthContext,
  LEARNER_EMAIL_KEY,
  PURCHASED_DAYS_KEY,
} from './AuthContext';

const readStoredToken = () => {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

const readStoredUser = () => {
  try {
    if (!readStoredToken()) {
      window.localStorage.removeItem(AUTH_USER_KEY);
      window.localStorage.removeItem(PURCHASED_DAYS_KEY);
      return null;
    }
    const raw = window.localStorage.getItem(AUTH_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export default function AuthProvider({ children }) {
  const [token, setToken] = useState(readStoredToken);
  const [user, setUser] = useState(readStoredUser);
  const [authLoading, setAuthLoading] = useState(() => Boolean(readStoredToken()));
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const [pendingEnrollTarget, setPendingEnrollTarget] = useState(null);

  const applySession = useCallback((nextToken, nextUser) => {
    setToken(nextToken || '');
    setUser(nextUser || null);
    if (!nextToken) {
      setAuthLoading(false);
    }

    try {
      // Never persist global unauthenticated purchase state across sessions/users
      window.localStorage.removeItem(PURCHASED_DAYS_KEY);

      if (nextToken && nextUser) {
        window.localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
        window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
        if (nextUser.email) {
          window.localStorage.setItem(LEARNER_EMAIL_KEY, nextUser.email);
        }
      } else {
        window.localStorage.removeItem(AUTH_TOKEN_KEY);
        window.localStorage.removeItem(AUTH_USER_KEY);
        window.localStorage.removeItem(LEARNER_EMAIL_KEY);
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  const logout = useCallback(() => {
    applySession('', null);
    setPendingEnrollTarget(null);
  }, [applySession]);

  const fetchUserProfile = useCallback(
    async (activeToken) => {
      if (!activeToken) return null;

      try {
        const res = await fetch(`${AUTH_API_BASE}/me`, {
          headers: { Authorization: `Bearer ${activeToken}` },
        });

        if (res.status === 401) {
          applySession('', null);
          return null;
        }

        const data = await res.json().catch(() => ({}));
        if (res.ok && data.user) {
          applySession(activeToken, data.user);
          return data.user;
        }
        return null;
      } catch {
        return null;
      }
    },
    [applySession]
  );

  const refreshMe = useCallback(
    async (overrideToken) => {
      const activeToken = overrideToken || token;
      if (!activeToken) return null;

      setAuthLoading(true);
      try {
        return await fetchUserProfile(activeToken);
      } finally {
        setAuthLoading(false);
      }
    },
    [token, fetchUserProfile]
  );

  useEffect(() => {
    if (!token) {
      return undefined;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);
    let active = true;

    fetch(`${AUTH_API_BASE}/me`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          applySession('', null);
          return;
        }
        const data = await res.json().catch(() => ({}));
        if (active && res.ok && data.user) {
          applySession(token, data.user);
        }
      })
      .catch(() => {})
      .finally(() => {
        window.clearTimeout(timeoutId);
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [token, applySession]);

  const openAuthModal = useCallback((mode = 'login') => {
    setAuthModalMode(mode === 'signup' ? 'signup' : 'login');
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const clearPendingEnrollTarget = useCallback(() => {
    setPendingEnrollTarget(null);
  }, []);

  const loginWithAuthResponse = useCallback(
    (authPayload) => {
      if (authPayload?.token && authPayload?.user) {
        applySession(authPayload.token, authPayload.user);
        return authPayload.user;
      }
      return null;
    },
    [applySession]
  );

  const updateAuthUser = useCallback(
    (nextUser) => {
      if (!token || !nextUser) return null;
      applySession(token, nextUser);
      return nextUser;
    },
    [token, applySession]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        authLoading,
        authModalOpen,
        authModalMode,
        pendingEnrollTarget,
        setAuthModalMode,
        setPendingEnrollTarget,
        clearPendingEnrollTarget,
        openAuthModal,
        closeAuthModal,
        loginWithAuthResponse,
        updateAuthUser,
        refreshMe,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
