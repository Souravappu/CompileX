import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { sendWelcomeEmail } from '../services/emailService';

export const googleCallback = async (req: Request, res: Response) => {
  try {
    const profile = (req as any).user; // Set by passport strategy

    if (!profile) {
      return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/login?error=google_auth_failed`);
    }

    // Find or create user
    let user = await User.findOne({ googleId: profile.id });

    if (!user) {
      // Check if user exists with this email
      user = await User.findOne({ email: profile.emails[0].value.toLowerCase() });

      if (user) {
        // Link Google account to existing user
        user.googleId = profile.id;
        user.avatar = profile.photos[0]?.value;
        if (!user.emailVerified) {
          user.emailVerified = true; // Google emails are verified
        }
        await user.save();
      } else {
        // Create new user
        user = new User({
          name: profile.displayName,
          email: profile.emails[0].value.toLowerCase(),
          googleId: profile.id,
          avatar: profile.photos[0]?.value,
          emailVerified: true, // Google emails are verified
        });
        await user.save();

        // Send welcome email
        await sendWelcomeEmail(user.email, user.name);
      }
    } else {
      // Update avatar if changed
      if (profile.photos[0]?.value && user.avatar !== profile.photos[0].value) {
        user.avatar = profile.photos[0].value;
        await user.save();
      }
    }

    // Generate token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    // Redirect to frontend with token
    const redirectUrl = new URL(`${process.env.CLIENT_URL || 'http://localhost:3000'}/auth/google/callback`);
    redirectUrl.searchParams.set('token', token);
    redirectUrl.searchParams.set('userId', user._id.toString());

    res.redirect(redirectUrl.toString());
  } catch (error: any) {
    console.error('Google auth callback error:', error);
    res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/login?error=google_auth_failed`);
  }
};




