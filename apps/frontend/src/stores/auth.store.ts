import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { http } from '@/lib/http';
import type { LoginResponse, Role } from '@hospital-insitez/shared-types';

interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(JSON.parse(localStorage.getItem('user') || 'null'));
  const accessToken = ref<string | null>(localStorage.getItem('accessToken'));
  const refreshTokenValue = ref<string | null>(localStorage.getItem('refreshToken'));

  const isAuthenticated = computed(() => !!accessToken.value);
  const fullName = computed(() => (user.value ? `${user.value.firstName} ${user.value.lastName}` : ''));

  async function login(email: string, password: string, totpCode?: string) {
    const response = await http.post<LoginResponse>('/auth/login', { email, password, totpCode });
    const data = response as unknown as LoginResponse;

    if (data.requires2FA) {
      return { requires2FA: true };
    }

    user.value = data.user;
    accessToken.value = data.tokens.accessToken;
    refreshTokenValue.value = data.tokens.refreshToken;
    localStorage.setItem('user', JSON.stringify(data.user));
    localStorage.setItem('accessToken', data.tokens.accessToken);
    localStorage.setItem('refreshToken', data.tokens.refreshToken);

    return { requires2FA: false };
  }

  async function refreshTokens() {
    if (!refreshTokenValue.value) throw new Error('No refresh token');
    const response = await http.post('/auth/refresh', { refreshToken: refreshTokenValue.value });
    const data = response as unknown as any;
    accessToken.value = data.accessToken;
    refreshTokenValue.value = data.refreshToken;
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
  }

  async function logout() {
    try {
      await http.post('/auth/logout');
    } catch {
      // Silent fail on logout API call
    }
    user.value = null;
    accessToken.value = null;
    refreshTokenValue.value = null;
    localStorage.removeItem('user');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  return { user, accessToken, isAuthenticated, fullName, login, refreshTokens, logout };
});
