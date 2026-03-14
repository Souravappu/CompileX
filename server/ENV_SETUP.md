# Environment Variables Setup Guide

## Required Environment Variables

### Server (.env in `server/` directory)

```env
# Server Configuration
PORT=5000
NODE_ENV=development
SERVER_URL=http://localhost:5000
CLIENT_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb://localhost:27017/compilex

# JWT Authentication
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars
SESSION_SECRET=your-session-secret-for-oauth-same-as-jwt-secret-is-fine

# Email Configuration (for OTP and notifications)
# Option 1: Gmail (Development)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_APP_PASSWORD=your-gmail-app-password
EMAIL_FROM="CompileX <your-email@gmail.com>"

# Option 2: SMTP (Production)
# EMAIL_SERVICE=smtp
# SMTP_HOST=smtp.example.com
# SMTP_PORT=587
# SMTP_SECURE=false
# SMTP_USER=your-smtp-username
# SMTP_PASSWORD=your-smtp-password
# EMAIL_FROM="CompileX <noreply@compilex.com>"

# Google OAuth (Optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# AI Services (Optional)
OPENAI_API_KEY=your-openai-api-key
GOOGLE_API_KEY=your-google-gemini-api-key
AI_PROVIDER=gemini  # or 'openai'
```

## Frontend (.env in `client/` directory)

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

## Setup Instructions

### 1. Email Configuration

#### For Gmail (Development):
1. Go to your Google Account settings
2. Enable 2-Step Verification
3. Generate an App Password:
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Enter "CompileX" as the name
   - Copy the generated 16-character password
   - Use this as `EMAIL_APP_PASSWORD`

#### For Production SMTP:
- Use services like SendGrid, Mailgun, or AWS SES
- Configure SMTP settings accordingly

### 2. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
5. Configure:
   - Application type: Web application
   - Authorized redirect URIs: `http://localhost:5000/api/auth/google/callback`
   - For production: Add your production callback URL
6. Copy Client ID and Client Secret to `.env`

### 3. Security Notes

- **Never commit `.env` files to version control**
- Use strong, unique secrets for `JWT_SECRET` (minimum 32 characters)
- In production, use environment variables from your hosting platform
- Rotate secrets regularly
- Use HTTPS in production

### 4. Development vs Production

**Development:**
- Email service logs OTP to console if not configured
- Can use Gmail for testing
- Local MongoDB is fine

**Production:**
- Must configure proper SMTP service
- Use MongoDB Atlas or managed database
- Enable HTTPS
- Set proper CORS origins
- Use strong secrets

## Testing Email in Development

If email is not configured, OTP codes will be logged to the console:
```
📧 OTP for user@example.com (email-verification): 123456
```

This allows testing without email setup.
