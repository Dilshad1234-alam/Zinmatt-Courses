import { createContext, useContext } from 'react';

const resolveApiOrigin = () => {
  const configured = String(
    import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || ''
  )
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/api$/i, '');

  if (configured) {
    return configured;
  }

  if (typeof window !== 'undefined') {
    const { hostname, origin } = window.location;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://localhost:5000';
    }
    return origin;
  }

  return 'http://localhost:5000';
};

export const API_ORIGIN = resolveApiOrigin();
export const AUTH_API_BASE = `${API_ORIGIN}/api/auth`;
export const PAYMENTS_API_BASE = `${API_ORIGIN}/api/payments`;
export const ADMIN_API_BASE = `${API_ORIGIN}/api/admin`;
export const COURSES_API_BASE = `${API_ORIGIN}/api/courses`;
export const HOMEPAGE_API_BASE = `${API_ORIGIN}/api/homepage`;
export const AUTH_TOKEN_KEY = 'zinmatt_auth_token';
export const AUTH_USER_KEY = 'zinmatt_auth_user';
export const PURCHASED_DAYS_KEY = 'zinmatt_purchased_days';
export const LEARNER_EMAIL_KEY = 'zinmatt_learner_email';

export const GOOGLE_CLIENT_ID = String(import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
export const isGoogleConfigured = Boolean(
  GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID !== 'your_google_client_id'
);

export const formatRequestError = (err, fallback) => {
  const msg = String(err?.message || '');
  if (
    msg.toLowerCase().includes('failed to fetch') ||
    msg.toLowerCase().includes('networkerror') ||
    msg.toLowerCase().includes('err_connection_refused')
  ) {
    return `Cannot connect to backend server at ${API_ORIGIN}. Please ensure the Backend server is running and try again.`;
  }
  return msg || fallback;
};

export const postGoogleCredential = async (payload) => {
  const body =
    typeof payload === 'string'
      ? { credential: payload }
      : {
          credential: payload?.credential,
          code: payload?.code,
          accessToken: payload?.accessToken || payload?.access_token,
        };

  if (!body.credential && !body.code && !body.accessToken) {
    throw new Error('Google did not return a valid sign-in credential. Please try again.');
  }

  const res = await fetch(`${AUTH_API_BASE}/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Google Sign-In failed. Please try again.');
  }
  return data;
};

export const toDaySlugs = (user) => {
  if (!user) return [];
  const slugSet = new Set();

  if (user.hasFullBundle) {
    for (let i = 1; i <= 9; i += 1) {
      slugSet.add(`day-${i}`);
    }
  }

  const rawList = [
    ...(Array.isArray(user.purchasedDayIds) ? user.purchasedDayIds : []),
    ...(Array.isArray(user.purchasedCourses) ? user.purchasedCourses : []),
  ];

  for (const item of rawList) {
    const str = String(item).trim().toLowerCase();
    const match = str.match(/^(?:day[-_]?)?([1-9]\d*)$/);
    if (match) {
      slugSet.add(`day-${match[1]}`);
    }
  }

  return Array.from(slugSet);
};

export const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
