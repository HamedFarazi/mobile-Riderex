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
}

export const authApi = {
  async sendOtp(phone: string): Promise<OtpSendResponse> {
    const res = await apiClient.post('/auth/otp/send', { phone });
    return unwrapResponse<OtpSendResponse>(res.data);
  },

  async verifyOtp(payload: VerifyOtpPayload): Promise<AuthResponse> {
    const res = await apiClient.post('/auth/otp/verify', payload);
    return unwrapResponse<AuthResponse>(res.data);
  },

  async login(payload: LoginPayload): Promise<AuthResponse> {
    const res = await apiClient.post('/auth/login', payload);
    return unwrapResponse<AuthResponse>(res.data);
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const res = await apiClient.post('/auth/register', payload);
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
