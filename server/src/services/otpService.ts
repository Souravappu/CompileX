import OTP from '../models/OTP';
import { generateOTP } from '../utils/otpGenerator';
import { sendOTPEmail } from './emailService';

/**
 * Generate and send OTP to user's email
 */
export const generateAndSendOTP = async (
  email: string,
  type: 'email-verification' | 'password-reset'
): Promise<{ success: boolean; message: string }> => {
  try {
    // Delete any existing unverified OTPs for this email and type
    await OTP.deleteMany({ 
      email: email.toLowerCase(), 
      type, 
      verified: false 
    });

    // Generate new OTP
    const code = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save OTP to database
    const otp = new OTP({
      email: email.toLowerCase(),
      code,
      type,
      expiresAt,
      verified: false,
    });

    await otp.save();

    // Send email
    const emailSent = await sendOTPEmail(email, code, type);

    if (!emailSent && process.env.NODE_ENV === 'production') {
      await OTP.deleteOne({ _id: otp._id });
      return {
        success: false,
        message: 'Failed to send OTP email. Please try again later.',
      };
    }

    // In development, log the OTP
    if (process.env.NODE_ENV === 'development') {
      console.log(`📧 OTP for ${email} (${type}): ${code}`);
    }

    return {
      success: true,
      message: type === 'email-verification' 
        ? 'Verification code sent to your email'
        : 'Password reset code sent to your email',
    };
  } catch (error: any) {
    console.error('OTP generation error:', error);
    return {
      success: false,
      message: error.message || 'Failed to generate OTP',
    };
  }
};

/**
 * Verify OTP code
 */
export const verifyOTP = async (
  email: string,
  code: string,
  type: 'email-verification' | 'password-reset'
): Promise<{ valid: boolean; message: string }> => {
  try {
    const otp = await OTP.findOne({
      email: email.toLowerCase(),
      code,
      type,
      verified: false,
    });

    if (!otp) {
      return {
        valid: false,
        message: 'Invalid or expired OTP code',
      };
    }

    // Check if OTP has expired
    if (new Date() > otp.expiresAt) {
      await OTP.deleteOne({ _id: otp._id });
      return {
        valid: false,
        message: 'OTP code has expired. Please request a new one.',
      };
    }

    // Mark OTP as verified
    otp.verified = true;
    await otp.save();

    return {
      valid: true,
      message: 'OTP verified successfully',
    };
  } catch (error: any) {
    console.error('OTP verification error:', error);
    return {
      valid: false,
      message: error.message || 'Failed to verify OTP',
    };
  }
};

/**
 * Check if OTP exists and is valid (for password reset)
 */
export const checkOTPValid = async (
  email: string,
  code: string
): Promise<boolean> => {
  try {
    const otp = await OTP.findOne({
      email: email.toLowerCase(),
      code,
      type: 'password-reset',
      verified: true,
    });

    if (!otp) return false;

    // Check if OTP is still valid (within 1 hour of verification)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    return otp.updatedAt > oneHourAgo;
  } catch (error) {
    console.error('OTP check error:', error);
    return false;
  }
};




