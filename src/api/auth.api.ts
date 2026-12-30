import { apiClient, unwrapResponse } from '@/api/client';
import { AuthResponse, AuthUser, OtpSendResponse } from '@/types/api.types';

export interface LoginPayload {
  phone: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  phone: string;
  password: string;
}

export interface VerifyOtpPayload {
  phone: string;
  code: string;
  purpose?: 'LOGIN' | 'REGISTER';
}

export const authApi = {
  async sendOtp(phone: string, purpose: 'LOGIN' | 'REGISTER' = 'LOGIN'): Promise<OtpSendResponse> {
    const res = await apiClient.post('/auth/otp/send', { phoneNumber: phone, purpose });
    return unwrapResponse<OtpSendResponse>(res.data);
  },

  async verifyOtp(payload: VerifyOtpPayload): Promise<AuthResponse> {
    const res = await apiClient.post('/auth/otp/verify', {
      phoneNumber: payload.phone,
      code: payload.code,
      purpose: payload.purpose ?? 'LOGIN',
    });
    return unwrapResponse<AuthResponse>(res.data);
  },

  async login(payload: LoginPayload): Promise<AuthResponse> {
    const res = await apiClient.post('/auth/login', {
      phoneNumber: payload.phone,
      password: payload.password,
    });
    return unwrapResponse<AuthResponse>(res.data);
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const parts = payload.name.trim().split(/\s+/);
    const firstName = parts[0] || payload.name.trim();
    const lastName = parts.slice(1).join(' ') || undefined;
    const res = await apiClient.post('/auth/register', {
      phoneNumber: payload.phone,
      password: payload.password,
      firstName,
      ...(lastName ? { lastName } : {}),
    });
    return unwrapResponse<AuthResponse>(res.data);
  },

  async refresh(refreshToken: string): Promise<AuthResponse> {
    const res = await apiClient.post('/auth/refresh', { refreshToken });
    return unwrapResponse<AuthResponse>(res.data);
  },

  async logout(refreshToken?: string | null): Promise<void> {
    await apiClient.post('/auth/logout', refreshToken ? { refreshToken } : {});
  },

  async getMe(): Promise<AuthUser> {
    const res = await apiClient.get('/auth/me');
    const data = unwrapResponse<AuthUser | { user: AuthUser }>(res.data);
    if (data && typeof data === 'object' && 'user' in data && data.user) {
      return data.user;
    }
    return data as AuthUser;
  },
};
