import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import OTPInput from '../../components/auth/OTPInput';
import PasswordInput from '../../components/auth/PasswordInput';
import api from '../../services/api';

type Step = 'request' | 'verify' | 'reset';

export default function ForgotPassword() {
  const [step, setStep] = useState<Step>('request');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [verifiedOTP, setVerifiedOTP] = useState<string>('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordValid, setPasswordValid] = useState(false);
  const navigate = useNavigate();

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await api.post('/auth/forgot-password', { email });
      toast.success('Password reset code sent to your email');
      setStep('verify');
    } catch (error: any) {
      // Don't reveal if email exists for security
      toast.success('If an account exists with this email, a password reset code has been sent.');
      setStep('verify');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (otp: string) => {
    setIsVerifying(true);
    setOtpError('');

    try {
      // Verify OTP and store it for password reset
      const response = await api.post('/auth/verify-otp', { 
        email, 
        code: otp, 
        type: 'password-reset' 
      });
      setVerifiedOTP(otp);
      setStep('reset');
      toast.success('OTP verified. Please set your new password.');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || 'Invalid OTP code';
      setOtpError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendOTP = async () => {
    setIsResending(true);
    try {
      await api.post('/auth/resend-otp', { 
        email, 
        type: 'password-reset' 
      });
      toast.success('Password reset code sent to your email');
      setOtpError('');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to resend code');
    } finally {
      setIsResending(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!passwordValid) {
      toast.error('Please ensure your password meets all requirements');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (!verifiedOTP) {
      toast.error('Please verify OTP first');
      setStep('verify');
      return;
    }

    setIsLoading(true);

    try {
      await api.post('/auth/reset-password', {
        email,
        code: verifiedOTP,
        newPassword,
      });

      toast.success('Password reset successfully! You can now login.');
      navigate('/login');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || 'Failed to reset password';
      const details = error.response?.data?.details;
      
      if (details && Array.isArray(details)) {
        toast.error(errorMsg, { duration: 5000 });
      } else {
        toast.error(errorMsg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (step === 'verify') {
    return (
      <div className="max-w-md mx-auto mt-20">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg">
          <button
            onClick={() => setStep('request')}
            className="mb-4 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
          <h2 className="text-2xl font-bold mb-2 text-center">Verify Reset Code</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-6">
            Enter the 6-digit code sent to <strong>{email}</strong>
          </p>
          
          <OTPInput
            length={6}
            onComplete={handleVerifyOTP}
            onResend={handleResendOTP}
            isLoading={isVerifying || isResending}
            error={otpError}
          />
        </div>
      </div>
    );
  }

  if (step === 'reset') {
    return (
      <div className="max-w-md mx-auto mt-20">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold mb-6 text-center">Set New Password</h2>
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">New Password</label>
              <PasswordInput
                value={newPassword}
                onChange={setNewPassword}
                placeholder="Enter new password"
                required
                showStrength={true}
                onValidationChange={(isValid) => setPasswordValid(isValid)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Confirm Password</label>
              <PasswordInput
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="Confirm new password"
                required
              />
              {confirmPassword && newPassword !== confirmPassword && (
                <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                  Passwords do not match
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={isLoading || !passwordValid || newPassword !== confirmPassword}
              className="w-full bg-primary text-white py-2 rounded-lg font-semibold hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? 'Resetting password...' : 'Reset Password'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-20">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold mb-2 text-center">Forgot Password</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-6">
          Enter your email address and we'll send you a code to reset your password.
        </p>
        <form onSubmit={handleRequestReset} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-white py-2 rounded-lg font-semibold hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Sending...' : 'Send Reset Code'}
          </button>
        </form>
        <div className="mt-4 text-center">
          <Link to="/login" className="text-sm text-primary hover:underline">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}

