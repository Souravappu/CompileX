import nodemailer from 'nodemailer';

// Create reusable transporter
const createTransporter = () => {
  // For development, use Gmail or configure SMTP
  if (process.env.EMAIL_SERVICE === 'gmail') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD, // Use App Password, not regular password
      },
    });
  }

  // For production, use SMTP
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }

  // Development fallback - logs to console
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: {
      user: 'ethereal.user@ethereal.email',
      pass: 'ethereal.pass',
    },
  });
};

export const sendOTPEmail = async (email: string, code: string, type: 'email-verification' | 'password-reset'): Promise<boolean> => {
  try {
    const transporter = createTransporter();

    const subject = type === 'email-verification' 
      ? 'Verify Your Email - CompileX'
      : 'Password Reset Code - CompileX';

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${subject}</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">CompileX</h1>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-top: 0;">${type === 'email-verification' ? 'Verify Your Email Address' : 'Reset Your Password'}</h2>
            <p style="color: #666;">${type === 'email-verification' 
              ? 'Thank you for signing up! Please use the following code to verify your email address:'
              : 'You requested to reset your password. Use the following code to proceed:'}</p>
            <div style="background: white; border: 2px dashed #667eea; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
              <h1 style="color: #667eea; font-size: 36px; letter-spacing: 8px; margin: 0; font-family: 'Courier New', monospace;">${code}</h1>
            </div>
            <p style="color: #666; font-size: 14px;">This code will expire in 10 minutes.</p>
            <p style="color: #999; font-size: 12px; margin-top: 30px;">If you didn't request this, please ignore this email.</p>
          </div>
        </body>
      </html>
    `;

    const mailOptions = {
      from: process.env.EMAIL_FROM || `"CompileX" <${process.env.EMAIL_USER}>`,
      to: email,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    
    // In development, log the email
    if (process.env.NODE_ENV === 'development') {
      console.log('📧 Email sent:', nodemailer.getTestMessageUrl(info) || 'Check your email');
    }

    return true;
  } catch (error) {
    console.error('Email sending error:', error);
    // In development, still return true to allow testing
    if (process.env.NODE_ENV === 'development') {
      console.log('⚠️  Email service not configured. OTP code:', code);
      return true;
    }
    return false;
  }
};

export const sendWelcomeEmail = async (email: string, name: string): Promise<boolean> => {
  try {
    const transporter = createTransporter();

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Welcome to CompileX</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0;">Welcome to CompileX!</h1>
            </div>
            <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
              <h2 style="color: #333;">Hello ${name}!</h2>
              <p>Thank you for joining CompileX. You're all set to start coding!</p>
              <p>Get started by:</p>
              <ul>
                <li>Writing and running code in multiple languages</li>
                <li>Using AI assistance for debugging</li>
                <li>Practicing interview problems</li>
                <li>Collaborating with others</li>
              </ul>
              <p style="margin-top: 30px;">Happy coding!</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || `"CompileX" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Welcome to CompileX!',
      html,
    });

    return true;
  } catch (error) {
    console.error('Welcome email error:', error);
    return false;
  }
};




