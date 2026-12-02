import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AUTH_API_BASE,
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
  AuthContext,
  LEARNER_EMAIL_KEY,
  PURCHASED_DAYS_KEY,
  toDaySlugs,
} from './AuthContext';

const readStoredUser = () => {
  try {
    const raw = window.localStorage.getItem(AUTH_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const readStoredToken = () => {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

const persistOwnedDays = (userObj) => {
  const slugs = toDaySlugs(userObj);
  if (slugs.length === 0) return;

  try {
    const existingRaw = window.localStorage.getItem(PURCHASED_DAYS_KEY);
    const existing = existingRaw ? JSON.parse(existingRaw) : [];
    const merged = Array.from(
      new Set([...(Array.isArray(existing) ? existing : []), ...slugs])
    );
    window.localStorage.setItem(PURCHASED_DAYS_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage failures
  }
};

export default function AuthProvider({ children }) {
  const [token, setToken] = useState(readStoredToken);
  const [user, setUser] = useState(readStoredUser);
  const [authLoading, setAuthLoading] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const didInitialRefreshRef = useRef(false);

  const applySession = useCallback((nextToken, nextUser) => {
    setToken(nextToken || '');
    setUser(nextUser || null);

    try {
      if (nextToken && nextUser) {
        window.localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
        window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
        if (nextUser.email) {
          window.localStorage.setItem(LEARNER_EMAIL_KEY, nextUser.email);
        }
        persistOwnedDays(nextUser);
      } else {
        window.localStorage.removeItem(AUTH_TOKEN_KEY);
        window.localStorage.removeItem(AUTH_USER_KEY);
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  const logout = useCallback(() => {
    applySession('', null);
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
    if (didInitialRefreshRef.current || !token) return undefined;
    didInitialRefreshRef.current = true;
    let cancelled = false;

    fetch(`${AUTH_API_BASE}/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401) {
          applySession('', null);
          return;
        }
        const data = await res.json().catch(() => ({}));
        if (!cancelled && res.ok && data.user) {
          applySession(token, data.user);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [token, applySession]);

  const openAuthModal = useCallback((mode = 'login') => {
    setAuthModalMode(mode === 'signup' ? 'signup' : 'login');
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const loginWithAuthResponse = useCallback(
    (authPayload) => {
      if (authPayload?.token && authPayload?.user) {
        applySession(authPayload.token, authPayload.user);
      }
    },
    [applySession]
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
        setAuthModalMode,
        openAuthModal,
        closeAuthModal,
        loginWithAuthResponse,
        refreshMe,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
