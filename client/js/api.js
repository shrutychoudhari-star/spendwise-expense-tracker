const API_BASE = '/api/v1';

function getCookie(name) {
  const prefix = `${name}=`;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return '';
}

async function ensureCsrfToken() {
  let token = getCookie('XSRF-TOKEN');
  if (!token) {
    const res = await fetch(`${API_BASE}/auth/csrf`, { credentials: 'include' });
    const json = await res.json();
    token = json?.data?.csrfToken || getCookie('XSRF-TOKEN');
  }
  return token;
}

export async function apiRequest(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = { ...(options.headers || {}) };

  if (options.body !== undefined && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    headers['X-CSRF-Token'] = await ensureCsrfToken();
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'include',
    headers,
    body:
      options.body !== undefined && typeof options.body !== 'string'
        ? JSON.stringify(options.body)
        : options.body,
  });

  if (res.status === 401 && !options.skipAuthRedirect) {
    window.location.href = '/index.html?reason=session_expired';
    throw new Error('Session expired');
  }

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    if (!res.ok) {
      throw new Error(`Request failed (${res.status})`);
    }
    return res;
  }

  const payload = await res.json();
  if (!res.ok || payload.success === false) {
    const err = new Error(payload?.error?.message || 'Request failed');
    err.code = payload?.error?.code;
    err.status = res.status;
    err.details = payload?.error?.details;
    throw err;
  }

  return payload.data;
}

export const api = {
  get: (path, opts = {}) => apiRequest(path, { ...opts, method: 'GET' }),
  post: (path, body, opts = {}) => apiRequest(path, { ...opts, method: 'POST', body }),
  put: (path, body, opts = {}) => apiRequest(path, { ...opts, method: 'PUT', body }),
  del: (path, opts = {}) => apiRequest(path, { ...opts, method: 'DELETE' }),
};
