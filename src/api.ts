import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://localhost:8000/api';
const TOKEN_KEY = 'iias_token';
const REFRESH_TOKEN_KEY = 'iias_refresh_token';

let refreshingPromise: Promise<void> | null = null;

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function setToken(token: string): Promise<void> {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function removeToken(): Promise<void> {
  await AsyncStorage.removeItem(TOKEN_KEY);
}

export async function getRefreshToken(): Promise<string | null> {
  return AsyncStorage.getItem(REFRESH_TOKEN_KEY);
}

export async function setRefreshToken(token: string): Promise<void> {
  await AsyncStorage.setItem(REFRESH_TOKEN_KEY, token);
}

export async function removeRefreshToken(): Promise<void> {
  await AsyncStorage.removeItem(REFRESH_TOKEN_KEY);
}

async function authHeaders() {
  const token = await getToken();
  return {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'X-Service': 'iias-android',
    Authorization: token ? `Bearer ${token}` : '',
  };
}

function refreshHeaders(refreshToken: string) {
  return {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'X-Service': 'iias-android',
    Authorization: `Bearer ${refreshToken}`,
  };
}

type RefreshResponse = {
  access_token: string;
  token: string;
  refresh_token: string;
  expires_in: number;
};

async function doRefresh() {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) {
    throw new Error('No refresh token');
  }

  if (refreshingPromise) {
    return refreshingPromise;
  }

  refreshingPromise = (async () => {
    const res = await fetch(`${API_BASE_URL}/refresh`, {
      method: 'POST',
      headers: refreshHeaders(refreshToken),
    });
    if (!res.ok) throw new Error(await res.text());
    const data: RefreshResponse = await res.json();
    await setToken(data.access_token || data.token);
    await setRefreshToken(data.refresh_token);
  })();

  try {
    await refreshingPromise;
  } finally {
    refreshingPromise = null;
  }
}

async function requestWithRetry<T>(url: string, options: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (res.status === 401) {
    try {
      await doRefresh();
    } catch {
      throw new Error(await res.text());
    }
    const retry = await fetch(url, {
      ...options,
      headers: {
        ...((options.headers as Record<string, string>) || {}),
        Authorization: `Bearer ${(await getToken()) || ''}`,
      },
    });
    if (!retry.ok) throw new Error(await retry.text());
    return retry.json();
  }
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function apiGet<T>(path: string): Promise<T> {
  return requestWithRetry<T>(`${API_BASE_URL}${path}`, { headers: await authHeaders() });
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  return requestWithRetry<T>(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: await authHeaders(),
    body: body ? JSON.stringify(body) : undefined,
  });
}

export async function restoreShoppingItem(id: number): Promise<any> {
  return apiPost(`/shopping-items/${id}/restore`);
}

export async function getStats(): Promise<any> {
  return apiGet('/shopping-items/stats');
}

export async function getRegularItems(): Promise<any[]> {
  return apiGet('/regular-items');
}

export async function createRegularItem(body: any): Promise<any> {
  return apiPost('/regular-items', body);
}

export async function addRegularToShopping(id: number): Promise<any> {
  return apiPost(`/regular-items/${id}/add-to-shopping`);
}

export async function fetchArchiveBody(id: number): Promise<any> {
  return apiPost(`/archives/${id}/fetch-body`);
}

export interface ImageAsset {
  uri: string;
  type: string;
  name: string;
}

export async function uploadImage(asset: ImageAsset): Promise<string> {
  const formData = new FormData();
  formData.append('image', asset as any);
  const token = await getToken();
  const res = await fetch(`${API_BASE_URL}/images`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'X-Service': 'iias-android',
      Authorization: token ? `Bearer ${token}` : '',
    },
    body: formData,
  });
  if (res.status === 401) {
    await doRefresh();
    const retry = await fetch(`${API_BASE_URL}/images`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'X-Service': 'iias-android',
        Authorization: `Bearer ${(await getToken()) || ''}`,
      },
      body: formData,
    });
    if (!retry.ok) throw new Error(await retry.text());
    const data: { url: string } = await retry.json();
    return data.url;
  }
  if (!res.ok) throw new Error(await res.text());
  const data: { url: string } = await res.json();
  return data.url;
}
