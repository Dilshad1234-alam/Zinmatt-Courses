import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, Mail, Shield, X } from 'lucide-react';
import {
  AUTH_API_BASE,
  formatRequestError,
  postGoogleCredential,
  useAuth,
} from '../context/AuthContext';
import {
  AuthGoogleButton,
  OtpVerificationStep,
  PasswordInput,
} from './AuthCardParts';

function AuthModalBody({ initialMode, onClose, onAuthSuccess, onAfterLogout }) {
  const navigate = useNavigate();
  const { user, loginWithAuthResponse, logout } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [method, setMethod] = useState('options');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isSignup = mode === 'signup';

  useEffect(() => {
    if (resendTimer <= 0) return undefined;
    const timer = window.setTimeout(() => {
      setResendTimer((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [resendTimer]);

  const handleGoogleSuccess = async (googleResponse) => {
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const data = await postGoogleCredential(googleResponse);
      loginWithAuthResponse(data);
      onClose();
      onAuthSuccess?.(data.user);
    } catch (err) {
      setError(formatRequestError(err, 'Unable to sign in with Google right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  const requestSignupOtp = async () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return false;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return false;
    }

    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const res = await fetch(`${AUTH_API_BASE}/register/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, email: cleanEmail, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Unable to send verification OTP.');
      }
      setResendTimer(30);
      return true;
    } catch (err) {
      setError(formatRequestError(err, 'Unable to send OTP email right now.'));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (isSignup) {
      const sent = await requestSignupOtp();
      if (sent) {
        setOtp('');
        setMethod('otp');
      }
      return;
    }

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
        throw new Error(data.message || 'Invalid email or password');
      }
      loginWithAuthResponse(data);
      onClose();
      onAuthSuccess?.(data.user);
    } catch (err) {
      setError(formatRequestError(err, 'Unable to sign in right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const cleanEmail = email.trim().toLowerCase();
    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter the 6-digit OTP sent to your email.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${AUTH_API_BASE}/register/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, otp }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Invalid or expired OTP.');
      }
      loginWithAuthResponse(data);
      onClose();
      onAuthSuccess?.(data.user);
    } catch (err) {
      setError(formatRequestError(err, 'Unable to verify OTP right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    const sent = await requestSignupOtp();
    if (sent) {
      setNotice('A fresh 6-digit OTP has been sent to your email.');
    }
  };

  const switchMode = () => {
    setError('');
    setNotice('');
    setOtp('');
    setResendTimer(0);
    setMode((prev) => {
      const next = prev === 'signup' ? 'login' : 'signup';
      if (method === 'otp') setMethod('email');
      return next;
    });
  };

  if (user) {
    return (
      <div className="space-y-5">
        <div className="flex items-center gap-3.5 pr-8">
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
            <h3 className="font-heading font-bold text-xl text-[#000000] truncate">
              {user.name}
            </h3>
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
          {user.role === 'admin' ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('/admin');
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] py-3 rounded-lg transition-colors cursor-pointer"
            >
              <Shield className="w-4 h-4" />
              <span>Admin Dashboard</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="flex-1 font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] py-3 rounded-lg transition-colors cursor-pointer"
            >
              Continue Learning
            </button>
          )}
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
    );
  }

  if (method === 'otp') {
    return (
      <OtpVerificationStep
        inputId="modal-otp-code"
        otp={otp}
        onOtpChange={setOtp}
        resendTimer={resendTimer}
        submitting={submitting}
        error={error}
        notice={notice}
        onBack={() => {
          setError('');
          setNotice('');
          setMethod('email');
        }}
        onSubmit={handleVerifyOtp}
        onResend={handleResendOtp}
      />
    );
  }

  if (method === 'options') {
    return (
      <div className="space-y-5">
        <div className="text-center pt-1">
          <img
            src="/favicon.png?v=2"
            alt="Zinmatt Courses"
            className="w-11 h-11 rounded-lg object-contain mx-auto mb-3"
          />
          <h3 className="font-heading font-bold text-2xl text-[#000000]">
            {isSignup ? 'Create Account' : 'Log in to Zinmatt Courses'}
          </h3>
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
          {isSignup ? 'Already have an account? ' : "Don't have an account? "}
          <button
            type="button"
            onClick={switchMode}
            className="font-bold text-[#000000] hover:text-[#ff6100] underline cursor-pointer"
          >
            {isSignup ? 'Log in' : 'Sign up'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => {
          setError('');
          setNotice('');
          setMethod('options');
        }}
        aria-label="Back to options"
        className="inline-flex items-center gap-1 font-body text-xs sm:text-sm font-semibold text-[#525252] hover:text-[#ff6100] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <h3 className="font-heading font-bold text-2xl text-[#000000]">
        {isSignup ? 'Create Account' : 'Log in with Email'}
      </h3>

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

      <form onSubmit={handleEmailSubmit} className="space-y-4">
        {isSignup && (
          <div>
            <label
              htmlFor="modal-register-name"
              className="block font-body text-xs sm:text-sm font-semibold text-[#000000] mb-1.5"
            >
              Full Name
            </label>
            <input
              id="modal-register-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-[#000000] placeholder-[#525252] focus:outline-none focus:border-[#ff6100]"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="modal-auth-email"
            className="block font-body text-xs sm:text-sm font-semibold text-[#000000] mb-1.5"
          >
            Email address
          </label>
          <input
            id="modal-auth-email"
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
              htmlFor="modal-auth-password"
              className="block font-body text-xs sm:text-sm font-semibold text-[#000000]"
            >
              Password
            </label>
            {!isSignup && (
              <button
                type="button"
                onClick={() =>
                  setNotice(
                    'Please contact Zinmatt support to reset your email password, or use Continue with Google.'
                  )
                }
                className="font-body text-xs font-semibold text-[#525252] hover:text-[#ff6100] cursor-pointer"
              >
                Forgot password
              </button>
            )}
          </div>
          <PasswordInput
            id="modal-auth-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={isSignup ? 6 : undefined}
            placeholder={isSignup ? 'At least 6 characters' : 'Enter your password'}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] disabled:opacity-60 text-[#ffffff] py-3 rounded-lg transition-colors cursor-pointer"
        >
          {submitting
            ? isSignup
              ? 'Sending OTP...'
              : 'Logging In...'
            : isSignup
              ? 'Create Account'
              : 'Log In'}
        </button>
      </form>

      <div className="text-center font-body text-sm text-[#525252] pt-1">
        {isSignup ? 'Already have an account? ' : "Don't have an account? "}
        <button
          type="button"
          onClick={switchMode}
          className="font-bold text-[#000000] hover:text-[#ff6100] underline cursor-pointer"
        >
          {isSignup ? 'Log in' : 'Sign up'}
        </button>
      </div>
    </div>
  );
}

export default function AuthModal({ onAuthSuccess, onAfterLogout }) {
  const { authModalOpen, authModalMode, closeAuthModal } = useAuth();

  useEffect(() => {
    if (!authModalOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#000000]/65 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={closeAuthModal}
    >
      <div
        className="relative w-full max-w-[440px] sm:max-w-[480px] bg-[#ffffff] text-[#000000] border border-[#e5e5e5] rounded-2xl p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Close login modal"
          className="absolute top-4 right-4 w-8 h-8 rounded-full text-[#525252] hover:bg-[#f8f8f8] hover:text-[#000000] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <AuthModalBody
          key={authModalMode}
          initialMode={authModalMode}
          onClose={closeAuthModal}
          onAuthSuccess={onAuthSuccess}
          onAfterLogout={onAfterLogout}
        />
      </div>
    </div>
  );
}
