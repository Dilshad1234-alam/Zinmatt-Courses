import { useState } from 'react';
import { useGoogleLogin, useGoogleOAuth } from '@react-oauth/google';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { isGoogleConfigured } from '../context/AuthContext';

function GoogleButtonBadge({ label }) {
  return (
    <>
      <span className="w-5 h-5 rounded-full bg-[#000000] text-[#ffffff] font-heading font-bold text-xs inline-flex items-center justify-center shrink-0">
        G
      </span>
      <span>{label}</span>
    </>
  );
}

function ConfiguredGoogleButton({ disabled, onStart, onSuccess, onError }) {
  const { scriptLoadedSuccessfully } = useGoogleOAuth();

  const triggerGoogleLogin = useGoogleLogin({
    flow: 'auth-code',
    onSuccess: (codeResponse) => {
      if (!codeResponse?.code) {
        onError?.('Google did not return an authorization code. Please try again.');
        return;
      }
      onSuccess?.(codeResponse);
    },
    onError: (oauthErr) => {
      const code = String(oauthErr?.error || '').toLowerCase();
      if (code === 'access_denied') {
        onError?.('Google Sign-In was cancelled. Please approve access or continue with email.');
        return;
      }
      onError?.(
        oauthErr?.error_description ||
          'Google Sign-In failed. Please try again or continue with email.'
      );
    },
    onNonOAuthError: (nonOAuthErr) => {
      const type = String(nonOAuthErr?.type || '').toLowerCase();
      if (type === 'popup_closed') {
        onError?.(
          'Google Sign-In was closed before finishing. Please try again or continue with email.'
        );
        return;
      }
      if (type === 'popup_failed_to_open') {
        onError?.(
          'Google Sign-In popup was blocked by your browser. Please allow popups for this site or continue with email.'
        );
        return;
      }
      onError?.('Unable to open Google Sign-In window. Please try again or continue with email.');
    },
  });

  const handleClick = () => {
    onStart?.();
    if (!scriptLoadedSuccessfully || !window.google?.accounts?.oauth2) {
      onError?.(
        'Google Sign-In could not be loaded (it may be blocked by your browser, ad blocker, or network). Please allow accounts.google.com or continue with email.'
      );
      return;
    }
    triggerGoogleLogin();
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      className="w-full font-body text-sm font-semibold bg-[#ffffff] hover:bg-[#f8f8f8] disabled:opacity-60 text-[#000000] border border-[#000000] py-3 px-4 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2.5"
    >
      <GoogleButtonBadge
        label={disabled ? 'Connecting with Google...' : 'Continue with Google'}
      />
    </button>
  );
}

export function AuthGoogleButton({
  disabled = false,
  onStart,
  onSuccess,
  onError,
}) {
  if (isGoogleConfigured) {
    return (
      <ConfiguredGoogleButton
        disabled={disabled}
        onStart={onStart}
        onSuccess={onSuccess}
        onError={onError}
      />
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        onStart?.();
        onError?.(
          'Google Sign-In is not configured yet (set VITE_GOOGLE_CLIENT_ID in frontend/.env and GOOGLE_CLIENT_ID in Backend/.env), or click "Continue with email" below.'
        );
      }}
      className="w-full font-body text-sm font-semibold bg-[#ffffff] hover:bg-[#f8f8f8] disabled:opacity-60 text-[#000000] border border-[#000000] py-3 px-4 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2.5"
    >
      <GoogleButtonBadge label="Continue with Google" />
    </button>
  );
}

export function PasswordInput({
  value,
  onChange,
  placeholder = 'Enter your password',
  minLength,
  id,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        required
        minLength={minLength}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg pl-3.5 pr-10 py-2.5 text-[#000000] placeholder-[#525252] focus:outline-none focus:border-[#ff6100]"
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#525252] hover:text-[#000000] p-1 cursor-pointer"
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

export function OtpVerificationStep({
  otp,
  onOtpChange,
  resendTimer,
  submitting,
  error,
  notice,
  onBack,
  onSubmit,
  onResend,
  inputId = 'auth-otp-code',
}) {
  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to registration form"
        className="inline-flex items-center gap-1 font-body text-xs sm:text-sm font-semibold text-[#525252] hover:text-[#ff6100] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <h3 className="font-heading font-bold text-2xl text-[#000000]">
        Verify Email OTP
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

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor={inputId}
              className="block font-body text-xs sm:text-sm font-semibold text-[#000000]"
            >
              6-Digit OTP
            </label>
            <button
              type="button"
              disabled={resendTimer > 0 || submitting}
              onClick={onResend}
              className={`font-body text-xs font-semibold transition-colors ${
                resendTimer > 0 || submitting
                  ? 'text-[#525252] cursor-not-allowed'
                  : 'text-[#ff6100] hover:text-[#000000] cursor-pointer'
              }`}
            >
              {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : 'Resend OTP'}
            </button>
          </div>
          <input
            id={inputId}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            maxLength={6}
            value={otp}
            onChange={(e) => onOtpChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            className="w-full font-mono text-center text-xl font-bold tracking-[0.4em] bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-3 text-[#000000] placeholder-[#525252]/50 focus:outline-none focus:border-[#ff6100]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || otp.length !== 6}
          className="w-full font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] disabled:opacity-60 text-[#ffffff] py-3 rounded-lg transition-colors cursor-pointer"
        >
          {submitting ? 'Verifying...' : 'Verify & Create Account'}
        </button>
      </form>
    </div>
  );
}
