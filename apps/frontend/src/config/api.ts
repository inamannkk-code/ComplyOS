export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1',
  defaultHeaders: {
    'Content-Type': 'application/json',
    'x-tenant-id': '1c5a4d52-0621-41f8-91b9-e083d807db0c',
    'x-user-id': '26602014-66d8-4c6a-8c2d-577326212356',
  },
};

/**
 * Sanitizes input strings to protect against XSS (Cross-Site Scripting) attacks
 * by encoding HTML special characters.
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') return input;
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Helper to perform secure, sanitized fetch operations to the backend API.
 */
export async function secureFetch(endpoint: string, options: RequestInit = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_CONFIG.baseUrl}${endpoint}`;

  // Read dynamic auth tokens from localStorage in client environment
  const clientUserId = typeof window !== 'undefined' ? localStorage.getItem('x-user-id') : null;
  const clientTenantId = typeof window !== 'undefined' ? localStorage.getItem('x-tenant-id') : null;

  const headers = {
    ...API_CONFIG.defaultHeaders,
    ...(clientUserId ? { 'x-user-id': clientUserId } : {}),
    ...(clientTenantId ? { 'x-tenant-id': clientTenantId } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message || `API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}
