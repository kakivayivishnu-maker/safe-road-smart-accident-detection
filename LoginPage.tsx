import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { AuthBackdropVisual } from '../components/AuthBackdropVisual';
import { BrandMark } from '../components/BrandMark';
import { LiveLoginLocationBar } from '../components/LiveLoginLocationBar';
import { DEMO_LOGIN_EMAIL, DEMO_LOGIN_PASSWORD } from '../data/demoData';
import { useLoginLocation } from '../hooks/useLoginLocation';
import { authService } from '../services/authService';
import type { LoginLocationRecord, UserProfile } from '../types/safeguard';
import { validateLoginForm, type FieldErrors } from '../utils/validation';

interface LoginPageProps {
  onLoginSuccess: (user: UserProfile, location: LoginLocationRecord | null) => void;
  onGoToRegister: () => void;
}

export function LoginPage({ onLoginSuccess, onGoToRegister }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [authError, setAuthError] = useState<string | null>(null);

  const { locationState, detectLocation } = useLoginLocation(true);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError(null);

    const validationErrors = validateLoginForm(email, password);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const result = authService.signIn(email, password);
    if (!result.ok || !result.user) {
      setAuthError(result.error ?? 'Unable to sign in.');
      return;
    }

    onLoginSuccess(result.user, locationState.record);
  };

  const handleFillDemo = () => {
    setEmail(DEMO_LOGIN_EMAIL);
    setPassword(DEMO_LOGIN_PASSWORD);
    setErrors({});
    setAuthError(null);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#060D1F]">
      <AuthBackdropVisual />

      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16">
        <div className="lg:hidden">
          <BrandMark />
        </div>

        <div className="w-full max-w-[420px] mx-auto my-auto py-8 space-y-7">
          <div className="space-y-1.5">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-white">
              Sign in to SAFEGUARD
            </h1>
            <p className="text-sm text-[#8FA5C9]">
              Sign in with your own email and password, or use the demo account below.
            </p>
          </div>

          {/* Live Location of Login Place */}
          <LiveLoginLocationBar
            locationState={locationState}
            onRefresh={detectLocation}
            variant="compact"
          />

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {authError && (
              <div
                role="alert"
                className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-xs text-[#FCA5A5]"
              >
                {authError}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-xs font-medium text-[#C5D5EE]">
                Email Address
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="demo@safeguard.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'login-email-error' : undefined}
                className="w-full rounded-lg border border-[#192E59] bg-[#0A142B] px-3.5 py-2.5 text-sm text-white placeholder-[#5C7399] focus:border-[#3B82F6] focus:outline-none"
              />
              {errors.email && (
                <p id="login-email-error" className="text-xs text-[#F87171]">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="block text-xs font-medium text-[#C5D5EE]">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'login-password-error' : undefined}
                  className="w-full rounded-lg border border-[#192E59] bg-[#0A142B] pl-3.5 pr-11 py-2.5 text-sm text-white placeholder-[#5C7399] focus:border-[#3B82F6] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-md text-[#8DA4C8] hover:text-white cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p id="login-password-error" className="text-xs text-[#F87171]">
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-3 text-sm font-medium text-white hover:bg-[#1D4ED8] cursor-pointer mt-1"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Sign In</span>
            </button>
          </form>

          {/* Clean, Uncluttered Demo Credentials & Registration Footer */}
          <div className="space-y-4 pt-4 border-t border-[#14264A]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono text-[#8DA4C8]">
                {DEMO_LOGIN_EMAIL} / {DEMO_LOGIN_PASSWORD}
              </span>
              <button
                type="button"
                onClick={handleFillDemo}
                className="font-medium text-[#38BDF8] hover:text-[#60A5FA] cursor-pointer whitespace-nowrap"
              >
                Use Demo
              </button>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-[#8DA4C8]">New to SAFEGUARD?</span>
              <button
                type="button"
                onClick={onGoToRegister}
                className="font-medium text-[#E6EEF9] hover:text-[#38BDF8] cursor-pointer"
              >
                Create an account
              </button>
            </div>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7088B0] lg:hidden pt-6 border-t border-[#14264A]">
          <span>SAFEGUARD – Smart Accident Detection</span>
          <span>Developer: Vishnu Vardhan</span>
        </footer>
      </div>
    </div>
  );
}
