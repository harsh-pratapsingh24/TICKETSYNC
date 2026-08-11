import { API_BASE } from "../config/api";

let tokenProvider = () => null;

export function setTokenProvider(provider) {
  tokenProvider = provider;
}

export async function apiRequest(path, { method = "GET", body, headers = {}, auth = true } = {}) {
  const requestHeaders = { ...headers };
  if (body !== undefined && !requestHeaders["Content-Type"]) {
    requestHeaders["Content-Type"] = "application/json";
  }
  if (auth) {
    const token = tokenProvider();
    if (token) requestHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.error?.message || payload?.message || `Request failed (${response.status})`;
    throw new Error(message);
  }
  return payload;
}
