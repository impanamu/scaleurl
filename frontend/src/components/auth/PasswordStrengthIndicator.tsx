import React from 'react';

interface PasswordStrengthIndicatorProps {
  password: string;
}

export type PasswordStrength = {
  score: number; // 0 to 4
  label: string;
  colorClass: string;
  barColor: string;
};

export function evaluatePasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return { score: 0, label: '', colorClass: 'text-slate-400', barColor: 'bg-slate-200' };
  }

  // Under 8 characters is strictly Weak (backend requirement)
  if (password.length < 8) {
    return {
      score: 1,
      label: 'Weak (min 8 characters required)',
      colorClass: 'text-rose-600',
      barColor: 'bg-rose-500',
    };
  }

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const varietyCount = [hasLower, hasUpper, hasNumber, hasSpecial].filter(Boolean).length;

  if (password.length >= 10 && varietyCount >= 3) {
    return {
      score: 4,
      label: 'Strong',
      colorClass: 'text-emerald-700',
      barColor: 'bg-emerald-600',
    };
  }

  if (varietyCount >= 3 || (password.length >= 12 && varietyCount >= 2)) {
    return {
      score: 3,
      label: 'Good',
      colorClass: 'text-emerald-600',
      barColor: 'bg-emerald-500',
    };
  }

  if (varietyCount >= 2 || password.length >= 8) {
    return {
      score: 2,
      label: 'Fair',
      colorClass: 'text-amber-600',
      barColor: 'bg-amber-500',
    };
  }

  return {
    score: 1,
    label: 'Weak',
    colorClass: 'text-rose-600',
    barColor: 'bg-rose-500',
  };
}

export const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({ password }) => {
  if (!password) return null;

  const strength = evaluatePasswordStrength(password);

  return (
    <div className="mt-2 space-y-1.5 animate-in fade-in duration-150">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-slate-500 font-medium">Password strength</span>
        <span className={`font-semibold ${strength.colorClass}`}>{strength.label}</span>
      </div>

      {/* 4-segment strength bar */}
      <div className="grid grid-cols-4 gap-1.5 h-1.5">
        {[1, 2, 3, 4].map((step) => {
          const isFilled = strength.score >= step;
          return (
            <div
              key={step}
              className={`h-full rounded-full transition-colors duration-200 ${
                isFilled ? strength.barColor : 'bg-slate-100'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};

export default PasswordStrengthIndicator;
