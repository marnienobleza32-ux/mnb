async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      ...options,
      headers: { 'content-type': 'application/json', ...(options.headers || {}) }
    });
  } catch {
    throw new Error('Could not reach the app server. Check your connection and try again.');
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    /* non-JSON response */
  }

  if (!response.ok) {
    const message = payload?.error?.message || `The server responded with HTTP ${response.status}.`;
    const error = new Error(message);
    error.code = payload?.error?.code || 'http_error';
    error.status = response.status;
    throw error;
  }
  return payload;
}

export const api = {
  engine: () => request('/api/engine'),
  catalog: () => request('/api/catalog'),
  analyze: (body) => request('/api/analyze', { method: 'POST', body: JSON.stringify(body) }),
  concepts: (body) => request('/api/concepts', { method: 'POST', body: JSON.stringify(body) }),
  prompts: (body) => request('/api/prompts', { method: 'POST', body: JSON.stringify(body) }),
  seo: (body) => request('/api/seo', { method: 'POST', body: JSON.stringify(body) })
};

export async function copyText(text) {
  if (!text) return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy path */
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
