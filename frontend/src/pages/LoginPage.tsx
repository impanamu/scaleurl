import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Link2, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthShowcase } from '../components/auth/AuthShowcase';

export const LoginPage: React.FC = () => {
  const { login, isLoading, error, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setValidationError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setValidationError('Please enter your email address.');
      return;
    }

    if (!password) {
      setValidationError('Please enter your password.');
      return;
    }

    try {
      await login({ email: trimmedEmail, password });
    } catch {
      // API error message is populated and handled via AuthContext
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      {/* Left: Authentication Form Column */}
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

        {/* Center: Sign In Form */}
        <div className="my-auto w-full max-w-sm sm:max-w-md mx-auto py-8 animate-in fade-in duration-200">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Welcome back
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
              Shorten links. Track performance. Scale effortlessly.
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
                htmlFor="login-email"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Email address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="login-email"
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

            {/* Password Field with Show/Hide Toggle */}
            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="••••••••"
                  autoComplete="current-password"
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
            </div>

            {/* Sign In Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 bg-[#0d5435] hover:bg-[#093e27] active:scale-[0.99] text-white font-medium py-2.5 rounded-xl text-sm transition-all shadow-[0_1px_2px_rgba(0,0,0,0.05)] disabled:opacity-50 flex items-center justify-center min-h-[42px]"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Navigation to Signup */}
          <div className="mt-6 text-center text-xs text-slate-500">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="text-brand-800 hover:text-brand-950 font-semibold hover:underline transition-colors"
            >
              Sign up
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

export default LoginPage;
