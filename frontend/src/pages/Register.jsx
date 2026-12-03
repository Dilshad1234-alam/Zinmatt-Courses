import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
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
} from '../components/AuthCardParts';

export default function Register({ onAuthSuccess }) {
  const navigate = useNavigate();
  const { user, loginWithAuthResponse } = useAuth();
  const [method, setMethod] = useState('options');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
      navigate(data.user?.role === 'admin' ? '/admin' : '/courses');
      onAuthSuccess?.(data.user);
    } catch (err) {
      setError(formatRequestError(err, 'Unable to sign up with Google right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  const requestRegisterOtp = async () => {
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
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          password,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Unable to send OTP.');
      }
      setResendTimer(30);
      return true;
    } catch (err) {
      setError(formatRequestError(err, 'Unable to connect to authentication server.'));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    const sent = await requestRegisterOtp();
    if (sent) {
      setOtp('');
      setMethod('otp');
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
      navigate(data.user?.role === 'admin' ? '/admin' : '/courses');
      onAuthSuccess?.(data.user);
    } catch (err) {
      setError(formatRequestError(err, 'Unable to verify OTP right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 bg-[#f8f8f8] flex items-center justify-center px-4 py-10 sm:py-14">
      <div className="w-full max-w-[440px] sm:max-w-[480px] bg-[#ffffff] border border-[#e5e5e5] rounded-2xl p-6 sm:p-8 shadow-lg">
        {user ? (
          <div className="space-y-5 text-center">
            <img
              src="/favicon.png?v=2"
              alt="Zinmatt Courses"
              className="w-11 h-11 rounded-lg object-contain mx-auto"
            />
            <h1 className="font-heading font-bold text-2xl text-[#000000]">
              Signed in as {user.name}
            </h1>
            <button
              type="button"
              onClick={() => navigate('/courses')}
              className="w-full font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] py-3 rounded-lg transition-colors cursor-pointer"
            >
              Browse Courses
            </button>
          </div>
        ) : method === 'otp' ? (
          <OtpVerificationStep
            inputId="register-otp-code"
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
            onResend={async () => {
              const sent = await requestRegisterOtp();
              if (sent) {
                setNotice('A fresh 6-digit OTP has been sent to your email.');
              }
            }}
          />
        ) : method === 'options' ? (
          <div className="space-y-5">
            <div className="text-center">
              <img
                src="/favicon.png?v=2"
                alt="Zinmatt Courses"
                className="w-11 h-11 rounded-lg object-contain mx-auto mb-3"
              />
              <h1 className="font-heading font-bold text-2xl text-[#000000]">
                Create Account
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
                  setMethod('email');
                }}
                className="w-full font-body text-sm font-semibold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] py-3 px-4 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>Continue with email</span>
              </button>
            </div>

            <div className="text-center font-body text-sm text-[#525252] pt-1">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-bold text-[#000000] hover:text-[#ff6100] underline"
              >
                Log in
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => {
                setError('');
                setMethod('options');
              }}
              aria-label="Back to sign up options"
              className="inline-flex items-center gap-1 font-body text-xs sm:text-sm font-semibold text-[#525252] hover:text-[#ff6100] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <h1 className="font-heading font-bold text-2xl text-[#000000]">
              Create Account
            </h1>

            {error && (
              <div
                role="alert"
                className="font-body text-xs sm:text-sm font-medium text-[#000000] bg-[#f8f8f8] border border-[#ff6100] rounded-lg px-3.5 py-2.5"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="register-name"
                  className="block font-body text-xs sm:text-sm font-semibold text-[#000000] mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="register-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-[#000000] placeholder-[#525252] focus:outline-none focus:border-[#ff6100]"
                />
              </div>

              <div>
                <label
                  htmlFor="register-email"
                  className="block font-body text-xs sm:text-sm font-semibold text-[#000000] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="register-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-[#000000] placeholder-[#525252] focus:outline-none focus:border-[#ff6100]"
                />
              </div>

              <div>
                <label
                  htmlFor="register-password"
                  className="block font-body text-xs sm:text-sm font-semibold text-[#000000] mb-1.5"
                >
                  Password
                </label>
                <PasswordInput
                  id="register-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  placeholder="At least 6 characters"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] disabled:opacity-60 text-[#ffffff] py-3 rounded-lg transition-colors cursor-pointer"
              >
                {submitting ? 'Sending OTP...' : 'Create Account'}
              </button>
            </form>

            <div className="text-center font-body text-sm text-[#525252] pt-1">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-bold text-[#000000] hover:text-[#ff6100] underline"
              >
                Log in
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
