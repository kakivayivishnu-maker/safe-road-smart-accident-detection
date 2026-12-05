import { useState, type FormEvent } from 'react';
import { UserPlus } from 'lucide-react';
import { AuthBackdropVisual } from '../components/AuthBackdropVisual';
import { BrandMark } from '../components/BrandMark';
import { LiveLoginLocationBar } from '../components/LiveLoginLocationBar';
import { useLoginLocation } from '../hooks/useLoginLocation';
import { authService } from '../services/authService';
import type { LoginLocationRecord, UserProfile } from '../types/safeguard';
import { validateRegistrationForm, type FieldErrors } from '../utils/validation';

interface RegisterPageProps {
  onRegisterSuccess: (user: UserProfile, location: LoginLocationRecord | null) => void;
  onGoToLogin: () => void;
}

export function RegisterPage({ onRegisterSuccess, onGoToLogin }: RegisterPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { locationState, detectLocation } = useLoginLocation(true);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const validationErrors = validateRegistrationForm({
      fullName,
      email,
      phone,
      vehicleModel,
      vehiclePlate,
      password,
      confirmPassword,
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const result = authService.register({
      fullName,
      email,
      phone,
      vehicleModel,
      vehiclePlate,
      password,
    });

    if (!result.ok || !result.user) {
      setSubmitError(result.error ?? 'Registration could not be completed.');
      return;
    }

    onRegisterSuccess(result.user, locationState.record);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#060D1F]">
      <AuthBackdropVisual />

      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16">
        <div className="lg:hidden">
          <BrandMark />
        </div>

        <div className="w-full max-w-lg mx-auto my-auto py-8 space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-white">
              Create Driver Profile
            </h1>
            <p className="text-sm text-[#8FA5C9]">
              Register your driver and vehicle profile to access SAFEGUARD.
            </p>
          </div>

          <LiveLoginLocationBar
            locationState={locationState}
            onRefresh={detectLocation}
            variant="compact"
          />

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {submitError && (
              <div
                role="alert"
                className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-xs text-[#FCA5A5]"
              >
                {submitError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="reg-fullname" className="block text-xs font-medium text-[#C5D5EE]">
                  Full Name
                </label>
                <input
                  id="reg-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Vishnu Vardhan"
                  aria-invalid={Boolean(errors.fullName)}
                  className="w-full rounded-lg border border-[#1D3564] bg-[#0B152C] px-3.5 py-2.5 text-sm text-white placeholder-[#60769C] focus:border-[#3B82F6] focus:outline-none"
                />
                {errors.fullName && <p className="text-xs text-[#F87171]">{errors.fullName}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-phone" className="block text-xs font-medium text-[#C5D5EE]">
                  Emergency Phone
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98480 11220"
                  aria-invalid={Boolean(errors.phone)}
                  className="w-full rounded-lg border border-[#1D3564] bg-[#0B152C] px-3.5 py-2.5 text-sm text-white placeholder-[#60769C] focus:border-[#3B82F6] focus:outline-none"
                />
                {errors.phone && <p className="text-xs text-[#F87171]">{errors.phone}</p>}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="block text-xs font-medium text-[#C5D5EE]">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="driver@example.com"
                aria-invalid={Boolean(errors.email)}
                className="w-full rounded-lg border border-[#1D3564] bg-[#0B152C] px-3.5 py-2.5 text-sm text-white placeholder-[#60769C] focus:border-[#3B82F6] focus:outline-none"
              />
              {errors.email && <p className="text-xs text-[#F87171]">{errors.email}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="reg-vehicle" className="block text-xs font-medium text-[#C5D5EE]">
                  Vehicle Model (Optional)
                </label>
                <input
                  id="reg-vehicle"
                  type="text"
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  placeholder="Hyundai Ioniq 5"
                  className="w-full rounded-lg border border-[#1D3564] bg-[#0B152C] px-3.5 py-2.5 text-sm text-white placeholder-[#60769C] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-plate" className="block text-xs font-medium text-[#C5D5EE]">
                  Registration Plate (Optional)
                </label>
                <input
                  id="reg-plate"
                  type="text"
                  value={vehiclePlate}
                  onChange={(e) => setVehiclePlate(e.target.value)}
                  placeholder="TS-09-SG-2026"
                  className="w-full rounded-lg border border-[#1D3564] bg-[#0B152C] px-3.5 py-2.5 text-sm text-white placeholder-[#60769C] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="reg-password" className="block text-xs font-medium text-[#C5D5EE]">
                  Password
                </label>
                <input
                  id="reg-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  aria-invalid={Boolean(errors.password)}
                  className="w-full rounded-lg border border-[#1D3564] bg-[#0B152C] px-3.5 py-2.5 text-sm text-white placeholder-[#60769C] focus:border-[#3B82F6] focus:outline-none"
                />
                {errors.password && <p className="text-xs text-[#F87171]">{errors.password}</p>}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reg-confirm-password"
                  className="block text-xs font-medium text-[#C5D5EE]"
                >
                  Confirm Password
                </label>
                <input
                  id="reg-confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  aria-invalid={Boolean(errors.confirmPassword)}
                  className="w-full rounded-lg border border-[#1D3564] bg-[#0B152C] px-3.5 py-2.5 text-sm text-white placeholder-[#60769C] focus:border-[#3B82F6] focus:outline-none"
                />
                {errors.confirmPassword && (
                  <p className="text-xs text-[#F87171]">{errors.confirmPassword}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-3 text-sm font-medium text-white hover:bg-[#1D4ED8] cursor-pointer mt-2"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Create Account &amp; Enter Dashboard</span>
            </button>
          </form>

          <div className="flex items-center justify-between pt-2 border-t border-[#16294F] text-sm">
            <span className="text-[#8DA4C8]">Already registered?</span>
            <button
              type="button"
              onClick={onGoToLogin}
              className="font-medium text-[#38BDF8] hover:text-[#60A5FA] cursor-pointer"
            >
              Sign in instead
            </button>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7088B0] lg:hidden pt-6 border-t border-[#16294F]">
          <span>SAFEGUARD – Smart Accident Detection</span>
          <span>Developer: Vishnu Vardhan</span>
        </footer>
      </div>
    </div>
  );
}
