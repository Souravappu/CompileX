import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, LogIn, UserPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';

interface LoginPromptProps {
  isOpen: boolean;
  onClose: () => void;
  featureName: string;
  redirectTo?: string;
}

export default function LoginPrompt({ isOpen, onClose, featureName, redirectTo }: LoginPromptProps) {
  const navigate = useNavigate();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = () => {
    setIsLoggingIn(true);
    // Store redirect path in localStorage
    if (redirectTo) {
      localStorage.setItem('redirectAfterLogin', redirectTo);
    }
    navigate('/login');
  };

  const handleSignup = () => {
    // Store redirect path in localStorage
    if (redirectTo) {
      localStorage.setItem('redirectAfterLogin', redirectTo);
    }
    navigate('/signup');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Login Required
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mb-6">
            <p className="text-gray-600 dark:text-gray-400 mb-2">
              To access <span className="font-semibold text-gray-900 dark:text-white">{featureName}</span>, please log in to your account.
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-500">
              Don't have an account? Sign up is free and takes just a moment.
            </p>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              <LogIn className="h-5 w-5" />
              {isLoggingIn ? 'Redirecting...' : 'Log In'}
            </button>

            <button
              onClick={handleSignup}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-semibold"
            >
              <UserPlus className="h-5 w-5" />
              Sign Up
            </button>
          </div>

          <p className="text-xs text-gray-500 dark:text-gray-400 mt-4 text-center">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

