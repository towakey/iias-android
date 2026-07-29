import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://localhost:8000/api';
const TOKEN_KEY = 'iias_token';

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function setToken(token: string): Promise<void> {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function removeToken(): Promise<void> {
  await AsyncStorage.removeItem(TOKEN_KEY);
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

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, { headers: await authHeaders() });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: await authHeaders(),
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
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
  if (!res.ok) throw new Error(await res.text());
  const data: { url: string } = await res.json();
  return data.url;
}
