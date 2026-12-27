import { apiFetch, clearStoredTokens, setStoredTokens, getStoredUser } from './client';

export interface CitizenOtpRequestInput {
  mobileNumber: string;
  purpose: 'login' | 'register';
  widgetRequestId?: string;
}

export interface RegistrationConsentsInput {
  termsAccepted?: boolean;
  privacyAccepted?: boolean;
  marketingAccepted?: boolean;
  policyVersion?: string;
  parentalConsentAccepted?: boolean;
  guardianName?: string;
  guardianMobile?: string;
}

export interface CitizenOtpVerifyInput {
  challengeId: string;
  otpCode: string;
  consents?: RegistrationConsentsInput;
}

export interface AdminLoginInput {
  email?: string;
  adminCode?: string;
  password?: string;
  passcode?: string; // Frontend form compatibility
  staffId?: string; // Frontend form compatibility
}

export const authApi = {
  async checkCitizenMobileRegistered(mobileNumber: string) {
    return apiFetch<{ registered: boolean }>('/auth/citizen/check-mobile', {
      method: 'POST',
      body: JSON.stringify({ mobileNumber }),
    });
  },

  async requestCitizenOtp(input: CitizenOtpRequestInput) {
    return apiFetch<{ challengeId: string; message: string; expiresInSeconds: number }>(
      '/auth/citizen/otp/request',
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
    );
  },

  async verifyCitizenOtp(input: CitizenOtpVerifyInput) {
    const res = await apiFetch<{
      accessToken: string;
      refreshToken: string;
      user: { id: string; role: string; displayName: string; mobileNumber?: string };
    }>('/auth/citizen/otp/verify', {
      method: 'POST',
      body: JSON.stringify(input),
    });

    if (res.success && res.data) {
      setStoredTokens(res.data.accessToken, res.data.refreshToken, res.data.user);
    }
    return res;
  },

  async loginAdmin(input: AdminLoginInput) {
    // Normalise form fields: staffId -> adminCode, passcode -> password
    const payload = {
      email: input.email || undefined,
      adminCode: input.adminCode || input.staffId || undefined,
      password: input.password || input.passcode || '',
    };

    const res = await apiFetch<{
      accessToken: string;
      refreshToken: string;
      user: { id: string; role: string; displayName: string; email?: string; adminCode?: string };
    }>('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (res.success && res.data) {
      setStoredTokens(res.data.accessToken, res.data.refreshToken, res.data.user);
    }
    return res;
  },

  async loginSuperAdmin(email: string, password: string) {
    const res = await apiFetch<{
      accessToken: string;
      refreshToken: string;
      user: { id: string; role: string; displayName: string; email: string };
    }>('/auth/super-admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (res.success && res.data) {
      setStoredTokens(res.data.accessToken, res.data.refreshToken, res.data.user);
    }
    return res;
  },

  async logout() {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } finally {
      clearStoredTokens();
    }
    return { success: true };
  },

  async getMe() {
    return apiFetch<{
      id: string;
      role: string;
      displayName: string;
      email?: string;
      mobileNumber?: string;
    }>('/auth/me');
  },

  async changePassword(currentPassword: string, newPassword: string) {
    return apiFetch<{ success: boolean; message: string }>('/auth/change-password', {
      method: 'PATCH',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  getCurrentUser() {
    return getStoredUser();
  },
};
