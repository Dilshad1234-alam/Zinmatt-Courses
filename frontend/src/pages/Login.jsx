import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, Mail } from 'lucide-react';
import {
  AUTH_API_BASE,
  formatRequestError,
  postGoogleCredential,
  useAuth,
} from '../context/AuthContext';
import { AuthGoogleButton, PasswordInput } from '../components/AuthCardParts';

export default function Login({ onAuthSuccess, onAfterLogout }) {
  const navigate = useNavigate();
  const { user, loginWithAuthResponse, logout } = useAuth();
  const [method, setMethod] = useState('options');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleSuccess = async (googleResponse) => {
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const data = await postGoogleCredential(googleResponse);
      loginWithAuthResponse(data);
      navigate(data.user?.role === 'admin' ? '/admin' : '/courses');
      onAuthSuccess?.(data.user);
    } catch (err) {
      setError(formatRequestError(err, 'Unable to sign in with Google right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${AUTH_API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Invalid email or password.');
      }
      loginWithAuthResponse(data);
      navigate(data.user?.role === 'admin' ? '/admin' : '/courses');
      onAuthSuccess?.(data.user);
    } catch (err) {
      setError(formatRequestError(err, 'Unable to sign in right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 bg-[#f8f8f8] flex items-center justify-center px-4 py-10 sm:py-14">
      <div className="w-full max-w-[440px] sm:max-w-[480px] bg-[#ffffff] border border-[#e5e5e5] rounded-2xl p-6 sm:p-8 shadow-lg">
        {user ? (
          <div className="space-y-5">
            <div className="flex items-center gap-3.5">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-12 h-12 rounded-full object-cover border border-[#e5e5e5]"
                />
              ) : (
                <span className="w-12 h-12 rounded-full bg-[#ff6100] text-[#ffffff] font-heading font-bold text-lg flex items-center justify-center shrink-0">
                  {(user.name || 'S').charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <h1 className="font-heading font-bold text-xl text-[#000000] truncate">
                  {user.name}
                </h1>
                <span className="block font-body text-sm text-[#525252] truncate">
                  {user.email}
                </span>
              </div>
            </div>

            <div className="bg-[#f8f8f8] border border-[#e5e5e5] rounded-xl p-4 font-body">
              <span className="block text-xs font-bold uppercase tracking-wider text-[#ff6100]">
                Enrolled Access
              </span>
              <span className="block text-sm text-[#000000] font-semibold mt-1">
                {user.hasFullBundle
                  ? 'Full 9-Day Business & Career Bundle Unlocked'
                  : (user.purchasedCourses?.length || 0) > 0
                    ? `${user.purchasedCourses.length} Day Session(s) Unlocked`
                    : 'No individual sessions unlocked yet'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => navigate('/courses')}
                className="flex-1 font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] py-3 rounded-lg transition-colors cursor-pointer"
              >
                Browse Courses
              </button>
              <button
                type="button"
                onClick={() => {
                  logout();
                  onAfterLogout?.();
                  setMethod('options');
                  setError('');
                  setNotice('');
                }}
                className="inline-flex items-center justify-center gap-2 font-body text-sm font-semibold border border-[#000000] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff] px-5 py-3 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : method === 'options' ? (
          <div className="space-y-5">
            <div className="text-center">
              <img
                src="/favicon.png?v=2"
                alt="Zinmatt Courses"
                className="w-11 h-11 rounded-lg object-contain mx-auto mb-3"
              />
              <h1 className="font-heading font-bold text-2xl text-[#000000]">
                Log in to Zinmatt Courses
              </h1>
            </div>

            {error && (
              <div
                role="alert"
                className="font-body text-xs sm:text-sm font-medium text-[#000000] bg-[#f8f8f8] border border-[#ff6100] rounded-lg px-3.5 py-2.5"
              >
                {error}
              </div>
            )}

            <div className="space-y-3">
              <AuthGoogleButton
                disabled={submitting}
                onStart={() => {
                  setError('');
                  setNotice('');
                }}
                onSuccess={handleGoogleSuccess}
                onError={(msg) => setError(msg)}
              />

              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setError('');
                  setNotice('');
                  setMethod('email');
                }}
                className="w-full font-body text-sm font-semibold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] py-3 px-4 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>Continue with email</span>
              </button>
            </div>

            <div className="text-center font-body text-sm text-[#525252] pt-1">
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="font-bold text-[#000000] hover:text-[#ff6100] underline"
              >
                Sign up
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => {
                setError('');
                setNotice('');
                setMethod('options');
              }}
              aria-label="Back to login options"
              className="inline-flex items-center gap-1 font-body text-xs sm:text-sm font-semibold text-[#525252] hover:text-[#ff6100] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <h1 className="font-heading font-bold text-2xl text-[#000000]">
              Log in with Email
            </h1>

            {error && (
              <div
                role="alert"
                className="font-body text-xs sm:text-sm font-medium text-[#000000] bg-[#f8f8f8] border border-[#ff6100] rounded-lg px-3.5 py-2.5"
              >
                {error}
              </div>
            )}

            {notice && (
              <div className="font-body text-xs sm:text-sm font-medium text-[#000000] bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5">
                {notice}
              </div>
            )}

            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block font-body text-xs sm:text-sm font-semibold text-[#000000] mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-[#000000] placeholder-[#525252] focus:outline-none focus:border-[#ff6100]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="login-password"
                    className="block font-body text-xs sm:text-sm font-semibold text-[#000000]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setNotice(
                        'Please contact Zinmatt support to reset your email password, or use Continue with Google.'
                      )
                    }
                    className="font-body text-xs font-semibold text-[#525252] hover:text-[#ff6100] cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <PasswordInput
                  id="login-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] disabled:opacity-60 text-[#ffffff] py-3 rounded-lg transition-colors cursor-pointer"
              >
                {submitting ? 'Logging In...' : 'Log In'}
              </button>
            </form>

            <div className="text-center font-body text-sm text-[#525252] pt-1">
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="font-bold text-[#000000] hover:text-[#ff6100] underline"
              >
                Sign up
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
