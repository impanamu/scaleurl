import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Eye, EyeOff, Link2, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthShowcase } from '../components/auth/AuthShowcase';
import { PasswordStrengthIndicator } from '../components/auth/PasswordStrengthIndicator';

export const RegisterPage: React.FC = () => {
  const { registerAndLogin, isLoading, error, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setValidationError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    if (password.length < 8) {
      setValidationError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setValidationError('Passwords do not match. Please verify your password.');
      return;
    }

    try {
      await registerAndLogin({ email: trimmedEmail, password });
    } catch {
      // API error message is populated and handled via AuthContext
    }
  };

  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      {/* Left: Registration Form Column */}
      <div className="w-full lg:w-1/2 xl:w-5/12 flex flex-col justify-between p-6 sm:p-10 lg:p-14 min-h-screen">
        {/* Brand Header */}
        <div className="flex items-center space-x-2.5">
          <div className="text-brand-600 flex-shrink-0">
            <Link2 className="w-6 h-6 stroke-[2.5] rotate-[-45deg]" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            ScaleURL
          </span>
        </div>

        {/* Center: Create Account Form */}
        <div className="my-auto w-full max-w-sm sm:max-w-md mx-auto py-8 animate-in fade-in duration-200">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Create your account
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
              Start creating short links, tracking analytics, and scaling your reach.
            </p>
          </div>

          {/* Validation or API Error Banner */}
          {(validationError || error) && (
            <div className="mb-5 p-3.5 bg-red-50/80 border border-red-200 text-red-700 rounded-xl text-xs flex items-start space-x-2 animate-in fade-in duration-150">
              <span className="font-medium">{validationError || error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field with Mail Icon */}
            <div>
              <label
                htmlFor="register-email"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Email address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="register-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="user@example.com"
                  autoComplete="email"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-slate-200/90 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition-all"
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Password Field with Show/Hide Toggle & Strength Indicator */}
            <div>
              <label
                htmlFor="register-password"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200/90 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition-all"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Password Strength Indicator */}
              <PasswordStrengthIndicator password={password} />
            </div>

            {/* Confirm Password Field with Client-side Match Validation */}
            <div>
              <label
                htmlFor="register-confirm-password"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Confirm password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="register-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  className={`w-full pl-10 pr-10 py-2.5 bg-white border rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                    passwordsMismatch
                      ? 'border-rose-300 focus:ring-rose-500'
                      : passwordsMatch
                      ? 'border-emerald-300 focus:ring-brand-600'
                      : 'border-slate-200/90 focus:ring-brand-600'
                  }`}
                  disabled={isLoading}
                />
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center space-x-1.5">
                  {passwordsMatch && (
                    <Check className="w-4 h-4 text-emerald-600" />
                  )}
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {passwordsMismatch && (
                <p className="mt-1 text-[11px] text-rose-600 font-medium animate-in fade-in duration-100">
                  Passwords do not match.
                </p>
              )}
            </div>

            {/* Create Account Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 bg-[#0d5435] hover:bg-[#093e27] active:scale-[0.99] text-white font-medium py-2.5 rounded-xl text-sm transition-all shadow-[0_1px_2px_rgba(0,0,0,0.05)] disabled:opacity-50 flex items-center justify-center min-h-[42px]"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          {/* Navigation to Sign In */}
          <div className="mt-6 text-center text-xs text-slate-500">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-brand-800 hover:text-brand-950 font-semibold hover:underline transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-center lg:text-left text-[11px] text-slate-400">
          &copy; {new Date().getFullYear()} ScaleURL. Professional link management platform.
        </div>
      </div>

      {/* Right: Product Showcase Column (Desktop only, hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-7/12">
        <AuthShowcase />
      </div>
    </div>
  );
};

export default RegisterPage;
