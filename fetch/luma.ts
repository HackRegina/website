export const API_BASE = 'https://public-api.luma.com';

const apiKey = process.env.LUMA_API_KEY;

export const lumaGet = async <T>(path: string, params: Record<string, string> = {}): Promise<T> => {
  const url = new URL(`${API_BASE}${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return lumaRequest<T>(url, { method: 'GET' });
};

export const lumaPost = async <T>(path: string, body: unknown): Promise<T> =>
  lumaRequest<T>(new URL(`${API_BASE}${path}`), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

const lumaRequest = async <T>(url: URL, init: RequestInit): Promise<T> => {
  if (!apiKey) throw new Error('LUMA_API_KEY is required');
  const res = await fetch(url, {
    ...init,
    headers: { ...init.headers, 'x-luma-api-key': apiKey, Accept: 'application/json' },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Luma API error ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
};
