import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  required?: boolean;
  showStrength?: boolean;
  onValidationChange?: (isValid: boolean, errors: string[]) => void;
}

export default function PasswordInput({
  value,
  onChange,
  placeholder = 'Password',
  className = '',
  required = false,
  showStrength = false,
  onValidationChange,
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const validatePassword = (password: string): { valid: boolean; errors: string[] } => {
    const errs: string[] = [];

    if (password.length < 8) {
      errs.push('At least 8 characters');
    }

    if (!/[A-Z]/.test(password)) {
      errs.push('One uppercase letter');
    }

    if (!/[a-z]/.test(password)) {
      errs.push('One lowercase letter');
    }

    if (!/[0-9]/.test(password)) {
      errs.push('One number');
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errs.push('One special character');
    }

    return {
      valid: errs.length === 0,
      errors: errs,
    };
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);

    if (showStrength && onValidationChange) {
      const validation = validatePassword(newValue);
      setErrors(validation.errors);
      onValidationChange(validation.valid, validation.errors);
    }
  };

  const getStrengthColor = () => {
    if (value.length === 0) return 'bg-gray-200 dark:bg-gray-700';
    if (errors.length >= 4) return 'bg-red-500';
    if (errors.length >= 2) return 'bg-yellow-500';
    if (errors.length === 1) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const getStrengthText = () => {
    if (value.length === 0) return '';
    if (errors.length >= 4) return 'Weak';
    if (errors.length >= 2) return 'Fair';
    if (errors.length === 1) return 'Good';
    return 'Strong';
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <input
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          required={required}
          className={`w-full px-4 py-2 pr-10 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary ${className}`}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? (
            <EyeOff className="h-5 w-5" />
          ) : (
            <Eye className="h-5 w-5" />
          )}
        </button>
      </div>

      {showStrength && value.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${getStrengthColor()}`}
                style={{
                  width: `${Math.max(0, 100 - (errors.length * 25))}%`,
                }}
              />
            </div>
            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
              {getStrengthText()}
            </span>
          </div>

          {errors.length > 0 && (
            <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
              <p className="font-medium">Password must contain:</p>
              <ul className="list-disc list-inside space-y-0.5">
                {errors.map((error, index) => (
                  <li key={index} className="text-red-600 dark:text-red-400">
                    {error}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {errors.length === 0 && value.length > 0 && (
            <p className="text-xs text-green-600 dark:text-green-400">
              ✓ Password meets all requirements
            </p>
          )}
        </div>
      )}
    </div>
  );
}




