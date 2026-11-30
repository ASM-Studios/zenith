import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { createAuthApi } from '../auth/auth-api.ts';
import { createTokenStore } from '../auth/token-store.ts';
import { createCurrentServer } from '../settings/current-server.ts';
import { defaultServerUrl } from '../settings/server-url.ts';
import { createApiClient } from './client.ts';

export const defaultUrl = defaultServerUrl(Platform.OS);

export const server = createCurrentServer(defaultUrl);

export const tokenStore = createTokenStore(SecureStore);

export const api = createApiClient({ getBaseUrl: server.get, getToken: tokenStore.get });

export const authApi = createAuthApi({ getBaseUrl: server.get, tokenStore });
