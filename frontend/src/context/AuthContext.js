import { createContext, useContext } from 'react';

export const AUTH_API_BASE = 'http://localhost:5000/api/auth';
export const AUTH_TOKEN_KEY = 'zinmatt_auth_token';
export const AUTH_USER_KEY = 'zinmatt_auth_user';
export const PURCHASED_DAYS_KEY = 'zinmatt_purchased_days';
export const LEARNER_EMAIL_KEY = 'zinmatt_learner_email';

const GOOGLE_CLIENT_ID = String(import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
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
    return 'Cannot connect to backend server at http://localhost:5000. Please ensure the Backend server is running (`npm run dev` inside Backend) and try again.';
  }
  return msg || fallback;
};

export const postGoogleCredential = async (credential) => {
  const res = await fetch(`${AUTH_API_BASE}/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential }),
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
    const match = str.match(/^(?:day[-_]?)?([1-9])$/);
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
