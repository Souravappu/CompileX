import api from './api';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    emailVerified?: boolean;
    avatar?: string;
  };
  otpSent?: boolean;
  otpMessage?: string;
}

export interface ProfileResponse {
  user: {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    avatar?: string;
    bio?: string;
    role: string;
    xp: number;
    level: number;
    achievements: string[];
    currentStreak: number;
    longestStreak: number;
    totalProblemsSolved: number;
    problemsSolvedByDifficulty: {
      easy: number;
      medium: number;
      hard: number;
    };
    createdAt: string;
  };
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },

  async signup(data: SignupData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', data);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },

  async verifyEmail(email: string, code: string): Promise<{ message: string; user: any }> {
    const response = await api.post('/auth/verify-email', { email, code });
    return response.data;
  },

  async resendOTP(email: string, type: 'email-verification' | 'password-reset'): Promise<{ message: string }> {
    const response = await api.post('/auth/resend-otp', { email, type });
    return response.data;
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  async resetPassword(email: string, code: string, newPassword: string): Promise<{ message: string }> {
    const response = await api.post('/auth/reset-password', { email, code, newPassword });
    return response.data;
  },

  async getProfile(): Promise<ProfileResponse> {
    const response = await api.get<ProfileResponse>('/auth/profile');
    return response.data;
  },

  async updateProfile(data: { name?: string; bio?: string }): Promise<ProfileResponse> {
    const response = await api.put<ProfileResponse>('/auth/profile', data);
    return response.data;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    const response = await api.post('/auth/change-password', { currentPassword, newPassword });
    return response.data;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('redirectAfterLogin');
  },

  getToken(): string | null {
    return localStorage.getItem('token');
  },
};
