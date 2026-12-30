import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'riderex_access_token';
const REFRESH_TOKEN_KEY = 'riderex_refresh_token';

// In-memory cache to avoid repeated async bridge reads on every API call
let cachedAccessToken: string | null = null;
let cachedRefreshToken: string | null = null;

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore web storage errors
    }
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(key);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore web storage errors
    }
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export const tokenStorage = {
  async getAccessToken(): Promise<string | null> {
    if (cachedAccessToken) return cachedAccessToken;
    cachedAccessToken = await getItem(ACCESS_TOKEN_KEY);
    return cachedAccessToken;
  },

  async getRefreshToken(): Promise<string | null> {
    if (cachedRefreshToken) return cachedRefreshToken;
    cachedRefreshToken = await getItem(REFRESH_TOKEN_KEY);
    return cachedRefreshToken;
  },

  async setTokens(accessToken: string, refreshToken?: string | null): Promise<void> {
    cachedAccessToken = accessToken;
    await setItem(ACCESS_TOKEN_KEY, accessToken);

    if (refreshToken) {
      cachedRefreshToken = refreshToken;
      await setItem(REFRESH_TOKEN_KEY, refreshToken);
    }
  },

  async clearTokens(): Promise<void> {
    cachedAccessToken = null;
    cachedRefreshToken = null;
    await Promise.all([deleteItem(ACCESS_TOKEN_KEY), deleteItem(REFRESH_TOKEN_KEY)]);
  },
};
